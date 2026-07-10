import "server-only"
import { Client } from "@notionhq/client"

let notionClient: Client | null = null

export function getNotionClient(): Client {
  if (!notionClient) {
    const token = process.env.NOTION_TOKEN
    if (!token) {
      throw new Error("NOTION_TOKEN environment variable is not set")
    }
    notionClient = new Client({ auth: token })
  }
  return notionClient
}
