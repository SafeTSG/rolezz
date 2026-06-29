"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { processOrderRefund, refundEligibility } from "@/lib/refunds";
import type { FormState } from "@/types/forms";

type OwnOrder = {
  id: string;
  status: string;
  createdAt: string;
  eventId: string;
  eventStartsAt: string | null;
  userId: string;
};

/** Carrega o pedido garantindo que pertence ao usuário logado. */
async function loadOwnOrder(orderId: string): Promise<OwnOrder | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data } = await admin
    .from("orders")
    .select("id, status, customer_id, created_at, event_id, events(starts_at)")
    .eq("id", orderId)
    .maybeSingle();
  if (!data) return null;

  const o = data as unknown as {
    id: string;
    status: string;
    customer_id: string | null;
    created_at: string;
    event_id: string;
    events: { starts_at: string } | { starts_at: string }[] | null;
  };
  if (o.customer_id !== user.id) return null;
  const ev = Array.isArray(o.events) ? o.events[0] : o.events;

  return {
    id: o.id,
    status: o.status,
    createdAt: o.created_at,
    eventId: o.event_id,
    eventStartsAt: ev?.starts_at ?? null,
    userId: user.id,
  };
}

/** Cancelamento automático pelo comprador, dentro do prazo legal (arrependimento). */
export async function cancelOrderRefund(orderId: string): Promise<FormState> {
  const order = await loadOwnOrder(orderId);
  if (!order) return { error: "Pedido não encontrado." };
  if (order.status !== "paid")
    return { error: "Este pedido não pode ser cancelado." };
  if (!order.eventStartsAt) return { error: "Evento inválido." };

  const elig = refundEligibility({
    createdAt: order.createdAt,
    eventStartsAt: order.eventStartsAt,
  });
  if (elig !== "auto") {
    return { error: "Fora do prazo de cancelamento automático." };
  }

  const res = await processOrderRefund(orderId);
  if (!res.ok) return { error: res.error ?? "Falha ao reembolsar." };

  revalidatePath("/meus-ingressos");
  return { message: "Pedido cancelado e reembolsado." };
}

/** Solicitação de reembolso (fora do prazo automático) para o organizador aprovar. */
export async function requestRefund(orderId: string): Promise<FormState> {
  const order = await loadOwnOrder(orderId);
  if (!order) return { error: "Pedido não encontrado." };
  if (order.status !== "paid")
    return { error: "Este pedido não pode ser reembolsado." };
  if (!order.eventStartsAt) return { error: "Evento inválido." };

  const elig = refundEligibility({
    createdAt: order.createdAt,
    eventStartsAt: order.eventStartsAt,
  });
  if (elig === "none") {
    return { error: "Reembolso indisponível (menos de 48h para o evento)." };
  }
  if (elig === "auto") {
    const res = await processOrderRefund(orderId);
    if (!res.ok) return { error: res.error ?? "Falha ao reembolsar." };
    revalidatePath("/meus-ingressos");
    return { message: "Pedido cancelado e reembolsado." };
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("refund_requests")
    .select("id")
    .eq("order_id", orderId)
    .eq("status", "pending")
    .maybeSingle();
  if (existing) return { message: "Você já tem uma solicitação em análise." };

  await admin.from("refund_requests").insert({
    order_id: orderId,
    event_id: order.eventId,
    buyer_id: order.userId,
    status: "pending",
  });

  revalidatePath("/meus-ingressos");
  return { message: "Solicitação enviada ao organizador." };
}
