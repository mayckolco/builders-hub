"use client"

import { Suspense, useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { isRegistrationOpen } from "@/lib/launch"
import { authConfirmUrl, setAuthNextCookie } from "@/lib/auth/redirect"
import type { Session } from "@supabase/supabase-js"

function AuthError() {
  const searchParams = useSearchParams()
  const error = searchParams.get("error")
  const message = searchParams.get("message")
  if (!error) return null
  return (
    <p className="rounded bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
      {message ??
        "Hubo un error en la autenticación. Intenta de nuevo o usa el link por email."}
    </p>
  )
}

function RegisterGate() {
  const searchParams = useSearchParams()
  const ref = searchParams.get("ref")
  const next = searchParams.get("next")
  const open = isRegistrationOpen(ref)

  if (open || next) return null

  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-4 text-sm space-y-2">
      <p className="font-medium">Registro por invitación</p>
      <p className="text-muted-foreground">
        Estamos en beta privada curando los primeros perfiles. Si recibiste una invitación, usa el
        link del correo. Si no, revisa el{" "}
        <Link href="/launch" className="underline">
          plan de lanzamiento
        </Link>
        .
      </p>
    </div>
  )
}

function RegisterForm() {
  const searchParams = useSearchParams()
  const ref = searchParams.get("ref")
  const next = searchParams.get("next")
  const isLoginFlow = Boolean(next)
  const open = isRegistrationOpen(ref)
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!open && !isLoginFlow) return null

  const submitLabel = isLoginFlow ? "Enviar link para entrar" : "Enviar link de acceso"

  function prepareAuthRedirect() {
    setAuthNextCookie(next?.startsWith("/") ? next : "/dashboard")
    return authConfirmUrl()
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = getSupabaseBrowserClient()
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: prepareAuthRedirect(),
      },
    })

    if (authError) {
      setError(authError.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  async function handleOAuth(provider: "google" | "github") {
    setLoading(true)
    setError(null)

    const supabase = getSupabaseBrowserClient()
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: prepareAuthRedirect() },
    })

    if (authError) {
      setError(
        provider === "google"
          ? "Google no está habilitado en Supabase. Actívalo en Authentication → Providers o usa email."
          : authError.message,
      )
      setLoading(false)
    }
  }

  async function handleGoogleOAuth() {
    await handleOAuth("google")
  }

  async function handleGithubOAuth() {
    await handleOAuth("github")
  }

  if (sent) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-xl font-bold">Revisa tu correo</h2>
        <p className="text-muted-foreground">
          Enviamos un link de acceso a <strong>{email}</strong>. Ábrelo en este mismo navegador
          para continuar.
        </p>
        <Button variant="ghost" onClick={() => setSent(false)}>
          Volver
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-3">
        <Button
          onClick={handleGoogleOAuth}
          variant="outline"
          className="w-full gap-2"
          disabled={loading}
        >
          Continuar con Google
        </Button>
        <Button
          onClick={handleGithubOAuth}
          variant="outline"
          className="w-full gap-2"
          disabled={loading}
        >
          Continuar con GitHub
        </Button>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">O con email</span>
        </div>
      </div>

      <form onSubmit={handleMagicLink} className="space-y-3">
        <Input
          type="email"
          placeholder="tu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Enviando..." : submitLabel}
        </Button>
      </form>
    </>
  )
}

function RegisterHeading() {
  const searchParams = useSearchParams()
  const next = searchParams.get("next")
  const isLoginFlow = Boolean(next)

  return (
    <div className="space-y-2 text-center">
      <h1 className="text-2xl font-bold">{isLoginFlow ? "Iniciar sesión" : "Crear cuenta"}</h1>
      <p className="text-muted-foreground">
        {isLoginFlow
          ? "Accede con el mismo email o proveedor que usaste al registrarte."
          : "Únete al directorio de AI Builders en Latinoamérica"}
      </p>
    </div>
  )
}

function RegisterFooter() {
  const searchParams = useSearchParams()
  const isLoginFlow = Boolean(searchParams.get("next"))

  if (isLoginFlow) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        ¿Primera vez aquí?{" "}
        <Link href="/register" className="underline">
          Crear cuenta
        </Link>
      </p>
    )
  }

  return (
    <p className="text-center text-sm text-muted-foreground">
      ¿Ya tienes cuenta?{" "}
      <Link href="/register?next=/dashboard" className="underline">
        Iniciar sesión
      </Link>
    </p>
  )
}

function RegisterContent() {
  const [ready, setReady] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get("next")

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      if (session) {
        router.replace(next?.startsWith("/") ? next : "/dashboard")
        return
      }
      setReady(true)
    })
  }, [next, router])

  if (!ready) {
    return <p className="text-center text-sm text-muted-foreground">Verificando sesión...</p>
  }

  return (
    <>
      <RegisterHeading />
      <AuthError />
      <RegisterGate />
      <RegisterForm />
      <RegisterFooter />
    </>
  )
}

export default function RegisterPage() {
  return (
    <div className="container mx-auto max-w-md space-y-8 px-4 py-20">
      <Suspense fallback={<p className="text-center text-sm text-muted-foreground">Cargando...</p>}>
        <RegisterContent />
      </Suspense>
    </div>
  )
}
