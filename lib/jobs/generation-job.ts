import { ProviderOrchestrationError, generateTextWithProviderManager } from "@/lib/ai/provider-manager"
import { parseProjectTree } from "@/lib/ai/parser"
import { fileContentPrompt, readmePrompt, treePlanningPrompt } from "@/lib/ai/prompts"
import { getEnv } from "@/lib/env"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import type { GeneratedFile } from "@/lib/types"
import type { GenerationInput } from "@/lib/validators/generation"
import { createProjectZipBuffer } from "@/lib/zip/create-project-zip"

type CallTelemetry = {
  providerUsed: string
  modelUsed: string
  latencyMs: number
  fallbackCount: number
}

function progressMessage(done: number, total: number) {
  const percentage = Math.max(10, Math.round((done / Math.max(1, total)) * 70))
  return `generating files ${percentage}%`
}

async function updateGeneration(
  generationId: string,
  values: Record<string, unknown>,
) {
  const supabase = getSupabaseAdminClient()
  const { error } = await supabase
    .from("generations")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", generationId)
  if (error) {
    throw new Error(`Failed to update generation: ${error.message}`)
  }
}

async function failGeneration(generationId: string, errorMessage: string) {
  await updateGeneration(generationId, {
    status: "failed",
    error_message: errorMessage.slice(0, 1000),
    status_message: "failed",
    progress: 0,
  })
}

async function reportProviderStatus(generationId: string, message: string) {
  await updateGeneration(generationId, {
    status: "generating",
    status_message: message,
  })
}

export async function runGenerationJob(generationId: string) {
  const supabase = getSupabaseAdminClient()
  const env = getEnv()
  const startedAt = Date.now()
  const calls: CallTelemetry[] = []

  try {
    const { data: generation, error: generationError } = await supabase
      .from("generations")
      .select("*")
      .eq("id", generationId)
      .single()

    if (generationError || !generation) {
      throw new Error("Generation not found")
    }

    const input: GenerationInput = {
      projectName: generation.project_name,
      prompt: generation.prompt,
      language: generation.language,
      framework: generation.framework,
      complexity: generation.complexity,
    }

    await updateGeneration(generationId, {
      status: "planning",
      status_message: "planning architecture",
      progress: 5,
    })

    const treeResult = await generateTextWithProviderManager({
      prompt: treePlanningPrompt(input),
      temperature: 0.1,
      maxTokens: 2200,
      timeoutMs: 25_000,
      taskType: "planning",
      onStatus: async (message) => reportProviderStatus(generationId, message),
    })
    calls.push(treeResult)
    const plan = parseProjectTree(treeResult.text)
    let files = plan.files.filter((file) => file !== "README.md")
    if (files.length === 0) {
      files = ["src/index.ts"]
    }

    const generatedFiles: GeneratedFile[] = []
    const concurrency = 3
    let completed = 0
    const queue = [...files]

    const worker = async () => {
      while (queue.length > 0) {
        const filePath = queue.shift()
        if (!filePath) {
          return
        }
        const contentResult = await generateTextWithProviderManager({
          prompt: fileContentPrompt(input, filePath, files),
          temperature: 0.15,
          maxTokens: 2800,
          timeoutMs: 25_000,
          taskType: "file",
          estimatedFileCount: files.length,
          onStatus: async (message) => reportProviderStatus(generationId, message),
        })
        calls.push(contentResult)
        generatedFiles.push({
          path: filePath,
          content: contentResult.text,
        })
        completed += 1
        await updateGeneration(generationId, {
          status: "generating",
          status_message: progressMessage(completed, files.length),
          progress: Math.max(10, Math.round((completed / Math.max(1, files.length)) * 70)),
        })
      }
    }

    const workers = Array.from({ length: Math.min(concurrency, files.length) }, () => worker())
    await Promise.all(workers)

    await updateGeneration(generationId, {
      status: "generating",
      status_message: "writing readme",
      progress: 80,
    })

    const readmeResult = await generateTextWithProviderManager({
      prompt: readmePrompt(input, files),
      temperature: 0.2,
      maxTokens: 1800,
      timeoutMs: 25_000,
      taskType: "readme",
      estimatedFileCount: files.length,
      onStatus: async (message) => reportProviderStatus(generationId, message),
    })
    calls.push(readmeResult)
    generatedFiles.push({ path: "README.md", content: readmeResult.text })

    const fileRows = generatedFiles.map((file) => ({
      generation_id: generationId,
      file_path: file.path,
      content: file.content,
    }))

    const { error: insertFilesError } = await supabase.from("generation_files").insert(fileRows)
    if (insertFilesError) {
      throw new Error(`Failed to store generated files: ${insertFilesError.message}`)
    }

    await updateGeneration(generationId, {
      status: "packaging",
      status_message: "ZIP preparing...",
      progress: 90,
    })

    const zipBuffer = await createProjectZipBuffer(generatedFiles)

    await updateGeneration(generationId, {
      status_message: "uploading files",
      progress: 95,
    })

    const zipPath = `${generation.user_id}/${generationId}.zip`
    const { error: uploadError } = await supabase.storage
      .from(env.STORAGE_BUCKET)
      .upload(zipPath, zipBuffer, {
        contentType: "application/zip",
        upsert: true,
      })

    if (uploadError) {
      throw new Error(`Failed to upload ZIP: ${uploadError.message}`)
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(env.STORAGE_BUCKET).getPublicUrl(zipPath)

    const providerCount = calls.reduce<Record<string, number>>((acc, call) => {
      const key = `${call.providerUsed}:${call.modelUsed}`
      acc[key] = (acc[key] ?? 0) + 1
      return acc
    }, {})
    const dominant = Object.entries(providerCount).sort((a, b) => b[1] - a[1])[0]?.[0]
    const [providerUsed, modelUsed] = dominant ? dominant.split(":") : [null, null]
    const fallbackCount = calls.reduce((sum, call) => sum + call.fallbackCount, 0)
    const avgLatency = calls.length > 0 ? Math.round(calls.reduce((sum, call) => sum + call.latencyMs, 0) / calls.length) : 0

    await updateGeneration(generationId, {
      status: "completed",
      status_message: "Download ready",
      progress: 100,
      zip_url: publicUrl,
      provider_used: providerUsed,
      model_used: modelUsed,
      error_message: null,
    })

    console.info("[pixelcode:generation:completed]", {
      generationId,
      providerUsed,
      modelUsed,
      durationMs: Date.now() - startedAt,
      filesGenerated: generatedFiles.length,
      fallbackCount,
      avgLatencyMs: avgLatency,
    })
  } catch (error) {
    const message =
      error instanceof ProviderOrchestrationError
        ? JSON.stringify({
            success: false,
            attemptedProviders: error.attemptedProviders,
            failures: error.failures,
            recommendation: error.recommendation,
          })
        : error instanceof Error
          ? error.message
          : "Unknown generation error"
    console.error("[pixelcode:generation:failed]", {
      generationId,
      durationMs: Date.now() - startedAt,
      error: message,
    })
    await failGeneration(generationId, message)
  }
}
