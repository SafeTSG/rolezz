-- ============================================================
-- 0002 — Reserva de estoque (anti-oversell para Pix / checkout assíncrono)
-- ------------------------------------------------------------
-- O ingresso é RESERVADO ao criar o pedido pendente (reserve_order) e
-- DEVOLVIDO à fila se o pagamento (Pix) expirar/falhar (release_reservation).
-- Como o estoque já é reservado na criação, confirm_order_paid passa a apenas
-- finalizar o pedido (sem baixar estoque de novo).
-- ============================================================

-- Reserva o estoque do pedido de forma atômica (anti-oversell).
-- Lança exceção (desfazendo tudo) se algum lote não tiver saldo.
create or replace function public.reserve_order(p_order uuid)
returns void language plpgsql security definer set search_path = public as $$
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
end;
$$;

-- Devolve à fila a reserva de um pedido PENDENTE (Pix expirou/falhou, etc.).
-- Idempotente: só age se o pedido ainda estiver 'pending'.
create or replace function public.release_reservation(p_order uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  item record;
begin
  if not exists (
    select 1 from public.orders where id = p_order and status = 'pending'
  ) then
    return;
  end if;

  for item in
    select ticket_type_id, quantity from public.order_items where order_id = p_order
  loop
    update public.ticket_types
       set quantity_sold = greatest(0, quantity_sold - item.quantity)
     where id = item.ticket_type_id;
  end loop;

  update public.orders set status = 'cancelled' where id = p_order and status = 'pending';
end;
$$;

-- confirm_order_paid agora SÓ finaliza o pedido (o estoque já foi reservado).
-- Só confirma pedidos 'pending' (não revive cancelados, não duplica).
create or replace function public.confirm_order_paid(
  p_order uuid, p_session text, p_intent text
) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.orders
     set status = 'paid',
         paid_at = now(),
         stripe_checkout_session_id = coalesce(p_session, stripe_checkout_session_id),
         stripe_payment_intent_id   = coalesce(p_intent, stripe_payment_intent_id)
   where id = p_order and status = 'pending';
end;
$$;
