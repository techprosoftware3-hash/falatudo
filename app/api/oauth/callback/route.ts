import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

// Callback do OAuth da Meta (Facebook Login for Business)
export async function GET(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state"); // "whatsapp", "instagram" ou "messenger"
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  if (!user) {
    return NextResponse.redirect(`${appUrl}/login`);
  }
  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/conectar?error=missing_params`);
  }

  const appId = process.env.NEXT_PUBLIC_META_APP_ID!;
  const appSecret = process.env.META_APP_SECRET!;
  const redirectUri = `${appUrl}/api/oauth/callback`;

  try {
    // 1) Troca o code por um access token
    const tokenRes = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${appSecret}&code=${code}`
    );
    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token as string | undefined;

    if (!accessToken) {
      console.error("OAuth token error:", tokenData);
      return NextResponse.redirect(`${appUrl}/conectar?error=token_exchange`);
    }

    // 2) Token de longa duração (60 dias)
    const longRes = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${accessToken}`
    );
    const longData = await longRes.json();
    const longToken = (longData.access_token as string) ?? accessToken;

    const service = createServiceClient();

    if (state === "instagram") {
      // Busca as páginas e a conta Instagram Business vinculada
      const pagesRes = await fetch(
        `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&access_token=${longToken}`
      );
      const pagesData = await pagesRes.json();

      for (const page of pagesData.data ?? []) {
        const ig = page.instagram_business_account;
        if (!ig?.id) continue;

        await service.from("channel_accounts").upsert(
          {
            user_id: user.id,
            channel: "instagram",
            external_id: ig.id,
            name: ig.username ? `@${ig.username}` : page.name,
            access_token: page.access_token ?? longToken,
          },
          { onConflict: "channel,external_id" }
        );
      }
    } else if (state === "messenger") {
      // Busca as páginas de Facebook para Messenger
      const pagesRes = await fetch(
        `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token&access_token=${longToken}`
      );
      const pagesData = await pagesRes.json();

      for (const page of pagesData.data ?? []) {
        await service.from("channel_accounts").upsert(
          {
            user_id: user.id,
            channel: "messenger",
            external_id: page.id,
            name: page.name,
            access_token: page.access_token ?? longToken,
          },
          { onConflict: "channel,external_id" }
        );
      }
    } else {
      // WhatsApp: external_id = phone_number_id usado no webhook.
      // No Embedded Signup o ideal é capturar phone_number_id via callback JS;
      // aqui buscamos os números das WABAs acessíveis com esse token.
      const wabaRes = await fetch(
        `https://graph.facebook.com/v21.0/me/businesses?fields=id&access_token=${longToken}`
      );
      const wabaData = await wabaRes.json();

      for (const biz of wabaData.data ?? []) {
        const phonesRes = await fetch(
          `https://graph.facebook.com/v21.0/${biz.id}/owned_whatsapp_business_accounts?fields=id&access_token=${longToken}`
        );
        const phonesData = await phonesRes.json();
        for (const waba of phonesData.data ?? []) {
          const numsRes = await fetch(
            `https://graph.facebook.com/v21.0/${waba.id}/phone_numbers?fields=id,display_phone_number,verified_name&access_token=${longToken}`
          );
          const numsData = await numsRes.json();
          for (const num of numsData.data ?? []) {
            await service.from("channel_accounts").upsert(
              {
                user_id: user.id,
                channel: "whatsapp",
                external_id: num.id,
                name:
                  num.verified_name ?? num.display_phone_number ?? "WhatsApp",
                access_token: longToken,
                provider: "meta",
              },
              { onConflict: "channel,external_id" }
            );
          }
        }
      }
    }

    return NextResponse.redirect(`${appUrl}/conectar?connected=${state}`);
  } catch (err) {
    console.error("OAuth callback error:", err);
    return NextResponse.redirect(`${appUrl}/conectar?error=callback`);
  }
}
