"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { VerifiedBadge } from "@/components/builders/verified-badge"
import { hasVerifiedBadge } from "@/lib/badges"
import { toast } from "sonner"
import { ExternalLink, Loader2 } from "lucide-react"
import type { Builder } from "@/types/builder"

interface VerifiedPanelProps {
  builders: Builder[]
}

export function VerifiedPanel({ builders: initialBuilders }: VerifiedPanelProps) {
  const router = useRouter()
  const [builders, setBuilders] = useState(initialBuilders)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  async function handleToggle(builder: Builder) {
    const verified = !hasVerifiedBadge(builder.badges)
    setLoadingId(builder.id)

    try {
      const res = await fetch(`/api/admin/builders/${builder.id}/badges`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error ?? "Error al actualizar badge")
        return
      }

      setBuilders((prev) =>
        prev.map((b) => (b.id === builder.id ? data.data : b)),
      )
      toast.success(verified ? "Badge Verified otorgado" : "Badge Verified removido")
      router.refresh()
    } catch {
      toast.error("Error de conexión")
    } finally {
      setLoadingId(null)
    }
  }

  if (builders.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          No hay perfiles publicados todavía.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {builders.map((builder) => {
        const verified = hasVerifiedBadge(builder.badges)
        return (
          <Card key={builder.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
                    {builder.photoUrl ? (
                      <Image
                        src={builder.photoUrl}
                        alt={builder.name}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-medium text-muted-foreground">
                        {builder.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{builder.name}</CardTitle>
                      {verified && <VerifiedBadge />}
                    </div>
                    <p className="text-sm text-muted-foreground">{builder.headline}</p>
                  </div>
                </div>
                <Badge variant={verified ? "default" : "secondary"}>
                  {verified ? "Verified" : "Sin badge"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2 pt-0">
              <Button
                size="sm"
                variant={verified ? "outline" : "default"}
                onClick={() => handleToggle(builder)}
                disabled={loadingId === builder.id}
              >
                {loadingId === builder.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : verified ? (
                  "Quitar Verified"
                ) : (
                  "Otorgar Verified"
                )}
              </Button>
              <Link
                href={`/builder/${builder.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground px-2"
              >
                Ver perfil
                <ExternalLink className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
