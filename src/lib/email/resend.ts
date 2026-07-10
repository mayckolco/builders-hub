import { Resend } from "resend"

let resendClient: Resend | null = null

function getResend(): Resend {
  if (!resendClient) {
    const key = process.env.RESEND_API_KEY
    if (!key) throw new Error("RESEND_API_KEY is not set")
    resendClient = new Resend(key)
  }
  return resendClient
}

export interface StatusReminderEmailInput {
  toEmail: string
  builderName: string
  confirmUrl: string
}

export async function sendStatusReminderEmail(input: StatusReminderEmailInput): Promise<void> {
  const resend = getResend()
  const fromEmail = process.env.RESEND_FROM_EMAIL ?? "no-reply@buildershub.lat"

  await resend.emails.send({
    from: fromEmail,
    to: input.toEmail,
    subject: "Actualiza tu estado laboral en Builders Hub",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Hola ${input.builderName},</h2>
        <p>Han pasado más de 38 días desde que actualizaste tu estado laboral en Builders Hub.</p>
        <p>Para mantener tu perfil activo y visible para oportunidades, por favor confirma tu estado actual:</p>
        <a
          href="${input.confirmUrl}"
          style="display: inline-block; background: #000; color: #fff; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;"
        >
          Confirmar mi estado laboral
        </a>
        <p>Si no confirmas en los próximos 7 días, tu perfil será marcado como "Status sin actualizar".</p>
        <p style="color: #666; font-size: 14px;">Builders Hub — Directorio de AI Builders en Latinoamérica</p>
      </div>
    `,
  })
}
