import Link from "next/link"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "./status-badge"
import { VerifiedBadge } from "./verified-badge"
import { hasVerifiedBadge } from "@/lib/badges"
import { MapPin } from "lucide-react"
import type { Builder } from "@/types/builder"

interface BuilderCardProps {
  builder: Builder
}

export function BuilderCard({ builder }: BuilderCardProps) {
  return (
    <Link href={`/builder/${builder.slug}`} className="group block">
      <Card className="h-full transition-shadow group-hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-muted">
              {builder.photoUrl ? (
                <Image
                  src={builder.photoUrl}
                  alt={builder.name}
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-muted-foreground">
                  {builder.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold leading-tight truncate">{builder.name}</h3>
                {hasVerifiedBadge(builder.badges) && <VerifiedBadge />}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                {builder.headline}
              </p>
              <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">
                  {builder.city ? `${builder.city}, ` : ""}{builder.country}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <StatusBadge status={builder.laboralStatus} />
            {builder.specialties.slice(0, 3).map((s) => (
              <Badge key={s} variant="secondary" className="text-xs">
                {s}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
