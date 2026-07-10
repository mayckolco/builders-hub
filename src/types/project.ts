export interface Project {
  id: string // Notion page ID
  builderId: string // Notion Builder page ID
  title: string
  description: string
  url: string
  imageUrl: string
  tags: string[]
  year: number | null
  createdAt: string
}
