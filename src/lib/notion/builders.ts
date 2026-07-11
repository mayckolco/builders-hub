import "server-only"
import { getNotionClient } from "./client"
import { transformBuilder } from "./transform"
import {
  BUILDER_PROPS,
  REVIEW_STATUS,
  toNotionAvailability,
} from "./schema"
import type { Builder } from "@/types/builder"
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints"
import type { CreatePageParameters } from "@notionhq/client/build/src/api-endpoints"

const DB_ID = () => {
  const id = process.env.NOTION_BUILDERS_DB_ID
  if (!id) throw new Error("NOTION_BUILDERS_DB_ID is not set")
  return id
}

type NotionProperties = CreatePageParameters["properties"]

function photoProperty(photoUrl: string) {
  if (!photoUrl) return { [BUILDER_PROPS.photo]: { files: [] } }
  return {
    [BUILDER_PROPS.photo]: {
      files: [
        {
          type: "external" as const,
          name: "profile",
          external: { url: photoUrl },
        },
      ],
    },
  }
}

function urlProperty(value: string) {
  return value ? { url: value } : { url: null }
}

export async function getAllBuilders(): Promise<Builder[]> {
  const notion = getNotionClient()
  const results: Builder[] = []
  let cursor: string | undefined

  do {
    const response = await notion.databases.query({
      database_id: DB_ID(),
      filter: {
        property: BUILDER_PROPS.reviewStatus,
        status: { equals: REVIEW_STATUS.published },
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
      property: BUILDER_PROPS.slug,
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
      property: BUILDER_PROPS.supabaseUserId,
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
  languages: string[]
  industries: string[]
  specialties: string[]
  tools: string[]
  seniority: Builder["seniority"]
  availability: Builder["availability"]
  modality: Builder["modality"]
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
      [BUILDER_PROPS.name]: { title: [{ text: { content: input.name } }] },
      [BUILDER_PROPS.slug]: { rich_text: [{ text: { content: input.slug } }] },
      [BUILDER_PROPS.headline]: { rich_text: [{ text: { content: input.headline } }] },
      [BUILDER_PROPS.bio]: { rich_text: [{ text: { content: input.bio } }] },
      ...photoProperty(input.photoUrl),
      [BUILDER_PROPS.city]: { rich_text: [{ text: { content: input.city } }] },
      [BUILDER_PROPS.country]: { select: { name: input.country } },
      [BUILDER_PROPS.languages]: {
        multi_select: input.languages.map((l) => ({ name: l })),
      },
      [BUILDER_PROPS.industries]: {
        multi_select: input.industries.map((i) => ({ name: i })),
      },
      [BUILDER_PROPS.specialties]: {
        multi_select: input.specialties.map((s) => ({ name: s })),
      },
      [BUILDER_PROPS.tools]: { multi_select: input.tools.map((t) => ({ name: t })) },
      [BUILDER_PROPS.seniority]: { select: { name: input.seniority } },
      [BUILDER_PROPS.availability]: {
        multi_select: [{ name: toNotionAvailability(input.availability) }],
      },
      [BUILDER_PROPS.modality]: input.modality
        ? { multi_select: [{ name: input.modality }] }
        : { multi_select: [] },
      [BUILDER_PROPS.laboralStatus]: { select: { name: input.laboralStatus } },
      [BUILDER_PROPS.linkedin]: urlProperty(input.linkedinUrl),
      [BUILDER_PROPS.twitter]: urlProperty(input.twitterUrl),
      [BUILDER_PROPS.github]: urlProperty(input.githubUrl),
      [BUILDER_PROPS.website]: urlProperty(input.websiteUrl),
      [BUILDER_PROPS.reviewStatus]: { status: { name: REVIEW_STATUS.inReview } },
      [BUILDER_PROPS.supabaseUserId]: {
        rich_text: [{ text: { content: input.supabaseUserId } }],
      },
    } as NotionProperties,
  })

  return transformBuilder(page as PageObjectResponse)
}

export interface UpdateBuilderInput extends Partial<Omit<CreateBuilderInput, "supabaseUserId" | "slug">> {}

export async function updateBuilder(id: string, input: UpdateBuilderInput): Promise<Builder> {
  const notion = getNotionClient()
  const properties: Record<string, unknown> = {}

  if (input.name !== undefined)
    properties[BUILDER_PROPS.name] = { title: [{ text: { content: input.name } }] }
  if (input.headline !== undefined)
    properties[BUILDER_PROPS.headline] = { rich_text: [{ text: { content: input.headline } }] }
  if (input.bio !== undefined)
    properties[BUILDER_PROPS.bio] = { rich_text: [{ text: { content: input.bio } }] }
  if (input.photoUrl !== undefined) Object.assign(properties, photoProperty(input.photoUrl))
  if (input.city !== undefined)
    properties[BUILDER_PROPS.city] = { rich_text: [{ text: { content: input.city } }] }
  if (input.country !== undefined)
    properties[BUILDER_PROPS.country] = { select: { name: input.country } }
  if (input.languages !== undefined)
    properties[BUILDER_PROPS.languages] = {
      multi_select: input.languages.map((l) => ({ name: l })),
    }
  if (input.industries !== undefined)
    properties[BUILDER_PROPS.industries] = {
      multi_select: input.industries.map((i) => ({ name: i })),
    }
  if (input.specialties !== undefined)
    properties[BUILDER_PROPS.specialties] = {
      multi_select: input.specialties.map((s) => ({ name: s })),
    }
  if (input.tools !== undefined)
    properties[BUILDER_PROPS.tools] = { multi_select: input.tools.map((t) => ({ name: t })) }
  if (input.seniority !== undefined)
    properties[BUILDER_PROPS.seniority] = { select: { name: input.seniority } }
  if (input.availability !== undefined)
    properties[BUILDER_PROPS.availability] = {
      multi_select: [{ name: toNotionAvailability(input.availability) }],
    }
  if (input.modality !== undefined)
    properties[BUILDER_PROPS.modality] = input.modality
      ? { multi_select: [{ name: input.modality }] }
      : { multi_select: [] }
  if (input.laboralStatus !== undefined)
    properties[BUILDER_PROPS.laboralStatus] = { select: { name: input.laboralStatus } }
  if (input.linkedinUrl !== undefined)
    properties[BUILDER_PROPS.linkedin] = urlProperty(input.linkedinUrl)
  if (input.twitterUrl !== undefined)
    properties[BUILDER_PROPS.twitter] = urlProperty(input.twitterUrl)
  if (input.githubUrl !== undefined)
    properties[BUILDER_PROPS.github] = urlProperty(input.githubUrl)
  if (input.websiteUrl !== undefined)
    properties[BUILDER_PROPS.website] = urlProperty(input.websiteUrl)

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
      [BUILDER_PROPS.laboralStatusConfirmedAt]: {
        date: { start: new Date().toISOString().split("T")[0] },
      },
    } as NotionProperties,
  })
  return transformBuilder(page as PageObjectResponse)
}

const REVIEW_STATUS_MAP: Record<Builder["reviewStatus"], string> = {
  "En revisión": REVIEW_STATUS.inReview,
  Publicado: REVIEW_STATUS.published,
  Rechazado: REVIEW_STATUS.rejected,
  Borrador: REVIEW_STATUS.draft,
}

let cachedReviewStatusOptions: Set<string> | null = null

async function getReviewStatusOptions(): Promise<Set<string>> {
  if (cachedReviewStatusOptions) return cachedReviewStatusOptions

  const notion = getNotionClient()
  const db = await notion.databases.retrieve({ database_id: DB_ID() })
  const prop = db.properties[BUILDER_PROPS.reviewStatus]

  if (prop?.type !== "status") {
    cachedReviewStatusOptions = new Set()
    return cachedReviewStatusOptions
  }

  cachedReviewStatusOptions = new Set(prop.status.options.map((o) => o.name))
  return cachedReviewStatusOptions
}

export async function getBuildersByReviewStatus(
  status: Builder["reviewStatus"],
): Promise<Builder[]> {
  const notionStatus = REVIEW_STATUS_MAP[status]
  const options = await getReviewStatusOptions()

  if (!options.has(notionStatus)) {
    console.warn(
      `Review status "${notionStatus}" is not configured in Notion ("${BUILDER_PROPS.reviewStatus}"). Available: ${[...options].join(", ")}`,
    )
    return []
  }

  const notion = getNotionClient()
  const results: Builder[] = []
  let cursor: string | undefined

  do {
    const response = await notion.databases.query({
      database_id: DB_ID(),
      filter: {
        property: BUILDER_PROPS.reviewStatus,
        status: { equals: notionStatus },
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

export async function updateReviewStatus(
  id: string,
  status: Builder["reviewStatus"],
): Promise<Builder> {
  const notionStatus = REVIEW_STATUS_MAP[status]
  const options = await getReviewStatusOptions()

  if (!options.has(notionStatus)) {
    throw new Error(
      `El estado "${notionStatus}" no existe en Notion. Agrega la opción en "${BUILDER_PROPS.reviewStatus}" o usa uno de: ${[...options].join(", ")}`,
    )
  }

  const notion = getNotionClient()
  const page = await notion.pages.update({
    page_id: id,
    properties: {
      [BUILDER_PROPS.reviewStatus]: { status: { name: notionStatus } },
    } as NotionProperties,
  })
  return transformBuilder(page as PageObjectResponse)
}

export async function updateBuilderBadges(id: string, badges: string[]): Promise<Builder> {
  const notion = getNotionClient()
  const page = await notion.pages.update({
    page_id: id,
    properties: {
      [BUILDER_PROPS.badges]: {
        multi_select: badges.map((b) => ({ name: b })),
      },
    } as NotionProperties,
  })
  return transformBuilder(page as PageObjectResponse)
}

export async function getBuilderById(id: string): Promise<Builder | null> {
  const notion = getNotionClient()
  try {
    const page = await notion.pages.retrieve({ page_id: id })
    if (page.object !== "page" || !("properties" in page)) return null
    return transformBuilder(page as PageObjectResponse)
  } catch {
    return null
  }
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
          property: BUILDER_PROPS.reviewStatus,
          status: { equals: REVIEW_STATUS.published },
        },
        {
          or: [
            {
              property: BUILDER_PROPS.laboralStatusConfirmedAt,
              date: { before: cutoff.toISOString() },
            },
            {
              property: BUILDER_PROPS.laboralStatusConfirmedAt,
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
