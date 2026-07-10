import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { updateProject, deleteProject, getProjectsByBuilderId } from "@/lib/notion/projects"
import { getBuilderBySupabaseUserId } from "@/lib/notion/builders"

async function verifyProjectOwnership(projectId: string, userId: string): Promise<boolean> {
  const builder = await getBuilderBySupabaseUserId(userId)
  if (!builder) return false
  const projects = await getProjectsByBuilderId(builder.id)
  return projects.some((p) => p.id === projectId)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const owns = await verifyProjectOwnership(id, session.user.id)
    if (!owns) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const updated = await updateProject(id, body)

    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error("PATCH /api/projects/[id] error:", error)
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const owns = await verifyProjectOwnership(id, session.user.id)
    if (!owns) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    await deleteProject(id)
    return NextResponse.json({ data: null })
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error)
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 })
  }
}
