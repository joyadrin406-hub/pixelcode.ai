import { getEnv } from "@/lib/env"

type ProviderName = "gemini" | "groq"

type GenerateRequest = {
  prompt: string
  temperature?: number
  maxTokens?: number
  timeoutMs?: number
  taskType?: "planning" | "file" | "readme"
  estimatedFileCount?: number
  onStatus?: (message: string) => Promise<void> | void
}

type ProviderCandidate = {
  provider: ProviderName
  key: string
  keyLabel: string
  model: string
}

type CandidateHealth = {
  cooldownUntil: number
}

type ProviderFailure = {
  provider: ProviderName
  keyLabel: string
  model: string
  status?: number
  retryAfterSec?: number
  latencyMs: number
  message: string
}

export type ProviderGenerationResult = {
  text: string
  providerUsed: ProviderName
  modelUsed: string
  keyLabel: string
  latencyMs: number
  fallbackCount: number
}

const GEMINI_MODEL = "gemini-2.0-flash"
const GROQ_MODEL = "llama-3.3-70b-versatile"
const COOLDOWN_MS = 60 * 1000
const DEFAULT_TIMEOUT_MS = 25_000
const MAX_TEMP_RETRIES = 2

export class ProviderOrchestrationError extends Error {
  attemptedProviders: string[]
  failures: string[]
  recommendation: string

  constructor(failures: ProviderFailure[]) {
    const attemptedProviders = failures.map((item) => item.keyLabel)
    const messages = failures.map(
      (item) =>
        `${item.keyLabel} (${item.latencyMs}ms): ${item.message}${item.status ? ` [${item.status}]` : ""}${item.retryAfterSec ? ` retry-after=${item.retryAfterSec}s` : ""}`,
    )
    super("All AI providers failed")
    this.name = "ProviderOrchestrationError"
    this.attemptedProviders = attemptedProviders
    this.failures = messages
    this.recommendation =
      failures.some((item) => item.status === 429)
        ? "Retry in 20 seconds or reduce prompt size."
        : "Retry in a few seconds. If this persists, reduce prompt size."
  }
}

class ProviderManager {
  private readonly health = new Map<string, CandidateHealth>()

  private getCandidates(): ProviderCandidate[] {
    const env = getEnv()
    return [
      { provider: "gemini", key: env.GEMINI_API_KEY_1, keyLabel: "gemini_key_1", model: GEMINI_MODEL },
      { provider: "groq", key: env.GROQ_API_KEY_1, keyLabel: "groq_key_1", model: GROQ_MODEL },
      { provider: "gemini", key: env.GEMINI_API_KEY_2, keyLabel: "gemini_key_2", model: GEMINI_MODEL },
      { provider: "groq", key: env.GROQ_API_KEY_2, keyLabel: "groq_key_2", model: GROQ_MODEL },
    ]
  }

  private isInCooldown(candidate: ProviderCandidate, now: number) {
    const entry = this.health.get(candidate.keyLabel)
    return Boolean(entry && entry.cooldownUntil > now)
  }

  private markFailure(candidate: ProviderCandidate, retryAfterSec?: number) {
    const cooldown = retryAfterSec && retryAfterSec > 0 ? retryAfterSec * 1000 : COOLDOWN_MS
    this.health.set(candidate.keyLabel, {
      cooldownUntil: Date.now() + cooldown,
    })
  }

  private markSuccess(candidate: ProviderCandidate) {
    this.health.set(candidate.keyLabel, {
      cooldownUntil: 0,
    })
  }

  private shouldFailOver(status?: number, errorText?: string) {
    if (!status) {
      return true
    }
    if (status === 408 || status === 409 || status === 429) {
      return true
    }
    if (status >= 500) {
      return true
    }
    const lower = (errorText ?? "").toLowerCase()
    return lower.includes("quota") || lower.includes("rate limit") || lower.includes("temporar")
  }

  private parseRetryAfter(response: Response): number | undefined {
    const header = response.headers.get("retry-after")
    if (!header) {
      return undefined
    }
    const seconds = Number.parseInt(header, 10)
    if (Number.isFinite(seconds) && seconds > 0) {
      return seconds
    }
    return undefined
  }

  private async reportStatus(input: GenerateRequest, message: string) {
    if (input.onStatus) {
      await input.onStatus(message)
    }
  }

  private getPromptBudget(input: GenerateRequest) {
    const compactPrompt = input.prompt
      .replace(/\r/g, "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .filter((line, index, lines) => lines.indexOf(line) === index)
      .join("\n")

    const isLarge = (input.estimatedFileCount ?? 0) > 24 || compactPrompt.length > 6000
    return {
      prompt: compactPrompt,
      maxTokens: Math.min(input.maxTokens ?? (isLarge ? 2600 : 1800), isLarge ? 2600 : 2000),
    }
  }

  private async callGemini(candidate: ProviderCandidate, input: GenerateRequest): Promise<string> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${candidate.model}:generateContent?key=${candidate.key}`
    const budget = this.getPromptBudget(input)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), input.timeoutMs ?? DEFAULT_TIMEOUT_MS)
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationConfig: {
            temperature: input.temperature ?? 0.2,
            maxOutputTokens: budget.maxTokens,
          },
          contents: [{ parts: [{ text: budget.prompt }] }],
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errorText = await response.text()
        const retryAfter = this.parseRetryAfter(response)
        const retryable = this.shouldFailOver(response.status, errorText)
        throw new Error(
          JSON.stringify({
            status: response.status,
            retryAfterSec: retryAfter,
            retryable,
            message: `Gemini failed ${response.status}: ${errorText}`,
          }),
        )
      }

      const json = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      }
      const text = json.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? ""
      if (!text.trim()) {
        throw new Error("Gemini returned empty output")
      }
      return text
    } finally {
      clearTimeout(timeout)
    }
  }

  private async callGroq(candidate: ProviderCandidate, input: GenerateRequest): Promise<string> {
    const budget = this.getPromptBudget(input)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), input.timeoutMs ?? DEFAULT_TIMEOUT_MS)
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${candidate.key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: candidate.model,
          messages: [{ role: "user", content: budget.prompt }],
          temperature: input.temperature ?? 0.2,
          max_tokens: budget.maxTokens,
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errorText = await response.text()
        const retryAfter = this.parseRetryAfter(response)
        const retryable = this.shouldFailOver(response.status, errorText)
        throw new Error(
          JSON.stringify({
            status: response.status,
            retryAfterSec: retryAfter,
            retryable,
            message: `Groq failed ${response.status}: ${errorText}`,
          }),
        )
      }

      const json = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>
      }
      const text = json.choices?.[0]?.message?.content ?? ""
      if (!text.trim()) {
        throw new Error("Groq returned empty output")
      }
      return text
    } finally {
      clearTimeout(timeout)
    }
  }

  private unpackError(raw: unknown): { status?: number; retryAfterSec?: number; retryable: boolean; message: string } {
    if (!(raw instanceof Error)) {
      return { retryable: true, message: "Provider failure" }
    }
    try {
      const parsed = JSON.parse(raw.message) as {
        status?: number
        retryAfterSec?: number
        retryable?: boolean
        message?: string
      }
      return {
        status: parsed.status,
        retryAfterSec: parsed.retryAfterSec,
        retryable: parsed.retryable ?? true,
        message: parsed.message ?? raw.message,
      }
    } catch {
      const lower = raw.message.toLowerCase()
      return {
        retryable: lower.includes("timeout") || lower.includes("rate") || lower.includes("tempor"),
        message: raw.message,
      }
    }
  }

  private async waitBeforeRetry(ms: number) {
    await new Promise((resolve) => setTimeout(resolve, ms))
  }

  async generateText(input: GenerateRequest): Promise<ProviderGenerationResult> {
    const ordered = this.getCandidates()
    const now = Date.now()

    const active = ordered.filter((candidate) => !this.isInCooldown(candidate, now))
    const candidates = active.length > 0 ? active : ordered
    const failures: ProviderFailure[] = []

    for (let attempt = 0; attempt < candidates.length; attempt += 1) {
      const candidate = candidates[attempt]
      const start = performance.now()
      await this.reportStatus(
        input,
        `Trying ${candidate.provider === "gemini" ? "Gemini" : "Groq"} ${candidate.keyLabel.endsWith("_1") ? "Key 1" : "Key 2"}...`,
      )
      if (attempt > 0) {
        await this.reportStatus(
          input,
          `Switching to ${candidate.provider === "gemini" ? "Gemini" : "Groq"} ${
            candidate.keyLabel.endsWith("_1") ? "Key 1" : "Key 2"
          }...`,
        )
      }
      try {
        let text = ""
        let retries = 0
        while (retries <= MAX_TEMP_RETRIES) {
          try {
            text =
              candidate.provider === "gemini"
                ? await this.callGemini(candidate, input)
                : await this.callGroq(candidate, input)
            break
          } catch (innerError) {
            const parsed = this.unpackError(innerError)
            if (!parsed.retryable || retries >= MAX_TEMP_RETRIES) {
              throw innerError
            }
            retries += 1
            await this.reportStatus(input, "Retrying provider...")
            const waitMs = parsed.retryAfterSec ? parsed.retryAfterSec * 1000 : 500 * 2 ** retries
            await this.waitBeforeRetry(waitMs)
          }
        }

        this.markSuccess(candidate)
        const latencyMs = Math.round(performance.now() - start)
        console.info("[pixelcode:ai:success]", {
          provider: candidate.provider,
          keyLabel: candidate.keyLabel,
          model: candidate.model,
          latencyMs,
          fallbackCount: attempt,
        })
        return {
          text,
          providerUsed: candidate.provider,
          modelUsed: candidate.model,
          keyLabel: candidate.keyLabel,
          latencyMs,
          fallbackCount: attempt,
        }
      } catch (error) {
        const parsed = this.unpackError(error)
        this.markFailure(candidate, parsed.retryAfterSec)
        const latencyMs = Math.round(performance.now() - start)
        const message = parsed.message
        console.warn("[pixelcode:ai:failure]", {
          provider: candidate.provider,
          keyLabel: candidate.keyLabel,
          model: candidate.model,
          latencyMs,
          error: message,
        })
        failures.push({
          provider: candidate.provider,
          keyLabel: candidate.keyLabel,
          model: candidate.model,
          status: parsed.status,
          retryAfterSec: parsed.retryAfterSec,
          latencyMs,
          message,
        })
      }
    }

    throw new ProviderOrchestrationError(failures)
  }
}

const manager = new ProviderManager()

export async function generateTextWithProviderManager(input: GenerateRequest) {
  return manager.generateText(input)
}
