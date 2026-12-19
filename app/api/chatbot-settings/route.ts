import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("chatbot_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Return default settings if none exist
  const settings = data || {
    enabled: false,
    auto_reply_all: false,
    tone: "friendly",
    language: "pt",
    max_response_length: 150,
    greeting_message: null,
    out_of_hours_message: null,
    business_hours_start: null,
    business_hours_end: null,
  };

  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const {
    enabled,
    auto_reply_all,
    tone,
    language,
    max_response_length,
    greeting_message,
    out_of_hours_message,
    business_hours_start,
    business_hours_end,
  } = body;

  const { data, error } = await supabase
    .from("chatbot_settings")
    .upsert({
      user_id: user.id,
      enabled,
      auto_reply_all,
      tone,
      language,
      max_response_length,
      greeting_message,
      out_of_hours_message,
      business_hours_start,
      business_hours_end,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ settings: data });
}
