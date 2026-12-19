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
  const days = parseInt(searchParams.get("days") || "30");

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // Get conversation stats
  const { data: conversations } = await supabase
    .from("conversations")
    .select("channel, created_at")
    .eq("user_id", user.id)
    .gte("created_at", startDate.toISOString());

  // Get message stats
  const { data: messages } = await supabase
    .from("messages")
    .select("sender, created_at")
    .eq("user_id", user.id)
    .gte("created_at", startDate.toISOString());

  // Get products count
  const { count: productsCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  // Calculate stats
  const totalConversations = conversations?.length || 0;
  const totalMessages = messages?.length || 0;
  const clientMessages = messages?.filter((m) => m.sender === "client").length || 0;
  const entrepreneurMessages = messages?.filter((m) => m.sender === "entrepreneur").length || 0;

  // Conversations by channel
  const conversationsByChannel: Record<string, number> = {};
  conversations?.forEach((c) => {
    conversationsByChannel[c.channel] = (conversationsByChannel[c.channel] || 0) + 1;
  });

  // Simple response time calculation (average time between client message and entrepreneur response)
  // This is a simplified version - for accurate calculation, you'd need to process message sequences
  const avgResponseTime = null; // TODO: Implement proper calculation

  return NextResponse.json({
    totalConversations,
    totalMessages,
    clientMessages,
    entrepreneurMessages,
    productsCount,
    conversationsByChannel,
    avgResponseTime,
    period: `${days} days`,
  });
}
