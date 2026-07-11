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
const db = await notion.databases.retrieve({ database_id: process.env.NOTION_BUILDERS_DB_ID })

const statusProp = db.properties["Estado de publicación"]
console.log("Estado de publicación type:", statusProp?.type)
if (statusProp?.type === "status") {
  console.log("Options:", statusProp.status.options.map((o) => o.name).join(" | "))
}

console.log("\nQuery test: En revisión")
const start = Date.now()
try {
  const res = await notion.databases.query({
    database_id: process.env.NOTION_BUILDERS_DB_ID,
    filter: {
      property: "Estado de publicación",
      status: { equals: "En revisión" },
    },
    page_size: 5,
  })
  console.log(`OK in ${Date.now() - start}ms — ${res.results.length} results`)
} catch (e) {
  console.log(`FAIL in ${Date.now() - start}ms —`, e.message)
}

console.log("\nQuery all builders (no filter)")
const start2 = Date.now()
try {
  const res = await notion.databases.query({
    database_id: process.env.NOTION_BUILDERS_DB_ID,
    page_size: 5,
  })
  console.log(`OK in ${Date.now() - start2}ms — ${res.results.length} results`)
  for (const page of res.results) {
    if (page.object === "page" && "properties" in page) {
      const st = page.properties["Estado de publicación"]
      const name = st?.type === "status" ? st.status?.name : "?"
      console.log(" -", page.properties["Nombre"]?.type === "title" ? page.properties["Nombre"].title[0]?.plain_text : "?", "| status:", name)
    }
  }
} catch (e) {
  console.log(`FAIL in ${Date.now() - start2}ms —`, e.message)
}
