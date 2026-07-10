import "server-only"
import { getNotionClient } from "./client"
import { transformProject } from "./transform"
import type { Project } from "@/types/project"
import type { PageObjectResponse, CreatePageParameters } from "@notionhq/client/build/src/api-endpoints"

const DB_ID = () => {
  const id = process.env.NOTION_PROJECTS_DB_ID
  if (!id) throw new Error("NOTION_PROJECTS_DB_ID is not set")
  return id
}

type NotionProperties = CreatePageParameters["properties"]

export async function getProjectsByBuilderId(builderId: string): Promise<Project[]> {
  const notion = getNotionClient()
  const response = await notion.databases.query({
    database_id: DB_ID(),
    filter: {
      property: "Builder",
      relation: { contains: builderId },
    },
  })

  return response.results
    .filter((r): r is PageObjectResponse => r.object === "page" && "properties" in r)
    .map(transformProject)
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
  const page = await notion.pages.create({
    parent: { database_id: DB_ID() },
    properties: {
      Title: { title: [{ text: { content: input.title } }] },
      Builder: { relation: [{ id: input.builderId }] },
      Description: { rich_text: [{ text: { content: input.description } }] },
      URL: { rich_text: [{ text: { content: input.url } }] },
      "Image URL": { rich_text: [{ text: { content: input.imageUrl } }] },
      Tags: { multi_select: input.tags.map((t) => ({ name: t })) },
      ...(input.year ? { Year: { number: input.year } } : {}),
    } as NotionProperties,
  })

  return transformProject(page as PageObjectResponse)
}

export interface UpdateProjectInput extends Partial<Omit<CreateProjectInput, "builderId">> {}

export async function updateProject(id: string, input: UpdateProjectInput): Promise<Project> {
  const notion = getNotionClient()
  const properties: Record<string, unknown> = {}

  if (input.title !== undefined)
    properties["Title"] = { title: [{ text: { content: input.title } }] }
  if (input.description !== undefined)
    properties["Description"] = { rich_text: [{ text: { content: input.description } }] }
  if (input.url !== undefined)
    properties["URL"] = { rich_text: [{ text: { content: input.url } }] }
  if (input.imageUrl !== undefined)
    properties["Image URL"] = { rich_text: [{ text: { content: input.imageUrl } }] }
  if (input.tags !== undefined)
    properties["Tags"] = { multi_select: input.tags.map((t) => ({ name: t })) }
  if (input.year !== undefined)
    properties["Year"] = input.year ? { number: input.year } : { number: null }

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
