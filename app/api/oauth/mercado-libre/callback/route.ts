import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

// Callback do OAuth do Mercado Libre
export async function GET(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  if (!user) {
    return NextResponse.redirect(`${appUrl}/login`);
  }
  if (!code) {
    return NextResponse.redirect(`${appUrl}/conectar?error=missing_code`);
  }

  const appId = process.env.MERCADO_LIBRE_APP_ID!;
  const clientSecret = process.env.MERCADO_LIBRE_CLIENT_SECRET!;
  const redirectUri = process.env.MERCADO_LIBRE_REDIRECT_URI!;

  try {
    // 1) Troca o code por um access token
    const tokenRes = await fetch(
      `https://api.mercadolibre.com/oauth/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grant_type: "authorization_code",
          client_id: appId,
          client_secret: clientSecret,
          code: code,
          redirect_uri: redirectUri,
        }),
      }
    );
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      console.error("Mercado Libre OAuth token error:", tokenData);
      return NextResponse.redirect(`${appUrl}/conectar?error=token_exchange`);
    }

    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;
    const expiresIn = tokenData.expires_in;
    const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();

    // 2) Obter informações do usuário do Mercado Libre
    const userRes = await fetch("https://api.mercadolibre.com/users/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const userData = await userRes.json();

    const service = createServiceClient();

    // 3) Salvar a conta de Mercado Libre
    await service.from("channel_accounts").upsert(
      {
        user_id: user.id,
        channel: "mercado_libre",
        external_id: userData.id.toString(),
        name: userData.nickname || userData.email || "Mercado Libre",
        access_token: accessToken,
        refresh_token: refreshToken,
        token_expires_at: expiresAt,
      },
      { onConflict: "channel,external_id" }
    );

    return NextResponse.redirect(`${appUrl}/conectar?connected=mercado_libre`);
  } catch (err) {
    console.error("Mercado Libre OAuth callback error:", err);
    return NextResponse.redirect(`${appUrl}/conectar?error=callback`);
  }
}
