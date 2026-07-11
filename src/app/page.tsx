import { Hero } from "@/components/landing/hero"
import { Features } from "@/components/landing/features"
import { CTA } from "@/components/landing/cta"
import { LaunchBanner } from "@/components/landing/launch-banner"
import { GlobalNetwork } from "@/components/landing/global-network"
import { getPublicLaunchStatus } from "@/lib/launch-metrics"
import { getAllBuilders } from "@/lib/notion/builders"
import { buildGlobeMarkersFromBuilders } from "@/lib/builder-globe-markers"
import { isRegistrationOpen } from "@/lib/launch"

export default async function HomePage() {
  const [status, builders] = await Promise.all([
    getPublicLaunchStatus(),
    getAllBuilders().catch(() => []),
  ])

  const countries = builders.map((builder) => builder.country)
  const uniqueCountries = [...new Set(countries.filter(Boolean))]
  const uniqueCities = [
    ...new Set(
      builders
        .filter((builder) => builder.city && builder.country)
        .map((builder) => `${builder.city}|${builder.country}`),
    ),
  ]
  const globeMarkers = buildGlobeMarkersFromBuilders(builders)

  return (
    <>
      <LaunchBanner
        completePublished={status.completePublished}
        minProfiles={status.minProfilesForLaunch}
        launchReady={status.launchReady}
      />
      <div className="container mx-auto px-4">
        <Hero
          publishedCount={status.published}
          registrationOpen={isRegistrationOpen()}
        />
      </div>
      <GlobalNetwork
        markers={globeMarkers}
        cityCount={uniqueCities.length}
        countryCount={uniqueCountries.length}
      />
      <div className="container mx-auto px-4">
        <Features />
        <CTA registrationOpen={isRegistrationOpen()} />
      </div>
    </>
  )
}
