-- Tabla de perfiles de cliente (CRM)
create table if not exists public.customer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  customer_identifier text not null, -- puede ser phone number, username, etc.
  customer_name text,
  email text,
  phone text,
  total_purchases numeric default 0,
  total_spent numeric default 0,
  last_purchase_date timestamptz,
  notes text,
  tags jsonb default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, customer_identifier)
);

-- Índice
create index if not exists customer_profiles_user_idx
  on public.customer_profiles (user_id);
create index if not exists customer_profiles_identifier_idx
  on public.customer_profiles (customer_identifier);

-- RLS
alter table public.customer_profiles enable row level security;

create policy "own customer profiles" on public.customer_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger para updated_at
create trigger update_customer_profiles_updated_at
  before update on public.customer_profiles
  for each row execute function public.update_updated_at();
