import { readFileSync } from "fs"
import { resolve, dirname } from "path"
import { fileURLToPath } from "url"
import { Client } from "@notionhq/client"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, "..")

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      const content = readFileSync(resolve(root, file), "utf8")
      for (const line of content.split("\n")) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue
        const eq = trimmed.indexOf("=")
        if (eq === -1) continue
        const key = trimmed.slice(0, eq).trim()
        let value = trimmed.slice(eq + 1).trim()
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1)
        }
        if (!process.env[key]) process.env[key] = value
      }
    } catch {
      // file may not exist
    }
  }
}

loadEnv()

const SPECIALTIES = [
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
]

const TOOLS = [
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
]

const SENIORITY_LEVELS = ["Junior", "Mid", "Senior", "Expert"]

const AVAILABILITY_OPTIONS = ["Freelance", "Full-time", "Full Time", "Consultoría", "Mentoría"]

const LABORAL_STATUS_OPTIONS = [
  "Disponible para freelance",
  "Buscando trabajo",
  "Abierto a conversar",
  "No disponible",
  "Status sin actualizar",
]

const MODALITY_OPTIONS = ["Remoto", "Presencial", "Híbrido"]

const RECOGNITION_BADGES = [
  "Verified",
  "Top Builder",
  "Community Leader",
  "Hackathon Winner",
  "Speaker",
  "Mentor",
]

/** Nombres reales de propiedades en la base Builders de Notion */
const PROPERTY_MAP = {
  Especialidades: { type: "multi_select", options: SPECIALTIES },
  Herramientas: { type: "multi_select", options: TOOLS },
  Nivel: { type: "select", options: SENIORITY_LEVELS },
  Disponibilidad: { type: "multi_select", options: AVAILABILITY_OPTIONS },
  "Status laboral": { type: "select", options: LABORAL_STATUS_OPTIONS },
  Modalidad: { type: "multi_select", options: MODALITY_OPTIONS },
  Badges: { type: "multi_select", options: RECOGNITION_BADGES },
}

function mergeOptions(existingOptions, desiredNames) {
  const byName = new Map(existingOptions.map((o) => [o.name, o]))
  const merged = [...existingOptions]
  for (const name of desiredNames) {
    if (!byName.has(name)) {
      merged.push({ name })
    }
  }
  return merged
}

async function main() {
  const token = process.env.NOTION_TOKEN
  const dbId = process.env.NOTION_BUILDERS_DB_ID
  if (!token || !dbId) {
    throw new Error("NOTION_TOKEN and NOTION_BUILDERS_DB_ID are required")
  }

  const notion = new Client({ auth: token })
  const db = await notion.databases.retrieve({ database_id: dbId })

  const properties = {}

  for (const [propName, config] of Object.entries(PROPERTY_MAP)) {
    const current = db.properties[propName]
    if (!current) {
      console.warn(`⚠ Propiedad no encontrada: "${propName}" — omitida`)
      continue
    }
    if (current.type !== config.type) {
      console.warn(
        `⚠ "${propName}" es ${current.type}, esperado ${config.type} — omitida`,
      )
      continue
    }

    const existingNames = current[config.type].options.map((o) => o.name)
    const merged = mergeOptions(current[config.type].options, config.options)
    const added = config.options.filter((o) => !existingNames.includes(o))

    properties[propName] = {
      [config.type]: { options: merged },
    }

    console.log(`\n${propName}:`)
    console.log(`  Existentes: ${existingNames.length}`)
    console.log(`  Nuevas: ${added.length > 0 ? added.join(", ") : "(ninguna)"}`)
    console.log(`  Total: ${merged.length}`)
  }

  if (Object.keys(properties).length === 0) {
    throw new Error("No hay propiedades para actualizar")
  }

  await notion.databases.update({
    database_id: dbId,
    properties,
  })

  // Asegurar columnas requeridas para auth y Sprint E
  const refreshed = await notion.databases.retrieve({ database_id: dbId })
  const newProperties = {}

  if (!refreshed.properties["Supabase User ID"]) {
    newProperties["Supabase User ID"] = { rich_text: {} }
  }
  if (!refreshed.properties.Modalidad) {
    newProperties.Modalidad = {
      multi_select: { options: MODALITY_OPTIONS.map((name) => ({ name })) },
    }
  }
  if (!refreshed.properties.Badges) {
    newProperties.Badges = {
      multi_select: { options: RECOGNITION_BADGES.map((name) => ({ name })) },
    }
  }

  if (Object.keys(newProperties).length > 0) {
    await notion.databases.update({
      database_id: dbId,
      properties: newProperties,
    })
    console.log("\n✓ Columnas creadas:", Object.keys(newProperties).join(", "))
  }

  console.log("\n✓ Opciones sincronizadas en Notion")
}

main().catch((err) => {
  console.error("Error:", err.message)
  process.exit(1)
})
