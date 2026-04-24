import { requireAuthenticatedUserFromRequest } from "@/lib/auth"
import { getEnv } from "@/lib/env"
import { fail } from "@/lib/http"
import { getSupabaseAdminClient } from "@/lib/supabase/admin"

type Params = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Params) {
  try {
    const user = await requireAuthenticatedUserFromRequest(request)
    const { id } = await params
    const supabase = getSupabaseAdminClient()
    const env = getEnv()

    const { data: generation, error: generationError } = await supabase
      .from("generations")
      .select("id, project_name, status, zip_url, user_id")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (generationError || !generation) {
      return fail("Generation not found", 404)
    }

    if (!generation.zip_url || generation.status !== "completed") {
      return fail("ZIP is not ready yet", 409)
    }

    const storagePath = `${generation.user_id}/${generation.id}.zip`
    const { data: zipBlob, error: zipError } = await supabase.storage.from(env.STORAGE_BUCKET).download(storagePath)

    if (zipError || !zipBlob) {
      return fail("ZIP file is missing. Please regenerate the project.", 404)
    }

    const fileName = `${generation.project_name || "project"}.zip`
      .replace(/[^\w\s.-]/g, "")
      .replace(/\s+/g, "-")
      .toLowerCase()

    return new Response(zipBlob, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${fileName || "project"}.zip"`,
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return fail("Unauthorized", 401)
    }
    return fail(error instanceof Error ? error.message : "Unexpected server error", 500)
  }
}
