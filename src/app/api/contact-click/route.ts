import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServiceClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { builderId, contactType } = await request.json()

    if (!builderId || !contactType) {
      return NextResponse.json({ error: "builderId and contactType are required" }, { status: 400 })
    }

    const validTypes = ["linkedin", "twitter", "website", "github"]
    if (!validTypes.includes(contactType)) {
      return NextResponse.json({ error: "Invalid contactType" }, { status: 400 })
    }

    const supabase = await createSupabaseServiceClient()
    const { error } = await supabase
      .from("contact_clicks")
      .insert({ builder_id: builderId, contact_type: contactType })

    if (error) {
      console.error("contact_clicks insert error:", error)
      return NextResponse.json({ error: "Failed to track click" }, { status: 500 })
    }

    return NextResponse.json({ data: null })
  } catch (error) {
    console.error("POST /api/contact-click error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
