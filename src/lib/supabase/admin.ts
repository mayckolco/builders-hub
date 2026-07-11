import "server-only"
import { createSupabaseServiceClient } from "@/lib/supabase/server"

export async function getUserEmailById(userId: string): Promise<string | null> {
  const supabase = await createSupabaseServiceClient()
  const { data, error } = await supabase.auth.admin.getUserById(userId)

  if (error || !data.user?.email) return null
  return data.user.email
}
