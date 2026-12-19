-- Tabla para tracking del onboarding
create table if not exists public.onboarding_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  step text not null, -- 'profile', 'products', 'channels'
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, step)
);

-- Índice
create index if not exists onboarding_progress_user_idx
  on public.onboarding_progress (user_id);

-- RLS
alter table public.onboarding_progress enable row level security;

create policy "own onboarding" on public.onboarding_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
