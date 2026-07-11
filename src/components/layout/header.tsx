"use client"

import Link from "next/link"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export function Header() {
  const { user, loading } = useAuth()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          Builders Hub
        </Link>
        <nav className="flex items-center gap-3 sm:gap-6">
          <Link href="/builders" className="text-sm hover:underline">
            Builders
          </Link>
          <Link href="/eventos" className="text-sm hover:underline">
            Eventos
          </Link>
          <ThemeToggle />
          {!loading && (
            <>
              {user ? (
                <div className="flex items-center gap-3">
                  <Link href="/dashboard">
                    <Button variant="outline" size="sm">
                      Mi perfil
                    </Button>
                  </Link>
                  <Button size="sm" variant="ghost" onClick={handleSignOut}>
                    Salir
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/register">
                    <Button size="sm">Unirme</Button>
                  </Link>
                </div>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
