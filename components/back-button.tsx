"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

export function BackButton() {
  const router = useRouter()
  return (
    <Button
      variant="outline"
      size="icon"
      className="rounded-full border-border/50 bg-card/60"
      onClick={() => router.back()}
      aria-label="Go back"
    >
      <ArrowLeft className="h-4 w-4" />
    </Button>
  )
}
