import Stripe from "stripe";

/** true quando há STRIPE_SECRET_KEY configurada (recursos pagos habilitados). */
export const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

/**
 * Client da Stripe (lado servidor).
 * Usa um placeholder quando a chave não está definida para evitar crash no
 * import — qualquer chamada real falha e é tratada com try/catch.
 */
export const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY || "sk_test_placeholder",
  { typescript: true },
);
