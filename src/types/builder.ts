export type LaboralStatus =
  | "Disponible"
  | "Abierto a oportunidades"
  | "No disponible"
  | "Status sin actualizar"

export type ReviewStatus = "En revisión" | "Publicado" | "Rechazado" | "Borrador"

export interface Builder {
  id: string // Notion page ID
  slug: string
  name: string
  headline: string
  bio: string
  photoUrl: string
  city: string
  country: string
  specialties: string[]
  tools: string[]
  seniority: "Junior" | "Mid" | "Senior" | "Lead" | "Staff"
  availability: "Freelance" | "Full-time" | "Part-time" | "No disponible"
  laboralStatus: LaboralStatus
  laboralStatusConfirmedAt: string | null // ISO date
  linkedinUrl: string
  twitterUrl: string
  githubUrl: string
  websiteUrl: string
  reviewStatus: ReviewStatus
  supabaseUserId: string
  createdAt: string
  updatedAt: string
}
