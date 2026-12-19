import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { conversation_id, text } = await req.json();
  if (!conversation_id || !text) {
    return NextResponse.json(
      { error: "conversation_id e text são obrigatórios" },
      { status: 400 }
    );
  }

  // Confirma que a conversa pertence ao usuário
  const { data: conv } = await supabase
    .from("conversations")
    .select("id, channel, contact_phone, user_id")
    .eq("id", conversation_id)
    .single();

  if (!conv || conv.user_id !== user.id) {
    return NextResponse.json({ error: "Conversa não encontrada" }, { status: 404 });
  }

  // Salva a mensagem do empreendedor
  const { data: msg, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conv.id,
      sender: "entrepreneur",
      text,
    })
    .select("id")
    .single();

  if (error || !msg) {
    return NextResponse.json({ error: "Falha ao salvar mensagem" }, { status: 500 });
  }

  await supabase
    .from("conversations")
    .update({ last_message_at: new Date().toISOString() })
    .eq("id", conv.id);

  // Tenta enviar pela API (best-effort — a mensagem já está salva)
  try {
    const service = createServiceClient();
    const { data: account } = await service
      .from("channel_accounts")
      .select("external_id, access_token, provider, metadata")
      .eq("user_id", user.id)
      .eq("channel", conv.channel)
      .limit(1)
      .maybeSingle();

    if (account?.access_token) {
      if (conv.channel === "whatsapp") {
        // Check provider to determine which API to use
        if (account.provider === "twilio") {
          // Send via Twilio
          const accountSid = account.metadata?.account_sid;
          if (accountSid) {
            await fetch(
              `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/x-www-form-urlencoded",
                  Authorization: `Basic ${btoa(`${accountSid}:${account.access_token}`)}`,
                },
                body: new URLSearchParams({
                  From: account.external_id,
                  To: `whatsapp:${conv.contact_phone}`,
                  Body: text,
                }),
              }
            );
          }
        } else {
          // Send via Meta (default or explicitly meta)
          await fetch(
            `https://graph.facebook.com/v21.0/${account.external_id}/messages`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${account.access_token}`,
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                to: conv.contact_phone,
                type: "text",
                text: { body: text },
              }),
            }
          );
        }
      } else {
        // Instagram Messaging (Messenger Platform para contas profissionais)
        await fetch("https://graph.facebook.com/v21.0/me/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${account.access_token}`,
          },
          body: JSON.stringify({
            recipient: { id: conv.contact_phone },
            message: { text },
            messaging_type: "RESPONSE",
          }),
        });
      }
    }
  } catch (err) {
    console.error("Send error:", err);
  }

  return NextResponse.json({ ok: true, id: msg.id });
}
