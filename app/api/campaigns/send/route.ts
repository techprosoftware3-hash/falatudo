import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { campaign_id } = await req.json();

  // Get campaign details
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", campaign_id)
    .eq("user_id", user.id)
    .single();

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  // Get conversations for the channel
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id")
    .eq("user_id", user.id)
    .eq("channel", campaign.channel);

  if (!conversations || conversations.length === 0) {
    return NextResponse.json({ error: "No conversations found" }, { status: 400 });
  }

  // Update campaign status
  await supabase
    .from("campaigns")
    .update({
      status: "sent",
      sent_at: new Date().toISOString(),
      total_recipients: conversations.length,
    })
    .eq("id", campaign_id);

  const serviceClient = createServiceClient();
  let successfulSends = 0;
  let failedSends = 0;

  // Send message to each conversation
  for (const conv of conversations) {
    try {
      // Add message to conversation
      await serviceClient.from("messages").insert({
        conversation_id: conv.id,
        sender: "entrepreneur",
        content: campaign.message,
      });

      // Create campaign send record
      await serviceClient.from("campaign_sends").insert({
        campaign_id,
        conversation_id: conv.id,
        status: "sent",
        sent_at: new Date().toISOString(),
      });

      successfulSends++;
    } catch (error) {
      failedSends++;
      await serviceClient.from("campaign_sends").insert({
        campaign_id,
        conversation_id: conv.id,
        status: "failed",
        error_message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Update campaign with results
  await supabase
    .from("campaigns")
    .update({
      successful_sends,
      failed_sends,
    })
    .eq("id", campaign_id);

  return NextResponse.json({
    success: true,
    total_recipients: conversations.length,
    successful_sends,
    failed_sends,
  });
}
