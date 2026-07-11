import { NextRequest, NextResponse } from "next/server"
import { createHmac, timingSafeEqual } from "crypto"
import { updateLaboralStatusConfirmed } from "@/lib/notion/builders"
import { revalidateBuilderProfile } from "@/lib/revalidate-profile"

function verifyToken(token: string, builderId: string): boolean {
  const secret = process.env.REVALIDATION_SECRET
  if (!secret) return false
  const expected = createHmac("sha256", secret).update(builderId).digest("hex")
  try {
    return timingSafeEqual(Buffer.from(token), Buffer.from(expected))
  } catch {
    return false
  }
}

async function confirmStatus(token: string, builderId: string) {
  if (!verifyToken(token, builderId)) {
    return { ok: false as const, error: "Invalid token" }
  }

  const builder = await updateLaboralStatusConfirmed(builderId)
  revalidateBuilderProfile(builder.slug)
  return { ok: true as const, builder }
}

function successHtml(builderName: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Status confirmado</title></head>
<body style="font-family:sans-serif;max-width:480px;margin:40px auto;padding:0 16px;">
  <h1>¡Listo, ${builderName}!</h1>
  <p>Tu estado laboral fue actualizado correctamente.</p>
  <p><a href="${appUrl}/dashboard">Volver al dashboard</a></p>
</body>
</html>`
}

function errorHtml(message: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Error</title></head>
<body style="font-family:sans-serif;max-width:480px;margin:40px auto;padding:0 16px;">
  <h1>No se pudo confirmar</h1>
  <p>${message}</p>
  <p><a href="${appUrl}/dashboard">Ir al dashboard</a></p>
</body>
</html>`
}

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token")
    const builderId = request.nextUrl.searchParams.get("builderId")

    if (!token || !builderId) {
      return new NextResponse(errorHtml("Enlace inválido o incompleto."), {
        status: 400,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      })
    }

    const result = await confirmStatus(token, builderId)
    if (!result.ok) {
      return new NextResponse(errorHtml("El enlace expiró o no es válido."), {
        status: 403,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      })
    }

    return new NextResponse(successHtml(result.builder.name), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    })
  } catch (error) {
    console.error("GET /api/confirm-status error:", error)
    return new NextResponse(errorHtml("Ocurrió un error interno."), {
      status: 500,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token")
    const builderId = request.nextUrl.searchParams.get("builderId")

    if (!token || !builderId) {
      return NextResponse.json({ error: "Missing token or builderId" }, { status: 400 })
    }

    const result = await confirmStatus(token, builderId)
    if (!result.ok) {
      return NextResponse.json({ error: "Invalid token" }, { status: 403 })
    }

    return NextResponse.json({ data: { confirmed: true } })
  } catch (error) {
    console.error("POST /api/confirm-status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
