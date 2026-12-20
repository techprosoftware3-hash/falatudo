-- ============================================================
-- FalaTudo — Schema Supabase
-- Rode no SQL Editor do Supabase ou via `supabase db push`.
-- ============================================================

-- Perfil do usuário (espelha auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

-- Canais conectados via OAuth da Meta
-- external_id: phone_number_id (WhatsApp), instagram_business_account id (IG), page_id (Messenger), ML app id (Mercado Libre)
-- provider: para diferenciar proveedores de WhatsApp (meta, twilio, etc.)
create table if not exists public.channel_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'instagram', 'messenger', 'mercado_libre', 'tiktok', 'telegram')),
  external_id text not null,
  name text,
  access_token text,
  refresh_token text, -- para Mercado Libre (tokens expiran)
  token_expires_at timestamptz, -- para Mercado Libre
  provider text, -- 'meta', 'twilio', '360dialog', etc. para WhatsApp
  metadata jsonb, -- datos adicionales según el proveedor
  created_at timestamptz not null default now(),
  unique (channel, external_id)
);

-- Conversas (uma por contato por canal)
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'instagram', 'messenger', 'mercado_libre', 'tiktok', 'telegram')),
  contact_name text not null,
  contact_phone text not null, -- wa_id / IGSID / user_id de ML / sender_id de Messenger
  last_message_at timestamptz not null default now(),
  auto_reply_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, channel, contact_phone)
);

-- Mensagens
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender text not null check (sender in ('client', 'entrepreneur')),
  text text,
  image_url text,
  file_url text,
  created_at timestamptz not null default now()
);

-- Perfil do negócio (dados para contexto da IA)
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  description text,
  products text, -- lista de produtos/serviços (texto livre)
  business_hours text, -- horários de atendimento
  contact_phone text,
  address text,
  created_at timestamptz not null default now(),
  unique (user_id)
);

-- Tabla de productos para cada negocio
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  color text,
  size text, -- tamaño
  model text, -- modelo
  price numeric, -- precio
  description text,
  expiration_date date, -- fecha de vencimiento
  image_url text, -- enlace de la foto del producto
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists messages_conversation_idx
  on public.messages (conversation_id, created_at);
create index if not exists conversations_user_idx
  on public.conversations (user_id, last_message_at desc);
create index if not exists business_profiles_user_idx
  on public.business_profiles (user_id);
create index if not exists products_user_idx
  on public.products (user_id, created_at desc);

-- Row Level Security
alter table public.users enable row level security;
alter table public.channel_accounts enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.business_profiles enable row level security;
alter table public.products enable row level security;

create policy "users own profile" on public.users
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own channel accounts" on public.channel_accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own conversations" on public.conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "messages via conversation" on public.messages
  for all using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

create policy "own business profile" on public.business_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own products" on public.products
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger: cria perfil automaticamente no signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger para updated_at de productos
create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists update_products_updated_at on public.products;
create trigger update_products_updated_at
  before update on public.products
  for each row execute function public.update_updated_at();
