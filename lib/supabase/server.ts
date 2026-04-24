import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

import { getEnv } from "@/lib/env"

export async function getSupabaseServerClient() {
  const cookieStore = await cookies()
  const env = getEnv()

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set() {
          // Route handlers do not need to set auth cookies in this backend flow.
        },
        remove() {
          // Route handlers do not need to clear auth cookies in this backend flow.
        },
      },
    },
  )
}
