import { requireAuthenticatedUserFromRequest } from "@/lib/auth"
import { getEnv } from "@/lib/env"
import { fail, ok } from "@/lib/http"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

type Params = { params: Promise<{ id: string }> }

export async function DELETE(request: Request, { params }: Params) {
  try {
    const user = await requireAuthenticatedUserFromRequest(request)
    const { id } = await params
    const supabase = getSupabaseAdminClient()
    const env = getEnv()

    const { data: generation, error: fetchError } = await supabase
      .from("generations")
      .select("id, user_id")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (fetchError || !generation) {
      return fail("Generation not found", 404)
    }

    const zipPath = `${user.id}/${id}.zip`
    await supabase.storage.from(env.STORAGE_BUCKET).remove([zipPath])
    await supabase.from("generation_files").delete().eq("generation_id", id)

    const { error: deleteError } = await supabase
      .from("generations")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (deleteError) {
      return fail(deleteError.message, 500)
    }

    return ok({ deleted: true })
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return fail("Unauthorized", 401)
    }
    return fail(error instanceof Error ? error.message : "Unexpected server error", 500)
  }
}
