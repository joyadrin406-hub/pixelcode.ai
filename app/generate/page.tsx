import { GenerateWorkspace } from "@/components/generate-workspace"
import { Navigation } from "@/components/navigation"
import { BackgroundGlow } from "@/components/background-glow"
import { BackButton } from "@/components/back-button"

export default function GeneratePage() {
  return (
    <main className="relative min-h-screen bg-background">
      <BackgroundGlow color="192, 192, 192" intensity={0.18} spread="45%" showCenter showEdges showUniform />
      <Navigation />
      <section className="pt-28 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <BackButton />
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Generate Project
          </h1>
          <p className="text-muted-foreground mb-8">Build a production-ready project from your prompt.</p>
          <GenerateWorkspace />
        </div>
      </section>
    </main>
  )
}
