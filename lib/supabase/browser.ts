import { createBrowserClient } from "@supabase/ssr"

import { getPublicEnv } from "@/lib/env"

export function getSupabaseBrowserClient() {
  const env = getPublicEnv()
  const url = env.NEXT_PUBLIC_SUPABASE_URL || "https://example.supabase.co"
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "public-anon-key"
  return createBrowserClient(url, anonKey)
}
