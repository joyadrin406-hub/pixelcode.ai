import JSZip from "jszip"

import type { GeneratedFile } from "@/lib/types"

export async function createProjectZipBuffer(files: GeneratedFile[]) {
  const zip = new JSZip()
  for (const file of files) {
    zip.file(file.path, file.content)
  }
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" })
}
