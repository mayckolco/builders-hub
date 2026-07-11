import "server-only"
import { getBuildersByReviewStatus } from "@/lib/notion/builders"
import { getProjectsGroupedByBuilderIds } from "@/lib/notion/projects"
import { checkProfileCompleteness } from "@/lib/profile"
import { createSupabaseServiceClient } from "@/lib/supabase/server"
import {
  getLaunchMode,
  isLaunchReady,
  MIN_PROFILES_FOR_LAUNCH,
} from "@/lib/launch"
import type { Builder } from "@/types/builder"

import type { LaunchMetrics, IncompletePublishedProfile } from "@/types/launch"

export type { LaunchMetrics } from "@/types/launch"

async function getContactClicks30d(): Promise<number> {
  try {
    const supabase = await createSupabaseServiceClient()
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 30)

    const { count, error } = await supabase
      .from("contact_clicks")
      .select("*", { count: "exact", head: true })
      .gte("created_at", cutoff.toISOString())

    if (error) {
      console.error("contact_clicks count error:", error)
      return 0
    }
    return count ?? 0
  } catch {
    return 0
  }
}

export async function getLaunchMetrics(): Promise<LaunchMetrics> {
  const [published, inReview, rejected, draft, contactClicks30d] = await Promise.all([
    getBuildersByReviewStatus("Publicado"),
    getBuildersByReviewStatus("En revisión"),
    getBuildersByReviewStatus("Rechazado"),
    getBuildersByReviewStatus("Borrador"),
    getContactClicks30d(),
  ])

  const projectsByBuilder = await getProjectsGroupedByBuilderIds(
    published.map((b) => b.id),
  )

  const incompleteProfiles: IncompletePublishedProfile[] = []
  let completePublished = 0

  for (const builder of published) {
    const projects = projectsByBuilder.get(builder.id) ?? []
    const completeness = checkProfileCompleteness(builder, projects)
    if (completeness.complete) {
      completePublished++
    } else {
      incompleteProfiles.push({
        id: builder.id,
        name: builder.name,
        slug: builder.slug,
        missing: completeness.missing,
      })
    }
  }

  const launchReady = isLaunchReady(completePublished)
  const progressToLaunch = Math.min(
    100,
    Math.round((completePublished / MIN_PROFILES_FOR_LAUNCH) * 100),
  )

  return {
    launchMode: getLaunchMode(),
    minProfilesForLaunch: MIN_PROFILES_FOR_LAUNCH,
    published: published.length,
    completePublished,
    incompletePublished: published.length - completePublished,
    inReview: inReview.length,
    rejected: rejected.length,
    draft: draft.length,
    progressToLaunch,
    launchReady,
    contactClicks30d,
    incompleteProfiles: incompleteProfiles.sort((a, b) => a.name.localeCompare(b.name, "es")),
  }
}

export async function getPublicLaunchStatus(): Promise<{
  published: number
  completePublished: number
  minProfilesForLaunch: number
  launchReady: boolean
  launchMode: ReturnType<typeof getLaunchMode>
}> {
  const metrics = await getLaunchMetrics()
  return {
    published: metrics.published,
    completePublished: metrics.completePublished,
    minProfilesForLaunch: metrics.minProfilesForLaunch,
    launchReady: metrics.launchReady,
    launchMode: metrics.launchMode,
  }
}
