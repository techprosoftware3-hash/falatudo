import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { botToken, botUsername } = body;

  if (!botToken || !botUsername) {
    return NextResponse.json({ error: "Missing bot token or username" }, { status: 400 });
  }

  // Verify the bot token by calling Telegram API
  const verifyRes = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
  const verifyData = await verifyRes.json();

  if (!verifyData.ok) {
    return NextResponse.json({ error: "Invalid bot token" }, { status: 400 });
  }

  const botId = verifyData.result.id.toString();

  // Set webhook for the bot
  const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/telegram`;
  const webhookRes = await fetch(
    `https://api.telegram.org/bot${botToken}/setWebhook?url=${encodeURIComponent(webhookUrl)}`
  );
  const webhookData = await webhookRes.json();

  if (!webhookData.ok) {
    return NextResponse.json({ error: "Failed to set webhook" }, { status: 500 });
  }

  // Save to channel_accounts
  const { error } = await supabase.from("channel_accounts").upsert({
    user_id: user.id,
    channel: "telegram",
    external_id: botId,
    name: botUsername,
    access_token: botToken,
  });

  if (error) {
    console.error("Error saving Telegram account:", error);
    return NextResponse.json({ error: "Failed to save account" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
