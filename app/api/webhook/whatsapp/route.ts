import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

// Verificação do webhook (Meta pede isso uma vez ao configurar)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (
    mode === "subscribe" &&
    token === process.env.META_VERIFY_TOKEN
  ) {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

type MetaMessage = {
  from: string;
  id?: string;
  type: string;
  text?: { body: string };
};

type MetaWebhookBody = {
  object: string;
  entry: {
    id: string;
    changes: {
      field: string;
      value: {
        messaging_product?: string;
        metadata?: { phone_number_id: string; display_phone_number?: string };
        contacts?: { profile?: { name?: string }; wa_id?: string }[];
        messages?: MetaMessage[];
        message_echoes?: MetaMessage[];
      };
    }[];
  }[];
};

type WebhookResponse = {
  received: boolean;
  auto_reply_attempted?: boolean;
  auto_reply_error?: string;
};

export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  const body = (await req.json()) as MetaWebhookBody;

  console.log("[WhatsApp webhook] received:", JSON.stringify(body, null, 2));

  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      const phoneNumberId = value.metadata?.phone_number_id;
      if (!phoneNumberId) continue;

      // Descobre qual usuário do FalaTudo é dono desse número
      const { data: account } = await supabase
        .from("channel_accounts")
        .select("user_id, access_token")
        .eq("channel", "whatsapp")
        .eq("external_id", phoneNumberId)
        .maybeSingle();

      if (!account) continue;

      const contactName =
        value.contacts?.[0]?.profile?.name ??
        value.contacts?.[0]?.wa_id ??
        "Contato";

      const incoming = value.messages ?? [];
      const echoes = value.message_echoes ?? [];

      for (const msg of [...incoming.map((m) => ({ ...m, echo: false })), ...echoes.map((m) => ({ ...m, echo: true }))]) {
        const text =
          msg.type === "text" ? msg.text?.body : `[${msg.type}]`;
        if (!text) continue;

        // Upsert da conversa (uma por contato/número)
        const { data: conv, error: convErr } = await supabase
          .from("conversations")
          .upsert(
            {
              user_id: account.user_id,
              channel: "whatsapp",
              contact_name: contactName,
              contact_phone: msg.from,
              last_message_at: new Date().toISOString(),
            },
            { onConflict: "user_id,channel,contact_phone" }
          )
          .select("id")
          .single();

        if (convErr || !conv) continue;

        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender: msg.echo ? "entrepreneur" : "client",
          text,
        });

        // Auto-responder si está activado y el mensaje es del cliente
        if (!msg.echo) {
          console.log("[WhatsApp webhook] Checking auto-reply for conversation", conv.id);
          const { data: convWithAuto } = await supabase
            .from("conversations")
            .select("auto_reply_enabled")
            .eq("id", conv.id)
            .single();

          console.log("[WhatsApp webhook] auto_reply_enabled:", convWithAuto?.auto_reply_enabled);

          if (convWithAuto?.auto_reply_enabled) {
            console.log("[WhatsApp webhook] Fetching business profile...");
            const { data: businessProfile } = await supabase
              .from("business_profiles")
              .select("*")
              .eq("user_id", account.user_id)
              .maybeSingle();

            console.log("[WhatsApp webhook] businessProfile:", businessProfile);

            const aiRes = await fetch(
              `${process.env.NEXT_PUBLIC_APP_URL}/api/ai-suggest`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  text,
                  channel: "whatsapp",
                  locale: "pt",
                  businessProfile,
                }),
              }
            );

            console.log("[WhatsApp webhook] AI response status:", aiRes.status);
            if (aiRes.ok) {
              const aiData = await aiRes.json();
              const suggestion = aiData.suggestion;
              console.log("[WhatsApp webhook] AI suggestion:", suggestion);
              if (suggestion) {
                // Guardar y enviar respuesta automática
                await supabase.from("messages").insert({
                  conversation_id: conv.id,
                  sender: "entrepreneur",
                  text: suggestion,
                });

                await fetch(
                  `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${account.access_token}`,
                    },
                    body: JSON.stringify({
                      messaging_product: "whatsapp",
                      to: msg.from,
                      type: "text",
                      text: { body: suggestion },
                    }),
                  }
                );
                console.log("[WhatsApp webhook] Auto-reply sent to WhatsApp");
              }
            } else {
              const err = await aiRes.text();
              console.error("[WhatsApp webhook] AI error:", err);
              return NextResponse.json({
                received: true,
                auto_reply_attempted: true,
                auto_reply_error: `AI error: ${err}`,
              } as WebhookResponse);
            }
          }
        }
      }
    }
  }

  return NextResponse.json({ received: true } as WebhookResponse);
}
