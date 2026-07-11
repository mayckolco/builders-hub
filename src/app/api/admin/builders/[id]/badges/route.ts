import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { isAdminEmail } from "@/lib/auth/admin"
import { getBuilderById, updateBuilderBadges } from "@/lib/notion/builders"
import { toggleVerifiedBadge } from "@/lib/badges"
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
    const verified = body.verified as boolean

    if (typeof verified !== "boolean") {
      return NextResponse.json({ error: "verified must be a boolean" }, { status: 400 })
    }

    const builder = await getBuilderById(id)
    if (!builder) {
      return NextResponse.json({ error: "Builder not found" }, { status: 404 })
    }

    if (builder.reviewStatus !== "Publicado") {
      return NextResponse.json(
        { error: "Solo se pueden otorgar badges a perfiles publicados" },
        { status: 400 },
      )
    }

    const badges = toggleVerifiedBadge(builder.badges, verified)
    const updated = await updateBuilderBadges(id, badges)
    revalidateBuilderProfile(updated.slug)

    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error("PATCH /api/admin/builders/[id]/badges error:", error)
    return NextResponse.json({ error: "Failed to update badges" }, { status: 500 })
  }
}
