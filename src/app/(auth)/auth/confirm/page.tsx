"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { clearAuthNextCookie, getAuthNextCookie } from "@/lib/auth/redirect"
import type { EmailOtpType } from "@supabase/supabase-js"

function AuthConfirmContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [message, setMessage] = useState("Confirmando sesión...")

  useEffect(() => {
    let cancelled = false

    async function confirmSession() {
      const supabase = getSupabaseBrowserClient()
      const code = searchParams.get("code")
      const tokenHash = searchParams.get("token_hash")
      const type = searchParams.get("type")
      const oauthError =
        searchParams.get("error_description") ?? searchParams.get("error")

      if (oauthError) {
        router.replace(
          `/register?error=auth&message=${encodeURIComponent(oauthError)}`,
        )
        return
      }

      let authError: Error | null = null

      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code)
        if (error || !data.session) authError = error ?? new Error("No se pudo crear la sesión")
      } else if (tokenHash && type) {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: type as EmailOtpType,
        })
        if (error || !data.session) authError = error ?? new Error("No se pudo validar el link")
      } else {
        router.replace(
          "/register?error=auth&message=" +
            encodeURIComponent("Link inválido o expirado. Solicita uno nuevo."),
        )
        return
      }

      if (cancelled) return

      if (authError) {
        router.replace(
          `/register?error=auth&message=${encodeURIComponent(authError.message)}`,
        )
        return
      }

      const next = getAuthNextCookie() ?? "/dashboard"
      clearAuthNextCookie()
      router.replace(next)
    }

    confirmSession().catch(() => {
      if (!cancelled) {
        setMessage("No se pudo completar el inicio de sesión.")
      }
    })

    return () => {
      cancelled = true
    }
  }, [router, searchParams])

  return (
    <div className="container mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}

export default function AuthConfirmPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto max-w-md px-4 py-20 text-center">
          <p className="text-sm text-muted-foreground">Confirmando sesión...</p>
        </div>
      }
    >
      <AuthConfirmContent />
    </Suspense>
  )
}
