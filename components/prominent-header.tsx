"use client"

import { CSSProperties } from "react"

interface ProminentHeaderProps {
  /** Header text to display */
  text?: string
  /** RGB color for glow effect */
  glowColor?: string
  /** Show animated glow behind text */
  showGlow?: boolean
}

export function ProminentHeader({
  text = "PIXELCODE",
  glowColor = "192, 192, 192",
  showGlow = true,
}: ProminentHeaderProps) {
  const glowStyles = {
    "--glow-color": glowColor,
  } as CSSProperties

  return (
    <header 
      className="relative flex items-center justify-center py-8 sm:py-12 lg:py-16"
      style={glowStyles}
    >
      {/* Background glow for header */}
      {showGlow && (
        <div 
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <div 
            className="w-[80%] h-[200%] rounded-full opacity-30 blur-3xl"
            style={{
              background: `radial-gradient(ellipse at center, rgba(${glowColor}, 0.4) 0%, rgba(${glowColor}, 0.1) 40%, transparent 70%)`,
            }}
          />
        </div>
      )}
      
      {/* Main header text */}
      <h1 className="relative z-10 font-[family-name:var(--font-display)] text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tighter">
        <span 
          className="inline-block bg-gradient-to-b from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent header-glow-text"
          style={{
            textShadow: `
              0 0 30px rgba(${glowColor}, 0.4),
              0 0 60px rgba(${glowColor}, 0.2),
              0 0 90px rgba(${glowColor}, 0.1)
            `,
          }}
        >
          {text}
        </span>
      </h1>
      
      {/* Decorative line beneath */}
      <div 
        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-32 sm:w-48 md:w-64"
        style={{
          background: `linear-gradient(90deg, transparent, rgba(${glowColor}, 0.5), transparent)`,
        }}
        aria-hidden="true"
      />
    </header>
  )
}
