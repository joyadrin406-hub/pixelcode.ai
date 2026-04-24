import { GenerateWorkspace } from "@/components/generate-workspace"

export function ShowcaseSection() {
  return (
    <section id="showcase" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
            See It In Action
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            A glimpse into the PixelCode experience.
          </p>
        </div>

        <GenerateWorkspace />
      </div>
    </section>
  )
}
