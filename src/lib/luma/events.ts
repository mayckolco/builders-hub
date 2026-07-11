import type { LumaEvent } from "@/types/event"

const LUMA_CALENDAR_ICS_URL =
  "https://api.luma.com/ics/get?entity=calendar&id=cal-HBdmsARYSzYhpuc"

function unfoldIcs(content: string): string {
  return content.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "")
}

function parseIcsDate(value: string): Date {
  const normalized = value.trim()
  if (/^\d{8}T\d{6}Z$/.test(normalized)) {
    const year = normalized.slice(0, 4)
    const month = normalized.slice(4, 6)
    const day = normalized.slice(6, 8)
    const hour = normalized.slice(9, 11)
    const minute = normalized.slice(11, 13)
    const second = normalized.slice(13, 15)
    return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`)
  }
  return new Date(normalized)
}

function extractField(block: string, key: string): string | undefined {
  const regex = new RegExp(`^${key}(?:;[^:]*)?:(.*)$`, "m")
  const match = block.match(regex)
  return match?.[1]?.trim()
}

function extractOrganizer(block: string): string {
  const match = block.match(/ORGANIZER;CN="([^"]+)"/)
  return match?.[1]?.trim() ?? "Hack0 Community"
}

function extractUrl(description: string, location: string): string {
  const fromDescription = description.match(/https:\/\/luma\.com\/[^\s\\n]+/i)
  if (fromDescription) return fromDescription[0]

  if (location.startsWith("https://luma.com/")) return location

  const eventUrl = location.match(/https:\/\/luma\.com\/event\/[^\s\\n]+/i)
  if (eventUrl) return eventUrl[0]

  return "https://lu.ma"
}

function parseGeo(block: string): { lat?: number; lng?: number } {
  const geo = extractField(block, "GEO")
  if (!geo) return {}
  const [lat, lng] = geo.split(";").map(Number)
  if (Number.isNaN(lat) || Number.isNaN(lng)) return {}
  return { lat, lng }
}

function parseIcsEvents(content: string): LumaEvent[] {
  const unfolded = unfoldIcs(content)
  const blocks = unfolded.split("BEGIN:VEVENT").slice(1)

  return blocks
    .map((block) => {
      const uid = extractField(block, "UID")
      const summary = extractField(block, "SUMMARY")
      const dtStart = extractField(block, "DTSTART")
      const dtEnd = extractField(block, "DTEND")
      if (!uid || !summary || !dtStart || !dtEnd) return null

      const description = extractField(block, "DESCRIPTION") ?? ""
      const location = extractField(block, "LOCATION") ?? ""
      const geo = parseGeo(block)

      return {
        id: uid,
        title: summary,
        start: parseIcsDate(dtStart),
        end: parseIcsDate(dtEnd),
        location,
        organizer: extractOrganizer(block),
        url: extractUrl(description, location),
        ...geo,
      } satisfies LumaEvent
    })
    .filter((event): event is LumaEvent => event !== null)
}

export async function getLumaEvents(): Promise<LumaEvent[]> {
  const response = await fetch(LUMA_CALENDAR_ICS_URL, {
    headers: {
      "User-Agent": "BuildersHub/1.0",
    },
    next: { revalidate: 3600 },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch Luma calendar: ${response.status}`)
  }

  const content = await response.text()
  return parseIcsEvents(content).sort(
    (a, b) => a.start.getTime() - b.start.getTime(),
  )
}

export function splitEventsByTime(events: LumaEvent[], now = new Date()) {
  const upcoming = events.filter((event) => event.end >= now)
  const past = events.filter((event) => event.end < now).reverse()
  return { upcoming, past }
}
