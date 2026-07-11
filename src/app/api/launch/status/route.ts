import { NextResponse } from "next/server"
import { getPublicLaunchStatus } from "@/lib/launch-metrics"

export async function GET() {
  try {
    const status = await getPublicLaunchStatus()
    return NextResponse.json({ data: status })
  } catch (error) {
    console.error("GET /api/launch/status error:", error)
    return NextResponse.json({ error: "Failed to fetch launch status" }, { status: 500 })
  }
}
