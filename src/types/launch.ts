export interface IncompletePublishedProfile {
  id: string
  name: string
  slug: string
  missing: string[]
}

export interface LaunchMetrics {
  launchMode: "private" | "public"
  minProfilesForLaunch: number
  published: number
  completePublished: number
  incompletePublished: number
  inReview: number
  rejected: number
  draft: number
  progressToLaunch: number
  launchReady: boolean
  contactClicks30d: number
  incompleteProfiles: IncompletePublishedProfile[]
}
