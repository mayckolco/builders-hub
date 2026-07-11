import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { isAdminEmail } from "@/lib/auth/admin"
import { getLaunchMetrics } from "@/lib/launch-metrics"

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

export async function GET() {
  const session = await assertAdmin()
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const metrics = await getLaunchMetrics()
    return NextResponse.json({ data: metrics })
  } catch (error) {
    console.error("GET /api/admin/metrics error:", error)
    return NextResponse.json({ error: "Failed to fetch metrics" }, { status: 500 })
  }
}
