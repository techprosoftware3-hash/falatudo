import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyNewMessage } from "@/lib/notifications";
import { shouldAutoReply, generateChatbotResponse } from "@/lib/chatbot";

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

type Product = {
  name: string;
  color: string | null;
  size: string | null;
  model: string | null;
  price: number | null;
  description: string | null;
  expiration_date: string | null;
};

async function getProducts(supabase: ReturnType<typeof import("@/lib/supabase/service").createServiceClient>, userId: string): Promise<Product[]> {
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", userId)
    .limit(50);

  return data || [];
}

const LANGUAGE_NAMES: Record<string, string> = {
  es: "español",
  pt: "português do Brasil",
  en: "English",
};

function buildSystemPrompt(locale: string, businessProfile?: {
  name: string;
  description?: string;
  products?: string;
  business_hours?: string;
  contact_phone?: string;
  address?: string;
}, products?: Product[]) {
  const lang = LANGUAGE_NAMES[locale] ?? LANGUAGE_NAMES.pt;
  const isPt = locale === "pt";

  const toneRule = isPt
    ? 'Responda SEMPRE em português do Brasil, com gírias leves e acolhimento típico gaúcho quando natural (ex: "tchê", "tudo bem?", "bá")'
    : `Responde SIEMPRE en ${lang}, de forma natural y cercana`;

  const sellerDesc = isPt
    ? 'uma loja de Caxias do Sul, Rio Grande do Sul, Brasil'
    : "a small store in Caxias do Sul, Brazil";

  let context = "";
  if (businessProfile) {
    context = `\n\nINFORMACIÓN DEL NEGOCIO:\n`;
    if (businessProfile.name) context += `- Nombre: ${businessProfile.name}\n`;
    if (businessProfile.description) context += `- Descripción: ${businessProfile.description}\n`;
    if (businessProfile.products) context += `- Productos/Servicios: ${businessProfile.products}\n`;
    if (businessProfile.business_hours) context += `- Horarios: ${businessProfile.business_hours}\n`;
    if (businessProfile.contact_phone) context += `- Teléfono: ${businessProfile.contact_phone}\n`;
    if (businessProfile.address) context += `- Dirección: ${businessProfile.address}\n`;
  }

  if (products && products.length > 0) {
    context += `\n\nCATÁLOGO DE PRODUCTOS:\n`;
    products.forEach((p, i) => {
      const details = [
        p.name,
        p.color && `color: ${p.color}`,
        p.size && `talla: ${p.size}`,
        p.model && `modelo: ${p.model}`,
        p.price && `precio: $${p.price}`,
        p.description && `descripción: ${p.description}`,
        p.expiration_date && `vence: ${new Date(p.expiration_date).toLocaleDateString()}`,
      ].filter(Boolean).join(", ");
      context += `${i + 1}. ${details}\n`;
    });
  }

  return `Eres un asistente de ventas de "FalaTudo", ${sellerDesc}.${context}
Tu función es sugerir respuestas cortas, amigables y profesionales para que el emprendedor responda a clientes por Instagram.

Reglas:
- ${toneRule}
- Tono de vendedor atento de tienda física: simpático, direto, sin formalidad excesiva
- Máximo 3 frases cortas, listo para copiar y pegar
- No uses markdown, hashtags ni emojis en exceso (máximo 1 emoji)
- Si el mensaje del cliente es una duda, responde ayudando. Si es cierre de compra, incentiva el pedido.
- Cuando menciones productos, usa la información del catálogo (nombre, precio, disponibilidad).
- Devuelve SOLO el texto de la sugerencia, sin comillas ni explicaciones.`;
}

async function generateSuggestion(text: string, locale: string, businessProfile?: {
  name: string;
  description?: string;
  products?: string;
  business_hours?: string;
  contact_phone?: string;
  address?: string;
}, products?: Product[]) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      "X-Title": "FalaTudo",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini",
      temperature: 0.7,
      max_tokens: 150,
      messages: [
        { role: "system", content: buildSystemPrompt(locale ?? "pt", businessProfile, products) },
        {
          role: "user",
          content: `Channel: Instagram DM.\nCustomer message: "${text}"\nSuggested reply:`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("OpenRouter error:", err);
    return null;
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() ?? null;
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
        .select("id, auto_reply_enabled")
        .single();

      if (convErr || !conv) continue;

      await supabase.from("messages").insert({
        conversation_id: conv.id,
        sender: isEcho ? "entrepreneur" : "client",
        text,
      });

      // Enviar notificación si es mensaje del cliente
      if (!isEcho) {
        const { data: userData } = await supabase
          .from("users")
          .select("email")
          .eq("id", account.user_id)
          .single();

        await notifyNewMessage({
          userId: account.user_id,
          userEmail: userData?.email,
          contactName,
          channel: "Instagram",
          message: text,
        });
      }

      // Auto-responder si está activado
      if (!isEcho && await shouldAutoReply(account.user_id, conv.auto_reply_enabled)) {
        // Check if this might be a payment proof (keywords)
        const paymentKeywords = ["comprobante", "pago", "transferencia", "recibo", "transferí", "pagué", "payment", "proof"];
        const isPaymentProof = paymentKeywords.some(keyword => text.toLowerCase().includes(keyword));

        if (isPaymentProof) {
          console.log("[Instagram webhook] Detected potential payment proof, creating record...");
          try {
            // Try to extract amount from message using regex
            const amountMatch = text.match(/[\$£€]?\s*(\d+[.,]\d+|\d+)/g);
            const amount = amountMatch ? parseFloat(amountMatch[0].replace(/[\$£€\s,]/g, '')) : 0;

            await supabase.from("payment_proofs").insert({
              user_id: account.user_id,
              customer_identifier: contactPhone,
              customer_name: contactName,
              proof_image_url: null,
              purchase_details: {
                message: text,
              },
              amount: amount,
              status: "pending",
            });
            console.log("[Instagram webhook] Payment proof record created");

            // Send automatic response that order is in process
            const orderProcessMessage = "¡Gracias por tu comprobante! Hemos recibido tu pago y tu orden está siendo procesada. Te notificaremos cuando sea aprobada.";
            await supabase.from("messages").insert({
              conversation_id: conv.id,
              sender: "entrepreneur",
              text: orderProcessMessage,
            });

            await fetch(
              `https://graph.facebook.com/v21.0/${event.recipient.id}/messages`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${account.access_token}`,
                },
                body: JSON.stringify({
                  recipient: { id: event.sender.id },
                  message: { text: orderProcessMessage },
                }),
              }
            );
            console.log("[Instagram webhook] Order process message sent");
            continue; // Skip normal auto-reply
          } catch (error) {
            console.error("[Instagram webhook] Error creating payment proof:", error);
          }
        }

        const suggestion = await generateChatbotResponse(
          account.user_id,
          text,
          "instagram"
        );

        if (suggestion) {
          await supabase.from("messages").insert({
            conversation_id: conv.id,
            sender: "entrepreneur",
            text: suggestion,
          });

          await fetch(
            `https://graph.facebook.com/v21.0/${event.recipient.id}/messages`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${account.access_token}`,
              },
              body: JSON.stringify({
                recipient: { id: event.sender.id },
                message: { text: suggestion },
              }),
            }
          );
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
