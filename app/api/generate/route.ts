import { after } from "next/server"

import { buildEnhancedPrompt, mapGenerationInputToPromptBuilder, rewriteWeakPrompt } from "@/lib/ai/prompt-builder"
import { scorePromptQuality } from "@/lib/ai/quality-score"
import { getPromptTemplateById } from "@/lib/ai/templates"
import { requireAuthenticatedUserFromRequest } from "@/lib/auth"
import { fail, ok } from "@/lib/http"
import { runGenerationJob } from "@/lib/jobs/generation-job"
import { enforceDailyLimit } from "@/lib/rate-limit/usage-limit"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"
import { generationInputSchema } from "@/lib/validators/generation"

export async function POST(request: Request) {
  try {
    const user = await requireAuthenticatedUserFromRequest(request)
    const json = await request.json()
    const input = generationInputSchema.parse(json)
    const quality = scorePromptQuality({
      prompt: input.description ?? input.prompt,
      language: input.language,
      framework: input.framework,
      features: input.features,
    })
    const rewrittenDescription = quality.shouldRewrite
      ? rewriteWeakPrompt(input.description ?? input.prompt)
      : input.description ?? input.prompt
    const template = getPromptTemplateById(input.templateId)
    const enhancedPrompt = buildEnhancedPrompt(
      mapGenerationInputToPromptBuilder({
        ...input,
        description: rewrittenDescription,
      }),
    )

    await enforceDailyLimit(user.id)
    const supabase = getSupabaseAdminClient()

    await supabase.from("profiles").upsert({
      id: user.id,
      email: user.email ?? "",
      full_name: user.user_metadata?.full_name ?? null,
    })

    const { data, error } = await supabase
      .from("generations")
      .insert({
        user_id: user.id,
        project_name: input.projectName,
        prompt: enhancedPrompt,
        language: input.language,
        framework: input.framework,
        complexity: input.complexity,
        status: "queued",
        status_message: "queued",
        progress: 0,
      })
      .select("id, status, created_at")
      .single()

    if (error || !data) {
      return fail(error?.message ?? "Failed to create generation", 500)
    }

    after(async () => {
      await runGenerationJob(data.id)
    })

    return ok(
      {
        jobId: data.id,
        status: data.status,
        createdAt: data.created_at,
        qualityScore: quality.score,
        qualityRewritten: quality.shouldRewrite,
        templateApplied: template?.id ?? null,
      },
      202,
    )
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return fail("Unauthorized", 401)
    }
    if (error instanceof Error && error.name === "ZodError") {
      return fail("Invalid payload", 422, error.message)
    }
    return fail(error instanceof Error ? error.message : "Unexpected server error", 500)
  }
}
