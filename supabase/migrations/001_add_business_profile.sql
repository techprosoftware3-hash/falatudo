-- Perfil del negocio (datos para contexto de la IA)
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  description text,
  products text, -- lista de productos/servicios (texto libre)
  business_hours text, -- horarios de atención
  contact_phone text,
  address text,
  created_at timestamptz not null default now(),
  unique (user_id)
);

-- Campo para activar auto-responder por conversación
alter table public.conversations
add column if not exists auto_reply_enabled boolean not null default false;

-- Índices
create index if not exists business_profiles_user_idx
  on public.business_profiles (user_id);

-- RLS
alter table public.business_profiles enable row level security;

create policy "own business profile" on public.business_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
