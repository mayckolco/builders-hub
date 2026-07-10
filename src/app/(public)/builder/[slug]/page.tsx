import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getAllBuilders, getBuilderBySlug } from "@/lib/notion/builders"
import { getProjectsByBuilderId } from "@/lib/notion/projects"
import { ProfileHero } from "@/components/profile/profile-hero"
import { ProfileProjects } from "@/components/profile/profile-projects"
import { ProfileContactButtons } from "@/components/profile/profile-contact-button"
import { Separator } from "@/components/ui/separator"

export const revalidate = 900

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  try {
    const builders = await getAllBuilders()
    return builders.map((b) => ({ slug: b.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  try {
    const builder = await getBuilderBySlug(slug)
    if (!builder) return {}
    return {
      title: builder.name,
      description: builder.headline,
      openGraph: {
        title: `${builder.name} | Builders Hub`,
        description: builder.headline,
        images: builder.photoUrl ? [{ url: builder.photoUrl }] : [],
      },
    }
  } catch {
    return {}
  }
}

export default async function BuilderProfilePage({ params }: PageProps) {
  const { slug } = await params
  const builder = await getBuilderBySlug(slug)

  if (!builder || builder.reviewStatus !== "Publicado") {
    notFound()
  }

  const projects = await getProjectsByBuilderId(builder.id)

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 space-y-8">
      <ProfileHero builder={builder} />
      <ProfileContactButtons builder={builder} />
      {projects.length > 0 && (
        <>
          <Separator />
          <ProfileProjects projects={projects} />
        </>
      )}
    </div>
  )
}
