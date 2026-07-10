import "server-only"
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints"
import type { Builder } from "@/types/builder"
import type { Project } from "@/types/project"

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

function getMultiSelect(page: NotionPage, key: string): string[] {
  const prop = page.properties[key]
  if (!prop || prop.type !== "multi_select") return []
  return prop.multi_select.map((s) => s.name)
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

function getNumber(page: NotionPage, key: string): number | null {
  const prop = page.properties[key]
  if (!prop || prop.type !== "number") return null
  return prop.number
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

export function transformBuilder(page: NotionPage): Builder {
  return {
    id: page.id,
    slug: getText(page, "Slug"),
    name: getText(page, "Name"),
    headline: getText(page, "Headline"),
    bio: getText(page, "Bio"),
    photoUrl: getFiles(page, "Photo") || getText(page, "Photo URL"),
    city: getText(page, "City"),
    country: getText(page, "Country"),
    specialties: getMultiSelect(page, "Specialties"),
    tools: getMultiSelect(page, "Tools"),
    seniority: getSelect(page, "Seniority") as Builder["seniority"],
    availability: getSelect(page, "Availability") as Builder["availability"],
    laboralStatus: getSelect(page, "Laboral Status") as Builder["laboralStatus"],
    laboralStatusConfirmedAt: getDate(page, "Laboral Status Confirmed At"),
    linkedinUrl: getText(page, "LinkedIn URL"),
    twitterUrl: getText(page, "Twitter URL"),
    githubUrl: getText(page, "GitHub URL"),
    websiteUrl: getText(page, "Website URL"),
    reviewStatus: getSelect(page, "Review Status") as Builder["reviewStatus"],
    supabaseUserId: getText(page, "Supabase User ID"),
    createdAt: getCreatedTime(page),
    updatedAt: getLastEditedTime(page),
  }
}

export function transformProject(page: NotionPage): Project {
  const builderRelation = getRelation(page, "Builder")
  return {
    id: page.id,
    builderId: builderRelation[0] ?? "",
    title: getText(page, "Title"),
    description: getText(page, "Description"),
    url: getText(page, "URL"),
    imageUrl: getFiles(page, "Image") || getText(page, "Image URL"),
    tags: getMultiSelect(page, "Tags"),
    year: getNumber(page, "Year"),
    createdAt: getCreatedTime(page),
  }
}
