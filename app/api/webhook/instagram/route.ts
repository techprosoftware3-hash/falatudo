import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

type InstagramWebhookBody = {
  object: string;
  entry: {
    id: string; // ID da conta Instagram Business
    messaging?: {
      sender: { id: string; username?: string };
      recipient: { id: string };
      timestamp: number;
      message?: {
        mid: string;
        text?: string;
        is_echo?: boolean;
      };
    }[];
  }[];
};

export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  const body = (await req.json()) as InstagramWebhookBody;

  for (const entry of body.entry ?? []) {
    for (const event of entry.messaging ?? []) {
      const text = event.message?.text;
      if (!text) continue; // ignora reactions, read receipts etc.

      // external_id pode ser o ID da conta IG ou o ID do recipient
      const { data: account } = await supabase
        .from("channel_accounts")
        .select("user_id, access_token")
        .eq("channel", "instagram")
        .in("external_id", [entry.id, event.recipient.id])
        .limit(1)
        .maybeSingle();

      if (!account) continue;

      const isEcho = event.message?.is_echo === true;
      const contactPhone = isEcho ? event.recipient.id : event.sender.id;
      const contactName =
        (!isEcho && event.sender.username) ||
        `@${contactPhone}`;

      const { data: conv, error: convErr } = await supabase
        .from("conversations")
        .upsert(
          {
            user_id: account.user_id,
            channel: "instagram",
            contact_name: contactName,
            contact_phone: contactPhone,
            last_message_at: new Date(event.timestamp).toISOString(),
          },
          { onConflict: "user_id,channel,contact_phone" }
        )
        .select("id")
        .single();

      if (convErr || !conv) continue;

      await supabase.from("messages").insert({
        conversation_id: conv.id,
        sender: isEcho ? "entrepreneur" : "client",
        text,
      });
    }
  }

  return NextResponse.json({ received: true });
}
