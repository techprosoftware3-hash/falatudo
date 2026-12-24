import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Obtener la conexión Z-API del usuario actual
export async function GET(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data } = await supabase
    .from("whatsapp_connections")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({ connection: data });
}

// POST: Guardar o actualizar la conexión Z-API
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { zapi_instance_id, zapi_token, zapi_client_token } = await req.json();

  const { data, error } = await supabase
    .from("whatsapp_connections")
    .upsert({
      user_id: user.id,
      zapi_instance_id,
      zapi_token,
      zapi_client_token,
      status: "disconnected",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ connection: data });
}

// PUT: Actualizar estado o número de teléfono
export async function PUT(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { status, phone_number } = await req.json();

  const { data, error } = await supabase
    .from("whatsapp_connections")
    .update({
      status: status || undefined,
      phone_number: phone_number || undefined,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ connection: data });
}

// DELETE: Eliminar la conexión
export async function DELETE(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase
    .from("whatsapp_connections")
    .delete()
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
