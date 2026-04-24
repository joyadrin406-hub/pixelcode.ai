"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { getSupabaseBrowserClient } from "@/lib/supabase/browser"
import { ChevronRight, Folder, FileCode } from "lucide-react"

const templateOptions = [
  { id: "saas-dashboard", label: "SaaS Dashboard" },
  { id: "ecommerce-store", label: "E-commerce Store" },
  { id: "portfolio-website", label: "Portfolio Website" },
  { id: "chat-application", label: "Chat Application" },
  { id: "school-management", label: "School Management System" },
  { id: "ai-resume-analyzer", label: "AI Resume Analyzer" },
  { id: "hospital-management", label: "Hospital Management System" },
  { id: "food-delivery", label: "Food Delivery App" },
  { id: "job-portal", label: "Job Portal" },
  { id: "expense-tracker", label: "Expense Tracker" },
]

const featureOptions = ["Authentication", "Dashboard", "Payments", "Admin Panel", "API", "Notifications"]
const noneOption = { value: "None", label: "None" }
const authOptions = ["JWT", "NextAuth", "Clerk"]
const stylingOptions = ["Tailwind CSS", "Shadcn UI", "CSS Modules"]
const backendOptions = ["Node.js", "Serverless", "FastAPI"]
const apiOptions = ["REST", "GraphQL", "tRPC"]
const deploymentOptions = ["Vercel", "Netlify", "Docker"]
const stateOptions = ["Redux Toolkit", "Zustand", "React Query"]
const testingOptions = ["Jest", "Vitest", "Playwright"]
const paymentOptions = ["Stripe", "Razorpay", "PayPal"]
const notificationOptions = ["Email", "Web Push", "In-app"]
const adminPanelOptions = ["Built-in", "Role-based Dashboard", "Custom CMS"]

const fileTree = [
  { name: "src", type: "folder", indent: 0 },
  { name: "components", type: "folder", indent: 1 },
  { name: "app", type: "folder", indent: 1 },
  { name: "package.json", type: "file", indent: 0 },
  { name: "README.md", type: "file", indent: 0 },
]

export function GenerateWorkspace() {
  const router = useRouter()
  const supabase = useMemo(() => getSupabaseBrowserClient(), [])

  const [projectName, setProjectName] = useState("PixelCode Project")
  const [prompt, setPrompt] = useState(
    "Build a modern SaaS dashboard with authentication, responsive analytics modules, and role-based access.",
  )
  const [projectType, setProjectType] = useState("SaaS")
  const [uiStyle, setUiStyle] = useState("Premium dark silver")
  const [language, setLanguage] = useState("TypeScript")
  const [framework, setFramework] = useState("Next.js")
  const [complexity, setComplexity] = useState("advanced")
  const [templateId, setTemplateId] = useState("saas-dashboard")
  const [database, setDatabase] = useState("None")
  const [authentication, setAuthentication] = useState("None")
  const [styling, setStyling] = useState("None")
  const [backend, setBackend] = useState("None")
  const [apiStyle, setApiStyle] = useState("None")
  const [deployment, setDeployment] = useState("None")
  const [stateManagement, setStateManagement] = useState("None")
  const [testing, setTesting] = useState("None")
  const [payments, setPayments] = useState("None")
  const [notifications, setNotifications] = useState("None")
  const [adminPanel, setAdminPanel] = useState("None")
  const [features, setFeatures] = useState<string[]>(["Authentication", "Dashboard", "API"])
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false)

  const toggleFeature = (feature: string, checked: boolean) => {
    setFeatures((prev) => (checked ? [...new Set([...prev, feature])] : prev.filter((item) => item !== feature)))
  }

  const submitGeneration = async () => {
    setLoading(true)
    setStatus("")
    try {
      const normalize = (value: string) => (value.trim().toLowerCase() === "none" ? undefined : value.trim())
      const { data } = await supabase.auth.getSession()
      if (!data.session?.access_token) {
        router.push("/sign-in")
        return
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          projectName,
          prompt,
          language,
          framework: framework.trim() || "None",
          complexity,
          templateId,
          database: normalize(database),
          authentication: normalize(authentication),
          styling: normalize(styling),
          backend: normalize(backend),
          apiStyle: normalize(apiStyle),
          deployment: normalize(deployment),
          stateManagement: normalize(stateManagement),
          testing: normalize(testing),
          payments: normalize(payments),
          notifications: normalize(notifications),
          adminPanel: normalize(adminPanel),
          features: [...new Set(features.filter((feature) => normalize(feature)))],
          projectType,
          uiStyle,
        }),
      })
      const payload = (await response.json()) as { jobId?: string; error?: string; qualityScore?: number }
      if (!response.ok || !payload.jobId) {
        throw new Error(payload.error ?? "Generation failed")
      }
      setStatus(`Job queued. Quality score ${payload.qualityScore ?? "n/a"}. Redirecting...`)
      router.push(`/result/${payload.jobId}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to start generation.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-card border-border/50 rounded-3xl overflow-hidden glow-silver">
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border/50">
        <div className="lg:col-span-5 p-6">
          <label className="text-sm font-medium text-muted-foreground mb-3 block">Describe your project</label>
          <div className="bg-secondary/50 rounded-xl p-4 border border-border/50 mb-4 space-y-3">
            <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Project Name" />
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Project prompt / description"
              className="min-h-28"
            />
            <details className="rounded-lg border border-border/50 p-3">
              <summary className="cursor-pointer text-xs text-muted-foreground">Advanced options</summary>
              <div className="mt-3 space-y-3">
                <Input value={projectType} onChange={(e) => setProjectType(e.target.value)} placeholder="Project Type" />
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Language" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TypeScript">TypeScript</SelectItem>
                    <SelectItem value="JavaScript">JavaScript</SelectItem>
                    <SelectItem value="Python">Python</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={framework} onValueChange={setFramework}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Framework" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    <SelectItem value="Next.js">Next.js</SelectItem>
                    <SelectItem value="React">React</SelectItem>
                    <SelectItem value="FastAPI">FastAPI</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={database} onValueChange={setDatabase}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Database" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    <SelectItem value="PostgreSQL">PostgreSQL</SelectItem>
                    <SelectItem value="MySQL">MySQL</SelectItem>
                    <SelectItem value="MongoDB">MongoDB</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={authentication} onValueChange={setAuthentication}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Authentication" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {authOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={styling} onValueChange={setStyling}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Styling" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {stylingOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={backend} onValueChange={setBackend}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Backend" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {backendOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={apiStyle} onValueChange={setApiStyle}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="API" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {apiOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={deployment} onValueChange={setDeployment}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Deployment" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {deploymentOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={stateManagement} onValueChange={setStateManagement}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="State Management" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {stateOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={testing} onValueChange={setTesting}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Testing" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {testingOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={payments} onValueChange={setPayments}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Payments" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {paymentOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={notifications} onValueChange={setNotifications}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Notifications" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {notificationOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={adminPanel} onValueChange={setAdminPanel}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Admin Panel" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={noneOption.value}>{noneOption.label}</SelectItem>
                    {adminPanelOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={complexity} onValueChange={setComplexity}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Complexity" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="simple">Beginner</SelectItem>
                    <SelectItem value="moderate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
                <div className="grid grid-cols-2 gap-2">
                  {featureOptions.map((feature) => (
                    <label key={feature} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Checkbox
                        checked={features.includes(feature)}
                        onCheckedChange={(checked) => toggleFeature(feature, Boolean(checked))}
                      />
                      {feature}
                    </label>
                  ))}
                </div>
                <Input value={uiStyle} onChange={(e) => setUiStyle(e.target.value)} placeholder="UI Style" />
                <Select value={templateId} onValueChange={setTemplateId}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Template" /></SelectTrigger>
                  <SelectContent>
                    {templateOptions.map((template) => (
                      <SelectItem key={template.id} value={template.id}>{template.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </details>
          </div>
          <Button className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-xl" onClick={submitGeneration} disabled={loading}>
            {loading ? "Starting..." : "Generate Project"}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
          {status && <p className="mt-3 text-xs text-muted-foreground">{status}</p>}
        </div>

        <div className="lg:col-span-3 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-muted-foreground">Files</span>
            <span className="text-xs text-[#C0C0C0]">Generated tree</span>
          </div>
          <div className="space-y-1 font-mono text-sm">
            {fileTree.map((item, index) => (
              <div key={index} className="flex items-center gap-2 text-muted-foreground py-1" style={{ paddingLeft: `${item.indent * 16}px` }}>
                {item.type === "folder" ? <Folder className="h-4 w-4 text-[#C0C0C0]" /> : <FileCode className="h-4 w-4" />}
                <span className="text-xs">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-muted-foreground">Prompt Preview</span>
          </div>
          <div className="bg-secondary/50 rounded-xl p-4 border border-border/50 overflow-x-auto">
            <pre className="text-xs text-muted-foreground font-mono leading-relaxed whitespace-pre-wrap">
              <code>{prompt.trim() || "Describe your project and generate."}</code>
            </pre>
          </div>
        </div>
      </div>
    </Card>
  )
}
