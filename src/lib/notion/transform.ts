import "server-only"
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints"
import type { Builder } from "@/types/builder"
import type { Project } from "@/types/project"
import { normalizeLaboralStatus } from "@/lib/laboral-status"
import {
  BUILDER_PROPS,
  PROJECT_PROPS,
  fromNotionAvailability,
} from "./schema"
import { stripLaboralStatusEmoji } from "@/lib/laboral-status"

type NotionPage = PageObjectResponse

function getText(page: NotionPage, key: string): string {
  const prop = page.properties[key]
  if (!prop) return ""
  if (prop.type === "title") return prop.title.map((t) => t.plain_text).join("")
  if (prop.type === "rich_text") return prop.rich_text.map((t) => t.plain_text).join("")
  if (prop.type === "url") return prop.url ?? ""
  if (prop.type === "email") return prop.email ?? ""
  if (prop.type === "phone_number") return prop.phone_number ?? ""
  return ""
}

function getSelect(page: NotionPage, key: string): string {
  const prop = page.properties[key]
  if (!prop || prop.type !== "select") return ""
  return prop.select?.name ?? ""
}

function getStatus(page: NotionPage, key: string): string {
  const prop = page.properties[key]
  if (!prop || prop.type !== "status") return ""
  return prop.status?.name ?? ""
}

function getMultiSelect(page: NotionPage, key: string): string[] {
  const prop = page.properties[key]
  if (!prop || prop.type !== "multi_select") return []
  return prop.multi_select.map((s) => s.name)
}

function getFirstMultiSelect(page: NotionPage, key: string): string {
  return getMultiSelect(page, key)[0] ?? ""
}

function getDate(page: NotionPage, key: string): string | null {
  const prop = page.properties[key]
  if (!prop || prop.type !== "date") return null
  return prop.date?.start ?? null
}

function getCreatedTime(page: NotionPage): string {
  return page.created_time
}

function getLastEditedTime(page: NotionPage): string {
  return page.last_edited_time
}

function getRelation(page: NotionPage, key: string): string[] {
  const prop = page.properties[key]
  if (!prop || prop.type !== "relation") return []
  return prop.relation.map((r) => r.id)
}

function getFiles(page: NotionPage, key: string): string {
  const prop = page.properties[key]
  if (!prop || prop.type !== "files") return ""
  const file = prop.files[0]
  if (!file) return ""
  if (file.type === "external") return file.external.url
  if (file.type === "file") return file.file.url
  return ""
}

function normalizeSeniority(value: string): Builder["seniority"] {
  const map: Record<string, Builder["seniority"]> = {
    Lead: "Senior",
    Staff: "Expert",
  }
  const normalized = map[value] ?? value
  if (
    normalized === "Junior" ||
    normalized === "Mid" ||
    normalized === "Senior" ||
    normalized === "Expert"
  ) {
    return normalized
  }
  return "Mid"
}

function normalizeAvailability(value: string): Builder["availability"] {
  const mapped = fromNotionAvailability(value)
  const legacy: Record<string, Builder["availability"]> = {
    "Part-time": "Freelance",
    "No disponible": "Freelance",
  }
  const normalized = legacy[mapped] ?? mapped
  if (
    normalized === "Freelance" ||
    normalized === "Full-time" ||
    normalized === "Consultoría" ||
    normalized === "Mentoría"
  ) {
    return normalized
  }
  return "Freelance"
}

function normalizeModality(value: string): Builder["modality"] {
  if (value === "Remoto" || value === "Presencial" || value === "Híbrido") {
    return value
  }
  return ""
}

export function transformBuilder(page: NotionPage): Builder {
  const rawLaboralStatus = stripLaboralStatusEmoji(
    getSelect(page, BUILDER_PROPS.laboralStatus),
  )

  return {
    id: page.id,
    slug: getText(page, BUILDER_PROPS.slug),
    name: getText(page, BUILDER_PROPS.name),
    headline: getText(page, BUILDER_PROPS.headline),
    bio: getText(page, BUILDER_PROPS.bio),
    photoUrl: getFiles(page, BUILDER_PROPS.photo),
    city: getText(page, BUILDER_PROPS.city),
    country: getSelect(page, BUILDER_PROPS.country) || getText(page, BUILDER_PROPS.country),
    languages: getMultiSelect(page, BUILDER_PROPS.languages),
    industries: getMultiSelect(page, BUILDER_PROPS.industries),
    specialties: getMultiSelect(page, BUILDER_PROPS.specialties),
    tools: getMultiSelect(page, BUILDER_PROPS.tools),
    seniority: normalizeSeniority(getSelect(page, BUILDER_PROPS.seniority)),
    availability: normalizeAvailability(getFirstMultiSelect(page, BUILDER_PROPS.availability)),
    modality: normalizeModality(getFirstMultiSelect(page, BUILDER_PROPS.modality)),
    laboralStatus: normalizeLaboralStatus(rawLaboralStatus || "Abierto a conversar"),
    badges: getMultiSelect(page, BUILDER_PROPS.badges),
    laboralStatusConfirmedAt: getDate(page, BUILDER_PROPS.laboralStatusConfirmedAt),
    linkedinUrl: getText(page, BUILDER_PROPS.linkedin),
    twitterUrl: getText(page, BUILDER_PROPS.twitter),
    githubUrl: getText(page, BUILDER_PROPS.github),
    websiteUrl: getText(page, BUILDER_PROPS.website),
    reviewStatus: getStatus(page, BUILDER_PROPS.reviewStatus) as Builder["reviewStatus"],
    supabaseUserId: getText(page, BUILDER_PROPS.supabaseUserId),
    createdAt: getCreatedTime(page),
    updatedAt: getLastEditedTime(page),
  }
}

export function transformProject(page: NotionPage): Project {
  const builderRelation = getRelation(page, PROJECT_PROPS.builder)
  return {
    id: page.id,
    builderId: builderRelation[0] ?? "",
    title: getText(page, PROJECT_PROPS.title),
    description: getText(page, PROJECT_PROPS.description),
    url: getText(page, PROJECT_PROPS.demoUrl),
    imageUrl: getFiles(page, PROJECT_PROPS.images),
    tags: getMultiSelect(page, PROJECT_PROPS.stack),
    year: null,
    createdAt: getCreatedTime(page),
  }
}
