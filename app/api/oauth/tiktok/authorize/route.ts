import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const redirectUri = searchParams.get("redirect_uri") || `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/tiktok/callback`;

  const params = new URLSearchParams({
    client_key: process.env.TIKTOK_CLIENT_KEY!,
    redirect_uri: redirectUri,
    scope: "user.info.basic,video.list,video.publish",
    state: crypto.randomUUID(),
  });

  const authUrl = `https://open.tiktokapis.com/v2/oauth/authorize/?${params.toString()}`;

  return NextResponse.redirect(authUrl);
}
