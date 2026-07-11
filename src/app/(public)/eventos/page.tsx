import type { Metadata } from "next"
import { EventCard } from "@/components/events/event-card"
import { getLumaEvents, splitEventsByTime } from "@/lib/luma/events"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Eventos",
  description:
    "Meetups, hackathons y eventos de la comunidad AI Builders en Latinoamérica.",
}

export default async function EventosPage() {
  let upcoming: Awaited<ReturnType<typeof getLumaEvents>> = []
  let error: string | null = null

  try {
    const events = await getLumaEvents()
    upcoming = splitEventsByTime(events).upcoming
  } catch {
    error =
      "No pudimos cargar el calendario en este momento. Intenta de nuevo más tarde."
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold">Eventos</h1>
        <p className="max-w-2xl text-muted-foreground">
          Meetups, hackathons y encuentros de la comunidad Hack0. Sincronizado
          desde el calendario de Luma.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          {error}
        </div>
      ) : (
        <div className="space-y-4">
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold">Próximos eventos</h2>
              <span className="text-sm text-muted-foreground">
                {upcoming.length} evento{upcoming.length !== 1 ? "s" : ""}
              </span>
            </div>
            {upcoming.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {upcoming.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
                No hay eventos próximos publicados en el calendario.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
