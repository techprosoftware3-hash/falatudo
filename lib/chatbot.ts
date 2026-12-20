import { createServiceClient } from "@/lib/supabase/service";

type ChatbotSettings = {
  enabled: boolean;
  auto_reply_all: boolean;
  tone: string;
  language: string;
  max_response_length: number;
  greeting_message: string | null;
  out_of_hours_message: string | null;
  business_hours_start: string | null;
  business_hours_end: string | null;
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

export async function getChatbotSettings(userId: string): Promise<ChatbotSettings | null> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("chatbot_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  return data || null;
}

export async function shouldAutoReply(
  userId: string,
  conversationAutoReply: boolean
): Promise<boolean> {
  const settings = await getChatbotSettings(userId);

  if (!settings || !settings.enabled) {
    return false;
  }

  // If auto_reply_all is enabled, respond to everything
  if (settings.auto_reply_all) {
    return true;
  }

  // Otherwise, only respond if conversation has auto_reply enabled
  return conversationAutoReply;
}

export async function generateChatbotResponse(
  userId: string,
  message: string,
  channel: string,
  imageUrl?: string | null
): Promise<string | null> {
  const supabase = createServiceClient();
  const settings = await getChatbotSettings(userId);

  if (!settings) return null;

  // Check business hours
  if (settings.business_hours_start && settings.business_hours_end) {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [startH, startM] = settings.business_hours_start.split(":").map(Number);
    const [endH, endM] = settings.business_hours_end.split(":").map(Number);
    const startTime = startH * 60 + startM;
    const endTime = endH * 60 + endM;

    if (currentTime < startTime || currentTime > endTime) {
      // Out of hours - return custom message if available
      if (settings.out_of_hours_message) {
        return settings.out_of_hours_message;
      }
      // Otherwise, don't auto-reply
      return null;
    }
  }

  // Get business profile and products for context
  const { data: businessProfile } = await supabase
    .from("business_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", userId)
    .limit(50);

  return await generateAIResponse(
    message,
    channel,
    settings,
    businessProfile,
    products || [],
    imageUrl
  );
}

async function generateAIResponse(
  message: string,
  channel: string,
  settings: ChatbotSettings,
  businessProfile: any,
  products: Product[],
  imageUrl?: string | null
): Promise<string | null> {
  const languageMap: Record<string, string> = {
    pt: "português do Brasil",
    es: "español",
    en: "English",
  };

  const toneMap: Record<string, string> = {
    friendly: "amigable y cercano",
    professional: "profesional y formal",
    casual: "casual y relajado",
  };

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

  const channelLabel = channel.replace("_", " ");

  // Use vision model if image is provided
  const model = imageUrl ? "openai/gpt-4o" : (process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini");

  let systemContent = `Eres un asistente de ventas de "FalaTudo", una plataforma de omnicanal para vendedores online.${context}
Tu función es responder automáticamente a clientes en ${channelLabel}.

Reglas:
- Responde en ${languageMap[settings.language] || languageMap.pt}
- Tono: ${toneMap[settings.tone] || toneMap.friendly}
- Sé conciso y directo
- No uses markdown ni emojis en exceso (máximo 1 emoji)
- Si es una duda, responde ayudando. Si es cierre de compra, incentiva.
- Cuando menciones productos, usa la información del catálogo (nombre, precio, disponibilidad).
- Devuelve SOLO el texto de la respuesta, sin comillas ni explicaciones.`;

  let userContent: string | Array<{ type: string; text?: string; image_url?: { url: string } }> = `Customer message: "${message}"\nResponse:`;

  // If image is provided, use vision capabilities to analyze it
  // Only use vision if image is a valid URL AND not a Twilio URL (which requires auth)
  const isTwilioUrl = imageUrl && imageUrl.includes('api.twilio.com');
  
  if (imageUrl && !imageUrl.startsWith('data:') && !isTwilioUrl) {
    systemContent += `\n\nANÁLISIS DE COMPROBANTES DE PAGO:
Si el cliente envía una imagen de un comprobante de pago:
- Verifica si es un comprobante de pago válido
- Extrae: monto, fecha, hora, destinatario, medio de pago
- Valida que la información sea coherente
- Si el comprobante parece válido, confirma el pago
- Si hay problemas (monto incorrecto, fecha antigua, destinatario equivocado), indícalo al cliente
- Responde sobre el estado del pago basándote en tu análisis.`;

    userContent = [
      {
        type: "text",
        text: `Customer message: "${message}"\n\nEl cliente envió una imagen. Analiza si es un comprobante de pago válido y extrae la información relevante (monto, fecha, hora, destinatario, medio de pago). Responde apropiadamente:`,
      },
      {
        type: "image_url",
        image_url: {
          url: imageUrl,
        },
      },
    ];
  } else if (imageUrl && imageUrl.startsWith('data:')) {
    // Image is base64, don't use vision (too large for API)
    systemContent += `\n\nANÁLISIS DE COMPROBANTES DE PAGO:
El cliente envió una imagen (comprobante de pago) que ya está almacenada.
Como no puedo acceder directamente a la imagen, indícale al cliente que:
- Gracias por enviar el comprobante
- Estamos verificando el pago
- Te contactaremos pronto con la confirmación`;
  } else if (message === "[PDF]" || message === "[Imagen]" || isTwilioUrl) {
    // Client sent a PDF file or Twilio URL (can't analyze)
    systemContent += `\n\nANÁLISIS DE COMPROBANTES DE PAGO:
El cliente envió un archivo (${message === "[PDF]" ? "PDF" : "imagen"}).
No puedo analizar archivos directamente desde Twilio.
Indícale al cliente que:
- Gracias por enviar el comprobante
- Por favor envía una foto/captura de pantalla del comprobante para verificación más rápida
- Estamos verificando y te confirmaremos pronto`;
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
      max_tokens: settings.max_response_length,
      messages: [
        {
          role: "system",
          content: systemContent,
        },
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
    return null;
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}
