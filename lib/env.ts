import { z } from "zod"

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().default(""),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().default(""),
})

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  GEMINI_API_KEY_1: z.string().min(1),
  GEMINI_API_KEY_2: z.string().min(1),
  GROQ_API_KEY_1: z.string().min(1),
  GROQ_API_KEY_2: z.string().min(1),
  STORAGE_BUCKET: z.string().min(1).default("projects"),
  INTERNAL_WEBHOOK_SECRET: z.string().min(16).optional(),
})

type ServerEnv = z.infer<typeof serverEnvSchema>
type PublicEnv = z.infer<typeof publicEnvSchema>
let cachedEnv: ServerEnv | null = null
let cachedPublicEnv: PublicEnv | null = null

export function getPublicEnv(): PublicEnv {
  if (cachedPublicEnv) {
    return cachedPublicEnv
  }
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  })
  if (!parsed.success) {
    cachedPublicEnv = {
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
    }
    return cachedPublicEnv
  }
  cachedPublicEnv = parsed.data
  return cachedPublicEnv
}

export function getEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv
  }

  const parsed = serverEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    GEMINI_API_KEY_1: process.env.GEMINI_API_KEY_1,
    GEMINI_API_KEY_2: process.env.GEMINI_API_KEY_2,
    GROQ_API_KEY_1: process.env.GROQ_API_KEY_1,
    GROQ_API_KEY_2: process.env.GROQ_API_KEY_2,
    STORAGE_BUCKET: process.env.STORAGE_BUCKET,
    INTERNAL_WEBHOOK_SECRET: process.env.INTERNAL_WEBHOOK_SECRET,
  })

  if (!parsed.success) {
    throw new Error(`Invalid environment variables: ${parsed.error.message}`)
  }

  cachedEnv = parsed.data
  return cachedEnv
}
