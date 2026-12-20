import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
  image_url: string | null;
};

async function getProducts(supabase: ReturnType<typeof import("@/lib/supabase/server").createClient>, userId: string): Promise<Product[]> {
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", userId)
    .limit(50);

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

export async function POST(req: NextRequest) {
  try {
    const { text, imageUrl, channel, locale, businessProfile } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Campo 'text' es obligatorio" },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const products = user ? await getProducts(supabase, user.id) : [];

    const channelLabel =
      channel === "instagram"
        ? locale === "pt"
          ? "Instagram DM"
          : locale === "es"
            ? "DM de Instagram"
            : "Instagram DM"
        : "WhatsApp";

    // Use vision model if image is provided
    const model = imageUrl ? "openai/gpt-4o" : (process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini");

    let systemPrompt = buildSystemPrompt(locale ?? "pt", businessProfile, products);

    let userContent: string | Array<{ type: string; text?: string; image_url?: { url: string } }> =
      `Channel: ${channelLabel}.\nCustomer message: "${text}"\nSuggested reply:`;

    // If image is provided, use vision capabilities
    if (imageUrl) {
      systemPrompt += `\n\nANÁLISIS DE COMPROBANTES DE PAGO:
Si el cliente envió una imagen de un comprobante de pago:
- Verifica si es un comprobante de pago válido
- Extrae: monto, fecha, hora, destinatario, medio de pago
- Valida que la información sea coherente
- Sugiere una respuesta apropiada basada en tu análisis (confirmar pago, pedir más información, etc.)`;

      userContent = [
        {
          type: "text",
          text: `Channel: ${channelLabel}.\nCustomer message: "${text}"\n\nEl cliente envió una imagen. Analiza si es un comprobante de pago válido y sugiere una respuesta apropiada:`,
        },
        {
          type: "image_url",
          image_url: {
            url: imageUrl,
          },
        },
      ];
    }

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        "X-Title": "FalaTudo",
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 150,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: userContent,
          },
        ],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("OpenRouter error:", err);
      return NextResponse.json(
        { error: "Falha ao gerar sugestão" },
        { status: 502 }
      );
    }

    const data = await res.json();
    const suggestion = data.choices?.[0]?.message?.content?.trim() ?? "";
    return NextResponse.json({ suggestion });
  } catch (err) {
    console.error("ai-suggest error:", err);
    return NextResponse.json(
      { error: "Falha ao gerar sugestão" },
      { status: 500 }
    );
  }
}
