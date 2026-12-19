-- Agregar Telegram como canal válido
alter table public.channel_accounts
  drop constraint if exists channel_accounts_channel_check;

alter table public.channel_accounts
  add constraint channel_accounts_channel_check
    check (channel in ('whatsapp', 'instagram', 'messenger', 'mercado_libre', 'tiktok', 'telegram'));

alter table public.conversations
  drop constraint if exists conversations_channel_check;

alter table public.conversations
  add constraint conversations_channel_check
    check (channel in ('whatsapp', 'instagram', 'messenger', 'mercado_libre', 'tiktok', 'telegram'));
