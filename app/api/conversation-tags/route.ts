import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { conversation_id, tag_id } = await req.json();

  const { data, error } = await supabase
    .from("conversation_tags")
    .insert({
      conversation_id,
      tag_id,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ conversation_tag: data });
}

export async function DELETE(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const conversation_id = searchParams.get("conversation_id");
  const tag_id = searchParams.get("tag_id");

  if (!conversation_id || !tag_id) {
    return NextResponse.json({ error: "Missing conversation_id or tag_id" }, { status: 400 });
  }

  const { error } = await supabase
    .from("conversation_tags")
    .delete()
    .eq("conversation_id", conversation_id)
    .eq("tag_id", tag_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
