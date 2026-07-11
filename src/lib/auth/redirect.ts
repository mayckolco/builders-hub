const AUTH_NEXT_COOKIE = "auth_next"
const AUTH_NEXT_MAX_AGE = 600

export function setAuthNextCookie(path?: string | null) {
  if (typeof document === "undefined") return

  const secure = window.location.protocol === "https:" ? "; Secure" : ""

  if (path?.startsWith("/")) {
    document.cookie = `${AUTH_NEXT_COOKIE}=${encodeURIComponent(path)}; path=/; max-age=${AUTH_NEXT_MAX_AGE}; SameSite=Lax${secure}`
    return
  }

  document.cookie = `${AUTH_NEXT_COOKIE}=; path=/; max-age=0; SameSite=Lax${secure}`
}

export function getAuthNextCookie(): string | null {
  if (typeof document === "undefined") return null

  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${AUTH_NEXT_COOKIE}=`))

  if (!match) return null

  const value = match.slice(AUTH_NEXT_COOKIE.length + 1)
  const decoded = decodeURIComponent(value)
  return decoded.startsWith("/") ? decoded : null
}

export function clearAuthNextCookie() {
  setAuthNextCookie(null)
}

export function authConfirmUrl() {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/auth/confirm`
  }

  const configured = process.env.NEXT_PUBLIC_APP_URL
  if (configured && !configured.includes("localhost")) {
    return `${configured.replace(/\/$/, "")}/auth/confirm`
  }

  return "https://builders.mayckolco.com/auth/confirm"
}
