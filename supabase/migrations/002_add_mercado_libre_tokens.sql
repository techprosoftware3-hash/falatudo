-- Campos para refresh token de Mercado Libre
alter table public.channel_accounts
add column if not exists refresh_token text,
add column if not exists token_expires_at timestamptz;
