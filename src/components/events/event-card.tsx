import Link from "next/link"
import { CalendarDays, ExternalLink, MapPin, User } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { LumaEvent } from "@/types/event"

interface EventCardProps {
  event: LumaEvent
  past?: boolean
}

function formatEventDate(start: Date, end: Date): string {
  const dateFormatter = new Intl.DateTimeFormat("es", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
  const timeFormatter = new Intl.DateTimeFormat("es", {
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  })

  const sameDay = start.toDateString() === end.toDateString()
  if (sameDay) {
    return `${dateFormatter.format(start)} · ${timeFormatter.format(start)} – ${timeFormatter.format(end)}`
  }

  return `${dateFormatter.format(start)} – ${dateFormatter.format(end)}`
}

function formatLocation(location: string): string {
  if (location.startsWith("https://")) {
    return "Evento en línea"
  }
  return location.split("\n")[0]
}

export function EventCard({ event, past = false }: EventCardProps) {
  return (
    <Card
      className={`h-full transition-shadow hover:shadow-md ${past ? "opacity-80" : ""}`}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="line-clamp-2 text-lg leading-snug">
            {event.title}
          </CardTitle>
          <Badge variant={past ? "secondary" : "default"}>
            {past ? "Finalizado" : "Próximo"}
          </Badge>
        </div>
        <CardDescription className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0" />
          <span>{formatEventDate(event.start, event.end)}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="line-clamp-2">{formatLocation(event.location)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="h-4 w-4 shrink-0" />
          <span className="truncate">{event.organizer}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Link
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          Ver en Luma
          <ExternalLink className="h-4 w-4" />
        </Link>
      </CardFooter>
    </Card>
  )
}
