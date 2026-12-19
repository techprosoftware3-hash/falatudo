import { Resend } from "resend";

export async function sendNewMessageNotification(
  email: string,
  customerName: string,
  channel: string,
  messagePreview: string
) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not configured, skipping email");
    return;
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: "FalaTudo <notifications@falatudo.com>",
      to: email,
      subject: `Nuevo mensaje de ${customerName} en ${channel}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #25d366;">Nuevo mensaje recibido</h2>
          <p>Tienes un nuevo mensaje de <strong>${customerName}</strong> en <strong>${channel}</strong>.</p>
          <div style="background: #f0f2f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #111b21;">${messagePreview}</p>
          </div>
          <p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
               style="background: #25d366; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Ver mensaje
            </a>
          </p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            Si no quieres recibir estas notificaciones, puedes desactivarlas en tu configuración.
          </p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Error sending email notification:", error);
  }
}

export async function sendDailySummary(
  email: string,
  totalConversations: number,
  totalMessages: number,
  channelBreakdown: Record<string, number>
) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not configured, skipping email");
    return;
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const channels = Object.entries(channelBreakdown)
      .map(([channel, count]) => `<li>${channel}: ${count} mensajes</li>`)
      .join("");

    await resend.emails.send({
      from: "FalaTudo <notifications@falatudo.com>",
      to: email,
      subject: "Resumen diario de FalaTudo",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #25d366;">Resumen diario</h2>
          <p>Aquí está tu resumen de actividad de hoy:</p>
          <div style="background: #f0f2f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Conversaciones:</strong> ${totalConversations}</p>
            <p style="margin: 10px 0;"><strong>Mensajes totales:</strong> ${totalMessages}</p>
            <p style="margin: 10px 0;"><strong>Por canal:</strong></p>
            <ul style="margin: 10px 0;">${channels}</ul>
          </div>
          <p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/analytics"
               style="background: #25d366; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Ver analytics
            </a>
          </p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Error sending daily summary:", error);
  }
}
