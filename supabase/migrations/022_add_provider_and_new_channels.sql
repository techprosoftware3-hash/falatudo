-- Agregar provider y metadata a channel_accounts
-- Agregar tiktok y telegram al check de channels

-- Primero agregar las nuevas columnas
alter table public.channel_accounts
  add column if not exists provider text,
  add column if not exists metadata jsonb;

-- Actualizar el check constraint para incluir tiktok y telegram
alter table public.channel_accounts
  drop constraint if exists channel_accounts_channel_check;

alter table public.channel_accounts
  add constraint channel_accounts_channel_check
  check (channel in ('whatsapp', 'instagram', 'messenger', 'mercado_libre', 'tiktok', 'telegram'));

-- Actualizar el check constraint de conversations también
alter table public.conversations
  drop constraint if exists conversations_channel_check;

alter table public.conversations
  add constraint conversations_channel_check
  check (channel in ('whatsapp', 'instagram', 'messenger', 'mercado_libre', 'tiktok', 'telegram'));

-- Marcar cuentas existentes de WhatsApp como provider 'meta'
update public.channel_accounts
set provider = 'meta'
where channel = 'whatsapp' and provider is null;
