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
const dbId = process.env.NOTION_BUILDERS_DB_ID

console.log("DB ID:", dbId)

const res = await notion.databases.query({ database_id: dbId, page_size: 50 })
console.log("Total records:", res.results.length)

for (const page of res.results) {
  if (page.object !== "page" || !("properties" in page)) continue
  const name =
    page.properties["Nombre"]?.type === "title"
      ? page.properties["Nombre"].title[0]?.plain_text
      : "?"
  const slug =
    page.properties["Slug"]?.type === "rich_text"
      ? page.properties["Slug"].rich_text.map((t) => t.plain_text).join("")
      : ""
  const status =
    page.properties["Estado de publicación"]?.type === "status"
      ? page.properties["Estado de publicación"].status?.name
      : "?"
  console.log(`- ${name} | slug: ${slug || "(vacío)"} | status: ${status || "(vacío)"}`)
}

const published = await notion.databases.query({
  database_id: dbId,
  filter: {
    property: "Estado de publicación",
    status: { equals: "Publicado" },
  },
})
console.log("\nPublicados (visible en front):", published.results.length)
