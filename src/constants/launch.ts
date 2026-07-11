export const PRODUCT_HUNT_URL =
  process.env.NEXT_PUBLIC_PRODUCT_HUNT_URL ?? "https://www.producthunt.com"

export const LATAM_COMMUNITIES = [
  {
    name: "IA Labs",
    url: "https://ialabs.tech",
    description: "Comunidad de builders de IA en LatAm",
  },
  {
    name: "LatAm AI Builders",
    url: "https://twitter.com/search?q=AI%20Builders%20LatAm",
    description: "Builders compartiendo proyectos en X",
  },
  {
    name: "Comunidades locales",
    url: "https://discord.com",
    description: "Discord/Slack de tu ciudad — comparte tu perfil",
  },
] as const

export const LAUNCH_UTM_LINKS = {
  productHunt: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/register?utm_source=producthunt&utm_medium=launch`,
  community: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/register?utm_source=community&utm_medium=launch`,
  seed: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/register?ref=seed`,
} as const
