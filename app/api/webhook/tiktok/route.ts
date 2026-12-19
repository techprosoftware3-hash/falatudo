import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyNewMessage } from "@/lib/notifications";
import { shouldAutoReply, generateChatbotResponse } from "@/lib/chatbot";

type TikTokWebhookBody = {
  event: string;
  data: {
    from_user_id: string;
    to_user_id: string;
    content: string;
    create_time: number;
  }[];
};

export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  const body = (await req.json()) as TikTokWebhookBody;

  console.log("[TikTok webhook] received:", JSON.stringify(body, null, 2));

  if (body.event !== "message" && body.event !== "comment") {
    return NextResponse.json({ received: true });
  }

  for (const item of body.data ?? []) {
    const { from_user_id, to_user_id, content, create_time } = item;

    // Find the TikTok account connected to this user
    const { data: account } = await supabase
      .from("channel_accounts")
      .select("user_id, access_token, name")
      .eq("channel", "tiktok")
      .eq("external_id", to_user_id)
      .maybeSingle();

    if (!account) continue;

    const contactName = `@${from_user_id}`;

    // Upsert conversation
    const { data: conv, error: convErr } = await supabase
      .from("conversations")
      .upsert(
        {
          user_id: account.user_id,
          channel: "tiktok",
          contact_name: contactName,
          contact_phone: from_user_id,
          last_message_at: new Date(create_time * 1000).toISOString(),
        },
        { onConflict: "user_id,channel,contact_phone" }
      )
      .select("id, auto_reply_enabled")
      .single();

    if (convErr || !conv) continue;

    await supabase.from("messages").insert({
      conversation_id: conv.id,
      sender: "client",
      text: content,
    });

    // Send notification
    const { data: userData } = await supabase
      .from("users")
      .select("email")
      .eq("id", account.user_id)
      .single();

    await notifyNewMessage({
      userId: account.user_id,
      userEmail: userData?.email,
      contactName,
      channel: "TikTok",
      message: content,
    });

    // Auto-reply if enabled
    if (await shouldAutoReply(account.user_id, conv.auto_reply_enabled)) {
      const suggestion = await generateChatbotResponse(
        account.user_id,
        content,
        "tiktok"
      );

      if (suggestion) {
        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender: "entrepreneur",
          text: suggestion,
        });

        // Send to TikTok API
        await sendTikTokMessage(account.access_token, to_user_id, from_user_id, suggestion);
      }
    }
  }

  return NextResponse.json({ received: true });
}

async function sendTikTokMessage(accessToken: string, fromUserId: string, toUserId: string, text: string) {
  try {
    await fetch("https://open.tiktokapis.com/v2/post/publish/inbox_text/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        from_user_id: fromUserId,
        to_user_id: toUserId,
        text,
      }),
    });
  } catch (error) {
    console.error("Error sending TikTok message:", error);
  }
}
