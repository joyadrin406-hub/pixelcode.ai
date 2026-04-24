import { after } from "next/server"

import { requireAuthenticatedUserFromRequest } from "@/lib/auth"
import { fail, ok } from "@/lib/http"
import { runGenerationJob } from "@/lib/jobs/generation-job"
import { enforceDailyLimit } from "@/lib/rate-limit/usage-limit"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

type Params = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireAuthenticatedUserFromRequest(request)
    const { id } = await params
    await enforceDailyLimit(user.id)

    const supabase = getSupabaseAdminClient()
    const { data: oldGeneration, error: oldError } = await supabase
      .from("generations")
      .select("project_name, prompt, language, framework, complexity")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (oldError || !oldGeneration) {
      return fail("Generation not found", 404)
    }

    const { data: newGeneration, error: createError } = await supabase
      .from("generations")
      .insert({
        user_id: user.id,
        project_name: oldGeneration.project_name,
        prompt: oldGeneration.prompt,
        language: oldGeneration.language,
        framework: oldGeneration.framework,
        complexity: oldGeneration.complexity,
        status: "queued",
        status_message: "queued",
        progress: 0,
      })
      .select("id, status, created_at")
      .single()

    if (createError || !newGeneration) {
      return fail(createError?.message ?? "Failed to create regeneration", 500)
    }

    after(async () => {
      await runGenerationJob(newGeneration.id)
    })

    return ok(
      {
        jobId: newGeneration.id,
        status: newGeneration.status,
        createdAt: newGeneration.created_at,
      },
      202,
    )
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return fail("Unauthorized", 401)
    }
    return fail(error instanceof Error ? error.message : "Unexpected server error", 500)
  }
}
