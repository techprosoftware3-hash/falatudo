import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if (!code) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/conectar?error=tiktok_auth_failed`);
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login`);
  }

  // Exchange code for access token
  const tokenRes = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY!,
      client_secret: process.env.TIKTOK_CLIENT_SECRET!,
      code,
      grant_type: "authorization_code",
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/tiktok/callback`,
    }),
  });

  const tokenData = await tokenRes.json();

  if (!tokenRes.ok || tokenData.error) {
    console.error("TikTok token error:", tokenData);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/conectar?error=tiktok_token_failed`);
  }

  // Get user info
  const userRes = await fetch("https://open.tiktokapis.com/v2/user/info/", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
    },
  });

  const userData = await userRes.json();

  if (!userRes.ok || userData.error) {
    console.error("TikTok user info error:", userData);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/conectar?error=tiktok_user_failed`);
  }

  const tiktokUser = userData.data.user;
  const openId = tiktokUser.open_id;
  const username = tiktokUser.display_name || tiktokUser.username;

  // Save to channel_accounts
  const { error } = await supabase.from("channel_accounts").upsert({
    user_id: user.id,
    channel: "tiktok",
    external_id: openId,
    name: username,
    access_token: tokenData.access_token,
    refresh_token: tokenData.refresh_token,
    token_expires_at: new Date(Date.now() + tokenData.expires_in * 1000).toISOString(),
  });

  if (error) {
    console.error("Error saving TikTok account:", error);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/conectar?error=save_failed`);
  }

  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/conectar?success=tiktok`);
}
