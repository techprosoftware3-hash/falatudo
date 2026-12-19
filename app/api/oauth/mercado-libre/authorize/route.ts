import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Inicia o fluxo OAuth do Mercado Libre
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  if (!user) {
    return NextResponse.redirect(`${appUrl}/login`);
  }

  const appId = process.env.MERCADO_LIBRE_APP_ID!;
  const redirectUri = process.env.MERCADO_LIBRE_REDIRECT_URI!;

  // Redireciona para a página de autorização do Mercado Libre
  const authUrl = new URL("https://auth.mercadolibre.com/authorization");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", appId);
  authUrl.searchParams.set("redirect_uri", redirectUri);

  return NextResponse.redirect(authUrl.toString());
}
