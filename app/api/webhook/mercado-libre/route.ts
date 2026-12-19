import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyNewMessage } from "@/lib/notifications";
import { shouldAutoReply, generateChatbotResponse } from "@/lib/chatbot";

type MLWebhookBody = {
  application_id: string;
  user_id: string;
  resource: string;
  topic: string;
  attempts: number;
  sent: string;
  received: string;
  payload: {
    message?: {
      from: { user_id: string; email: string; name: string };
      to: { user_id: string; email: string; name: string };
      text: string;
    };
  };
};

export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  const body = (await req.json()) as MLWebhookBody;

  console.log("[Mercado Libre webhook] received:", JSON.stringify(body, null, 2));

  if (body.resource !== "messages" || body.topic !== "messages-received") {
    return NextResponse.json({ received: true });
  }

  const message = body.payload?.message;
  if (!message) return NextResponse.json({ received: true });

  const text = message.text;
  const contactPhone = message.from.user_id;
  const contactName = message.from.name || "Cliente ML";

  // Buscar la cuenta de Mercado Libre del usuario
  const { data: account } = await supabase
    .from("channel_accounts")
    .select("user_id, access_token")
    .eq("channel", "mercado_libre")
    .eq("external_id", message.to.user_id)
    .maybeSingle();

  if (!account) return NextResponse.json({ received: true });

  // Upsert da conversa
  const { data: conv, error: convErr } = await supabase
    .from("conversations")
    .upsert(
      {
        user_id: account.user_id,
        channel: "mercado_libre",
        contact_name: contactName,
        contact_phone: contactPhone,
        last_message_at: new Date().toISOString(),
      },
      { onConflict: "user_id,channel,contact_phone" }
    )
    .select("id, auto_reply_enabled")
    .single();

  if (convErr || !conv) return NextResponse.json({ received: true });

  await supabase.from("messages").insert({
    conversation_id: conv.id,
    sender: "client",
    text,
  });

  // Enviar notificación
  const { data: userData } = await supabase
    .from("users")
    .select("email")
    .eq("id", account.user_id)
    .single();

  await notifyNewMessage({
    userId: account.user_id,
    userEmail: userData?.email,
    contactName,
    channel: "Mercado Libre",
    message: text,
  });

  // Auto-responder si está activado
  if (await shouldAutoReply(account.user_id, conv.auto_reply_enabled)) {
    const suggestion = await generateChatbotResponse(
      account.user_id,
      text,
      "mercado_libre"
    );

    if (suggestion) {
      await supabase.from("messages").insert({
        conversation_id: conv.id,
        sender: "entrepreneur",
        text: suggestion,
      });

      // Enviar respuesta por API de Mercado Libre
      // Usar la API de envío de mensajes en lugar de reply
      await fetch(
        `https://api.mercadolibre.com/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${account.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: { user_id: message.to.user_id },
            to: { user_id: message.from.user_id },
            text: suggestion,
          }),
        }
      );
    }
  }

  return NextResponse.json({ received: true });
}
