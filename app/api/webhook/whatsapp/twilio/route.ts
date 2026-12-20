import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyNewMessage } from "@/lib/notifications";
import { shouldAutoReply, generateChatbotResponse } from "@/lib/chatbot";

export async function POST(req: NextRequest) {
  try {
    const supabase = createServiceClient();
    const body = await req.text();

    console.log("[WhatsApp Twilio webhook] received:", body);

  // Parse Twilio form data
  const params = new URLSearchParams(body);
  const messageSid = params.get("MessageSid");
  const from = params.get("From"); // Formato: whatsapp:+5491112345678
  const to = params.get("To"); // Tu número de Twilio
  const bodyText = params.get("Body");
  const messageType = params.get("MessageType"); // text, image, document, etc.
  const mediaUrl = params.get("MediaUrl0"); // URL del archivo si existe
  const mediaContentType = params.get("MediaContentType0"); // tipo de contenido (image/jpeg, application/pdf, etc.)
  const fromNumber = from?.replace("whatsapp:", "") || from || "";

  // Si es una imagen o documento sin texto, usamos un texto predeterminado
  let messageContent = bodyText;
  if (!messageContent) {
    if (messageType === "image") {
      messageContent = "[Imagen]";
    } else if (messageType === "document" || mediaContentType?.includes("pdf")) {
      messageContent = "[PDF]";
    }
  }

  if (!messageContent && !mediaUrl) {
    return NextResponse.json({ error: "No message body or media" }, { status: 400 });
  }

  // Find the user account by phone number
  // For Twilio sandbox, the number is always +14155238886, so we need a fallback
  let { data: account } = await supabase
    .from("channel_accounts")
    .select("user_id, access_token, metadata")
    .eq("channel", "whatsapp")
    .eq("external_id", to)
    .maybeSingle();

  // If not found, try to find by Twilio sandbox number or the most recent Twilio account
  if (!account) {
    console.log("[WhatsApp Twilio webhook] No account found for:", to, "trying fallback...");
    try {
      // Try to find any WhatsApp Twilio account (for sandbox usage)
      const { data: accounts, error: accountsError } = await supabase
        .from("channel_accounts")
        .select("user_id, access_token, metadata, created_at")
        .eq("channel", "whatsapp")
        .eq("provider", "twilio");

      console.log("[WhatsApp Twilio webhook] Fallback query result:", accounts, "error:", accountsError);

      if (accountsError) {
        console.error("[WhatsApp Twilio webhook] Error in fallback query:", accountsError);
      }

      if (accounts && Array.isArray(accounts) && accounts.length > 0) {
        // Sort by created_at descending and take the first one
        account = accounts.sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA;
        })[0];
        console.log("[WhatsApp Twilio webhook] Using fallback account:", account.user_id);
      }
    } catch (error) {
      console.error("[WhatsApp Twilio webhook] Error in fallback logic:", error);
    }
  }

  if (!account) {
    console.log("[WhatsApp Twilio webhook] No account found for:", to);
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  const contactName = `Cliente ${fromNumber}`;
  const authToken = account.access_token;
  const accountSid = account.metadata?.account_sid;

  // Upsert conversation
  try {
    console.log("[WhatsApp Twilio webhook] Upserting conversation...");
    const { error: upsertErr } = await supabase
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
      );

    if (upsertErr) {
      console.error("[WhatsApp Twilio webhook] Error upserting conversation:", upsertErr);
      return NextResponse.json({ error: "Failed to upsert conversation" }, { status: 500 });
    }
  } catch (error) {
    console.error("[WhatsApp Twilio webhook] Exception in upsert:", error);
    return NextResponse.json({ error: "Exception in upsert" }, { status: 500 });
  }

  // Then select the conversation
  let conv;
  try {
    console.log("[WhatsApp Twilio webhook] Selecting conversation...");
    const { data: convData, error: convErr } = await supabase
      .from("conversations")
      .select("id, auto_reply_enabled")
      .eq("user_id", account.user_id)
      .eq("channel", "whatsapp")
      .eq("contact_phone", fromNumber)
      .maybeSingle();

    if (convErr) {
      console.error("[WhatsApp Twilio webhook] Error selecting conversation:", convErr);
      return NextResponse.json({ error: "Failed to select conversation" }, { status: 500 });
    }
    conv = convData;
  } catch (error) {
    console.error("[WhatsApp Twilio webhook] Exception in select conversation:", error);
    return NextResponse.json({ error: "Exception in select conversation" }, { status: 500 });
  }

  if (!conv) {
    console.error("[WhatsApp Twilio webhook] Conversation not found after upsert");
    return NextResponse.json({ error: "Conversation not found" }, { status: 500 });
  }

  try {
    console.log("[WhatsApp Twilio webhook] Inserting message...");
    
    // If image or PDF URL exists, process it
    let finalImageUrl: string | null = null;
    let fileUrl: string | null = null;

    if (mediaUrl && accountSid && authToken) {
      try {
        const isPdf = mediaContentType?.includes("pdf") || messageType === "document";
        
        if (isPdf) {
          // For PDFs, store the URL directly (cannot convert to base64 for vision)
          console.log("[WhatsApp Twilio webhook] PDF received, storing URL");
          fileUrl = mediaUrl;
        } else {
          // For images, download and convert to base64
          console.log("[WhatsApp Twilio webhook] Downloading image from Twilio with auth...");
          const imageRes = await fetch(mediaUrl, {
            headers: {
              Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
            },
          });
          if (imageRes.ok) {
            const imageBuffer = await imageRes.arrayBuffer();
            const uint8Array = new Uint8Array(imageBuffer);
            let binary = '';
            for (let i = 0; i < uint8Array.length; i++) {
              binary += String.fromCharCode(uint8Array[i]);
            }
            const base64 = btoa(binary);
            // Detect content type
            const contentType = imageRes.headers.get('content-type') || 'image/jpeg';
            finalImageUrl = `data:${contentType};base64,${base64}`;
            console.log("[WhatsApp Twilio webhook] Image converted to base64");
          } else {
            console.warn("[WhatsApp Twilio webhook] Failed to download image, skipping image");
          }
        }
      } catch (error) {
        console.error("[WhatsApp Twilio webhook] Error downloading media:", error);
      }
    }

    await supabase.from("messages").insert({
      conversation_id: conv.id,
      sender: "client",
      text: messageContent,
      image_url: finalImageUrl,
      file_url: fileUrl,
    });
  } catch (error) {
    console.error("[WhatsApp Twilio webhook] Exception in insert message:", error);
  }

  // Send notification
  try {
    console.log("[WhatsApp Twilio webhook] Fetching user data for notification...");
    const { data: userData } = await supabase
      .from("users")
      .select("email")
      .eq("id", account.user_id)
      .maybeSingle();

    await notifyNewMessage({
      userId: account.user_id,
      userEmail: userData?.email,
      contactName,
      channel: "WhatsApp",
      message: messageContent,
    });
  } catch (error) {
    console.error("[WhatsApp Twilio webhook] Exception in notification:", error);
  }

  // Auto-reply if enabled
  try {
    console.log("[WhatsApp Twilio webhook] Checking auto-reply. conv.auto_reply_enabled:", conv.auto_reply_enabled);
    const shouldReply = await shouldAutoReply(account.user_id, conv.auto_reply_enabled);
    console.log("[WhatsApp Twilio webhook] shouldAutoReply result:", shouldReply);

    // Check if this might be a payment proof (image + keywords)
    const paymentKeywords = ["comprobante", "pago", "transferencia", "recibo", "transferí", "pagué", "payment", "proof"];
    const isPaymentProof = 
      (mediaUrl || finalImageUrl) && 
      paymentKeywords.some(keyword => messageContent.toLowerCase().includes(keyword));

    if (isPaymentProof) {
      console.log("[WhatsApp Twilio webhook] Detected potential payment proof, creating record...");
      try {
        // Try to extract amount from message using regex
        const amountMatch = messageContent.match(/[\$£€]?\s*(\d+[.,]\d+|\d+)/g);
        const amount = amountMatch ? parseFloat(amountMatch[0].replace(/[\$£€\s,]/g, '')) : 0;

        await supabase.from("payment_proofs").insert({
          user_id: account.user_id,
          customer_identifier: fromNumber,
          customer_name: contactName,
          proof_image_url: finalImageUrl || mediaUrl || null,
          purchase_details: {
            message: messageContent,
            original_media_url: mediaUrl,
          },
          amount: amount,
          status: "pending",
        });
        console.log("[WhatsApp Twilio webhook] Payment proof record created");

        // Send automatic response that order is in process
        const orderProcessMessage = "¡Gracias por tu comprobante! Hemos recibido tu pago y tu orden está siendo procesada. Te notificaremos cuando sea aprobada.";
        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender: "entrepreneur",
          text: orderProcessMessage,
        });
        console.log("[WhatsApp Twilio webhook] Order process message sent");
      } catch (error) {
        console.error("[WhatsApp Twilio webhook] Error creating payment proof:", error);
      }
    }

    if (shouldReply) {
      console.log("[WhatsApp Twilio webhook] Generating chatbot response...");
      const suggestion = await generateChatbotResponse(
        account.user_id,
        messageContent,
        "whatsapp",
        mediaUrl
      );
      console.log("[WhatsApp Twilio webhook] Generated suggestion:", suggestion);

      if (suggestion && accountSid && authToken) {
        console.log("[WhatsApp Twilio webhook] Saving auto-reply to database...");
        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender: "entrepreneur",
          text: suggestion,
        });

        // Send via Twilio API
        // DISABLED: Twilio sandbox does not allow sending messages without ContentSid
        // Uncomment this section when using a real WhatsApp number from Twilio
        /*
        try {
          console.log("[WhatsApp Twilio webhook] Sending via Twilio API...");
          console.log("[WhatsApp Twilio webhook] From:", to, "To:", from);

          const twilioResponse = await fetch(
            `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
              },
              body: new URLSearchParams({
                From: to,
                To: from,
                Body: suggestion,
              }),
            }
          );

          const responseData = await twilioResponse.text();
          console.log("[WhatsApp Twilio webhook] Twilio response status:", twilioResponse.status);
          console.log("[WhatsApp Twilio webhook] Twilio response body:", responseData);

          if (!twilioResponse.ok) {
            console.error("[WhatsApp Twilio webhook] Twilio API error:", responseData);
          } else {
            console.log("[WhatsApp Twilio webhook] Auto-reply sent successfully");
          }
        } catch (error) {
          console.error("[WhatsApp Twilio webhook] Error sending reply:", error);
        }
        */
        console.log("[WhatsApp Twilio webhook] Auto-reply saved to database (sending disabled for sandbox)");
      } else {
        console.log("[WhatsApp Twilio webhook] Skipping reply - no suggestion or missing credentials");
      }
    }
  } catch (error) {
    console.error("[WhatsApp Twilio webhook] Error in auto-reply process:", error);
  }

  // Return TwiML to acknowledge receipt
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response></Response>`;

  return new NextResponse(twiml, {
    headers: { "Content-Type": "text/xml" },
  });
  } catch (error) {
    console.error("[WhatsApp Twilio webhook] Unhandled error:", error);
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
<Response></Response>`,
      {
        headers: { "Content-Type": "text/xml" },
        status: 200
      }
    );
  }
}
