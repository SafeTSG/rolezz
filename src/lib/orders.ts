import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Emite 1 ingresso (com QR) por unidade comprada num pedido.
 * Idempotente: se o pedido já tem ingressos, não faz nada
 * (importante porque webhooks podem ser reentregues).
 */
export async function emitTicketsForOrder(
  admin: SupabaseClient,
  orderId: string,
): Promise<void> {
  const { count } = await admin
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("order_id", orderId);

  if ((count ?? 0) > 0) return;

  const { data: order } = await admin
    .from("orders")
    .select("id, event_id, buyer_email, buyer_name, buyer_cpf")
    .eq("id", orderId)
    .single();
  if (!order) return;

  const { data: items } = await admin
    .from("order_items")
    .select("ticket_type_id, quantity")
    .eq("order_id", orderId);

  const rows: Record<string, unknown>[] = [];
  for (const item of items ?? []) {
    for (let i = 0; i < item.quantity; i++) {
      rows.push({
        order_id: orderId,
        event_id: order.event_id,
        ticket_type_id: item.ticket_type_id,
        attendee_name: order.buyer_name ?? null,
        attendee_email: order.buyer_email,
        attendee_document: order.buyer_cpf ?? null,
        status: "valid",
      });
    }
  }

  if (rows.length) {
    await admin.from("tickets").insert(rows);
  }
}
