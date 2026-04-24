type QualityInput = {
  prompt: string
  language?: string
  framework?: string
  features?: string[]
}

export type PromptQualityResult = {
  score: number
  reasoning: string[]
  shouldRewrite: boolean
}

export function scorePromptQuality(input: QualityInput): PromptQualityResult {
  const reasoning: string[] = []
  let score = 0

  const prompt = input.prompt.trim()
  const wordCount = prompt.split(/\s+/).filter(Boolean).length

  if (wordCount >= 25) {
    score += 25
  } else if (wordCount >= 12) {
    score += 15
    reasoning.push("Prompt could include more specific requirements.")
  } else {
    score += 5
    reasoning.push("Prompt is too short for reliable generation quality.")
  }

  const claritySignals = ["authentication", "dashboard", "api", "database", "responsive", "role", "payment", "deployment"]
  const clarityHits = claritySignals.filter((token) => prompt.toLowerCase().includes(token)).length
  score += Math.min(20, clarityHits * 4)
  if (clarityHits < 2) {
    reasoning.push("Prompt lacks explicit architecture or feature constraints.")
  }

  if ((input.features?.length ?? 0) >= 4) {
    score += 20
  } else if ((input.features?.length ?? 0) >= 2) {
    score += 12
    reasoning.push("Adding more concrete features will improve output quality.")
  } else {
    score += 4
    reasoning.push("Feature list is sparse.")
  }

  if (input.language && input.framework) {
    score += 20
  } else if (input.language || input.framework) {
    score += 10
    reasoning.push("Specify both language and framework for stronger results.")
  } else {
    reasoning.push("No stack selection detected.")
  }

  const hasTechnicalDetail = /(crud|api|jwt|oauth|orm|queue|cache|testing|ci\/cd|docker|websocket)/i.test(prompt)
  if (hasTechnicalDetail) {
    score += 15
  } else {
    reasoning.push("Prompt could include technical implementation expectations.")
  }

  const finalScore = Math.max(0, Math.min(100, score))
  return {
    score: finalScore,
    reasoning,
    shouldRewrite: finalScore < 65,
  }
}
