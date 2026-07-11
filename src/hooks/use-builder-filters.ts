"use client"

import { useCallback, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"

export interface BuilderFilters {
  query: string
  country: string
  city: string
  specialty: string
  tool: string
  seniority: string
  availability: string
  language: string
  laboralStatus: string
  modality: string
}

export function useBuilderFilters(): {
  filters: BuilderFilters
  setFilter: (key: keyof BuilderFilters, value: string) => void
  clearFilters: () => void
} {
  const router = useRouter()
  const searchParams = useSearchParams()

  const filters: BuilderFilters = useMemo(
    () => ({
      query: searchParams.get("q") ?? "",
      country: searchParams.get("country") ?? "",
      city: searchParams.get("city") ?? "",
      specialty: searchParams.get("specialty") ?? "",
      tool: searchParams.get("tool") ?? "",
      seniority: searchParams.get("seniority") ?? "",
      availability: searchParams.get("availability") ?? "",
      language: searchParams.get("language") ?? "",
      laboralStatus: searchParams.get("laboralStatus") ?? "",
      modality: searchParams.get("modality") ?? "",
    }),
    [searchParams],
  )

  const setFilter = useCallback(
    (key: keyof BuilderFilters, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      const paramKey = key === "query" ? "q" : key
      if (value) {
        params.set(paramKey, value)
      } else {
        params.delete(paramKey)
      }
      router.push(`?${params.toString()}`, { scroll: false })
    },
    [router, searchParams],
  )

  const clearFilters = useCallback(() => {
    router.push("/builders", { scroll: false })
  }, [router])

  return { filters, setFilter, clearFilters }
}
