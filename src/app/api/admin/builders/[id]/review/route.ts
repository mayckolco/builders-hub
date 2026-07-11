import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { isAdminEmail } from "@/lib/auth/admin"
import {
  getBuilderById,
  updateReviewStatus,
  updateLaboralStatusConfirmed,
} from "@/lib/notion/builders"
import { getProjectsByBuilderId } from "@/lib/notion/projects"
import { checkProfileCompleteness } from "@/lib/profile"
import { revalidateBuilderProfile } from "@/lib/revalidate-profile"

async function assertAdmin() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user || !isAdminEmail(user.email)) {
    return null
  }
  return user
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await assertAdmin()
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const action = body.action as "approve" | "reject"

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    const builder = await getBuilderById(id)
    if (!builder) {
      return NextResponse.json({ error: "Builder not found" }, { status: 404 })
    }

    if (builder.reviewStatus !== "En revisión") {
      return NextResponse.json(
        { error: "Solo se pueden moderar perfiles en revisión" },
        { status: 400 },
      )
    }

    if (action === "approve") {
      const projects = await getProjectsByBuilderId(builder.id)
      const completeness = checkProfileCompleteness(builder, projects)

      if (!completeness.complete) {
        return NextResponse.json(
          {
            error: "El perfil no cumple los criterios de publicación",
            missing: completeness.missing,
          },
          { status: 400 },
        )
      }

      const updated = await updateReviewStatus(id, "Publicado")
      await updateLaboralStatusConfirmed(id)
      revalidateBuilderProfile(updated.slug)

      return NextResponse.json({ data: updated })
    }

    const updated = await updateReviewStatus(id, "Rechazado")
    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error("PATCH /api/admin/builders/[id]/review error:", error)
    return NextResponse.json({ error: "Failed to update review status" }, { status: 500 })
  }
}
