export type LaunchMode = "private" | "public"

export const MIN_PROFILES_FOR_LAUNCH = Number(
  process.env.MIN_PROFILES_FOR_LAUNCH ?? "50",
)

export const INVITE_REFS = ["seed", "invite", "beta"] as const

export function getLaunchMode(): LaunchMode {
  const mode =
    process.env.NEXT_PUBLIC_LAUNCH_MODE ?? process.env.LAUNCH_MODE ?? "public"
  return mode === "private" ? "private" : "public"
}

export function isInviteRef(ref: string | null | undefined): boolean {
  if (!ref) return false
  return (INVITE_REFS as readonly string[]).includes(ref)
}

export function isRegistrationOpen(ref?: string | null): boolean {
  if (getLaunchMode() === "public") return true
  return isInviteRef(ref)
}

export function isLaunchReady(completePublishedCount: number): boolean {
  return completePublishedCount >= MIN_PROFILES_FOR_LAUNCH
}
