-- Tabla de analytics por usuario
create table if not exists public.user_analytics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  date date not null default current_date,
  total_conversations integer not null default 0,
  total_messages integer not null default 0,
  avg_response_time_seconds numeric,
  auto_reply_count integer not null default 0,
  conversations_by_channel jsonb default '{}',
  top_products jsonb default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

-- Índice
create index if not exists user_analytics_user_date_idx
  on public.user_analytics (user_id, date desc);

-- RLS
alter table public.user_analytics enable row level security;

create policy "own analytics" on public.user_analytics
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger para updated_at
create trigger update_analytics_updated_at
  before update on public.user_analytics
  for each row execute function public.update_updated_at();
