-- Tabla de campañas de marketing
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  message text not null,
  channel text not null, -- whatsapp, instagram, messenger, mercado_libre
  status text not null default 'draft', -- draft, scheduled, sent, failed
  scheduled_for timestamptz,
  sent_at timestamptz,
  total_recipients integer default 0,
  successful_sends integer default 0,
  failed_sends integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tabla de envíos de campaña
create table if not exists public.campaign_sends (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  status text not null default 'pending', -- pending, sent, failed
  sent_at timestamptz,
  error_message text,
  created_at timestamptz not null default now()
);

-- Índices
create index if not exists campaigns_user_idx on public.campaigns (user_id);
create index if not exists campaigns_status_idx on public.campaigns (status);
create index if not exists campaign_sends_campaign_idx on public.campaign_sends (campaign_id);
create index if not exists campaign_sends_conversation_idx on public.campaign_sends (conversation_id);

-- RLS
alter table public.campaigns enable row level security;
alter table public.campaign_sends enable row level security;

create policy "own campaigns" on public.campaigns
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "campaign sends via campaign" on public.campaign_sends
  for all using (
    exists (
      select 1 from public.campaigns c
      where c.id = campaign_sends.campaign_id and c.user_id = auth.uid()
    )
  );
