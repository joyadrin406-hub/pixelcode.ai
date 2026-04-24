import { Navigation } from "@/components/navigation"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { ShowcaseSection } from "@/components/showcase-section"
import { WhySection } from "@/components/why-section"
import { CTASection } from "@/components/cta-section"
import { Footer } from "@/components/footer"
import { BackgroundGlow } from "@/components/background-glow"
import { ProminentHeader } from "@/components/prominent-header"

export default function Home() {
  return (
    <main className="relative min-h-screen bg-background">
      {/* Dynamic customizable background glow effect */}
      <BackgroundGlow 
        color="192, 192, 192"  // Silver glow (RGB values)
        intensity={0.18}       // Subtle intensity (0-1)
        spread="45%"           // Size of glow orbs
        showCenter={true}      // Center glow orb
        showEdges={true}       // Edge vignette
        showUniform={true}     // Uniform radial glow
      />
      
      <Navigation />
      
      {/* Prominent PIXELCODE header */}
      <div className="pt-20">
        <ProminentHeader 
          text="PIXELCODE"
          glowColor="192, 192, 192"
          showGlow={true}
        />
      </div>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <ShowcaseSection />
      <WhySection />
      <CTASection />
      <Footer />
    </main>
  )
}
