export type GenerationStatus =
  | "queued"
  | "planning"
  | "generating"
  | "packaging"
  | "completed"
  | "failed"

export type JsonObject = Record<string, unknown>

export interface GeneratedFile {
  path: string
  content: string
}

export interface PlannedProjectTree {
  files: string[]
}
