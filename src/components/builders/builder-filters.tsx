"use client"

import { useMemo } from "react"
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
  LANGUAGES,
  LABORAL_STATUS_OPTIONS,
  MODALITY_OPTIONS,
} from "@/constants/filters"
import { X } from "lucide-react"

interface BuilderFiltersProps {
  cities: string[]
}

export function BuilderFilters({ cities }: BuilderFiltersProps) {
  const { filters, setFilter, clearFilters } = useBuilderFilters()

  const sortedCities = useMemo(
    () => [...cities].sort((a, b) => a.localeCompare(b, "es")),
    [cities],
  )

  const hasActiveFilters =
    filters.country ||
    filters.city ||
    filters.specialty ||
    filters.tool ||
    filters.seniority ||
    filters.availability ||
    filters.language ||
    filters.laboralStatus ||
    filters.modality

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

      {sortedCities.length > 0 && (
        <Select value={filters.city || undefined} onValueChange={makeHandler("city")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Ciudad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">Todas</SelectItem>
            {sortedCities.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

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

      <Select value={filters.language || undefined} onValueChange={makeHandler("language")}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Idioma" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos</SelectItem>
          {LANGUAGES.map((l) => (
            <SelectItem key={l} value={l}>
              {l}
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

      <Select
        value={filters.laboralStatus || undefined}
        onValueChange={makeHandler("laboralStatus")}
      >
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Status laboral" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos</SelectItem>
          {LABORAL_STATUS_OPTIONS.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.modality || undefined} onValueChange={makeHandler("modality")}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Modalidad" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas</SelectItem>
          {MODALITY_OPTIONS.map((m) => (
            <SelectItem key={m} value={m}>
              {m}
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
