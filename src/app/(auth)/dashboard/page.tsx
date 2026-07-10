import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getBuilderBySupabaseUserId } from "@/lib/notion/builders"
import { BuilderProfileForm } from "@/components/forms/builder-profile-form"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ExternalLink } from "lucide-react"

export const metadata: Metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) redirect("/register")

  const builder = await getBuilderBySupabaseUserId(session.user.id).catch(() => null)
  if (!builder) redirect("/register/profile")

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Mi perfil</h1>
          <div className="flex items-center gap-2">
            <Badge
              variant={builder.reviewStatus === "Publicado" ? "default" : "secondary"}
            >
              {builder.reviewStatus}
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
          specialties: builder.specialties,
          tools: builder.tools,
          seniority: builder.seniority,
          availability: builder.availability,
          laboralStatus: builder.laboralStatus === "Status sin actualizar" ? "Disponible" : builder.laboralStatus as "Disponible" | "Abierto a oportunidades" | "No disponible",
          linkedinUrl: builder.linkedinUrl,
          twitterUrl: builder.twitterUrl,
          githubUrl: builder.githubUrl,
          websiteUrl: builder.websiteUrl,
        }}
      />
    </div>
  )
}
