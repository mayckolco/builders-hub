import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { StatusBadge } from "@/components/builders/status-badge"
import { VerifiedBadge } from "@/components/builders/verified-badge"
import { hasVerifiedBadge } from "@/lib/badges"
import { MapPin } from "lucide-react"
import type { Builder } from "@/types/builder"

interface ProfileHeroProps {
  builder: Builder
}

export function ProfileHero({ builder }: ProfileHeroProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start gap-6">
        <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-full bg-muted">
          {builder.photoUrl ? (
            <Image
              src={builder.photoUrl}
              alt={builder.name}
              fill
              className="object-cover"
              sizes="96px"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-muted-foreground">
              {builder.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold">{builder.name}</h1>
            {hasVerifiedBadge(builder.badges) && <VerifiedBadge />}
          </div>
          <p className="text-lg text-muted-foreground">{builder.headline}</p>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={builder.laboralStatus} />
            {builder.seniority && (
              <Badge variant="outline">{builder.seniority}</Badge>
            )}
            {builder.availability && (
              <Badge variant="outline">{builder.availability}</Badge>
            )}
            {builder.modality && (
              <Badge variant="outline">{builder.modality}</Badge>
            )}
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {builder.city ? `${builder.city}, ` : ""}{builder.country}
            </span>
            {builder.languages.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {builder.languages.join(" · ")}
              </span>
            )}
          </div>
        </div>
      </div>
      {builder.bio && (
        <>
          <Separator />
          <p className="text-muted-foreground leading-relaxed">{builder.bio}</p>
        </>
      )}
      {builder.industries.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Industrias
          </h2>
          <div className="flex flex-wrap gap-2">
            {builder.industries.map((i) => (
              <Badge key={i} variant="outline">
                {i}
              </Badge>
            ))}
          </div>
        </div>
      )}
      {builder.specialties.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Especialidades
          </h2>
          <div className="flex flex-wrap gap-2">
            {builder.specialties.map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
        </div>
      )}
      {builder.tools.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Herramientas
          </h2>
          <div className="flex flex-wrap gap-2">
            {builder.tools.map((t) => (
              <Badge key={t} variant="secondary">
                {t}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
