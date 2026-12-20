-- Tabla de comprobantes de pago para revisión
create table if not exists public.payment_proofs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  customer_profile_id uuid references public.customer_profiles (id) on delete set null,
  customer_identifier text not null, -- phone o identificador del cliente
  customer_name text,
  proof_image_url text not null, -- URL de la imagen del comprobante
  purchase_details jsonb not null, -- detalles de la compra (productos, cantidad, total, etc.)
  amount numeric not null, -- monto del pago
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índices
create index if not exists payment_proofs_user_idx
  on public.payment_proofs (user_id, created_at desc);
create index if not exists payment_proofs_status_idx
  on public.payment_proofs (status);
create index if not exists payment_proofs_customer_idx
  on public.payment_proofs (customer_identifier);

-- RLS
alter table public.payment_proofs enable row level security;

create policy "own payment proofs" on public.payment_proofs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trigger para updated_at
drop trigger if exists update_payment_proofs_updated_at on public.payment_proofs;
create trigger update_payment_proofs_updated_at
  before update on public.payment_proofs
  for each row execute function public.update_updated_at();
