import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

// Tipo para el webhook de Z-API
type ZapiWebhookBody = {
  instanceId: string;
  phone: string;
  fromMe: boolean;
  text?: {
    message: string;
  };
  type?: string;
};

export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  
  try {
    const body = (await req.json()) as ZapiWebhookBody;
    console.log("[Z-API webhook] received:", JSON.stringify(body, null, 2));

    // a) Si fromMe es true, ignorar y responder 200
    if (body.fromMe) {
      console.log("[Z-API webhook] Message from me, ignoring");
      return NextResponse.json({ received: true });
    }

    // b) Buscar en whatsapp_connections donde zapi_instance_id = instanceId
    const { data: connection } = await supabase
      .from("whatsapp_connections")
      .select("*")
      .eq("zapi_instance_id", body.instanceId)
      .maybeSingle();

    // c) Si no lo encontrás, responder 200 y salir
    if (!connection) {
      console.log("[Z-API webhook] No connection found for instance:", body.instanceId);
      return NextResponse.json({ received: true });
    }

    const user_id = connection.user_id;
    const customerPhone = body.phone.replace(/\D/g, ''); // Remover formatación del teléfono
    const messageText = body.text?.message || "";

    // d) Buscar o crear la conversación de ese cliente (por user_id + phone)
    const { data: conv, error: convErr } = await supabase
      .from("conversations")
      .upsert(
        {
          user_id: user_id,
          channel: "whatsapp",
          contact_name: `Cliente ${customerPhone}`,
          contact_phone: customerPhone,
          last_message_at: new Date().toISOString(),
        },
        { onConflict: "user_id,channel,contact_phone" }
      )
      .select("id, ai_enabled")
      .single();

    if (convErr || !conv) {
      console.error("[Z-API webhook] Error upserting conversation:", convErr);
      return NextResponse.json({ received: true });
    }

    // e) Guardar el mensaje entrante
    await supabase.from("messages").insert({
      conversation_id: conv.id,
      sender: "client",
      text: messageText,
    });

    // f) Generar respuesta con IA (solo si ai_enabled es true)
    if (conv.ai_enabled) {
      const aiResponse = await generateAIResponse(supabase, user_id, customerPhone, messageText);
      
      if (aiResponse) {
        // g) Enviar la respuesta por Z-API
        await sendZapiMessage(connection, customerPhone, aiResponse);
        
        // h) Guardar también el mensaje saliente
        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender: "entrepreneur",
          text: aiResponse,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Z-API webhook] Error:", error);
    return NextResponse.json({ received: true }); // Siempre responder 200 para no reintentos
  }
}

// Función para generar respuesta con IA usando contexto del negocio específico
async function generateAIResponse(
  supabase: any,
  user_id: string,
  customerPhone: string,
  incomingMessage: string
): Promise<string | null> {
  try {
    // Cargar datos del negocio
    const { data: businessProfile } = await supabase
      .from("business_profiles")
      .select("*")
      .eq("user_id", user_id)
      .maybeSingle();

    // Cargar productos
    const { data: products } = await supabase
      .from("products")
      .select("*")
      .eq("user_id", user_id)
      .limit(50);

    // Cargar historial de los últimos 10 mensajes de esa conversación
    const { data: conversation } = await supabase
      .from("conversations")
      .select("id")
      .eq("user_id", user_id)
      .eq("contact_phone", customerPhone)
      .eq("channel", "whatsapp")
      .maybeSingle();

    let conversationHistory = "";
    if (conversation) {
      const { data: messages } = await supabase
        .from("messages")
        .select("sender, text, created_at")
        .eq("conversation_id", conversation.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (messages) {
        // Convertir a formato legible para la IA
        conversationHistory = messages
          .reverse()
          .map((m: any) => `${m.sender === 'client' ? 'Cliente' : 'Vendedor'}: ${m.text}`)
          .join("\n");
      }
    }

    // Armar el menú con productos
    let menuText = "";
    if (products && products.length > 0) {
      menuText = "\n\nMENÚ:\n";
      products.forEach((p: any, i: number) => {
        const details = [
          p.name,
          p.price && `R$ ${p.price}`,
          p.description && p.description,
        ].filter(Boolean).join(" - ");
        menuText += `${i + 1}. ${details}\n`;
      });
    }

    // Armar el system prompt dinámico
    const systemPrompt = `Sos el asistente de WhatsApp de ${businessProfile?.name || 'un local'}. 
Hablás en portugués de Brasil, corto y amable como en WhatsApp. 
Solo vendés esto:${menuText}
Horario: ${businessProfile?.business_hours || 'No especificado'}
Dirección: ${businessProfile?.address || 'No especificada'}
Teléfono: ${businessProfile?.contact_phone || 'No especificado'}

Tu misión es tomar el pedido: ayudá a elegir, pedí nombre, dirección y forma de pago. 
Al final resumí el pedido y pedí confirmación. 
Nunca inventes productos ni precios. Si no sabés, decí que pasás con el dueño.

HISTORIAL RECIENTE DE LA CONVERSA:
${conversationHistory}

Responde solo con el mensaje de respuesta, sin explicaciones.`;

    // Llamar a OpenRouter
    const openrouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        "X-Title": "FalaTudo",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: incomingMessage },
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!openrouterResponse.ok) {
      const errorText = await openrouterResponse.text();
      console.error("OpenRouter error:", errorText);
      return null;
    }

    const openrouterData = await openrouterResponse.json();
    return openrouterData.choices?.[0]?.message?.content?.trim() || null;
  } catch (error) {
    console.error("Error generating AI response:", error);
    return null;
  }
}

// Función para enviar mensaje por Z-API
async function sendZapiMessage(
  connection: any,
  phone: string,
  message: string
): Promise<void> {
  try {
    const response = await fetch(
      `https://api.z-api.io/instances/${connection.zapi_instance_id}/token/${connection.zapi_token}/send-text`,
      {
        method: "POST",
        headers: {
          "Client-Token": connection.zapi_client_token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: phone,
          message: message,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Z-API send error:", errorText);
    } else {
      console.log("[Z-API] Message sent successfully");
    }
  } catch (error) {
    console.error("Error sending Z-API message:", error);
  }
}
