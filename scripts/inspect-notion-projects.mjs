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
      // ignore
    }
  }
}

loadEnv()

const notion = new Client({ auth: process.env.NOTION_TOKEN })
const dbId = process.env.NOTION_PROJECTS_DB_ID
if (!dbId) {
  console.error("NOTION_PROJECTS_DB_ID not set")
  process.exit(1)
}

const db = await notion.databases.retrieve({ database_id: dbId })

for (const [name, prop] of Object.entries(db.properties)) {
  if (prop.type === "select" || prop.type === "multi_select") {
    const opts = prop[prop.type].options.map((o) => o.name).join(" | ")
    console.log(`${name} [${prop.type}]: ${opts || "(vacío)"}`)
  } else {
    console.log(`${name} [${prop.type}]`)
  }
}
