/**
 * Taxas da plataforma por método de pagamento.
 * Pix é o canal mais barato (menor custo de processamento) → menor taxa.
 *
 * Lê variáveis de servidor — use SÓ em código de servidor (rotas/Server
 * Components). Para o client, passe os percentuais como props.
 */
export type PayMethod = "pix" | "card";

const BASE = Number(process.env.PLATFORM_FEE_PERCENT ?? "10");

/** Taxa da plataforma (%) por método. */
export const FEE_PERCENT: Record<PayMethod, number> = {
  pix: Number(process.env.PLATFORM_FEE_PERCENT_PIX ?? BASE),
  card: Number(process.env.PLATFORM_FEE_PERCENT_CARD ?? BASE),
};

/** Taxa de referência do mercado (%) — usada só no comparativo da landing. */
export const MARKET_FEE_PERCENT = Number(process.env.MARKET_FEE_PERCENT ?? "10");

export function feePercentFor(method: PayMethod): number {
  return FEE_PERCENT[method] ?? BASE;
}

/** Calcula a taxa da plataforma (em centavos) sobre um subtotal, por método. */
export function calcPlatformFeeCents(
  subtotalCents: number,
  method: PayMethod,
): number {
  return Math.round(subtotalCents * (feePercentFor(method) / 100));
}
