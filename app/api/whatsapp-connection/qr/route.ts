import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Obtener el QR code de Z-API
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
    // Llamar a Z-API para obtener el QR
    const response = await fetch(
      `https://api.z-api.io/instances/${connection.zapi_instance_id}/token/${connection.zapi_token}/qr-code`,
      {
        headers: {
          "Client-Token": connection.zapi_client_token,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Z-API QR error:", errorText);
      return NextResponse.json({ error: "Failed to get QR from Z-API" }, { status: 500 });
    }

    const data = await response.json();
    
    // Z-API devuelve el QR en base64 en data.qrcode.value
    return NextResponse.json({ qr: data.qrcode?.value || data.qrcode });
  } catch (error) {
    console.error("Error fetching QR:", error);
    return NextResponse.json({ error: "Failed to fetch QR" }, { status: 500 });
  }
}
