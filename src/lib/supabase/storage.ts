import { getSupabaseBrowserClient } from "./client"

const BUCKET = "builder-photos"

export async function uploadImage(
  file: File,
  userId: string,
  folder = "photos",
): Promise<string> {
  const supabase = getSupabaseBrowserClient()
  const ext = file.name.split(".").pop()
  const path = `${userId}/${folder}/${Date.now()}.${ext}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: true,
    contentType: file.type,
  })

  if (error) throw new Error(`Photo upload failed: ${error.message}`)

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(path)

  return publicUrl
}

export async function uploadBuilderPhoto(file: File, userId: string): Promise<string> {
  return uploadImage(file, userId, "photos")
}

export async function uploadProjectImage(file: File, userId: string): Promise<string> {
  return uploadImage(file, userId, "projects")
}
