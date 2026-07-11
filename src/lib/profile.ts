import type { Builder } from "@/types/builder"
import type { Project } from "@/types/project"

export interface ProfileCompletenessResult {
  complete: boolean
  missing: string[]
  projectCount: number
}

export function isProfileComplete(
  builder: Parameters<typeof checkProfileCompleteness>[0],
  projects: Parameters<typeof checkProfileCompleteness>[1],
): boolean {
  return checkProfileCompleteness(builder, projects).complete
}

export function checkProfileCompleteness(
  builder: Pick<
    Builder,
    | "name"
    | "headline"
    | "bio"
    | "photoUrl"
    | "country"
    | "languages"
    | "industries"
    | "specialties"
    | "tools"
    | "linkedinUrl"
    | "githubUrl"
  >,
  projects: Pick<Project, "title" | "description" | "url">[],
): ProfileCompletenessResult {
  const missing: string[] = []

  if (!builder.name.trim()) missing.push("Nombre")
  if (!builder.headline.trim()) missing.push("Titular profesional")
  if (!builder.bio.trim()) missing.push("Bio")
  if (!builder.photoUrl) missing.push("Foto de perfil")
  if (!builder.country) missing.push("País")
  if (builder.languages.length === 0) missing.push("Idiomas")
  if (builder.industries.length === 0) missing.push("Industrias")
  if (builder.specialties.length === 0) missing.push("Especialidades")
  if (builder.tools.length === 0) missing.push("Herramientas")
  if (!builder.linkedinUrl && !builder.githubUrl)
    missing.push("LinkedIn o GitHub (identidad verificable)")

  if (projects.length === 0) {
    missing.push("Al menos 1 proyecto")
  } else {
    const hasValidProject = projects.some(
      (p) => p.title.trim() && p.description.trim().length >= 10,
    )
    if (!hasValidProject) {
      missing.push("Proyecto con nombre y descripción")
    }
  }

  return {
    complete: missing.length === 0,
    missing,
    projectCount: projects.length,
  }
}
