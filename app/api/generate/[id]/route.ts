import { requireAuthenticatedUserFromRequest } from "@/lib/auth"
import { fail, ok } from "@/lib/http"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

type Params = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Params) {
  try {
    const user = await requireAuthenticatedUserFromRequest(request)
    const { id } = await params
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase
      .from("generations")
      .select("id, status, status_message, progress, zip_url, provider_used, model_used, error_message, created_at, updated_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error || !data) {
      return fail("Generation not found", 404)
    }

    let failureDetails: {
      success: false
      attemptedProviders: string[]
      failures: string[]
      recommendation: string
    } | null = null
    let errorMessage = data.error_message

    if (data.error_message && data.error_message.trim().startsWith("{")) {
      try {
        const parsed = JSON.parse(data.error_message) as {
          success?: boolean
          attemptedProviders?: string[]
          failures?: string[]
          recommendation?: string
        }
        if (parsed.success === false) {
          failureDetails = {
            success: false,
            attemptedProviders: parsed.attemptedProviders ?? [],
            failures: parsed.failures ?? [],
            recommendation: parsed.recommendation ?? "Retry in 20 seconds or reduce prompt size.",
          }
          errorMessage = (parsed.failures ?? []).join(" | ") || "All AI providers failed."
        }
      } catch {
        // Keep the original plain-text message.
      }
    }

    return ok({
      id: data.id,
      status: data.status,
      progress: data.progress,
      message: data.status_message,
      zipUrl: data.zip_url ? `/api/projects/${data.id}/zip` : null,
      providerUsed: data.provider_used,
      modelUsed: data.model_used,
      errorMessage,
      failureDetails,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    })
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return fail("Unauthorized", 401)
    }
    return fail(error instanceof Error ? error.message : "Unexpected server error", 500)
  }
}
