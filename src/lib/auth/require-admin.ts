import "server-only"
import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { isAdminEmail } from "./admin"

export async function requireAdminSession() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) redirect("/register?next=/admin")
  if (!isAdminEmail(user.email)) redirect("/dashboard")

  return user
}
