"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ModerationPanel, type ModerationItem } from "@/components/admin/moderation-panel"
import { VerifiedPanel } from "@/components/admin/verified-panel"
import { LaunchReadinessPanel } from "@/components/admin/launch-readiness-panel"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import type { Builder } from "@/types/builder"
import type { LaunchMetrics } from "@/types/launch"

type Tab = "launch" | "review" | "verified"
type LoadState = "loading" | "ready" | "forbidden" | "error"

export default function AdminPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>("launch")
  const [state, setState] = useState<LoadState>("loading")
  const [reviewItems, setReviewItems] = useState<ModerationItem[]>([])
  const [publishedBuilders, setPublishedBuilders] = useState<Builder[]>([])
  const [metrics, setMetrics] = useState<LaunchMetrics | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [reviewRes, publishedRes, metricsRes] = await Promise.all([
          fetch("/api/admin/builders?status=En revisión"),
          fetch("/api/admin/builders?status=Publicado"),
          fetch("/api/admin/metrics"),
        ])

        if (cancelled) return

        if (reviewRes.status === 403 || publishedRes.status === 403 || metricsRes.status === 403) {
          setState("forbidden")
          router.replace("/dashboard")
          return
        }

        if (reviewRes.status === 401 || reviewRes.status === 404) {
          setState("forbidden")
          router.replace("/register?next=/admin")
          return
        }

        if (!reviewRes.ok || !publishedRes.ok || !metricsRes.ok) {
          const json = await reviewRes.json().catch(() => ({}))
          setError(json.error ?? "No se pudo cargar los perfiles")
          setState("error")
          return
        }

        const reviewJson = await reviewRes.json()
        const publishedJson = await publishedRes.json()
        const metricsJson = await metricsRes.json()

        setReviewItems(reviewJson.data ?? [])
        setPublishedBuilders(
          (publishedJson.data ?? []).map(
            (item: { builder: Builder }) => item.builder,
          ),
        )
        setMetrics(metricsJson.data ?? null)
        setState("ready")
      } catch {
        if (!cancelled) {
          setError("Error de conexión. ¿Está corriendo el servidor de desarrollo?")
          setState("error")
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [router])

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 space-y-1">
        <h1 className="text-2xl font-bold">Panel de administración</h1>
        <p className="text-muted-foreground">
          Cold start, moderación y badges Verified.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant={tab === "launch" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("launch")}
        >
          Launch ({metrics?.completePublished ?? "…"}/{metrics?.minProfilesForLaunch ?? 50})
        </Button>
        <Button
          variant={tab === "review" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("review")}
        >
          En revisión ({reviewItems.length})
        </Button>
        <Button
          variant={tab === "verified" ? "default" : "outline"}
          size="sm"
          onClick={() => setTab("verified")}
        >
          Badges Verified ({publishedBuilders.length})
        </Button>
      </div>

      {state === "loading" && (
        <div className="space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      )}

      {state === "error" && error && (
        <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-3">{error}</p>
      )}

      {state === "ready" && tab === "launch" && metrics && (
        <LaunchReadinessPanel metrics={metrics} />
      )}

      {state === "ready" && tab === "review" && (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {reviewItems.length} perfil{reviewItems.length !== 1 ? "es" : ""} en revisión
          </p>
          <ModerationPanel items={reviewItems} />
        </>
      )}

      {state === "ready" && tab === "verified" && (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            Otorga Verified a builders con perfil completo, proyecto con demo/repo e identidad
            validada.
          </p>
          <VerifiedPanel builders={publishedBuilders} />
        </>
      )}
    </div>
  )
}
