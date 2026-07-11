import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getBuilderBySupabaseUserId, updateBuilder } from "@/lib/notion/builders"
import { revalidateBuilderProfile } from "@/lib/revalidate-profile"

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

    const existing = await getBuilderBySupabaseUserId(session.user.id)
    if (!existing || existing.id !== id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const updated = await updateBuilder(id, body)
    revalidateBuilderProfile(updated.slug)

    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error("PATCH /api/builders/[id] error:", error)
    return NextResponse.json({ error: "Failed to update builder" }, { status: 500 })
  }
}
