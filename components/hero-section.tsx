"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative flex items-center justify-center overflow-hidden pb-20 pt-8">
      {/* Grid Background */}
      <div className="absolute inset-0 grid-pattern opacity-50" />
      
      {/* Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#C0C0C0]/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#D9D9D9]/5 rounded-full blur-3xl" />
      
      {/* Floating Code Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 text-[#2A2A2A] font-mono text-xs opacity-30 animate-pulse">
          {"const project = await generate()"}
        </div>
        <div className="absolute top-40 right-20 text-[#2A2A2A] font-mono text-xs opacity-30 animate-pulse delay-100">
          {"export default function App()"}
        </div>
        <div className="absolute bottom-40 left-20 text-[#2A2A2A] font-mono text-xs opacity-30 animate-pulse delay-200">
          {"npm run build"}
        </div>
        <div className="absolute bottom-20 right-10 text-[#2A2A2A] font-mono text-xs opacity-30 animate-pulse delay-300">
          {"// Production ready"}
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/50 bg-card/50 mb-8">
          <span className="w-2 h-2 rounded-full bg-[#C0C0C0] animate-pulse" />
          <span className="text-sm text-muted-foreground">AI-Powered Development</span>
        </div>

        {/* Tagline */}
        <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-foreground mb-6 text-balance">
          Prompt. Generate.{" "}
          <span className="bg-gradient-to-r from-[#E7E7E7] via-[#C0C0C0] to-[#A8A8A8] bg-clip-text text-transparent">
            Launch.
          </span>
        </p>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed text-pretty">
          Turn ideas into production-ready software projects with AI. 
          From concept to deployment in minutes, not months.
        </p>

        {/* CTA Buttons */}
        <div className="flex items-center justify-center">
          <Button
            asChild
            size="lg"
            className="bg-foreground text-background hover:bg-foreground/90 rounded-2xl px-8 py-6 text-base font-medium group"
          >
            <Link href="/generate">
              Start Building
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        {/* Subtle Stats */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#C0C0C0]" />
            <span className="text-sm">Full-Stack Projects</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#C0C0C0]" />
            <span className="text-sm">Multiple Languages</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#C0C0C0]" />
            <span className="text-sm">Production Ready</span>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="w-6 h-10 rounded-full border-2 border-border/50 flex justify-center pt-2">
          <div className="w-1 h-2 rounded-full bg-muted-foreground/50 animate-bounce" />
        </div>
      </div>
    </section>
  )
}
