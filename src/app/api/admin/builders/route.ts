import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { isAdminEmail } from "@/lib/auth/admin"
import { getBuildersByReviewStatus } from "@/lib/notion/builders"
import { getProjectsGroupedByBuilderIds } from "@/lib/notion/projects"
import { checkProfileCompleteness } from "@/lib/profile"
import type { Builder } from "@/types/builder"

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

export async function GET(request: NextRequest) {
  const session = await assertAdmin()
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const status = (request.nextUrl.searchParams.get("status") ??
      "En revisión") as Builder["reviewStatus"]

    const builders = await getBuildersByReviewStatus(status)

    const projectsByBuilder = await getProjectsGroupedByBuilderIds(
      builders.map((b) => b.id),
    )

    const data = builders.map((builder) => {
      const projects = projectsByBuilder.get(builder.id) ?? []
      const completeness = checkProfileCompleteness(builder, projects)
      return { builder, projects, completeness }
    })

    return NextResponse.json({ data })
  } catch (error) {
    console.error("GET /api/admin/builders error:", error)
    return NextResponse.json({ error: "Failed to fetch builders" }, { status: 500 })
  }
}
