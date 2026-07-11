"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, AlertCircle } from "lucide-react"
import type { LaunchMetrics, IncompletePublishedProfile } from "@/types/launch"

interface LaunchReadinessPanelProps {
  metrics: LaunchMetrics
}

function MetricCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  )
}

export function LaunchReadinessPanel({ metrics }: LaunchReadinessPanelProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Progreso hacia el launch</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Meta: {metrics.minProfilesForLaunch} perfiles completos y publicados
              </p>
            </div>
            <Badge variant={metrics.launchReady ? "default" : "secondary"}>
              {metrics.launchReady ? "Listo para lanzar" : "En cold start"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>
                {metrics.completePublished} / {metrics.minProfilesForLaunch} completos
              </span>
              <span className="text-muted-foreground">{metrics.progressToLaunch}%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${metrics.progressToLaunch}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            {metrics.launchReady ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-green-700">
                  Masa crítica alcanzada. Puedes activar el lanzamiento público.
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <span className="text-amber-700">
                  Faltan {metrics.minProfilesForLaunch - metrics.completePublished} perfiles
                  completos para el launch público.
                </span>
              </>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Modo actual: <strong>{metrics.launchMode}</strong>
            {metrics.launchMode === "private" &&
              " — registro abierto solo con link de invitación (?ref=seed)"}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard label="Publicados" value={metrics.published} />
        <MetricCard label="Completos" value={metrics.completePublished} />
        <MetricCard label="En revisión" value={metrics.inReview} />
        <MetricCard label="Clics contacto (30d)" value={metrics.contactClicks30d} />
      </div>

      {metrics.incompleteProfiles.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Publicados incompletos</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {metrics.incompleteProfiles.map((profile) => (
                <li key={profile.id} className="flex flex-col sm:flex-row sm:items-center gap-1">
                  <Link
                    href={`/builder/${profile.slug}`}
                    target="_blank"
                    className="font-medium hover:underline"
                  >
                    {profile.name}
                  </Link>
                  <span className="text-muted-foreground">
                    Falta: {profile.missing.join(", ")}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
