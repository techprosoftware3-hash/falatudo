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
      }
    }
  }

  return NextResponse.json({ received: true });
}
