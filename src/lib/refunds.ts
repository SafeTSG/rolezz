import { stripe, isStripeConfigured } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const FORTY_EIGHT_H_MS = 48 * 60 * 60 * 1000;

export type RefundEligibility = "auto" | "request" | "none";

/**
 * Via de reembolso pelo prazo:
 * - "auto"    → ≤7 dias da compra e ≥48h do evento (arrependimento CDC) → estorna direto;
 * - "request" → >7 dias da compra mas ≥48h do evento → precisa de aprovação do organizador;
 * - "none"    → <48h do início do evento → reembolso indisponível.
 */
export function refundEligibility(args: {
  createdAt: string;
  eventStartsAt: string;
  now?: number;
}): RefundEligibility {
  const now = args.now ?? Date.now();
  const purchasedAt = new Date(args.createdAt).getTime();
  const eventStart = new Date(args.eventStartsAt).getTime();

  if (eventStart - now < FORTY_EIGHT_H_MS) return "none";
  return now - purchasedAt <= SEVEN_DAYS_MS ? "auto" : "request";
}

/**
 * Estorna um pedido pago: reverte a transferência e a taxa na Stripe
 * (destination charge) e libera o pedido (repõe estoque + cancela ingressos).
 */
export async function processOrderRefund(
  orderId: string,
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("orders")
    .select("id, status, stripe_payment_intent_id")
    .eq("id", orderId)
    .maybeSingle();
  if (!data) return { ok: false, error: "Pedido não encontrado." };

  const order = data as {
    id: string;
    status: string;
    stripe_payment_intent_id: string | null;
  };
  if (order.status !== "paid") {
    return { ok: false, error: "Este pedido não pode ser reembolsado." };
  }

  if (order.stripe_payment_intent_id && isStripeConfigured) {
    try {
      await stripe.refunds.create({
        payment_intent: order.stripe_payment_intent_id,
        reverse_transfer: true,
        refund_application_fee: true,
      });
    } catch {
      return { ok: false, error: "Falha ao estornar na Stripe." };
    }
  }

  await admin.rpc("release_order", { p_order: orderId });
  return { ok: true };
}
