import { requireAuthenticatedUserFromRequest } from "@/lib/auth"
import { fail, ok } from "@/lib/http"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function GET(request: Request) {
  try {
    const user = await requireAuthenticatedUserFromRequest(request)
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase
      .from("generations")
      .select("id, project_name, prompt, language, framework, complexity, status, status_message, progress, zip_url, provider_used, model_used, error_message, created_at, updated_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      return fail(error.message, 500)
    }

    return ok({ items: data ?? [] })
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return fail("Unauthorized", 401)
    }
    return fail(error instanceof Error ? error.message : "Unexpected server error", 500)
  }
}
