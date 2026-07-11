import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { createBuilder, getAllBuilders } from "@/lib/notion/builders"
import { slugify } from "@/lib/utils"

export async function GET() {
  try {
    const builders = await getAllBuilders()
    return NextResponse.json({ data: builders })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch builders" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const slug = slugify(body.name) + "-" + session.user.id.slice(0, 8)

    const builder = await createBuilder({
      ...body,
      languages: body.languages ?? [],
      industries: body.industries ?? [],
      slug,
      supabaseUserId: session.user.id,
      laboralStatus: body.laboralStatus ?? "Abierto a conversar",
      modality: body.modality ?? "",
    })

    return NextResponse.json({ data: builder }, { status: 201 })
  } catch (error) {
    console.error("POST /api/builders error:", error)
    return NextResponse.json({ error: "Failed to create builder" }, { status: 500 })
  }
}
