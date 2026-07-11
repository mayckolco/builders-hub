import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { getBuilderBySupabaseUserId } from "@/lib/notion/builders"

function authErrorRedirect(origin: string, message: string) {
  return NextResponse.redirect(
    new URL(`/register?error=auth&message=${encodeURIComponent(message)}`, origin),
  )
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const tokenHash = requestUrl.searchParams.get("token_hash")
  const type = requestUrl.searchParams.get("type")
  const oauthError =
    requestUrl.searchParams.get("error_description") ??
    requestUrl.searchParams.get("error")

  if (oauthError) {
    return authErrorRedirect(requestUrl.origin, oauthError)
  }

  if (!code && !(tokenHash && type)) {
    return authErrorRedirect(
      requestUrl.origin,
      "Link inválido o expirado. Solicita uno nuevo desde el mismo navegador.",
    )
  }

  let response = NextResponse.redirect(new URL("/register/profile", requestUrl.origin))

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (error || !data.session) {
      console.error("exchangeCodeForSession error:", error?.message)
      return authErrorRedirect(
        requestUrl.origin,
        error?.message ??
          "No se pudo validar el link. Ábrelo en el mismo navegador donde pediste el acceso.",
      )
    }
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as "email" | "signup" | "invite" | "recovery" | "email_change",
    })
    if (error || !data.session) {
      console.error("verifyOtp error:", error?.message)
      return authErrorRedirect(
        requestUrl.origin,
        error?.message ?? "No se pudo validar el link de acceso.",
      )
    }
  }

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    return authErrorRedirect(
      requestUrl.origin,
      "No se pudo crear la sesión. Intenta solicitar un nuevo link.",
    )
  }

  const existingBuilder = await getBuilderBySupabaseUserId(session.user.id).catch(() => null)
  const next = requestUrl.searchParams.get("next")
  const safeNext = next?.startsWith("/") ? next : null
  const destination = existingBuilder
    ? (safeNext ?? "/dashboard")
    : "/register/profile"
  response.headers.set("Location", new URL(destination, requestUrl.origin).toString())

  return response
}
