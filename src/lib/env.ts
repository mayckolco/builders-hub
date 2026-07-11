import { z } from "zod"

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  NOTION_TOKEN: z.string().min(1).optional(),
  NOTION_BUILDERS_DB_ID: z.string().min(1).optional(),
  NOTION_PROJECTS_DB_ID: z.string().min(1).optional(),
  REVALIDATION_SECRET: z.string().min(1).optional(),
  ADMIN_EMAILS: z.string().optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM_EMAIL: z.string().email().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
})

function validateEnv() {
  const parsed = envSchema.safeParse(process.env)
  if (!parsed.success) {
    const missing = parsed.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n")
    throw new Error(`Missing or invalid environment variables:\n${missing}`)
  }
  return parsed.data
}

export const env = validateEnv()
