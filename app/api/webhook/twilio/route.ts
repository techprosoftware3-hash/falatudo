import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyNewMessage } from "@/lib/notifications";
import { shouldAutoReply, generateChatbotResponse } from "@/lib/chatbot";

// GET endpoint for Twilio webhook verification (optional)
export async function GET() {
  return new NextResponse("Twilio webhook is active", { status: 200 });
}

// Twilio expects a response in TwiML format
// For webhooks, just return an empty response with 200 OK
export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  const formData = await req.formData();

  console.log("[Twilio webhook] received:", Object.fromEntries(formData));

  const from = formData.get("From") as string; // Phone number of the sender
  const to = formData.get("To") as string; // Twilio phone number
  const body = formData.get("Body") as string; // Message content
  // const messageSid = formData.get("MessageSid") as string;

  if (!from || !to || !body) {
    console.error("[Twilio webhook] Missing required fields");
    return new NextResponse("Bad Request", { status: 400 });
  }

  // Remove "whatsapp:" prefix if present
  const fromNumber = from.replace("whatsapp:", "");
  const toNumber = to.replace("whatsapp:", "");

  // Find the user account - match by from number (user's phone number)
  // When user connects via Twilio, we save their phone number as external_id
  const { data: account } = await supabase
    .from("channel_accounts")
    .select("user_id, external_id, metadata, access_token")
    .eq("channel", "whatsapp")
    .eq("provider", "twilio")
    .eq("external_id", fromNumber)
    .maybeSingle();

  if (!account) {
    console.error("[Twilio webhook] No account found for Twilio number:", toNumber);
    return new NextResponse("Not Found", { status: 404 });
  }

  // Extract contact name from the phone number
  const contactName = fromNumber;

  // Upsert the conversation
  const { data: conv, error: convErr } = await supabase
    .from("conversations")
    .upsert(
      {
        user_id: account.user_id,
        channel: "whatsapp",
        contact_name: contactName,
        contact_phone: fromNumber,
        last_message_at: new Date().toISOString(),
      },
      { onConflict: "user_id,channel,contact_phone" }
    )
    .select("id, auto_reply_enabled")
    .single();

  if (convErr || !conv) {
    console.error("[Twilio webhook] Error creating conversation:", convErr);
    return new NextResponse("Internal Server Error", { status: 500 });
  }

  // Save the message
  await supabase.from("messages").insert({
    conversation_id: conv.id,
    sender: "client",
    text: body,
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
    channel: "WhatsApp",
    message: body,
  });

  // Auto-reply if enabled
  if (await shouldAutoReply(account.user_id, conv.auto_reply_enabled)) {
    console.log("[Twilio webhook] Auto-reply enabled, generating...");

    const suggestion = await generateChatbotResponse(
      account.user_id,
      body,
      "whatsapp"
    );

    if (suggestion) {
      console.log("[Twilio webhook] Suggestion:", suggestion);

      // Save auto-reply message
      await supabase.from("messages").insert({
        conversation_id: conv.id,
        sender: "entrepreneur",
        text: suggestion,
      });

      // Send via Twilio
      const accountSid = account.metadata?.account_sid;
      const authToken = account.access_token;

      if (accountSid && authToken) {
        await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
            },
            body: new URLSearchParams({
              From: toNumber,
              To: `whatsapp:${fromNumber}`,
              Body: suggestion,
            }),
          }
        );
        console.log("[Twilio webhook] Auto-reply sent");
      }
    }
  }

  // Return empty TwiML response (Twilio expects this)
  return new NextResponse("<Response></Response>", {
    status: 200,
    headers: { "Content-Type": "text/xml" },
  });
}
