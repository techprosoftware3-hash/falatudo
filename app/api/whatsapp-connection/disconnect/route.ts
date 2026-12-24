import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST: Desconectar la instancia de Z-API
export async function POST(req: NextRequest) {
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
    // Llamar a Z-API para desconectar
    const response = await fetch(
      `https://api.z-api.io/instances/${connection.zapi_instance_id}/token/${connection.zapi_token}/disconnect`,
      {
        headers: {
          "Client-Token": connection.zapi_client_token,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Z-API disconnect error:", errorText);
      // Continuamos aunque falle, actualizamos el estado localmente
    }

    // Actualizar el estado en la base de datos
    await supabase
      .from("whatsapp_connections")
      .update({
        status: "disconnected",
        phone_number: null,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error disconnecting:", error);
    return NextResponse.json({ error: "Failed to disconnect" }, { status: 500 });
  }
}
