"use client"

import { CSSProperties } from "react"

interface BackgroundGlowProps {
  /** RGB color values (e.g., "192, 192, 192" for silver) */
  color?: string
  /** Opacity/intensity of the glow (0-1) */
  intensity?: number
  /** Size of glow orbs (CSS value like "40%" or "600px") */
  spread?: string
  /** Show center glow orb */
  showCenter?: boolean
  /** Show edge vignette glow */
  showEdges?: boolean
  /** Show uniform radial glow */
  showUniform?: boolean
}

export function BackgroundGlow({
  color = "192, 192, 192",
  intensity = 0.18,
  spread = "45%",
  showCenter = true,
  showEdges = true,
  showUniform = true,
}: BackgroundGlowProps) {
  const glowStyles = {
    "--glow-color": color,
    "--glow-intensity": intensity,
    "--glow-spread": spread,
  } as CSSProperties

  return (
    <>
      {/* Main glow orbs (top-right and bottom-left) */}
      <div 
        className="background-glow" 
        style={glowStyles}
        aria-hidden="true"
      >
        {showUniform && <div className="glow-uniform" />}
        {showCenter && <div className="glow-center" />}
      </div>
      
      {/* Edge vignette glow */}
      {showEdges && (
        <div 
          className="edge-glow" 
          style={glowStyles}
          aria-hidden="true"
        />
      )}
    </>
  )
}
