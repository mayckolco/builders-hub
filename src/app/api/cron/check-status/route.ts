import { NextRequest, NextResponse } from "next/server"
import { getBuildersPendingStatusCheck, updateBuilder } from "@/lib/notion/builders"
import { sendStatusReminderEmail } from "@/lib/email/resend"
import { getUserEmailById } from "@/lib/supabase/admin"
import { revalidateBuilderProfile } from "@/lib/revalidate-profile"
import { createHmac } from "crypto"

export async function GET(request: NextRequest) {
  const cronSecret = request.headers.get("authorization")?.replace("Bearer ", "")
  if (!cronSecret || cronSecret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const staleBuilders = await getBuildersPendingStatusCheck(38)
    const veryStaleBuilders = staleBuilders.filter((b) => {
      if (!b.laboralStatusConfirmedAt) return true
      const daysSince = Math.floor(
        (Date.now() - new Date(b.laboralStatusConfirmedAt).getTime()) / (1000 * 60 * 60 * 24),
      )
      return daysSince >= 45
    })

    const reminderBuilders = staleBuilders.filter(
      (b) => !veryStaleBuilders.some((vb) => vb.id === b.id),
    )

    for (const builder of veryStaleBuilders) {
      await updateBuilder(builder.id, { laboralStatus: "Status sin actualizar" as Builder["laboralStatus"] })
      revalidateBuilderProfile(builder.slug)
    }

    const secret = process.env.REVALIDATION_SECRET ?? ""
    for (const builder of reminderBuilders) {
      const token = createHmac("sha256", secret).update(builder.id).digest("hex")
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
      const confirmUrl = `${appUrl}/api/confirm-status?token=${token}&builderId=${builder.id}`

      const email = await getUserEmailById(builder.supabaseUserId)
      if (!email) {
        console.error(`No email found for builder ${builder.id}`)
        continue
      }

      await sendStatusReminderEmail({
        toEmail: email,
        builderName: builder.name,
        confirmUrl,
      }).catch((err) => console.error(`Failed to send email to ${builder.id}:`, err))
    }

    revalidateBuilderProfile()

    return NextResponse.json({
      data: {
        reminded: reminderBuilders.length,
        deactivated: veryStaleBuilders.length,
      },
    })
  } catch (error) {
    console.error("GET /api/cron/check-status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import type { Builder } from "@/types/builder"
