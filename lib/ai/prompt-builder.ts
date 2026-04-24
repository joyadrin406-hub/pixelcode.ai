import { getPromptTemplateById } from "@/lib/ai/templates"
import type { GenerationInput } from "@/lib/validators/generation"

const SYSTEM_PROMPT = `You are a senior software architect and elite full-stack engineer.
Generate production-ready software projects.
Use clean modular architecture.
Use realistic folder structures.
No placeholder code.
No TODO comments.
Include complete working implementations.
Use best practices.
Optimize for maintainability and readability.`

type PromptBuilderInput = {
  project_name: string
  project_type?: string
  description: string
  language: string
  framework: string
  database?: string
  authentication?: string
  styling?: string
  backend?: string
  apiStyle?: string
  deployment?: string
  stateManagement?: string
  testing?: string
  payments?: string
  notifications?: string
  adminPanel?: string
  features?: string[]
  complexity: "simple" | "moderate" | "advanced"
  ui_style?: string
  template_id?: string
}

function normalizeOptionalValue(value?: string) {
  if (!value) {
    return undefined
  }
  const trimmed = value.trim()
  if (!trimmed || trimmed.toLowerCase() === "none") {
    return undefined
  }
  return trimmed
}

const weakPromptMap: Record<string, string> = {
  "todo app":
    "Build a production-ready task management web app with authentication, project workspaces, task CRUD, due dates, priorities, filters, and responsive UI.",
  "food website":
    "Build a modern food ordering web platform with authentication, restaurant listings, shopping cart, order management, responsive UI, admin dashboard, and scalable architecture.",
  shop: "Build a complete e-commerce platform with authentication, product catalog, category filters, cart, checkout, orders, admin inventory panel, and secure backend APIs.",
}

export function rewriteWeakPrompt(value: string) {
  const normalized = value.trim().toLowerCase()
  if (weakPromptMap[normalized]) {
    return weakPromptMap[normalized]
  }
  if (value.trim().split(/\s+/).length <= 4) {
    return `Build a modern production-ready ${value.trim()} platform with authentication, role-based access, responsive UI, robust backend APIs, persistent database layer, validation, error handling, and deployment-ready architecture.`
  }
  return value
}

function complexityGuidance(complexity: "simple" | "moderate" | "advanced") {
  if (complexity === "simple") {
    return "Beginner mode: prioritize readability, straightforward patterns, and minimal abstractions."
  }
  if (complexity === "moderate") {
    return "Intermediate mode: use modular organization with reusable utilities and clear separation of concerns."
  }
  return "Advanced mode: implement scalable architecture, robust validation, error handling, and production-level code quality."
}

export function buildEnhancedPrompt(input: PromptBuilderInput) {
  const template = getPromptTemplateById(input.template_id)
  const rewrittenDescription = rewriteWeakPrompt(input.description)
  const mergedFeatures = [...new Set([...(template?.features ?? []), ...(input.features ?? [])])].filter(
    (feature) => normalizeOptionalValue(feature) !== undefined,
  )
  const optionalSelections = [
    ["Authentication", normalizeOptionalValue(input.authentication)],
    ["Styling", normalizeOptionalValue(input.styling)],
    ["Backend", normalizeOptionalValue(input.backend)],
    ["API", normalizeOptionalValue(input.apiStyle)],
    ["Deployment", normalizeOptionalValue(input.deployment)],
    ["State management", normalizeOptionalValue(input.stateManagement)],
    ["Testing", normalizeOptionalValue(input.testing)],
    ["Payments", normalizeOptionalValue(input.payments)],
    ["Notifications", normalizeOptionalValue(input.notifications)],
    ["Admin panel", normalizeOptionalValue(input.adminPanel)],
  ].filter((selection): selection is [string, string] => Boolean(selection[1]))

  return `${SYSTEM_PROMPT}

Project specification:
- Project name: ${input.project_name}
- Project type: ${input.project_type ?? template?.projectType ?? "Web Application"}
- Product description: ${rewrittenDescription || template?.description || "Build a complete software project."}
- Language: ${input.language || template?.language || "TypeScript"}
- Framework: ${input.framework || template?.framework || "Next.js"}
- Database: ${normalizeOptionalValue(input.database) || template?.database || "None"}
- UI style: ${input.ui_style || template?.uiStyle || "Modern premium dark UI"}
- Complexity: ${input.complexity}

Required features:
${mergedFeatures.length > 0 ? mergedFeatures.map((feature) => `- ${feature}`).join("\n") : "- Authentication\n- Responsive UI\n- Basic dashboard"}

Optional stack selections:
${optionalSelections.length > 0 ? optionalSelections.map(([label, value]) => `- ${label}: ${value}`).join("\n") : "- None"}

Engineering requirements:
- Use modern project structure and clear module boundaries.
- Include complete dependency/config files.
- Include robust validation, error handling, and typed contracts.
- Ensure all imports resolve and code can run after installation.
- Add meaningful scripts in package configuration.
- Include tests where practical for core logic.
- Avoid pseudo code and incomplete snippets.
- ${complexityGuidance(input.complexity)}
`
}

export function mapGenerationInputToPromptBuilder(input: GenerationInput): PromptBuilderInput {
  return {
    project_name: input.projectName,
    project_type: input.projectType,
    description: input.description ?? input.prompt,
    language: input.language,
    framework: input.framework,
    database: input.database,
    authentication: input.authentication,
    styling: input.styling,
    backend: input.backend,
    apiStyle: input.apiStyle,
    deployment: input.deployment,
    stateManagement: input.stateManagement,
    testing: input.testing,
    payments: input.payments,
    notifications: input.notifications,
    adminPanel: input.adminPanel,
    features: input.features,
    complexity: input.complexity,
    ui_style: input.uiStyle,
    template_id: input.templateId,
  }
}
