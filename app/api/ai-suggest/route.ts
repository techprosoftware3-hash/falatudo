import { NextRequest, NextResponse } from "next/server";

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
}) {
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

  return `Eres un asistente de ventas de "FalaTudo", ${sellerDesc}.${context}
Tu función es sugerir respuestas cortas, amigables y profesionales para que el emprendedor responda a clientes por WhatsApp o Instagram.

Reglas:
- ${toneRule}
- Tono de vendedor atento de tienda física: simpático, direto, sin formalidad excesiva
- Máximo 3 frases cortas, listo para copiar y pegar
- No uses markdown, hashtags ni emojis en exceso (máximo 1 emoji)
- Si el mensaje del cliente es una duda, responde ayudando. Si es cierre de compra, incentiva el pedido.
- Devuelve SOLO el texto de la sugerencia, sin comillas ni explicaciones.`;
}

export async function POST(req: NextRequest) {
  try {
    const { text, channel, locale, businessProfile } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Campo 'text' es obligatorio" },
        { status: 400 }
      );
    }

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
          { role: "system", content: buildSystemPrompt(locale ?? "pt", businessProfile) },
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
