"use client"

import { BuildersGlobe } from "@/components/landing/builders-globe"
import type { GlobeMarker } from "@/lib/builder-globe-markers"

interface GlobalNetworkProps {
  markers: GlobeMarker[]
  cityCount: number
  countryCount: number
}

export function GlobalNetwork({
  markers,
  cityCount,
  countryCount,
}: GlobalNetworkProps) {
  return (
    <section className="w-full py-16 md:py-24">
      <div className="mx-auto max-w-7xl text-center">
        <p className="text-xl font-bold text-foreground md:text-4xl">
          Red de builders en Latinoamérica
        </p>
        <p className="mx-auto max-w-2xl py-4 text-sm text-muted-foreground md:text-lg">
          {cityCount > 0
            ? `Builders activos en ${cityCount} ciudad${cityCount !== 1 ? "es" : ""} de ${countryCount} país${countryCount !== 1 ? "es" : ""}. Conecta con talento de IA cerca de ti.`
            : "Estamos construyendo la red de AI Builders en Latinoamérica. Las ciudades aparecerán aquí conforme se publiquen perfiles."}
        </p>
      </div>
      <div className="mx-auto mt-6 max-w-7xl px-4">
        <BuildersGlobe markers={markers} />
      </div>
    </section>
  )
}
