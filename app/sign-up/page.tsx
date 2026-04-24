"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/navigation"
import { BackgroundGlow } from "@/components/background-glow"
import { BackButton } from "@/components/back-button"
import { getSupabaseBrowserClient } from "@/lib/supabase/browser"

export default function SignUpPage() {
  const router = useRouter()
  const supabase = useMemo(() => getSupabaseBrowserClient(), [])
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const signUp = async () => {
    setLoading(true)
    setError("")
    const { error: signUpError } = await supabase.auth.signUp({ email, password })
    setLoading(false)
    if (signUpError) {
      setError(signUpError.message)
      return
    }
    router.push("/dashboard")
  }

  return (
    <main className="relative min-h-screen bg-background">
      <BackgroundGlow color="192, 192, 192" intensity={0.15} spread="40%" showCenter showEdges showUniform />
      <Navigation />
      <section className="pt-28">
        <div className="mx-auto max-w-md px-4">
          <div className="mb-4">
            <BackButton />
          </div>
          <div className="rounded-2xl border border-border/50 bg-card/60 p-6 space-y-4">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">Create Account</h1>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" />
            <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" />
            <Button className="w-full" onClick={signUp} disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </Button>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <p className="text-xs text-muted-foreground">
              Already have an account? <Link href="/sign-in" className="underline">Sign in</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
