import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyNewMessage } from "@/lib/notifications";
import { shouldAutoReply, generateChatbotResponse } from "@/lib/chatbot";

type TelegramMessage = {
  message_id: number;
  from: {
    id: number;
    first_name?: string;
    last_name?: string;
    username?: string;
  };
  chat: {
    id: number;
    type: string;
    first_name?: string;
    last_name?: string;
    username?: string;
  };
  text?: string;
  date: number;
};

type TelegramUpdate = {
  update_id: number;
  message?: TelegramMessage;
};

type TelegramWebhookBody = TelegramUpdate[];

export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  const body = (await req.json()) as TelegramWebhookBody;

  console.log("[Telegram webhook] received:", JSON.stringify(body, null, 2));

  for (const update of body) {
    const message = update.message;
    if (!message || !message.text) continue;

    const chatId = message.chat.id;
    const userId = message.from.id;
    const text = message.text;
    const firstName = message.from.first_name || "Cliente";
    const lastName = message.from.last_name || "";
    const username = message.from.username || "";
    const contactName = `${firstName} ${lastName}`.trim() || username || `@${userId}`;

    // Find Telegram bot account by chat_id (which should match our external_id or we need to match differently)
    // For Telegram, we'll need to store the chat_id associated with the bot
    // For now, we'll search by any telegram account and check if the message is for that bot
    const { data: accounts } = await supabase
      .from("channel_accounts")
      .select("user_id, access_token, external_id")
      .eq("channel", "telegram");

    if (!accounts || accounts.length === 0) continue;

    // Find the right bot by trying to get bot info from each
    for (const account of accounts || []) {
      try {
        const botRes = await fetch(`https://api.telegram.org/bot${account.access_token}/getMe`);
        const botData = await botRes.json();

        if (botData.ok) {
          const botId = botData.result.id.toString();

          // Upsert conversation
          const { data: conv, error: convErr } = await supabase
            .from("conversations")
            .upsert(
              {
                user_id: account.user_id,
                channel: "telegram",
                contact_name: contactName,
                contact_phone: userId.toString(),
                last_message_at: new Date(message.date * 1000).toISOString(),
              },
              { onConflict: "user_id,channel,contact_phone" }
            )
            .select("id, auto_reply_enabled")
            .single();

          if (convErr || !conv) continue;

          await supabase.from("messages").insert({
            conversation_id: conv.id,
            sender: "client",
            text,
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
            channel: "Telegram",
            message: text,
          });

          // Auto-reply if enabled
          if (await shouldAutoReply(account.user_id, conv.auto_reply_enabled)) {
            const suggestion = await generateChatbotResponse(
              account.user_id,
              text,
              "telegram"
            );

            if (suggestion) {
              await supabase.from("messages").insert({
                conversation_id: conv.id,
                sender: "entrepreneur",
                text: suggestion,
              });

              // Send to Telegram API
              await sendTelegramMessage(account.access_token, chatId, suggestion);
            }
          }

          break; // Found and processed
        }
      } catch (error) {
        console.error("Error processing Telegram bot:", error);
      }
    }
  }

  return NextResponse.json({ received: true });
}

async function sendTelegramMessage(botToken: string, chatId: number, text: string) {
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });
  } catch (error) {
    console.error("Error sending Telegram message:", error);
  }
}
