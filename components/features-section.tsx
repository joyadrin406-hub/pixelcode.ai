import { Card, CardContent } from "@/components/ui/card"
import { 
  Layers, 
  Globe, 
  FileText, 
  Download, 
  GitBranch, 
  Zap 
} from "lucide-react"

const features = [
  {
    icon: Layers,
    title: "Full Project Generation",
    description: "Generate complete project structures with all necessary files, configurations, and boilerplate code.",
  },
  {
    icon: Globe,
    title: "Multi-Language Support",
    description: "Build in any language or framework. From React to Python, Next.js to Go, we support it all.",
  },
  {
    icon: FileText,
    title: "README + Documentation",
    description: "Every project comes with professional documentation, setup guides, and API references.",
  },
  {
    icon: Download,
    title: "ZIP Export",
    description: "Download your entire project as a ready-to-use ZIP file. No setup, no hassle.",
  },
  {
    icon: GitBranch,
    title: "Smart Architecture Planning",
    description: "AI-driven architecture decisions ensure scalable, maintainable code structure.",
  },
  {
    icon: Zap,
    title: "Fast AI Workflow",
    description: "Optimized generation pipeline delivers your project in seconds, not hours.",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
            Everything You Need to Ship
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Powerful features designed for developers who want to move fast without compromising quality.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index}
              className="bg-card/50 border-border/50 rounded-2xl hover:border-[#C0C0C0]/30 transition-all duration-300 hover:glow-silver group"
            >
              <CardContent className="p-8">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-6 group-hover:bg-[#C0C0C0]/10 transition-colors">
                  <feature.icon className="h-6 w-6 text-[#C0C0C0]" />
                </div>
                <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground mb-3">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
