import { VERIFIED_BADGE } from "@/constants/filters"

export function hasVerifiedBadge(badges: string[]): boolean {
  return badges.includes(VERIFIED_BADGE)
}

export function toggleVerifiedBadge(badges: string[], verified: boolean): string[] {
  if (verified) {
    return badges.includes(VERIFIED_BADGE) ? badges : [...badges, VERIFIED_BADGE]
  }
  return badges.filter((b) => b !== VERIFIED_BADGE)
}
