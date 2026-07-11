/**
 * Envía invitaciones de cold start a builders curados.
 *
 * Uso:
 *   1. Copia data/seed-builders.example.csv → data/seed-builders.csv
 *   2. Completa nombre, email, comunidad y notas
 *   3. npm run send-seed-invites
 *
 * Requiere: NOTION_TOKEN, RESEND_API_KEY, NEXT_PUBLIC_APP_URL en .env
 */
import { readFileSync, existsSync } from "fs"
import { resolve, dirname } from "path"
import { fileURLToPath } from "url"
import { Resend } from "resend"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, "..")

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      const content = readFileSync(resolve(root, file), "utf8")
      for (const line of content.split("\n")) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue
        const eq = trimmed.indexOf("=")
        if (eq === -1) continue
        const key = trimmed.slice(0, eq).trim()
        let value = trimmed.slice(eq + 1).trim()
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1)
        }
        if (!process.env[key]) process.env[key] = value
      }
    } catch {
      // file may not exist
    }
  }
}

loadEnv()

function parseCsv(content) {
  const lines = content.trim().split("\n")
  const headers = lines[0].split(",").map((h) => h.trim())
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim())
    const row = {}
    headers.forEach((h, i) => {
      row[h] = values[i] ?? ""
    })
    return row
  })
}

function buildInviteHtml({ name, registerUrl }) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Hola ${name},</h2>
      <p>Te invitamos a ser parte de los primeros perfiles de <strong>Builders Hub</strong> — el directorio de AI Builders en Latinoamérica.</p>
      <p>En 3 pasos:</p>
      <ol>
        <li>Crea tu cuenta con el link de abajo</li>
        <li>Completa tu perfil y agrega al menos 1 proyecto</li>
        <li>Comparte tu URL única cuando esté publicado</li>
      </ol>
      <a
        href="${registerUrl}"
        style="display: inline-block; background: #000; color: #fff; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;"
      >
        Crear mi perfil
      </a>
      <p style="color: #666; font-size: 14px;">Este link es personal para la beta privada. Builders Hub — Directorio de AI Builders en Latinoamérica</p>
    </div>
  `
}

async function main() {
  const csvPath = resolve(root, "data/seed-builders.csv")
  if (!existsSync(csvPath)) {
    throw new Error(
      "No existe data/seed-builders.csv — copia data/seed-builders.example.csv y completa los datos",
    )
  }

  const apiKey = process.env.RESEND_API_KEY
  const fromEmail = process.env.RESEND_FROM_EMAIL ?? "Builders Hub <no-reply@buildershub.lat>"
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"

  if (!apiKey) throw new Error("RESEND_API_KEY is required")

  const rows = parseCsv(readFileSync(csvPath, "utf8")).filter((r) => r.email && r.name)
  if (rows.length === 0) throw new Error("No hay filas válidas en seed-builders.csv")

  const resend = new Resend(apiKey)
  let sent = 0

  for (const row of rows) {
    const registerUrl = `${appUrl}/register?ref=seed`
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: row.email,
      subject: "Invitación: sé de los primeros AI Builders en LatAm",
      html: buildInviteHtml({ name: row.name, registerUrl }),
    })

    if (error) {
      console.error(`✗ ${row.email}: ${error.message}`)
    } else {
      console.log(`✓ Invitación enviada a ${row.name} <${row.email}>`)
      sent++
    }
  }

  console.log(`\n${sent}/${rows.length} invitaciones enviadas`)
}

main().catch((err) => {
  console.error("Error:", err.message)
  process.exit(1)
})
