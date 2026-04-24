import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles } from "lucide-react"

export function CTASection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 grid-pattern opacity-30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-[#C0C0C0]/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/2 right-1/4 w-64 h-64 bg-[#D9D9D9]/5 rounded-full blur-3xl" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/50 bg-card/50 mb-8">
          <Sparkles className="h-4 w-4 text-[#C0C0C0]" />
          <span className="text-sm text-muted-foreground">Ready to transform your workflow?</span>
        </div>

        {/* Heading */}
        <h2 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
          Build your next project{" "}
          <span className="bg-gradient-to-r from-[#E7E7E7] via-[#C0C0C0] to-[#A8A8A8] bg-clip-text text-transparent">
            with AI
          </span>
        </h2>

        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed text-pretty">
          Join developers who are shipping faster and building better software with PixelCode.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            asChild
            size="lg"
            className="bg-foreground text-background hover:bg-foreground/90 rounded-2xl px-8 py-6 text-base font-medium group"
          >
            <Link href="/sign-up">
              Start Free
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-border/50 bg-transparent hover:bg-card/50 text-foreground rounded-2xl px-8 py-6 text-base font-medium"
          >
            <Link href="/generate">Generate Now</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
