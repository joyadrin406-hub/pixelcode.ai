"use client"

export async function downloadGenerationZip(generationId: string, accessToken: string) {
  const response = await fetch(`/api/projects/${generationId}/zip`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (!response.ok) {
    let message = "Failed to download ZIP."
    try {
      const payload = (await response.json()) as { error?: string }
      message = payload.error ?? message
    } catch {
      // Ignore JSON parsing failures and keep generic fallback.
    }
    throw new Error(message)
  }

  const blob = await response.blob()
  const blobUrl = URL.createObjectURL(blob)
  const link = document.createElement("a")
  const disposition = response.headers.get("Content-Disposition") ?? ""
  const match = disposition.match(/filename="([^"]+)"/i)
  link.href = blobUrl
  link.download = match?.[1] ?? "project.zip"
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(blobUrl)
}
