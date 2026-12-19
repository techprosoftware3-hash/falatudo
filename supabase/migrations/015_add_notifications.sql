-- Tabla de preferencias de notificaciones
create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  email_new_message boolean not null default true,
  email_daily_summary boolean not null default false,
  email_weekly_summary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

-- Índice
create index if not exists notification_preferences_user_idx
  on public.notification_preferences (user_id);

-- RLS
alter table public.notification_preferences enable row level security;

create policy "own notification preferences" on public.notification_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger para updated_at
create trigger update_notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.update_updated_at();
