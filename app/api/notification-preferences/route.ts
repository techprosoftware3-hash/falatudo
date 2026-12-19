import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("notification_preferences")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    // Create default preferences
    const { data: newPrefs } = await supabase
      .from("notification_preferences")
      .insert({
        user_id: user.id,
        email_new_message: true,
        email_daily_summary: false,
        email_weekly_summary: false,
      })
      .select()
      .single();

    return NextResponse.json({ preferences: newPrefs });
  }

  return NextResponse.json({ preferences: data });
}

export async function PUT(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { email_new_message, email_daily_summary, email_weekly_summary } = body;

  const { data, error } = await supabase
    .from("notification_preferences")
    .upsert({
      user_id: user.id,
      email_new_message,
      email_daily_summary,
      email_weekly_summary,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ preferences: data });
}
