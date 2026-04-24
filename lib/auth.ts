import { getSupabaseServerClient } from "@/lib/supabase/server"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

export async function requireAuthenticatedUser() {
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error("Unauthorized")
  }

  return user
}

export async function requireAuthenticatedUserFromRequest(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader?.toLowerCase().startsWith("bearer ")) {
    return requireAuthenticatedUser()
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    throw new Error("Unauthorized")
  }

  const supabase = getSupabaseAdminClient()
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) {
    throw new Error("Unauthorized")
  }
  return data.user
}
