import { Resend } from "resend";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not configured, skipping email");
    return { success: false, error: "Resend not configured" };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: "FalaTudo <noreply@falatudo.com>",
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error };
  }
}

export async function createNotification({
  userId,
  type,
  title,
  body,
  data,
}: {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: any;
}) {
  const { createClient } = await import("@/lib/supabase/service");
  const supabase = createClient();

  const { error } = await supabase.from("notifications").insert({
    user_id: userId,
    type,
    title,
    body,
    data,
  });

  if (error) {
    console.error("Error creating notification:", error);
  }
}

export async function getUserNotificationPreferences(userId: string) {
  const { createClient } = await import("@/lib/supabase/service");
  const supabase = createClient();

  const { data, error } = await supabase
    .from("notification_preferences")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) {
    // Create default preferences if not exist
    const { data: newPrefs } = await supabase
      .from("notification_preferences")
      .insert({
        user_id: userId,
        email_new_message: true,
        email_daily_summary: false,
        email_weekly_summary: false,
      })
      .select()
      .maybeSingle();

    return newPrefs;
  }

  return data;
}

export async function notifyNewMessage({
  userId,
  userEmail,
  contactName,
  channel,
  message,
}: {
  userId: string;
  userEmail: string;
  contactName: string;
  channel: string;
  message: string;
}) {
  const prefs = await getUserNotificationPreferences(userId);

  // Create in-app notification
  await createNotification({
    userId,
    type: "new_message",
    title: `Nuevo mensaje de ${contactName}`,
    body: message.substring(0, 100) + (message.length > 100 ? "..." : ""),
    data: { channel, contactName },
  });

  // Send email if enabled
  if (prefs?.email_new_message && userEmail) {
    await sendEmail({
      to: userEmail,
      subject: `Nuevo mensaje de ${contactName} (${channel})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #25d366;">Nuevo mensaje recibido</h2>
          <p>Tienes un nuevo mensaje de <strong>${contactName}</strong> en ${channel}.</p>
          <div style="background: #f0f2f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0;">${message}</p>
          </div>
          <p style="color: #666; font-size: 14px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="color: #25d366;">
              Ver en FalaTudo
            </a>
          </p>
        </div>
      `,
    });
  }
}
