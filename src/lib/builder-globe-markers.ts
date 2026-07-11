import {
  COUNTRY_ISO_CODES,
  type CountryName,
} from "@/constants/country-coordinates"
import {
  resolveCityCoordinates,
  spreadBuilderCoordinates,
} from "@/lib/city-coordinates"
import type { Builder } from "@/types/builder"

export interface GlobeMarker {
  id: string
  name: string
  city: string
  country: string
  lat: number
  lng: number
  countryCode: string
  slug: string
}

function isKnownCountry(country: string): country is CountryName {
  return country in COUNTRY_ISO_CODES
}

export function buildGlobeMarkersFromBuilders(builders: Builder[]): GlobeMarker[] {
  const cityCounts = new Map<string, number>()

  return builders
    .filter(
      (builder) =>
        builder.city.trim() &&
        builder.country.trim() &&
        isKnownCountry(builder.country.trim()),
    )
    .map((builder) => {
      const country = builder.country.trim() as CountryName
      const city = builder.city.trim()
      const cityKey = `${city}|${country}`
      const indexInCity = cityCounts.get(cityKey) ?? 0
      cityCounts.set(cityKey, indexInCity + 1)

      const baseCoords = resolveCityCoordinates(city, country)
      const coords = spreadBuilderCoordinates(
        baseCoords,
        builder.id,
        indexInCity,
      )

      return {
        id: builder.id,
        name: builder.name,
        city,
        country,
        lat: coords.lat,
        lng: coords.lng,
        countryCode: COUNTRY_ISO_CODES[country],
        slug: builder.slug,
      }
    })
}
