import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Verificar el estado de la conexión en Z-API
export async function GET(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Obtener la conexión del usuario
  const { data: connection } = await supabase
    .from("whatsapp_connections")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!connection) {
    return NextResponse.json({ error: "No connection found" }, { status: 404 });
  }

  try {
    // Llamar a Z-API para verificar el estado
    const response = await fetch(
      `https://api.z-api.io/instances/${connection.zapi_instance_id}/token/${connection.zapi_token}/status`,
      {
        headers: {
          "Client-Token": connection.zapi_client_token,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Z-API status error:", errorText);
      return NextResponse.json({ error: "Failed to get status from Z-API" }, { status: 500 });
    }

    const data = await response.json();
    
    // Actualizar el estado en la base de datos
    const isConnected = data.instance?.state === "CONNECTED" || data.connected === true;
    const phoneNumber = data.instance?.phone || data.phone;

    await supabase
      .from("whatsapp_connections")
      .update({
        status: isConnected ? "connected" : "disconnected",
        phone_number: phoneNumber || connection.phone_number,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);

    return NextResponse.json({ 
      connected: isConnected, 
      phone: phoneNumber,
      fullStatus: data 
    });
  } catch (error) {
    console.error("Error fetching status:", error);
    return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 });
  }
}
