import { MessageSquare, Cpu, Rocket } from "lucide-react"

const steps = [
  {
    number: "01",
    icon: MessageSquare,
    title: "Prompt your idea",
    description: "Describe your project in natural language. Be as detailed or as simple as you want.",
  },
  {
    number: "02",
    icon: Cpu,
    title: "Generate full project",
    description: "Our AI analyzes your prompt and builds a complete, production-ready codebase.",
  },
  {
    number: "03",
    icon: Rocket,
    title: "Launch instantly",
    description: "Download your project and deploy. Everything is ready to go from day one.",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
            How It Works
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Three simple steps from idea to production.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Connection Line - Desktop */}
          <div className="hidden lg:block absolute top-24 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {steps.map((step, index) => (
              <div key={index} className="relative text-center group">
                {/* Step Number */}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-card border border-border/50 mb-6 group-hover:border-[#C0C0C0]/50 transition-colors">
                  <step.icon className="h-7 w-7 text-[#C0C0C0]" />
                </div>

                {/* Step Badge */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full">
                  <span className="font-[family-name:var(--font-display)] text-xs font-bold text-[#C0C0C0] bg-card px-3 py-1 rounded-full border border-border/50">
                    {step.number}
                  </span>
                </div>

                <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  {step.description}
                </p>

                {/* Arrow indicator - Mobile */}
                {index < steps.length - 1 && (
                  <div className="lg:hidden flex justify-center my-6">
                    <div className="w-px h-8 bg-border" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
