import type { GenerationInput } from "@/lib/validators/generation"

function cleanPrompt(prompt: string) {
  return prompt.replace(/[\u0000-\u001F\u007F]/g, " ").trim()
}

function compactLines(value: string, maxLength = 2600) {
  const cleaned = cleanPrompt(value)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line, index, lines) => lines.indexOf(line) === index)
    .join("\n")
  return cleaned.slice(0, maxLength)
}

function compactFileContext(files: string[], targetPath?: string) {
  const deduped = [...new Set(files)]
  if (deduped.length <= 24) {
    return deduped
  }
  if (!targetPath) {
    return deduped.slice(0, 24)
  }
  const targetFolder = targetPath.includes("/") ? targetPath.slice(0, targetPath.lastIndexOf("/")) : ""
  const sameFolder = deduped.filter((file) => targetFolder && file.startsWith(`${targetFolder}/`) && file !== targetPath).slice(0, 8)
  const configs = deduped.filter((file) => /package\.json|tsconfig|next\.config|\.env|readme/i.test(file)).slice(0, 6)
  const sample = deduped.filter((file) => file !== targetPath && !sameFolder.includes(file) && !configs.includes(file)).slice(0, 8)
  return [...new Set([targetPath, ...sameFolder, ...configs, ...sample])].slice(0, 24)
}

const INTERNAL_SYSTEM_PROMPT = `You are a senior software architect and elite full-stack engineer.
Generate production-ready software projects.
Use clean modular architecture.
Use realistic folder structures.
No placeholder code.
No TODO comments.
Include complete working implementations.
Use best practices.
Optimize for maintainability and readability.`

export function treePlanningPrompt(input: GenerationInput) {
  return `${INTERNAL_SYSTEM_PROMPT}
Design a realistic production-ready project plan.

Project name: ${input.projectName}
Language: ${input.language}
Framework: ${input.framework}
Complexity: ${input.complexity}
Prompt: ${cleanPrompt(input.prompt)}

Return JSON only with this exact shape:
{
  "files": ["README.md", "path/to/file.ext"]
}

Rules:
- Include between 12 and 55 files.
- No binary files.
- Include package/dependency config files and scripts.
- Include source, config, linting, environment, and test files where relevant.
- Include backend folders/routes when product description implies server features.
- Include database schema/migrations when data layer is required.
- Paths must be valid relative paths.
- Do not include explanation text.`
}

export function fileContentPrompt(input: GenerationInput, filePath: string, files: string[]) {
  return `${INTERNAL_SYSTEM_PROMPT}
You are generating one file of a complete project.

Project name: ${input.projectName}
Language: ${input.language}
Framework: ${input.framework}
Complexity: ${input.complexity}
Project intent: ${compactLines(input.prompt, 1800)}

Relevant project files:
${compactFileContext(files, filePath).map((f) => `- ${f}`).join("\n")}

Target file: ${filePath}

Requirements:
- Write complete working code with correct imports and exports.
- Use modern standards, robust typing, and maintainable module structure.
- Ensure dependency usage is consistent with package configuration.
- Do not output markdown fences or commentary.

Return only raw file content.`
}

export function readmePrompt(input: GenerationInput, files: string[]) {
  return `${INTERNAL_SYSTEM_PROMPT}
Write a production-quality README.md for this generated project.

Project name: ${input.projectName}
Language: ${input.language}
Framework: ${input.framework}
Complexity: ${input.complexity}
Prompt: ${compactLines(input.prompt, 1800)}

Known file list:
${compactFileContext(files).map((f) => `- ${f}`).join("\n")}

README must include:
- Project overview
- Key features
- Tech stack
- Prerequisites
- Setup/install
- Run/build commands
- Testing instructions
- Folder structure summary
- API routes (if backend exists)
- Deployment guide
- Future improvements

Return README markdown only.`
}
