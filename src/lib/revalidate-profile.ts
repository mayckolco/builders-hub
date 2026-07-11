import "server-only"
import { revalidatePath } from "next/cache"

export function revalidateBuilderProfile(slug?: string) {
  revalidatePath("/builders")
  if (slug) {
    revalidatePath(`/builder/${slug}`)
  }
}
