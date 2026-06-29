-- ============================================================
-- 0003 — Solicitações de reembolso (fluxo híbrido)
-- ------------------------------------------------------------
-- Dentro do prazo legal (≤7 dias da compra e ≥48h do evento) o comprador
-- é reembolsado direto, SEM usar esta tabela. Fora do prazo (mas ≥48h), ele
-- cria uma solicitação que o organizador aprova ou nega.
-- ============================================================

do $$ begin
  create type refund_request_status as enum ('pending', 'approved', 'denied');
exception when duplicate_object then null;
end $$;

create table if not exists public.refund_requests (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  event_id    uuid not null references public.events(id) on delete cascade,
  buyer_id    uuid references public.profiles(id) on delete set null,
  reason      text,
  status      refund_request_status not null default 'pending',
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists idx_refund_requests_event on public.refund_requests(event_id);
create index if not exists idx_refund_requests_order on public.refund_requests(order_id);

alter table public.refund_requests enable row level security;

-- O comprador vê as próprias solicitações. Organizador e mutações vão por
-- service_role (server actions), que ignora RLS.
drop policy if exists refund_requests_select_own on public.refund_requests;
create policy refund_requests_select_own on public.refund_requests
  for select using (buyer_id = auth.uid());
