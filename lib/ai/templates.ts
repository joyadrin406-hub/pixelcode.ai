export type PromptTemplate = {
  id: string
  name: string
  projectType: string
  description: string
  language: string
  framework: string
  database: string
  features: string[]
  uiStyle: string
  complexity: "simple" | "moderate" | "advanced"
}

export const promptTemplates: PromptTemplate[] = [
  {
    id: "saas-dashboard",
    name: "SaaS Dashboard",
    projectType: "SaaS Platform",
    description: "Build a multi-tenant SaaS dashboard with team workspaces, analytics, subscriptions, and role-based access.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Auth", "Billing", "Team management", "Analytics widgets", "Role-based permissions"],
    uiStyle: "Modern premium dashboard",
    complexity: "advanced",
  },
  {
    id: "ecommerce-store",
    name: "E-commerce Store",
    projectType: "Online Store",
    description: "Create an e-commerce application with product catalog, cart, checkout, order tracking, and admin inventory tools.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Auth", "Product search", "Cart", "Checkout", "Order management", "Admin panel"],
    uiStyle: "Clean conversion-focused",
    complexity: "advanced",
  },
  {
    id: "portfolio-website",
    name: "Portfolio Website",
    projectType: "Personal Portfolio",
    description: "Develop a high-performance portfolio website with projects, blog, contact form, and SEO optimization.",
    language: "TypeScript",
    framework: "Next.js",
    database: "None",
    features: ["Project gallery", "Blog", "Contact form", "SEO", "Responsive layout"],
    uiStyle: "Minimal premium",
    complexity: "moderate",
  },
  {
    id: "chat-application",
    name: "Chat Application",
    projectType: "Realtime Messaging Platform",
    description: "Build a realtime chat app with channels, private messaging, presence status, and message history.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Realtime messaging", "Channels", "Typing indicators", "User presence", "Notifications"],
    uiStyle: "Modern collaboration UI",
    complexity: "advanced",
  },
  {
    id: "school-management",
    name: "School Management System",
    projectType: "Education Management Platform",
    description: "Create a school ERP with student records, attendance, grading, timetable management, and parent portal.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Student management", "Attendance", "Grades", "Timetable", "Parent dashboard"],
    uiStyle: "Professional admin UI",
    complexity: "advanced",
  },
  {
    id: "ai-resume-analyzer",
    name: "AI Resume Analyzer",
    projectType: "AI Career Tool",
    description: "Build an AI-powered resume analyzer that scores resumes, extracts skills, and suggests improvements.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Resume upload", "Skill extraction", "Scoring engine", "Improvement suggestions", "History tracking"],
    uiStyle: "Modern productivity UI",
    complexity: "advanced",
  },
  {
    id: "hospital-management",
    name: "Hospital Management System",
    projectType: "Healthcare Operations Platform",
    description: "Develop a hospital management app with patient records, appointments, doctor schedules, and billing.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Patient records", "Appointments", "Doctor schedules", "Billing", "Role-based access"],
    uiStyle: "Clear enterprise dashboard",
    complexity: "advanced",
  },
  {
    id: "food-delivery",
    name: "Food Delivery App",
    projectType: "Food Ordering Platform",
    description: "Create a food ordering app with restaurant listings, cart, checkout, order tracking, and admin controls.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Restaurant listings", "Cart", "Checkout", "Order tracking", "Admin dashboard"],
    uiStyle: "Modern marketplace UI",
    complexity: "advanced",
  },
  {
    id: "job-portal",
    name: "Job Portal",
    projectType: "Recruitment Platform",
    description: "Build a job portal with employer dashboards, candidate profiles, job applications, and search filters.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Job posting", "Candidate profiles", "Applications", "Search filters", "Employer dashboard"],
    uiStyle: "Professional platform UI",
    complexity: "advanced",
  },
  {
    id: "expense-tracker",
    name: "Expense Tracker",
    projectType: "Personal Finance App",
    description: "Create an expense tracker with budgeting, recurring transactions, category analytics, and export reports.",
    language: "TypeScript",
    framework: "Next.js",
    database: "PostgreSQL",
    features: ["Budgets", "Transactions", "Recurring entries", "Charts", "CSV export"],
    uiStyle: "Clean fintech dashboard",
    complexity: "moderate",
  },
]

export function getPromptTemplateById(id?: string) {
  if (!id) {
    return null
  }
  return promptTemplates.find((template) => template.id === id) ?? null
}
