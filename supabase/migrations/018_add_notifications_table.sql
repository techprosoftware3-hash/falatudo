-- Tabla de notificaciones
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  type text not null, -- new_message, daily_summary, weekly_summary, campaign_sent, etc.
  title text not null,
  body text not null,
  data jsonb,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Índices
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists notifications_read_idx on public.notifications (read);

-- RLS
alter table public.notifications enable row level security;

create policy "own notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
