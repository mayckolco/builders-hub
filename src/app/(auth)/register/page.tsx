"use client"

import { Suspense, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

function AuthError() {
  const searchParams = useSearchParams()
  const hasError = searchParams.get("error")
  if (!hasError) return null
  return (
    <p className="text-sm text-destructive bg-destructive/10 rounded px-3 py-2 text-center">
      Hubo un error en la autenticación. Intenta de nuevo.
    </p>
  )
}

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = getSupabaseBrowserClient()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${appUrl}/api/auth/callback`,
      },
    })

    if (authError) {
      setError(authError.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  async function handleGoogleOAuth() {
    const supabase = getSupabaseBrowserClient()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${appUrl}/api/auth/callback` },
    })
  }

  async function handleGithubOAuth() {
    const supabase = getSupabaseBrowserClient()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin
    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: `${appUrl}/api/auth/callback` },
    })
  }

  if (sent) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Revisa tu correo</h1>
        <p className="text-muted-foreground">
          Enviamos un link de acceso a <strong>{email}</strong>. Haz clic en el link para
          continuar.
        </p>
        <Button variant="ghost" onClick={() => setSent(false)}>
          Volver
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-md px-4 py-20 space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">Crear cuenta</h1>
        <p className="text-muted-foreground">
          Únete al directorio de AI Builders en Latinoamérica
        </p>
      </div>

      <Suspense fallback={null}>
        <AuthError />
      </Suspense>

      <div className="space-y-3">
        <Button onClick={handleGoogleOAuth} variant="outline" className="w-full gap-2">
          Continuar con Google
        </Button>
        <Button onClick={handleGithubOAuth} variant="outline" className="w-full gap-2">
          Continuar con GitHub
        </Button>
      </div>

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
          {loading ? "Enviando..." : "Enviar link de acceso"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Ya tienes cuenta?{" "}
        <Link href="/dashboard" className="underline">
          Ir al dashboard
        </Link>
      </p>
    </div>
  )
}
