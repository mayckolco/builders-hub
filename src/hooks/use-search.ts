"use client"

import { useMemo, useRef } from "react"
import { buildSearchIndex, searchBuilders } from "@/lib/search/index"
import type { Builder } from "@/types/builder"

export function useSearch(builders: Builder[], query: string): Builder[] {
  const indexRef = useRef<ReturnType<typeof buildSearchIndex> | null>(null)

  const index = useMemo(() => {
    indexRef.current = buildSearchIndex(builders)
    return indexRef.current
  }, [builders])

  return useMemo(() => {
    if (!query.trim()) return builders
    return searchBuilders(index, query)
  }, [index, query, builders])
}
