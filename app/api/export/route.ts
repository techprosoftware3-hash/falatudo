import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") || "csv";
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const channel = searchParams.get("channel");

  // Build query
  let messagesQuery = supabase
    .from("messages")
    .select(`
      *,
      conversations!inner (
        id,
        customer_name,
        channel
      )
    `)
    .eq("conversations.user_id", user.id);

  if (startDate) {
    messagesQuery = messagesQuery.gte("created_at", startDate);
  }
  if (endDate) {
    messagesQuery = messagesQuery.lte("created_at", endDate);
  }
  if (channel) {
    messagesQuery = messagesQuery.eq("conversations.channel", channel);
  }

  const { data: messages } = await messagesQuery.order("created_at", { ascending: true });

  if (!messages) {
    return NextResponse.json({ error: "No messages found" }, { status: 404 });
  }

  if (format === "csv") {
    const csv = [
      ["Fecha", "Cliente", "Canal", "Remitente", "Mensaje"].join(","),
      ...messages.map((m: any) => [
        m.created_at,
        m.conversations.customer_name,
        m.conversations.channel,
        m.sender,
        `"${m.content.replace(/"/g, '""')}"`,
      ].join(",")),
    ].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="messages_${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  }

  return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
}
