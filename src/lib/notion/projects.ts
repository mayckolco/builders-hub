import "server-only"
import { getNotionClient } from "./client"
import { transformProject } from "./transform"
import { PROJECT_PROPS } from "./schema"
import type { Project } from "@/types/project"
import type { PageObjectResponse, CreatePageParameters } from "@notionhq/client/build/src/api-endpoints"

const DB_ID = () => {
  const id = process.env.NOTION_PROJECTS_DB_ID
  if (!id) throw new Error("NOTION_PROJECTS_DB_ID is not set")
  return id
}

type NotionProperties = CreatePageParameters["properties"]

function imagesProperty(imageUrl: string) {
  if (!imageUrl) return { [PROJECT_PROPS.images]: { files: [] } }
  return {
    [PROJECT_PROPS.images]: {
      files: [
        {
          type: "external" as const,
          name: "project",
          external: { url: imageUrl },
        },
      ],
    },
  }
}

function urlProperty(value: string) {
  return value ? { url: value } : { url: null }
}

function extractGithubUrl(description: string): string {
  const match = description.match(/GitHub:\s*(https?:\/\/\S+)/i)
  return match?.[1] ?? ""
}

export async function getProjectsByBuilderId(builderId: string): Promise<Project[]> {
  const grouped = await getProjectsGroupedByBuilderIds([builderId])
  return grouped.get(builderId) ?? []
}

/** Una sola consulta a Notion en lugar de N (rate limit ~3 req/s) */
export async function getProjectsGroupedByBuilderIds(
  builderIds: string[],
): Promise<Map<string, Project[]>> {
  const map = new Map<string, Project[]>()
  for (const id of builderIds) map.set(id, [])

  if (builderIds.length === 0) return map

  const idSet = new Set(builderIds)
  const notion = getNotionClient()
  let cursor: string | undefined

  do {
    const response = await notion.databases.query({
      database_id: DB_ID(),
      start_cursor: cursor,
      page_size: 100,
    })

    const pages = response.results.filter(
      (r): r is PageObjectResponse => r.object === "page" && "properties" in r,
    )

    for (const page of pages) {
      const project = transformProject(page)
      if (idSet.has(project.builderId)) {
        map.get(project.builderId)!.push(project)
      }
    }

    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined
  } while (cursor)

  return map
}

export interface CreateProjectInput {
  builderId: string
  title: string
  description: string
  url: string
  imageUrl: string
  tags: string[]
  year: number | null
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const notion = getNotionClient()
  const githubUrl = extractGithubUrl(input.description)

  const page = await notion.pages.create({
    parent: { database_id: DB_ID() },
    properties: {
      [PROJECT_PROPS.title]: { title: [{ text: { content: input.title } }] },
      [PROJECT_PROPS.builder]: { relation: [{ id: input.builderId }] },
      [PROJECT_PROPS.description]: {
        rich_text: [{ text: { content: input.description } }],
      },
      [PROJECT_PROPS.demoUrl]: urlProperty(input.url),
      [PROJECT_PROPS.githubUrl]: urlProperty(githubUrl),
      ...imagesProperty(input.imageUrl),
      [PROJECT_PROPS.stack]: { multi_select: input.tags.map((t) => ({ name: t })) },
    } as NotionProperties,
  })

  return transformProject(page as PageObjectResponse)
}

export interface UpdateProjectInput extends Partial<Omit<CreateProjectInput, "builderId">> {}

export async function updateProject(id: string, input: UpdateProjectInput): Promise<Project> {
  const notion = getNotionClient()
  const properties: Record<string, unknown> = {}

  if (input.title !== undefined)
    properties[PROJECT_PROPS.title] = { title: [{ text: { content: input.title } }] }
  if (input.description !== undefined) {
    properties[PROJECT_PROPS.description] = {
      rich_text: [{ text: { content: input.description } }],
    }
    properties[PROJECT_PROPS.githubUrl] = urlProperty(extractGithubUrl(input.description))
  }
  if (input.url !== undefined) properties[PROJECT_PROPS.demoUrl] = urlProperty(input.url)
  if (input.imageUrl !== undefined) Object.assign(properties, imagesProperty(input.imageUrl))
  if (input.tags !== undefined)
    properties[PROJECT_PROPS.stack] = { multi_select: input.tags.map((t) => ({ name: t })) }

  const page = await notion.pages.update({
    page_id: id,
    properties: properties as NotionProperties,
  })
  return transformProject(page as PageObjectResponse)
}

export async function deleteProject(id: string): Promise<void> {
  const notion = getNotionClient()
  await notion.pages.update({ page_id: id, archived: true })
}
