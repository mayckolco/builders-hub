export interface LumaEvent {
  id: string
  title: string
  start: Date
  end: Date
  location: string
  organizer: string
  url: string
  lat?: number
  lng?: number
}
