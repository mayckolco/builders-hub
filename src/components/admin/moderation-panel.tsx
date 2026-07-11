"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { CheckCircle2, XCircle, ExternalLink, Loader2 } from "lucide-react"
import type { Builder } from "@/types/builder"
import type { Project } from "@/types/project"
import type { ProfileCompletenessResult } from "@/lib/profile"

export interface ModerationItem {
  builder: Builder
  projects: Project[]
  completeness: ProfileCompletenessResult
}

interface ModerationPanelProps {
  items: ModerationItem[]
}

export function ModerationPanel({ items: initialItems }: ModerationPanelProps) {
  const router = useRouter()
  const [items, setItems] = useState(initialItems)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  async function handleAction(builderId: string, action: "approve" | "reject") {
    setLoadingId(builderId)

    try {
      const res = await fetch(`/api/admin/builders/${builderId}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })

      const data = await res.json()

      if (!res.ok) {
        const detail =
          data.missing?.length > 0
            ? `Falta: ${data.missing.join(", ")}`
            : (data.error ?? "Error al moderar")
        toast.error(detail)
        return
      }

      setItems((prev) => prev.filter((item) => item.builder.id !== builderId))
      toast.success(action === "approve" ? "Perfil publicado" : "Perfil rechazado")
      router.refresh()
    } catch {
      toast.error("Error de conexión")
    } finally {
      setLoadingId(null)
    }
  }

  if (items.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          No hay perfiles pendientes de revisión.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {items.map(({ builder, projects, completeness }) => (
        <Card key={builder.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-muted">
                  {builder.photoUrl ? (
                    <Image
                      src={builder.photoUrl}
                      alt={builder.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-medium text-muted-foreground">
                      {builder.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <CardTitle className="text-lg">{builder.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{builder.headline}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {builder.city ? `${builder.city}, ` : ""}
                    {builder.country} · {projects.length} proyecto
                    {projects.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <Badge variant={completeness.complete ? "default" : "secondary"}>
                {completeness.complete ? "Listo para publicar" : "Incompleto"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Criterios de publicación</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm">
                {completeness.complete ? (
                  <li className="flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Perfil completo
                  </li>
                ) : (
                  completeness.missing.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-amber-700">
                      <XCircle className="h-4 w-4" />
                      {item}
                    </li>
                  ))
                )}
              </ul>
            </div>

            {projects.length > 0 && (
              <div className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Proyectos: </span>
                {projects.map((p) => p.title).join(" · ")}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                size="sm"
                onClick={() => handleAction(builder.id, "approve")}
                disabled={loadingId === builder.id || !completeness.complete}
              >
                {loadingId === builder.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Aprobar y publicar"
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAction(builder.id, "reject")}
                disabled={loadingId === builder.id}
              >
                Rechazar
              </Button>
              {builder.reviewStatus === "Publicado" && (
                <Link
                  href={`/builder/${builder.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground px-2"
                >
                  Ver perfil
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
