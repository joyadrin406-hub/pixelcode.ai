import { z } from "zod"

import type { PlannedProjectTree } from "@/lib/types"

const treeSchema = z.object({
  files: z.array(z.string().min(1)).min(1).max(120),
})

function extractJson(raw: string) {
  const first = raw.indexOf("{")
  const last = raw.lastIndexOf("}")
  if (first === -1 || last === -1 || last <= first) {
    return raw
  }
  return raw.slice(first, last + 1)
}

export function parseProjectTree(raw: string): PlannedProjectTree {
  const candidate = extractJson(raw)
  const parsed = JSON.parse(candidate)
  const validated = treeSchema.parse(parsed)
  return {
    files: [...new Set(validated.files)].filter((path) => !path.startsWith("/") && !path.includes("..")),
  }
}
