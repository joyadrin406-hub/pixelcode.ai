import { Card, CardContent } from "@/components/ui/card"
import { Timer, Code2, Package, Users } from "lucide-react"

const benefits = [
  {
    icon: Timer,
    title: "Faster Development",
    description: "Skip the tedious setup and boilerplate. Jump straight into building features that matter.",
  },
  {
    icon: Code2,
    title: "Clean Code Output",
    description: "Industry-standard code quality with proper structure, comments, and best practices baked in.",
  },
  {
    icon: Package,
    title: "Production Ready Structure",
    description: "Every project follows proven architectural patterns designed for scalability and maintenance.",
  },
  {
    icon: Users,
    title: "Built for Developers",
    description: "Made by developers, for developers. We understand what you need to ship great software.",
  },
]

export function WhySection() {
  return (
    <section className="relative py-24 sm:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
            Why PixelCode
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Built for speed, quality, and developer experience.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {benefits.map((benefit, index) => (
            <Card 
              key={index}
              className="bg-card/50 border-border/50 rounded-2xl hover:border-[#C0C0C0]/30 transition-all duration-300 group"
            >
              <CardContent className="p-8 flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center group-hover:bg-[#C0C0C0]/10 transition-colors">
                    <benefit.icon className="h-7 w-7 text-[#C0C0C0]" />
                  </div>
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
