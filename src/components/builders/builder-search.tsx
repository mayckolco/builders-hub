"use client"

import { useCallback, useTransition } from "react"
import { Input } from "@/components/ui/input"
import { Search, X } from "lucide-react"
import { useBuilderFilters } from "@/hooks/use-builder-filters"

export function BuilderSearch() {
  const { filters, setFilter } = useBuilderFilters()
  const [, startTransition] = useTransition()

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      startTransition(() => {
        setFilter("query", e.target.value)
      })
    },
    [setFilter],
  )

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Buscar por nombre, especialidad, herramientas..."
        value={filters.query}
        onChange={handleChange}
        className="pl-10 pr-10"
      />
      {filters.query && (
        <button
          onClick={() => setFilter("query", "")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
