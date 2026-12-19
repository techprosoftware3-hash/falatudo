-- Tabla de configuración del chatbot
create table if not exists public.chatbot_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  enabled boolean not null default false,
  auto_reply_all boolean not null default false, -- responder automáticamente a todos los mensajes
  tone text not null default 'friendly', -- friendly, professional, casual
  language text not null default 'pt', -- pt, es, en
  max_response_length integer not null default 150,
  greeting_message text,
  out_of_hours_message text,
  business_hours_start time,
  business_hours_end time,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

-- Índice
create index if not exists chatbot_settings_user_idx
  on public.chatbot_settings (user_id);

-- RLS
alter table public.chatbot_settings enable row level security;

create policy "own chatbot settings" on public.chatbot_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger para updated_at
create trigger update_chatbot_settings_updated_at
  before update on public.chatbot_settings
  for each row execute function public.update_updated_at();
