import type { MetadataRoute } from "next"
import { getAllBuilders } from "@/lib/notion/builders"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  const builders = await getAllBuilders().catch(() => [])

  const builderUrls = builders.map((b) => ({
    url: `${appUrl}/builder/${b.slug}`,
    lastModified: new Date(b.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }))

  return [
    { url: appUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    {
      url: `${appUrl}/builders`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${appUrl}/eventos`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...builderUrls,
  ]
}
