import FuseModule from "fuse.js"
import type { IFuseOptions } from "fuse.js"
import type { Builder } from "@/types/builder"

const FUSE_OPTIONS: IFuseOptions<Builder> = {
  keys: [
    { name: "name", weight: 0.35 },
    { name: "headline", weight: 0.25 },
    { name: "specialties", weight: 0.15 },
    { name: "tools", weight: 0.1 },
    { name: "industries", weight: 0.05 },
    { name: "languages", weight: 0.05 },
    { name: "city", weight: 0.025 },
    { name: "country", weight: 0.025 },
  ],
  threshold: 0.4,
  includeScore: true,
}

export function buildSearchIndex(builders: Builder[]): FuseModule<Builder> {
  return new FuseModule(builders, FUSE_OPTIONS)
}

export function searchBuilders(index: FuseModule<Builder>, query: string): Builder[] {
  if (!query.trim()) return []
  return index.search(query).map((r) => r.item)
}
