/** Nombres de propiedades en la base Builders (Notion) */
export const BUILDER_PROPS = {
  name: "Nombre",
  slug: "Slug",
  headline: "Headline",
  bio: "Bio",
  photo: "Foto",
  city: "Ciudad",
  country: "País",
  languages: "Languages",
  industries: "Industries",
  specialties: "Especialidades",
  tools: "Herramientas",
  seniority: "Nivel",
  availability: "Disponibilidad",
  modality: "Modalidad",
  laboralStatus: "Status laboral",
  badges: "Badges",
  laboralStatusConfirmedAt: "Última confirmación de status",
  linkedin: "LinkedIn",
  twitter: "Twitter/X",
  github: "GitHub",
  website: "Website",
  reviewStatus: "Estado de publicación",
  supabaseUserId: "Supabase User ID",
} as const

/** Nombres de propiedades en la base Projects (Notion) */
export const PROJECT_PROPS = {
  title: "Nombre",
  builder: "Builder",
  description: "Descripción",
  demoUrl: "Demo URL",
  githubUrl: "GitHub URL",
  images: "Imágenes",
  stack: "Stack",
} as const

export const REVIEW_STATUS = {
  draft: "Borrador",
  inReview: "En revisión",
  published: "Publicado",
  rejected: "Rechazado",
} as const

/** Notion usa "Full Time"; la app usa "Full-time" */
export function toNotionAvailability(value: string): string {
  return value === "Full-time" ? "Full Time" : value
}

export function fromNotionAvailability(value: string): string {
  return value === "Full Time" ? "Full-time" : value
}
