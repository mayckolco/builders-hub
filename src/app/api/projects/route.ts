import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { createProject } from "@/lib/notion/projects"
import { getBuilderBySupabaseUserId } from "@/lib/notion/builders"
import { revalidateBuilderProfile } from "@/lib/revalidate-profile"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const builder = await getBuilderBySupabaseUserId(session.user.id)
    if (!builder) {
      return NextResponse.json({ error: "Builder profile not found" }, { status: 404 })
    }

    const body = await request.json()
    const project = await createProject({ ...body, builderId: builder.id })
    revalidateBuilderProfile(builder.slug)

    return NextResponse.json({ data: project }, { status: 201 })
  } catch (error) {
    console.error("POST /api/projects error:", error)
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 })
  }
}
