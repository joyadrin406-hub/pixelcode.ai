"use client"

import Link from "next/link"
import { useMemo, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"
import { getSupabaseBrowserClient } from "@/lib/supabase/browser"
import { UserMenu } from "@/components/user-menu"

export function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isAuthed, setIsAuthed] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [userAvatar, setUserAvatar] = useState<string | null>(null)
  const supabase = useMemo(() => getSupabaseBrowserClient(), [])

  const navLinks = [
    { href: "/#features", label: "Features" },
    { href: "/generate", label: "Generate" },
    { href: "/dashboard", label: "Dashboard" },
  ]

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        const session = data.session
        setIsAuthed(Boolean(session))
        setUserEmail(session?.user?.email ?? null)
        setUserAvatar((session?.user?.user_metadata?.avatar_url as string | undefined) ?? null)
      }
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthed(Boolean(session))
      setUserEmail(session?.user?.email ?? null)
      setUserAvatar((session?.user?.user_metadata?.avatar_url as string | undefined) ?? null)
    })
    return () => {
      mounted = false
      data.subscription.unsubscribe()
    }
  }, [supabase])

  const signOut = async () => {
    await supabase.auth.signOut()
    setIsAuthed(false)
    setUserEmail(null)
    setUserAvatar(null)
    setMobileMenuOpen(false)
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#C0C0C0] to-[#808080] flex items-center justify-center">
                <span className="font-[family-name:var(--font-display)] text-sm font-bold text-[#0A0A0A]">P</span>
              </div>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold text-foreground tracking-tight">
                PixelCode
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthed ? (
              <>
                <Button asChild className="bg-foreground text-background hover:bg-foreground/90 rounded-xl px-6">
                  <Link href="/generate">Generate</Link>
                </Button>
                <UserMenu email={userEmail} avatarUrl={userAvatar} onLogout={signOut} />
              </>
            ) : (
              <>
                <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground">
                  <Link href="/sign-in">Sign In</Link>
                </Button>
                <Button asChild className="bg-foreground text-background hover:bg-foreground/90 rounded-xl px-6">
                  <Link href="/generate">Generate</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-border/50">
          <div className="px-4 py-4 space-y-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-border/50 space-y-2">
              {isAuthed ? (
                <>
                  <Button asChild variant="ghost" className="w-full justify-start text-muted-foreground">
                    <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      Dashboard
                    </Link>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={signOut}>
                    Logout
                  </Button>
                  <Button asChild className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-xl">
                    <Link href="/generate" onClick={() => setMobileMenuOpen(false)}>
                      Generate
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="ghost" className="w-full justify-start text-muted-foreground">
                    <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)}>
                      Sign In
                    </Link>
                  </Button>
                  <Button asChild className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-xl">
                    <Link href="/generate" onClick={() => setMobileMenuOpen(false)}>
                      Generate
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
