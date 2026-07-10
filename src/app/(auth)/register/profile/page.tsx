import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getBuilderBySupabaseUserId } from "@/lib/notion/builders"
import { BuilderProfileForm } from "@/components/forms/builder-profile-form"

export default async function RegisterProfilePage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) redirect("/register")

  const existing = await getBuilderBySupabaseUserId(session.user.id).catch(() => null)
  if (existing) redirect("/dashboard")

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 space-y-1">
        <h1 className="text-2xl font-bold">Crea tu perfil</h1>
        <p className="text-muted-foreground">
          Tu perfil será revisado antes de publicarse en el directorio.
        </p>
      </div>
      <BuilderProfileForm userId={session.user.id} mode="create" />
    </div>
  )
}
