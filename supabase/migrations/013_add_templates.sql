-- Tabla de plantillas de respuestas
create table if not exists public.reply_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  content text not null,
  shortcut_key text unique, -- tecla rápida para usar (ej: "1", "2", "ctrl+1")
  category text, -- categorizar plantillas
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índice
create index if not exists reply_templates_user_idx
  on public.reply_templates (user_id);

-- RLS
alter table public.reply_templates enable row level security;

create policy "own templates" on public.reply_templates
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger para updated_at
create trigger update_templates_updated_at
  before update on public.reply_templates
  for each row execute function public.update_updated_at();
