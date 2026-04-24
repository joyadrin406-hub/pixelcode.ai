"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { BackgroundGlow } from "@/components/background-glow"
import { BackButton } from "@/components/back-button"
import { Navigation } from "@/components/navigation"
import { downloadGenerationZip } from "@/lib/download/download-generation-zip"
import { getSupabaseBrowserClient } from "@/lib/supabase/browser"

type HistoryItem = {
  id: string
  project_name: string
  status: string
  created_at: string
  zip_url: string | null
}

export default function DashboardPage() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), [])
  const [items, setItems] = useState<HistoryItem[]>([])
  const [error, setError] = useState("")
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const loadHistory = async () => {
    setError("")
    const { data: sessionData } = await supabase.auth.getSession()
    const token = sessionData.session?.access_token
    if (!token) {
      setError("Please sign in to view history.")
      return
    }

    const response = await fetch("/api/history", {
      headers: { Authorization: `Bearer ${token}` },
    })
    const payload = (await response.json()) as { items?: HistoryItem[]; error?: string }
    if (!response.ok) {
      setError(payload.error ?? "Failed to load history.")
      return
    }
    setItems(payload.items ?? [])
  }

  const deleteGeneration = async (id: string) => {
    const { data: sessionData } = await supabase.auth.getSession()
    const token = sessionData.session?.access_token
    if (!token) {
      return
    }
    await fetch(`/api/history/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
    await loadHistory()
  }

  const regenerate = async (id: string) => {
    const { data: sessionData } = await supabase.auth.getSession()
    const token = sessionData.session?.access_token
    if (!token) {
      return
    }
    const response = await fetch(`/api/regenerate/${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    })
    const payload = (await response.json()) as { jobId?: string }
    if (payload.jobId) {
      window.location.href = `/result/${payload.jobId}`
    }
  }

  const handleDownload = async (id: string, isReady: boolean) => {
    if (!isReady || downloadingId) {
      return
    }
    setError("")
    setDownloadingId(id)
    try {
      const { data: sessionData } = await supabase.auth.getSession()
      const token = sessionData.session?.access_token
      if (!token) {
        setError("Please sign in to download.")
        return
      }
      await downloadGenerationZip(id, token)
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Failed to download ZIP.")
    } finally {
      setDownloadingId(null)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  return (
    <main className="relative min-h-screen bg-background">
      <BackgroundGlow color="192, 192, 192" intensity={0.15} spread="40%" showCenter showEdges showUniform />
      <Navigation />
      <section className="pt-28 pb-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-4">
            <BackButton />
          </div>
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">Generation History</h1>
            <Button asChild><Link href="/generate">Generate New</Link></Button>
          </div>
          {error && <p className="text-sm text-red-400 mb-4">{error}</p>}
          <div className="rounded-2xl border border-border/50 bg-card/60 overflow-hidden">
            <div className="grid grid-cols-5 gap-2 px-4 py-3 border-b border-border/50 text-xs text-muted-foreground">
              <div>Project Name</div>
              <div>Status</div>
              <div>Created Date</div>
              <div>Download</div>
              <div>Actions</div>
            </div>
            {items.length === 0 && <div className="px-4 py-8 text-sm text-muted-foreground">No generations yet.</div>}
            {items.map((item) => (
              <div key={item.id} className="grid grid-cols-5 gap-2 px-4 py-3 border-b border-border/30 text-sm">
                <div className="truncate">{item.project_name}</div>
                <div className="capitalize">{item.status}</div>
                <div>{new Date(item.created_at).toLocaleDateString()}</div>
                <div>
                  {item.zip_url ? (
                    <button
                      type="button"
                      className="underline text-muted-foreground hover:text-foreground"
                      onClick={() => handleDownload(item.id, true)}
                      disabled={downloadingId === item.id}
                    >
                      {downloadingId === item.id ? "Downloading..." : "Download"}
                    </button>
                  ) : (
                    <span className="text-muted-foreground">Preparing ZIP...</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => regenerate(item.id)}>Regenerate</Button>
                  <Button size="sm" variant="outline" onClick={() => deleteGeneration(item.id)}>Delete</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
