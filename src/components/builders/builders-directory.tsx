"use client"

import { useMemo } from "react"
import { BuilderSearch } from "./builder-search"
import { BuilderFilters } from "./builder-filters"
import { BuilderGrid } from "./builder-grid"
import { useBuilderFilters } from "@/hooks/use-builder-filters"
import { useSearch } from "@/hooks/use-search"
import type { Builder } from "@/types/builder"

interface BuildersDirectoryProps {
  builders: Builder[]
}

export function BuildersDirectory({ builders }: BuildersDirectoryProps) {
  const { filters } = useBuilderFilters()
  const searched = useSearch(builders, filters.query)

  const cities = useMemo(() => {
    const unique = new Set<string>()
    for (const b of builders) {
      const city = b.city.trim()
      if (city) unique.add(city)
    }
    return [...unique]
  }, [builders])

  const filtered = useMemo(() => {
    return searched.filter((b) => {
      if (filters.country && b.country !== filters.country) return false
      if (filters.city && b.city.trim().toLowerCase() !== filters.city.toLowerCase()) return false
      if (filters.specialty && !b.specialties.includes(filters.specialty)) return false
      if (filters.tool && !b.tools.includes(filters.tool)) return false
      if (filters.language && !b.languages.includes(filters.language)) return false
      if (filters.seniority && b.seniority !== filters.seniority) return false
      if (filters.availability && b.availability !== filters.availability) return false
      if (filters.laboralStatus && b.laboralStatus !== filters.laboralStatus) return false
      if (filters.modality && b.modality !== filters.modality) return false
      return true
    })
  }, [searched, filters])

  return (
    <div className="space-y-6">
      <BuilderSearch />
      <BuilderFilters cities={cities} />
      <p className="text-sm text-muted-foreground">
        {filtered.length} builder{filtered.length !== 1 ? "s" : ""} encontrado
        {filtered.length !== 1 ? "s" : ""}
      </p>
      <BuilderGrid builders={filtered} />
    </div>
  )
}
