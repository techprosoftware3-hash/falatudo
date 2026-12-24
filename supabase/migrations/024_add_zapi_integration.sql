-- Agregar campo ai_enabled a conversations
alter table public.conversations add column if not exists ai_enabled boolean not null default true;

-- Tabla de conexiones Z-API para WhatsApp
create table if not exists public.whatsapp_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  zapi_instance_id text not null,
  zapi_token text not null,
  zapi_client_token text not null,
  phone_number text,
  status text not null default 'disconnected' check (status in ('disconnected', 'connecting', 'connected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

-- Índices
create index if not exists whatsapp_connections_user_idx
  on public.whatsapp_connections (user_id);
create index if not exists whatsapp_connections_instance_idx
  on public.whatsapp_connections (zapi_instance_id);

-- RLS
alter table public.whatsapp_connections enable row level security;

create policy "own whatsapp connections" on public.whatsapp_connections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger para updated_at
drop trigger if exists update_whatsapp_connections_updated_at on public.whatsapp_connections;
create trigger update_whatsapp_connections_updated_at
  before update on public.whatsapp_connections
  for each row execute function public.update_updated_at();
