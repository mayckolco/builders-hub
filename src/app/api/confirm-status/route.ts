import { NextRequest, NextResponse } from "next/server"
import { createHmac, timingSafeEqual } from "crypto"
import { updateLaboralStatusConfirmed } from "@/lib/notion/builders"
import { revalidatePath } from "next/cache"

function verifyToken(token: string, builderId: string): boolean {
  const secret = process.env.REVALIDATION_SECRET
  if (!secret) return false
  const expected = createHmac("sha256", secret).update(builderId).digest("hex")
  try {
    return timingSafeEqual(Buffer.from(token), Buffer.from(expected))
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token")
    const builderId = request.nextUrl.searchParams.get("builderId")

    if (!token || !builderId) {
      return NextResponse.json({ error: "Missing token or builderId" }, { status: 400 })
    }

    if (!verifyToken(token, builderId)) {
      return NextResponse.json({ error: "Invalid token" }, { status: 403 })
    }

    const builder = await updateLaboralStatusConfirmed(builderId)
    revalidatePath("/builders")
    revalidatePath(`/builder/${builder.slug}`)

    return NextResponse.json({ data: { confirmed: true } })
  } catch (error) {
    console.error("POST /api/confirm-status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
