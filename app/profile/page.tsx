"use client"

import { useEffect, useMemo, useState } from "react"

import { BackgroundGlow } from "@/components/background-glow"
import { BackButton } from "@/components/back-button"
import { Navigation } from "@/components/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/browser"

export default function ProfilePage() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), [])
  const [email, setEmail] = useState("")

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? "")
    })
  }, [supabase])

  return (
    <main className="relative min-h-screen bg-background">
      <BackgroundGlow color="192, 192, 192" intensity={0.15} spread="40%" showCenter showEdges showUniform />
      <Navigation />
      <section className="pt-28 pb-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="mb-4"><BackButton /></div>
          <div className="rounded-2xl border border-border/50 bg-card/60 p-6">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold mb-3">My Profile</h1>
            <p className="text-sm text-muted-foreground">Signed in as: {email || "Unknown user"}</p>
          </div>
        </div>
      </section>
    </main>
  )
}
