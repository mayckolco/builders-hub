import type { COUNTRIES } from "@/constants/filters"

export type CountryName = (typeof COUNTRIES)[number]

export const COUNTRY_ISO_CODES: Record<CountryName, string> = {
  Argentina: "ar",
  Bolivia: "bo",
  Brasil: "br",
  Chile: "cl",
  Colombia: "co",
  "Costa Rica": "cr",
  Cuba: "cu",
  Ecuador: "ec",
  "El Salvador": "sv",
  Guatemala: "gt",
  Honduras: "hn",
  México: "mx",
  Nicaragua: "ni",
  Panamá: "pa",
  Paraguay: "py",
  Perú: "pe",
  "Puerto Rico": "pr",
  "República Dominicana": "do",
  Uruguay: "uy",
  Venezuela: "ve",
}

export const COUNTRY_COORDINATES: Record<
  CountryName,
  { lat: number; lng: number; label: string }
> = {
  Argentina: { lat: -34.6037, lng: -58.3816, label: "Argentina" },
  Bolivia: { lat: -16.4897, lng: -68.1193, label: "Bolivia" },
  Brasil: { lat: -15.7975, lng: -47.8919, label: "Brasil" },
  Chile: { lat: -33.4489, lng: -70.6693, label: "Chile" },
  Colombia: { lat: 4.711, lng: -74.0721, label: "Colombia" },
  "Costa Rica": { lat: 9.9281, lng: -84.0907, label: "Costa Rica" },
  Cuba: { lat: 23.1136, lng: -82.3666, label: "Cuba" },
  Ecuador: { lat: -0.1807, lng: -78.4678, label: "Ecuador" },
  "El Salvador": { lat: 13.6929, lng: -89.2182, label: "El Salvador" },
  Guatemala: { lat: 14.6349, lng: -90.5069, label: "Guatemala" },
  Honduras: { lat: 14.0723, lng: -87.1921, label: "Honduras" },
  México: { lat: 19.4326, lng: -99.1332, label: "México" },
  Nicaragua: { lat: 12.115, lng: -86.2362, label: "Nicaragua" },
  Panamá: { lat: 8.9824, lng: -79.5199, label: "Panamá" },
  Paraguay: { lat: -25.2637, lng: -57.5759, label: "Paraguay" },
  Perú: { lat: -12.0464, lng: -77.0428, label: "Perú" },
  "Puerto Rico": { lat: 18.4655, lng: -66.1057, label: "Puerto Rico" },
  "República Dominicana": {
    lat: 18.4861,
    lng: -69.9312,
    label: "República Dominicana",
  },
  Uruguay: { lat: -34.9011, lng: -56.1645, label: "Uruguay" },
  Venezuela: { lat: 10.4806, lng: -66.9036, label: "Venezuela" },
}
