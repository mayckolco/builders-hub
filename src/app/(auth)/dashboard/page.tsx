import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getBuilderBySupabaseUserId } from "@/lib/notion/builders"
import { getProjectsByBuilderId } from "@/lib/notion/projects"
import { BuilderProfileForm } from "@/components/forms/builder-profile-form"
import { ProjectsSection } from "@/components/forms/projects-section"
import { Badge } from "@/components/ui/badge"
import { isProfileComplete, checkProfileCompleteness } from "@/lib/profile"
import { toEditableLaboralStatus } from "@/lib/laboral-status"
import { ShareProfileKit } from "@/components/dashboard/share-profile-kit"
import Link from "next/link"
import { AlertCircle, ExternalLink } from "lucide-react"

export const metadata: Metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) redirect("/register")

  const builder = await getBuilderBySupabaseUserId(session.user.id).catch(() => null)
  if (!builder) redirect("/register/profile")

  const projects = await getProjectsByBuilderId(builder.id).catch(() => [])
  const profileComplete = isProfileComplete(builder, projects)
  const completeness = checkProfileCompleteness(builder, projects)

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Mi perfil</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={builder.reviewStatus === "Publicado" ? "default" : "secondary"}
            >
              {builder.reviewStatus}
            </Badge>
            <Badge variant={profileComplete ? "default" : "outline"}>
              {profileComplete ? "Perfil completo" : "Perfil incompleto"}
            </Badge>
            {builder.reviewStatus === "Publicado" && (
              <Link
                href={`/builder/${builder.slug}`}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                target="_blank"
              >
                Ver perfil público
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {!profileComplete && (
        <div className="mb-6 flex gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p>
              Tu perfil necesita cumplir todos los criterios de publicación para pasar revisión.
            </p>
            {completeness.missing.length > 0 && (
              <p className="mt-1 text-muted-foreground">
                Falta: {completeness.missing.join(", ")}
              </p>
            )}
          </div>
        </div>
      )}

      {builder.reviewStatus === "Publicado" && (
        <ShareProfileKit slug={builder.slug} name={builder.name} />
      )}

      <div className="mb-10">
        <ProjectsSection
          key={projects.map((p) => p.id).join("-")}
          projects={projects}
          userId={session.user.id}
        />
      </div>

      <BuilderProfileForm
        userId={session.user.id}
        builderId={builder.id}
        mode="edit"
        defaultValues={{
          name: builder.name,
          headline: builder.headline,
          bio: builder.bio,
          photoUrl: builder.photoUrl,
          city: builder.city,
          country: builder.country,
          languages: builder.languages,
          industries: builder.industries,
          specialties: builder.specialties,
          tools: builder.tools,
          seniority: builder.seniority,
          availability: builder.availability,
          modality: builder.modality,
          laboralStatus: toEditableLaboralStatus(builder.laboralStatus),
          linkedinUrl: builder.linkedinUrl,
          twitterUrl: builder.twitterUrl,
          githubUrl: builder.githubUrl,
          websiteUrl: builder.websiteUrl,
        }}
      />
    </div>
  )
}
