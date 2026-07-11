import {
  COUNTRY_COORDINATES,
  type CountryName,
} from "@/constants/country-coordinates"

function normalizeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
}

function hashOffset(seed: string): { lat: number; lng: number } {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return {
    lat: ((hash % 100) / 100 - 0.5) * 3,
    lng: (((hash >> 8) % 100) / 100 - 0.5) * 3,
  }
}

const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "buenos aires|argentina": { lat: -34.6037, lng: -58.3816 },
  "cordoba|argentina": { lat: -31.4201, lng: -64.1888 },
  "la paz|bolivia": { lat: -16.4897, lng: -68.1193 },
  "santa cruz de la sierra|bolivia": { lat: -17.7833, lng: -63.1821 },
  "sao paulo|brasil": { lat: -23.5505, lng: -46.6333 },
  "rio de janeiro|brasil": { lat: -22.9068, lng: -43.1729 },
  "brasilia|brasil": { lat: -15.7975, lng: -47.8919 },
  "belo horizonte|brasil": { lat: -19.9167, lng: -43.9345 },
  "santiago|chile": { lat: -33.4489, lng: -70.6693 },
  "valparaiso|chile": { lat: -33.0472, lng: -71.6127 },
  "bogota|colombia": { lat: 4.711, lng: -74.0721 },
  "medellin|colombia": { lat: 6.2442, lng: -75.5812 },
  "cali|colombia": { lat: 3.4516, lng: -76.532 },
  "san jose|costa rica": { lat: 9.9281, lng: -84.0907 },
  "la habana|cuba": { lat: 23.1136, lng: -82.3666 },
  "habana|cuba": { lat: 23.1136, lng: -82.3666 },
  "quito|ecuador": { lat: -0.1807, lng: -78.4678 },
  "guayaquil|ecuador": { lat: -2.1894, lng: -79.8891 },
  "san salvador|el salvador": { lat: 13.6929, lng: -89.2182 },
  "guatemala|guatemala": { lat: 14.6349, lng: -90.5069 },
  "ciudad de guatemala|guatemala": { lat: 14.6349, lng: -90.5069 },
  "tegucigalpa|honduras": { lat: 14.0723, lng: -87.1921 },
  "ciudad de mexico|mexico": { lat: 19.4326, lng: -99.1332 },
  "guadalajara|mexico": { lat: 20.6597, lng: -103.3496 },
  "monterrey|mexico": { lat: 25.6866, lng: -100.3161 },
  "managua|nicaragua": { lat: 12.115, lng: -86.2362 },
  "ciudad de panama|panama": { lat: 8.9824, lng: -79.5199 },
  "panama|panama": { lat: 8.9824, lng: -79.5199 },
  "asuncion|paraguay": { lat: -25.2637, lng: -57.5759 },
  "lima|peru": { lat: -12.0464, lng: -77.0428 },
  "arequipa|peru": { lat: -16.409, lng: -71.5375 },
  "san juan|puerto rico": { lat: 18.4655, lng: -66.1057 },
  "santo domingo|republica dominicana": { lat: 18.4861, lng: -69.9312 },
  "montevideo|uruguay": { lat: -34.9011, lng: -56.1645 },
  "caracas|venezuela": { lat: 10.4806, lng: -66.9036 },
  "maracaibo|venezuela": { lat: 10.6666, lng: -71.6125 },
}

export function resolveCityCoordinates(
  city: string,
  country: CountryName,
): { lat: number; lng: number } {
  const trimmedCity = city.trim()
  const key = `${normalizeKey(trimmedCity)}|${normalizeKey(country)}`

  if (CITY_COORDINATES[key]) {
    return CITY_COORDINATES[key]
  }

  const base = COUNTRY_COORDINATES[country]
  const offset = hashOffset(`${trimmedCity}-${country}`)
  return {
    lat: base.lat + offset.lat,
    lng: base.lng + offset.lng,
  }
}

export function spreadBuilderCoordinates(
  coords: { lat: number; lng: number },
  builderId: string,
  indexInCity: number,
): { lat: number; lng: number } {
  const offset = hashOffset(builderId)
  const spread = indexInCity * 0.12
  return {
    lat: coords.lat + offset.lat * 0.25 + spread * 0.08,
    lng: coords.lng + offset.lng * 0.25 + spread * 0.05,
  }
}
