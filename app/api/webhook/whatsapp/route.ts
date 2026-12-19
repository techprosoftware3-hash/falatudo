import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { notifyNewMessage } from "@/lib/notifications";
import { shouldAutoReply, generateChatbotResponse } from "@/lib/chatbot";

// Verificación del webhook (Meta pede esto una vez al configurar)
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

const LANGUAGE_NAMES: Record<string, string> = {
  es: "español",
  pt: "português do Brasil",
  en: "English",
};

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
    .limit(50); // Limitar para no exceder el contexto

  return data || [];
}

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

  // Agregar catálogo de productos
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
Tu función es sugerir respuestas cortas, amigables y profesionales para que el emprendedor responda a clientes por WhatsApp o Instagram.

Reglas:
- ${toneRule}
- Tono de vendedor atento de tienda física: simpático, direto, sin formalidad excesiva
- Máximo 3 frases cortas, listo para copiar y pegar
- No uses markdown, hashtags ni emojis en exceso (máximo 1 emoji)
- Si el mensaje del cliente es una duda, responde ayudando. Si es cierre de compra, incentiva el pedido.
- Cuando menciones productos, usa la información del catálogo (nombre, precio, disponibilidad).
- Devuelve SOLO el texto de la sugerencia, sin comillas ni explicaciones.`;
}

async function generateSuggestion(text: string, channel: string, locale: string, businessProfile?: {
  name: string;
  description?: string;
  products?: string;
  business_hours?: string;
  contact_phone?: string;
  address?: string;
}, products?: Product[]) {
  const channelLabel =
    channel === "instagram"
      ? locale === "pt"
        ? "Instagram DM"
        : locale === "es"
          ? "DM de Instagram"
          : "Instagram DM"
      : "WhatsApp";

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
          content: `Channel: ${channelLabel}.\nCustomer message: "${text}"\nSuggested reply:`,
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
        .select("user_id, access_token, provider, metadata")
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
          .select("id, auto_reply_enabled")
          .single();

        if (convErr || !conv) continue;

        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender: msg.echo ? "entrepreneur" : "client",
          text,
        });

        // Enviar notificación si es mensaje del cliente
        if (!msg.echo) {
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
            message: text,
          });
        }

        // Auto-responder si está activado y el mensaje es del cliente
        if (!msg.echo && await shouldAutoReply(account.user_id, conv.auto_reply_enabled)) {
          console.log("[WhatsApp webhook] Auto-reply enabled, generating...");

          const suggestion = await generateChatbotResponse(
            account.user_id,
            text,
            "whatsapp"
          );

          if (suggestion) {
            console.log("[WhatsApp webhook] Suggestion:", suggestion);
            // Guardar y enviar respuesta automática
            await supabase.from("messages").insert({
              conversation_id: conv.id,
              sender: "entrepreneur",
              text: suggestion,
            });

            // Send using the correct provider
            if (account.provider === "twilio") {
              const accountSid = account.metadata?.account_sid;
              if (accountSid) {
                await fetch(
                  `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/x-www-form-urlencoded",
                      Authorization: `Basic ${btoa(`${accountSid}:${account.access_token}`)}`,
                    },
                    body: new URLSearchParams({
                      From: phoneNumberId,
                      To: `whatsapp:${msg.from}`,
                      Body: suggestion,
                    }),
                  }
                );
              }
            } else {
              // Send via Meta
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
            }
            console.log("[WhatsApp webhook] Auto-reply sent");
          }
        }
      }
    }
  }

  return NextResponse.json({ received: true } as WebhookResponse);
}
