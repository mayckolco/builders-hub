import { COUNTRY_COORDINATES } from "@/constants/country-coordinates"
import type { CountryName } from "@/constants/country-coordinates"

export interface MapDot {
  start: { lat: number; lng: number; label?: string }
  end: { lat: number; lng: number; label?: string }
}

function isKnownCountry(country: string): country is CountryName {
  return country in COUNTRY_COORDINATES
}

export function buildMapDotsFromCountries(countries: string[]): MapDot[] {
  const uniqueCountries = [
    ...new Set(
      countries
        .map((country) => country.trim())
        .filter((country) => country && isKnownCountry(country)),
    ),
  ] as CountryName[]

  const points = uniqueCountries.map((country) => COUNTRY_COORDINATES[country])

  if (points.length === 0) return []
  if (points.length === 1) {
    return [{ start: points[0], end: points[0] }]
  }

  return points.map((point, index) => ({
    start: point,
    end: points[(index + 1) % points.length],
  }))
}
