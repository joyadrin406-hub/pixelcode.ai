import { z } from "zod"

const safeText = z
  .string()
  .transform((value) => value.replace(/[\u0000-\u001F\u007F]/g, " ").trim())

export const generationInputSchema = z.object({
  projectName: safeText.pipe(z.string().min(3).max(80)),
  prompt: safeText.pipe(z.string().min(3).max(4000)),
  language: safeText.pipe(z.string().min(2).max(30)),
  framework: safeText.pipe(z.string().min(2).max(50)),
  complexity: z.enum(["simple", "moderate", "advanced"]),
  projectType: safeText.pipe(z.string().min(2).max(60)).optional(),
  description: safeText.pipe(z.string().min(5).max(4000)).optional(),
  database: safeText.pipe(z.string().min(2).max(30)).optional(),
  authentication: safeText.pipe(z.string().min(2).max(40)).optional(),
  styling: safeText.pipe(z.string().min(2).max(40)).optional(),
  backend: safeText.pipe(z.string().min(2).max(40)).optional(),
  apiStyle: safeText.pipe(z.string().min(2).max(40)).optional(),
  deployment: safeText.pipe(z.string().min(2).max(40)).optional(),
  stateManagement: safeText.pipe(z.string().min(2).max(40)).optional(),
  testing: safeText.pipe(z.string().min(2).max(40)).optional(),
  payments: safeText.pipe(z.string().min(2).max(40)).optional(),
  notifications: safeText.pipe(z.string().min(2).max(40)).optional(),
  adminPanel: safeText.pipe(z.string().min(2).max(40)).optional(),
  features: z.array(safeText.pipe(z.string().min(2).max(60))).max(20).optional(),
  uiStyle: safeText.pipe(z.string().min(2).max(60)).optional(),
  templateId: safeText.pipe(z.string().min(2).max(60)).optional(),
})

export type GenerationInput = z.infer<typeof generationInputSchema>
