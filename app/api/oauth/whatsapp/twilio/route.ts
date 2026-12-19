import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { accountSid, authToken, phoneNumber } = body;

  if (!accountSid || !authToken || !phoneNumber) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Verify Twilio credentials
  let verifyData: any;
  try {
    // Check if user provided an API Key SID instead of Account SID
    if (accountSid.startsWith("SK")) {
      return NextResponse.json({
        error: "Estás usando un API Key SID (empieza con SK). Por favor usa el Account SID principal (empieza con AC) que encuentras en tu dashboard de Twilio."
      }, { status: 400 });
    }

    console.log("[Twilio] Verifying credentials for account:", accountSid);

    const verifyRes = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}.json`,
      {
        headers: {
          Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
          Accept: "application/json",
        },
      }
    );

    console.log("[Twilio] Verification response status:", verifyRes.status);

    if (!verifyRes.ok) {
      const errorText = await verifyRes.text();
      console.error("[Twilio] Verification failed:", errorText);
      return NextResponse.json({
        error: `Credenciales de Twilio inválidas. Status: ${verifyRes.status}. Verifica tu Account SID y Auth Token.`
      }, { status: 400 });
    }

    verifyData = await verifyRes.json();
    console.log("[Twilio] Verification data:", verifyData);

    if (!verifyData.friendly_name) {
      return NextResponse.json({ error: "Cuenta de Twilio inválida" }, { status: 400 });
    }
  } catch (error) {
    console.error("[Twilio] Verification error:", error);
    return NextResponse.json({ error: "Error al verificar credenciales de Twilio" }, { status: 500 });
  }

  // Save to channel_accounts
  // First, delete any existing WhatsApp account for this user with the same phone number
  await supabase
    .from("channel_accounts")
    .delete()
    .eq("user_id", user.id)
    .eq("channel", "whatsapp")
    .eq("external_id", phoneNumber);

  const { error } = await supabase.from("channel_accounts").insert({
    user_id: user.id,
    channel: "whatsapp",
    external_id: phoneNumber,
    name: `WhatsApp (${phoneNumber})`,
    access_token: authToken,
    provider: "twilio",
    metadata: { account_sid: accountSid, twilio_phone_number: verifyData?.sid || accountSid },
  });

  if (error) {
    console.error("Error saving WhatsApp account:", error);
    return NextResponse.json({ error: "Failed to save account", details: error.message }, { status: 500 });
  }

  console.log("[Twilio] Account saved successfully");
  return NextResponse.json({ success: true });
}
