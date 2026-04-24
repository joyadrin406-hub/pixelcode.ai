"use client"

import { useState } from "react"

import { BackgroundGlow } from "@/components/background-glow"
import { BackButton } from "@/components/back-button"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)

  return (
    <main className="relative min-h-screen bg-background">
      <BackgroundGlow color="192, 192, 192" intensity={0.15} spread="40%" showCenter showEdges showUniform />
      <Navigation />
      <section className="pt-28 pb-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="mb-4"><BackButton /></div>
          <div className="rounded-2xl border border-border/50 bg-card/60 p-6 space-y-4">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">Settings</h1>
            <p className="text-sm text-muted-foreground">Manage your account preferences.</p>
            <Button onClick={() => setSaved(true)}>Save Preferences</Button>
            {saved && <p className="text-xs text-muted-foreground">Preferences saved.</p>}
          </div>
        </div>
      </section>
    </main>
  )
}
