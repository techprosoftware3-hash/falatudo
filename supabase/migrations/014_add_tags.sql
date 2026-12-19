-- Tabla de etiquetas/tags
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  color text not null default '#e1306c', -- color hex
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

-- Tabla de relación conversación-tag
create table if not exists public.conversation_tags (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (conversation_id, tag_id)
);

-- Índices
create index if not exists tags_user_idx on public.tags (user_id);
create index if not exists conversation_tags_conversation_idx on public.conversation_tags (conversation_id);
create index if not exists conversation_tags_tag_idx on public.conversation_tags (tag_id);

-- RLS
alter table public.tags enable row level security;
alter table public.conversation_tags enable row level security;

create policy "own tags" on public.tags
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "conversation tags via conversation" on public.conversation_tags
  for all using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_tags.conversation_id and c.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_tags.conversation_id and c.user_id = auth.uid()
    )
  );
