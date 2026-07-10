import { Suspense } from "react"
import type { Metadata } from "next"
import { getAllBuilders } from "@/lib/notion/builders"
import { BuildersDirectory } from "@/components/builders/builders-directory"
import { Skeleton } from "@/components/ui/skeleton"

export const revalidate = 900

export const metadata: Metadata = {
  title: "Directorio de AI Builders",
  description:
    "Encuentra AI Builders en Latinoamérica. Filtra por país, especialidad, herramientas y disponibilidad.",
}

function DirectorySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-full" />
      <div className="flex gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-36" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="h-36" />
        ))}
      </div>
    </div>
  )
}

export default async function BuildersPage() {
  const builders = await getAllBuilders().catch(() => [])

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 space-y-1">
        <h1 className="text-3xl font-bold">Directorio de AI Builders</h1>
        <p className="text-muted-foreground">
          Builders de inteligencia artificial en Latinoamérica
        </p>
      </div>
      <Suspense fallback={<DirectorySkeleton />}>
        <BuildersDirectory builders={builders} />
      </Suspense>
    </div>
  )
}
