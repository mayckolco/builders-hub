import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getBuilderBySupabaseUserId } from "@/lib/notion/builders"

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const next = requestUrl.searchParams.get("next") ?? "/"

  if (code) {
    const supabase = await createSupabaseServerClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.session) {
      const userId = data.session.user.id
      const existingBuilder = await getBuilderBySupabaseUserId(userId).catch(() => null)

      if (existingBuilder) {
        return NextResponse.redirect(new URL("/dashboard", requestUrl.origin))
      } else {
        return NextResponse.redirect(new URL("/register/profile", requestUrl.origin))
      }
    }
  }

  return NextResponse.redirect(new URL("/register?error=auth", requestUrl.origin))
}
