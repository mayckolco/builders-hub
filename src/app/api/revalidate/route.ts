import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"

export async function POST(request: NextRequest) {
  try {
    const secret = request.headers.get("x-revalidation-secret")
    const expectedSecret = process.env.REVALIDATION_SECRET

    if (!expectedSecret || secret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const slug = body?.slug as string | undefined

    revalidatePath("/builders")
    if (slug) {
      revalidatePath(`/builder/${slug}`)
    }

    return NextResponse.json({ data: { revalidated: true, slug: slug ?? null } })
  } catch (error) {
    console.error("POST /api/revalidate error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
