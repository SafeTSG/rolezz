-- ============================================================
-- Ingressa — schema inicial (eventos, ingressos, pedidos, RLS)
-- ============================================================

create extension if not exists pgcrypto; -- gen_random_uuid()

-- ------------------------------------------------------------
-- Enums
-- ------------------------------------------------------------
create type user_role          as enum ('customer', 'organizer', 'admin');
create type event_status       as enum ('draft', 'published', 'cancelled', 'finished');
create type ticket_type_status as enum ('active', 'paused', 'sold_out');
create type order_status       as enum ('pending', 'paid', 'cancelled', 'refunded');
create type ticket_status      as enum ('valid', 'used', 'cancelled');

-- ------------------------------------------------------------
-- updated_at automático
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- profiles  (estende auth.users)
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '',
  role        user_role not null default 'customer',
  avatar_url  text,
  phone       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- cria o profile automaticamente quando um usuário se cadastra
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce((new.raw_user_meta_data ->> 'role')::user_role, 'customer')
  );
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- organizers  (produtor / anunciante — perfil público)
-- ============================================================
create table public.organizers (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  slug        text not null unique,
  description text,
  logo_url    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index idx_organizers_owner on public.organizers(owner_id);
create trigger trg_organizers_updated before update on public.organizers
  for each row execute function public.set_updated_at();

-- dados sensíveis de pagamento (Stripe Connect) — separados p/ proteger no RLS
create table public.organizer_payment_accounts (
  organizer_id      uuid primary key references public.organizers(id) on delete cascade,
  stripe_account_id text unique,
  charges_enabled   boolean not null default false,
  payouts_enabled   boolean not null default false,
  updated_at        timestamptz not null default now()
);
create trigger trg_orgpay_updated before update on public.organizer_payment_accounts
  for each row execute function public.set_updated_at();

-- ============================================================
-- events
-- ============================================================
create table public.events (
  id              uuid primary key default gen_random_uuid(),
  organizer_id    uuid not null references public.organizers(id) on delete cascade,
  title           text not null,
  slug            text not null unique,
  description     text,
  category        text not null default 'outros',
  status          event_status not null default 'draft',
  cover_image_url text,
  venue_name      text,
  address         text,
  city            text,
  state           text,
  is_online       boolean not null default false,
  starts_at       timestamptz not null,
  ends_at         timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index idx_events_organizer on public.events(organizer_id);
create index idx_events_status    on public.events(status);
create index idx_events_starts_at on public.events(starts_at);
create index idx_events_category  on public.events(category);
create trigger trg_events_updated before update on public.events
  for each row execute function public.set_updated_at();

-- ============================================================
-- ticket_types  (os "lotes")
-- ============================================================
create table public.ticket_types (
  id             uuid primary key default gen_random_uuid(),
  event_id       uuid not null references public.events(id) on delete cascade,
  name           text not null,
  description    text,
  price_cents    bigint  not null default 0 check (price_cents >= 0),
  quantity_total integer not null check (quantity_total >= 0),
  quantity_sold  integer not null default 0 check (quantity_sold >= 0),
  max_per_order  integer not null default 6 check (max_per_order > 0),
  sales_start_at timestamptz,
  sales_end_at   timestamptz,
  status         ticket_type_status not null default 'active',
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint chk_not_oversold check (quantity_sold <= quantity_total)
);
create index idx_ticket_types_event on public.ticket_types(event_id);
create trigger trg_ticket_types_updated before update on public.ticket_types
  for each row execute function public.set_updated_at();

-- ============================================================
-- orders
-- ============================================================
create table public.orders (
  id                         uuid primary key default gen_random_uuid(),
  event_id                   uuid not null references public.events(id) on delete restrict,
  customer_id                uuid references public.profiles(id) on delete set null,
  buyer_email                text not null,
  buyer_name                 text,
  buyer_cpf                  text,
  status                     order_status not null default 'pending',
  subtotal_cents             bigint not null default 0,
  service_fee_cents          bigint not null default 0,
  total_cents                bigint not null default 0,
  application_fee_cents      bigint not null default 0,
  currency                   text not null default 'brl',
  stripe_checkout_session_id text,
  stripe_payment_intent_id   text,
  paid_at                    timestamptz,
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);
create index idx_orders_event    on public.orders(event_id);
create index idx_orders_customer on public.orders(customer_id);
create index idx_orders_status   on public.orders(status);
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

-- ============================================================
-- order_items
-- ============================================================
create table public.order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references public.orders(id) on delete cascade,
  ticket_type_id   uuid not null references public.ticket_types(id) on delete restrict,
  quantity         integer not null check (quantity > 0),
  unit_price_cents bigint not null,
  created_at       timestamptz not null default now()
);
create index idx_order_items_order on public.order_items(order_id);

-- ============================================================
-- tickets  (1 linha por ingresso, cada um com seu QR)
-- ============================================================
create table public.tickets (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders(id) on delete cascade,
  event_id       uuid not null references public.events(id) on delete cascade,
  ticket_type_id uuid not null references public.ticket_types(id) on delete restrict,
  attendee_name  text,
  attendee_email text,
  attendee_document text,
  qr_code        text not null unique default gen_random_uuid()::text,
  status         ticket_status not null default 'valid',
  checked_in_at  timestamptz,
  created_at     timestamptz not null default now()
);
create index idx_tickets_order on public.tickets(order_id);
create index idx_tickets_event on public.tickets(event_id);
create index idx_tickets_qr    on public.tickets(qr_code);

-- ============================================================
-- stripe_events  (idempotência de webhook — só service_role)
-- ============================================================
create table public.stripe_events (
  id           text primary key,        -- id do evento na Stripe
  type         text not null,
  payload      jsonb,
  processed_at timestamptz not null default now()
);

-- ============================================================
-- Helpers de autorização (usados nas policies)
-- ============================================================
create or replace function public.owns_organizer(org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.organizers
    where id = org and owner_id = auth.uid()
  );
$$;

create or replace function public.owns_event(ev uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.events e
    join public.organizers o on o.id = e.organizer_id
    where e.id = ev and o.owner_id = auth.uid()
  );
$$;

-- ============================================================
-- Confirma pagamento: baixa estoque de forma atômica (anti-oversell)
-- Chamada pelo webhook (checkout.session.completed) via service_role.
-- ============================================================
create or replace function public.confirm_order_paid(
  p_order uuid, p_session text, p_intent text
) returns void language plpgsql security definer set search_path = public as $$
declare
  item record;
begin
  for item in
    select ticket_type_id, quantity from public.order_items where order_id = p_order
  loop
    update public.ticket_types
       set quantity_sold = quantity_sold + item.quantity
     where id = item.ticket_type_id
       and quantity_sold + item.quantity <= quantity_total;

    if not found then
      raise exception 'Estoque insuficiente para o lote %', item.ticket_type_id;
    end if;
  end loop;

  update public.orders
     set status = 'paid',
         paid_at = now(),
         stripe_checkout_session_id = coalesce(p_session, stripe_checkout_session_id),
         stripe_payment_intent_id   = coalesce(p_intent, stripe_payment_intent_id)
   where id = p_order and status <> 'paid';
end;
$$;

-- Cancela/reembolsa um pedido: repõe estoque, cancela ingressos e marca como reembolsado.
create or replace function public.release_order(p_order uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  item record;
begin
  for item in
    select ticket_type_id, quantity from public.order_items where order_id = p_order
  loop
    update public.ticket_types
       set quantity_sold = greatest(0, quantity_sold - item.quantity)
     where id = item.ticket_type_id;
  end loop;

  update public.tickets set status = 'cancelled' where order_id = p_order;
  update public.orders set status = 'refunded' where id = p_order;
end;
$$;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles                   enable row level security;
alter table public.organizers                  enable row level security;
alter table public.organizer_payment_accounts  enable row level security;
alter table public.events                       enable row level security;
alter table public.ticket_types                 enable row level security;
alter table public.orders                       enable row level security;
alter table public.order_items                  enable row level security;
alter table public.tickets                      enable row level security;
alter table public.stripe_events                enable row level security; -- sem policy => só service_role

-- profiles ---------------------------------------------------
create policy profiles_select_own on public.profiles
  for select using (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update using (id = auth.uid());

-- organizers (perfil público do produtor) -------------------
create policy organizers_select_public on public.organizers
  for select using (true);
create policy organizers_insert_own on public.organizers
  for insert with check (owner_id = auth.uid());
create policy organizers_update_own on public.organizers
  for update using (owner_id = auth.uid());
create policy organizers_delete_own on public.organizers
  for delete using (owner_id = auth.uid());

-- organizer_payment_accounts (somente o dono) ---------------
create policy orgpay_all_own on public.organizer_payment_accounts
  for all using (public.owns_organizer(organizer_id))
  with check (public.owns_organizer(organizer_id));

-- events -----------------------------------------------------
create policy events_select_public_or_own on public.events
  for select using (status = 'published' or public.owns_organizer(organizer_id));
create policy events_insert_own on public.events
  for insert with check (public.owns_organizer(organizer_id));
create policy events_update_own on public.events
  for update using (public.owns_organizer(organizer_id));
create policy events_delete_own on public.events
  for delete using (public.owns_organizer(organizer_id));

-- ticket_types ----------------------------------------------
create policy ticket_types_select on public.ticket_types
  for select using (
    exists (
      select 1 from public.events e
      where e.id = ticket_types.event_id
        and (e.status = 'published' or public.owns_organizer(e.organizer_id))
    )
  );
create policy ticket_types_write_own on public.ticket_types
  for all using (public.owns_event(event_id))
  with check (public.owns_event(event_id));

-- orders -----------------------------------------------------
create policy orders_select_own_or_organizer on public.orders
  for select using (customer_id = auth.uid() or public.owns_event(event_id));
create policy orders_insert_self on public.orders
  for insert with check (customer_id = auth.uid());

-- order_items ------------------------------------------------
create policy order_items_select on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.customer_id = auth.uid() or public.owns_event(o.event_id))
    )
  );

-- tickets ----------------------------------------------------
create policy tickets_select on public.tickets
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = tickets.order_id
        and (o.customer_id = auth.uid() or public.owns_event(o.event_id))
    )
  );

-- ============================================================
-- Storage (Supabase): bucket de capas de eventos
-- Público para leitura; upload restrito à pasta do próprio usuário
-- (path = `<auth.uid()>/arquivo.ext`).
-- ============================================================
insert into storage.buckets (id, name, public)
values ('event-covers', 'event-covers', true)
on conflict (id) do nothing;

create policy "event_covers_public_read" on storage.objects
  for select using (bucket_id = 'event-covers');

create policy "event_covers_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "event_covers_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "event_covers_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'event-covers'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
