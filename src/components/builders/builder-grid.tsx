import { BuilderCard } from "./builder-card"
import type { Builder } from "@/types/builder"

interface BuilderGridProps {
  builders: Builder[]
}

export function BuilderGrid({ builders }: BuilderGridProps) {
  if (builders.length === 0) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        <p className="text-lg">No se encontraron builders con esos filtros.</p>
        <p className="text-sm mt-1">Intenta ajustar la búsqueda.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {builders.map((builder) => (
        <BuilderCard key={builder.id} builder={builder} />
      ))}
    </div>
  )
}
