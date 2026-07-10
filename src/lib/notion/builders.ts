import "server-only"
import { getNotionClient } from "./client"
import { transformBuilder } from "./transform"
import type { Builder } from "@/types/builder"
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints"
import type { CreatePageParameters } from "@notionhq/client/build/src/api-endpoints"

const DB_ID = () => {
  const id = process.env.NOTION_BUILDERS_DB_ID
  if (!id) throw new Error("NOTION_BUILDERS_DB_ID is not set")
  return id
}

type NotionProperties = CreatePageParameters["properties"]

export async function getAllBuilders(): Promise<Builder[]> {
  const notion = getNotionClient()
  const results: Builder[] = []
  let cursor: string | undefined

  do {
    const response = await notion.databases.query({
      database_id: DB_ID(),
      filter: {
        property: "Review Status",
        select: { equals: "Publicado" },
      },
      start_cursor: cursor,
      page_size: 100,
    })

    const pages = response.results.filter(
      (r): r is PageObjectResponse => r.object === "page" && "properties" in r,
    )
    results.push(...pages.map(transformBuilder))
    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined
  } while (cursor)

  return results
}

export async function getBuilderBySlug(slug: string): Promise<Builder | null> {
  const notion = getNotionClient()
  const response = await notion.databases.query({
    database_id: DB_ID(),
    filter: {
      property: "Slug",
      rich_text: { equals: slug },
    },
    page_size: 1,
  })

  const page = response.results.find(
    (r): r is PageObjectResponse => r.object === "page" && "properties" in r,
  )
  return page ? transformBuilder(page) : null
}

export async function getBuilderBySupabaseUserId(userId: string): Promise<Builder | null> {
  const notion = getNotionClient()
  const response = await notion.databases.query({
    database_id: DB_ID(),
    filter: {
      property: "Supabase User ID",
      rich_text: { equals: userId },
    },
    page_size: 1,
  })

  const page = response.results.find(
    (r): r is PageObjectResponse => r.object === "page" && "properties" in r,
  )
  return page ? transformBuilder(page) : null
}

export interface CreateBuilderInput {
  name: string
  headline: string
  bio: string
  photoUrl: string
  city: string
  country: string
  specialties: string[]
  tools: string[]
  seniority: Builder["seniority"]
  availability: Builder["availability"]
  laboralStatus: Builder["laboralStatus"]
  linkedinUrl: string
  twitterUrl: string
  githubUrl: string
  websiteUrl: string
  supabaseUserId: string
  slug: string
}

export async function createBuilder(input: CreateBuilderInput): Promise<Builder> {
  const notion = getNotionClient()
  const page = await notion.pages.create({
    parent: { database_id: DB_ID() },
    properties: {
      Name: { title: [{ text: { content: input.name } }] },
      Slug: { rich_text: [{ text: { content: input.slug } }] },
      Headline: { rich_text: [{ text: { content: input.headline } }] },
      Bio: { rich_text: [{ text: { content: input.bio } }] },
      "Photo URL": { rich_text: [{ text: { content: input.photoUrl } }] },
      City: { rich_text: [{ text: { content: input.city } }] },
      Country: { rich_text: [{ text: { content: input.country } }] },
      Specialties: { multi_select: input.specialties.map((s) => ({ name: s })) },
      Tools: { multi_select: input.tools.map((t) => ({ name: t })) },
      Seniority: { select: { name: input.seniority } },
      Availability: { select: { name: input.availability } },
      "Laboral Status": { select: { name: input.laboralStatus } },
      "LinkedIn URL": { rich_text: [{ text: { content: input.linkedinUrl } }] },
      "Twitter URL": { rich_text: [{ text: { content: input.twitterUrl } }] },
      "GitHub URL": { rich_text: [{ text: { content: input.githubUrl } }] },
      "Website URL": { rich_text: [{ text: { content: input.websiteUrl } }] },
      "Review Status": { select: { name: "En revisión" } },
      "Supabase User ID": { rich_text: [{ text: { content: input.supabaseUserId } }] },
    } as NotionProperties,
  })

  return transformBuilder(page as PageObjectResponse)
}

export interface UpdateBuilderInput extends Partial<Omit<CreateBuilderInput, "supabaseUserId" | "slug">> {}

export async function updateBuilder(id: string, input: UpdateBuilderInput): Promise<Builder> {
  const notion = getNotionClient()
  const properties: Record<string, unknown> = {}

  if (input.name !== undefined)
    properties["Name"] = { title: [{ text: { content: input.name } }] }
  if (input.headline !== undefined)
    properties["Headline"] = { rich_text: [{ text: { content: input.headline } }] }
  if (input.bio !== undefined)
    properties["Bio"] = { rich_text: [{ text: { content: input.bio } }] }
  if (input.photoUrl !== undefined)
    properties["Photo URL"] = { rich_text: [{ text: { content: input.photoUrl } }] }
  if (input.city !== undefined)
    properties["City"] = { rich_text: [{ text: { content: input.city } }] }
  if (input.country !== undefined)
    properties["Country"] = { rich_text: [{ text: { content: input.country } }] }
  if (input.specialties !== undefined)
    properties["Specialties"] = { multi_select: input.specialties.map((s) => ({ name: s })) }
  if (input.tools !== undefined)
    properties["Tools"] = { multi_select: input.tools.map((t) => ({ name: t })) }
  if (input.seniority !== undefined)
    properties["Seniority"] = { select: { name: input.seniority } }
  if (input.availability !== undefined)
    properties["Availability"] = { select: { name: input.availability } }
  if (input.laboralStatus !== undefined)
    properties["Laboral Status"] = { select: { name: input.laboralStatus } }
  if (input.linkedinUrl !== undefined)
    properties["LinkedIn URL"] = { rich_text: [{ text: { content: input.linkedinUrl } }] }
  if (input.twitterUrl !== undefined)
    properties["Twitter URL"] = { rich_text: [{ text: { content: input.twitterUrl } }] }
  if (input.githubUrl !== undefined)
    properties["GitHub URL"] = { rich_text: [{ text: { content: input.githubUrl } }] }
  if (input.websiteUrl !== undefined)
    properties["Website URL"] = { rich_text: [{ text: { content: input.websiteUrl } }] }

  const page = await notion.pages.update({
    page_id: id,
    properties: properties as NotionProperties,
  })
  return transformBuilder(page as PageObjectResponse)
}

export async function updateLaboralStatusConfirmed(id: string): Promise<Builder> {
  const notion = getNotionClient()
  const page = await notion.pages.update({
    page_id: id,
    properties: {
      "Laboral Status Confirmed At": {
        date: { start: new Date().toISOString().split("T")[0] },
      },
    } as NotionProperties,
  })
  return transformBuilder(page as PageObjectResponse)
}

export async function getBuildersPendingStatusCheck(daysThreshold: number): Promise<Builder[]> {
  const notion = getNotionClient()
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - daysThreshold)

  const response = await notion.databases.query({
    database_id: DB_ID(),
    filter: {
      and: [
        {
          property: "Review Status",
          select: { equals: "Publicado" },
        },
        {
          or: [
            {
              property: "Laboral Status Confirmed At",
              date: { before: cutoff.toISOString() },
            },
            {
              property: "Laboral Status Confirmed At",
              date: { is_empty: true },
            },
          ],
        },
      ],
    },
  })

  return response.results
    .filter((r): r is PageObjectResponse => r.object === "page" && "properties" in r)
    .map(transformBuilder)
}
