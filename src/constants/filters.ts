// Taxonomía cerrada alineada al PRD (§7, §9)

export const SPECIALTIES = [
  "AI Agents",
  "AI Automation",
  "Prompt Engineering",
  "RAG",
  "MCP",
  "Vibe Coding",
  "Product Design",
  "Frontend",
  "Backend",
  "Full Stack",
  "No-code / Low-code",
  "Data Engineering",
  "Computer Vision",
  "NLP",
  "DevOps / MLOps",
  "IA Generativa",
] as const

export const TOOLS = [
  "ChatGPT",
  "Claude",
  "Claude Code",
  "Cursor",
  "Windsurf",
  "Lovable",
  "Bolt",
  "Replit",
  "n8n",
  "Make",
  "Supabase",
  "Vercel",
  "LangChain",
  "LlamaIndex",
  "OpenAI API",
  "Anthropic API",
  "Hugging Face",
  "Python",
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "FastAPI",
  "Notion",
  "Docker",
  "PostgreSQL",
] as const

export const INDUSTRIES = [
  "Educación",
  "Salud",
  "Finanzas",
  "Marketing",
  "Legal",
  "Retail",
  "Tecnología",
  "Recursos Humanos",
  "Gobierno",
  "Medios y entretenimiento",
  "Logística",
  "Agro y foodtech",
  "Real estate",
  "E-commerce",
  "Consultoría",
] as const

export const LANGUAGES = [
  "Español",
  "Portugués",
  "Inglés",
  "Francés",
  "Alemán",
  "Italiano",
] as const

export const COUNTRIES = [
  "Argentina",
  "Bolivia",
  "Brasil",
  "Chile",
  "Colombia",
  "Costa Rica",
  "Cuba",
  "Ecuador",
  "El Salvador",
  "Guatemala",
  "Honduras",
  "México",
  "Nicaragua",
  "Panamá",
  "Paraguay",
  "Perú",
  "Puerto Rico",
  "República Dominicana",
  "Uruguay",
  "Venezuela",
] as const

export const SENIORITY_LEVELS = ["Junior", "Mid", "Senior", "Expert"] as const

export const AVAILABILITY_OPTIONS = [
  "Freelance",
  "Full-time",
  "Consultoría",
  "Mentoría",
] as const

/** Estados seleccionables por el builder (§7 PRD) */
export const LABORAL_STATUS_OPTIONS = [
  "Disponible para freelance",
  "Buscando trabajo",
  "Abierto a conversar",
  "No disponible",
] as const

export const MODALITY_OPTIONS = ["Remoto", "Presencial", "Híbrido"] as const

/** Badges de reconocimiento (§8 PRD) */
export const RECOGNITION_BADGES = [
  "Verified",
  "Top Builder",
  "Community Leader",
  "Hackathon Winner",
  "Speaker",
  "Mentor",
] as const

export const VERIFIED_BADGE = "Verified" as const

export type Specialty = (typeof SPECIALTIES)[number]
export type Tool = (typeof TOOLS)[number]
export type Industry = (typeof INDUSTRIES)[number]
export type Language = (typeof LANGUAGES)[number]
