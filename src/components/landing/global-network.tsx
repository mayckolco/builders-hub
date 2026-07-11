"use client"

import { WorldMap } from "@/components/ui/map"
import type { MapDot } from "@/lib/builder-map-dots"

interface GlobalNetworkProps {
  dots: MapDot[]
  countryCount: number
}

export function GlobalNetwork({ dots, countryCount }: GlobalNetworkProps) {
  return (
    <section className="w-full py-16 md:py-24">
      <div className="mx-auto max-w-7xl text-center">
        <p className="text-xl font-bold text-foreground md:text-4xl">
          Red de builders en Latinoamérica
        </p>
        <p className="mx-auto max-w-2xl py-4 text-sm text-muted-foreground md:text-lg">
          {countryCount > 0
            ? `Builders activos en ${countryCount} país${countryCount !== 1 ? "es" : ""} de la región. Conecta con talento de IA cerca de ti.`
            : "Estamos construyendo la red de AI Builders en Latinoamérica. Los países aparecerán aquí conforme se publiquen perfiles."}
        </p>
      </div>
      <div className="mx-auto mt-6 max-w-7xl px-4">
        <WorldMap dots={dots} lineColor="#0ea5e9" loop={dots.length > 1} />
      </div>
    </section>
  )
}
