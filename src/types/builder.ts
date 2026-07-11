export type LaboralStatus =
  | "Disponible para freelance"
  | "Buscando trabajo"
  | "Abierto a conversar"
  | "No disponible"
  | "Status sin actualizar"

export type ReviewStatus = "En revisión" | "Publicado" | "Rechazado" | "Borrador"

export type Modality = "Remoto" | "Presencial" | "Híbrido"

export interface Builder {
  id: string // Notion page ID
  slug: string
  name: string
  headline: string
  bio: string
  photoUrl: string
  city: string
  country: string
  languages: string[]
  industries: string[]
  specialties: string[]
  tools: string[]
  seniority: "Junior" | "Mid" | "Senior" | "Expert"
  availability: "Freelance" | "Full-time" | "Consultoría" | "Mentoría"
  modality: Modality | ""
  laboralStatus: LaboralStatus
  badges: string[]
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
