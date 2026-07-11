/**
 * Verifica si se alcanzó la masa crítica para launch público.
 * Exit 0 = listo, Exit 1 = faltan perfiles.
 *
 * Uso: npm run check-launch-readiness
 */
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

const MIN_PROFILES = Number(process.env.MIN_PROFILES_FOR_LAUNCH ?? "50")

const BUILDER_PROPS = {
  reviewStatus: "Estado de publicación",
  name: "Nombre",
  headline: "Headline",
  bio: "Bio",
  photo: "Foto",
  country: "País",
  languages: "Languages",
  industries: "Industries",
  specialties: "Especialidades",
  tools: "Herramientas",
  linkedin: "LinkedIn",
  github: "GitHub",
}

const PROJECT_PROPS = {
  builder: "Builder",
  title: "Nombre",
  description: "Descripción",
}

function getText(page, key) {
  const prop = page.properties[key]
  if (!prop) return ""
  if (prop.type === "title") return prop.title.map((t) => t.plain_text).join("")
  if (prop.type === "rich_text") return prop.rich_text.map((t) => t.plain_text).join("")
  if (prop.type === "url") return prop.url ?? ""
  return ""
}

function getMultiSelect(page, key) {
  const prop = page.properties[key]
  if (!prop || prop.type !== "multi_select") return []
  return prop.multi_select.map((s) => s.name)
}

function getFiles(page, key) {
  const prop = page.properties[key]
  if (!prop || prop.type !== "files") return ""
  const file = prop.files[0]
  if (!file) return ""
  if (file.type === "external") return file.external.url
  if (file.type === "file") return file.file.url
  return ""
}

function getRelation(page, key) {
  const prop = page.properties[key]
  if (!prop || prop.type !== "relation") return []
  return prop.relation.map((r) => r.id)
}

function checkCompleteness(builder, projects) {
  const missing = []
  if (!builder.name.trim()) missing.push("Nombre")
  if (!builder.headline.trim()) missing.push("Headline")
  if (!builder.bio.trim()) missing.push("Bio")
  if (!builder.photoUrl) missing.push("Foto")
  if (!builder.country) missing.push("País")
  if (builder.languages.length === 0) missing.push("Idiomas")
  if (builder.industries.length === 0) missing.push("Industrias")
  if (builder.specialties.length === 0) missing.push("Especialidades")
  if (builder.tools.length === 0) missing.push("Herramientas")
  if (!builder.linkedinUrl && !builder.githubUrl) missing.push("LinkedIn o GitHub")
  if (projects.length === 0) {
    missing.push("Proyecto")
  } else {
    const valid = projects.some(
      (p) => p.title.trim() && p.description.trim().length >= 10,
    )
    if (!valid) missing.push("Proyecto válido")
  }
  return missing.length === 0
}

async function queryAll(notion, dbId, filter) {
  const results = []
  let cursor
  do {
    const params = {
      database_id: dbId,
      start_cursor: cursor,
      page_size: 100,
    }
    if (filter) params.filter = filter
    const response = await notion.databases.query(params)
    results.push(...response.results.filter((r) => r.object === "page" && r.properties))
    cursor = response.has_more ? response.next_cursor : undefined
  } while (cursor)
  return results
}

async function main() {
  const token = process.env.NOTION_TOKEN
  const buildersDb = process.env.NOTION_BUILDERS_DB_ID
  const projectsDb = process.env.NOTION_PROJECTS_DB_ID
  if (!token || !buildersDb || !projectsDb) {
    throw new Error("NOTION_TOKEN, NOTION_BUILDERS_DB_ID, NOTION_PROJECTS_DB_ID required")
  }

  const notion = new Client({ auth: token })

  const publishedPages = await queryAll(notion, buildersDb, {
    property: BUILDER_PROPS.reviewStatus,
    status: { equals: "Publicado" },
  })

  const projectPages = await queryAll(notion, projectsDb, undefined)

  const projectsByBuilder = new Map()
  for (const page of projectPages) {
    const builderIds = getRelation(page, PROJECT_PROPS.builder)
    const builderId = builderIds[0]
    if (!builderId) continue
    const project = {
      title: getText(page, PROJECT_PROPS.title),
      description: getText(page, PROJECT_PROPS.description),
    }
    if (!projectsByBuilder.has(builderId)) projectsByBuilder.set(builderId, [])
    projectsByBuilder.get(builderId).push(project)
  }

  let complete = 0
  for (const page of publishedPages) {
    const builder = {
      name: getText(page, BUILDER_PROPS.name),
      headline: getText(page, BUILDER_PROPS.headline),
      bio: getText(page, BUILDER_PROPS.bio),
      photoUrl: getFiles(page, BUILDER_PROPS.photo),
      country: getText(page, BUILDER_PROPS.country),
      languages: getMultiSelect(page, BUILDER_PROPS.languages),
      industries: getMultiSelect(page, BUILDER_PROPS.industries),
      specialties: getMultiSelect(page, BUILDER_PROPS.specialties),
      tools: getMultiSelect(page, BUILDER_PROPS.tools),
      linkedinUrl: getText(page, BUILDER_PROPS.linkedin),
      githubUrl: getText(page, BUILDER_PROPS.github),
    }
    const projects = projectsByBuilder.get(page.id) ?? []
    if (checkCompleteness(builder, projects)) complete++
  }

  console.log(`Perfiles completos publicados: ${complete}/${MIN_PROFILES}`)

  if (complete >= MIN_PROFILES) {
    console.log("✓ Listo para launch público")
    process.exit(0)
  }

  console.log(`✗ Faltan ${MIN_PROFILES - complete} perfiles para el launch`)
  process.exit(1)
}

main().catch((err) => {
  console.error("Error:", err.message)
  process.exit(1)
})
