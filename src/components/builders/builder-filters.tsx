"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useBuilderFilters } from "@/hooks/use-builder-filters"
import {
  COUNTRIES,
  SPECIALTIES,
  TOOLS,
  SENIORITY_LEVELS,
  AVAILABILITY_OPTIONS,
} from "@/constants/filters"
import { X } from "lucide-react"

export function BuilderFilters() {
  const { filters, setFilter, clearFilters } = useBuilderFilters()

  const hasActiveFilters =
    filters.country ||
    filters.specialty ||
    filters.tool ||
    filters.seniority ||
    filters.availability

  function makeHandler(key: keyof typeof filters) {
    return (v: string | null) => setFilter(key, v === "__all__" || !v ? "" : v)
  }

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <Select value={filters.country || undefined} onValueChange={makeHandler("country")}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="País" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos</SelectItem>
          {COUNTRIES.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.specialty || undefined} onValueChange={makeHandler("specialty")}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Especialidad" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas</SelectItem>
          {SPECIALTIES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.tool || undefined} onValueChange={makeHandler("tool")}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Herramienta" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas</SelectItem>
          {TOOLS.map((t) => (
            <SelectItem key={t} value={t}>
              {t}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.seniority || undefined} onValueChange={makeHandler("seniority")}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Seniority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos</SelectItem>
          {SENIORITY_LEVELS.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.availability || undefined}
        onValueChange={makeHandler("availability")}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Disponibilidad" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas</SelectItem>
          {AVAILABILITY_OPTIONS.map((a) => (
            <SelectItem key={a} value={a}>
              {a}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
          <X className="h-3 w-3" />
          Limpiar
        </Button>
      )}
    </div>
  )
}
