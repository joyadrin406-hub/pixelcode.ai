import { runGenerationJob } from "@/lib/jobs/generation-job"
import { getEnv } from "@/lib/env"
import { fail, ok } from "@/lib/http"

export async function POST(request: Request) {
  try {
    const env = getEnv()
    if (env.INTERNAL_WEBHOOK_SECRET) {
      const secret = request.headers.get("x-internal-secret")
      if (secret !== env.INTERNAL_WEBHOOK_SECRET) {
        return fail("Unauthorized webhook secret", 401)
      }
    }

    const json = (await request.json()) as { generationId?: string }
    if (!json.generationId) {
      return fail("generationId is required", 422)
    }

    await runGenerationJob(json.generationId)
    return ok({ success: true })
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unexpected server error", 500)
  }
}
