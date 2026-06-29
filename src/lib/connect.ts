import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export type ConnectStatus = {
  hasAccount: boolean;
  isSeed: boolean;
  accountId: string | null;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
};

/**
 * Lê o status do Connect do organizador e sincroniza com a Stripe.
 * Contas fictícias do seed (`acct_seed_*`) são tratadas como "sem conta real".
 */
export async function getConnectStatus(
  organizerId: string,
): Promise<ConnectStatus> {
  const admin = createAdminClient();
  const { data: pay } = await admin
    .from("organizer_payment_accounts")
    .select("stripe_account_id, charges_enabled, payouts_enabled")
    .eq("organizer_id", organizerId)
    .maybeSingle();

  const accountId = pay?.stripe_account_id ?? null;
  const isSeed = accountId ? accountId.startsWith("acct_seed_") : false;

  if (!accountId || isSeed) {
    return {
      hasAccount: false,
      isSeed,
      accountId: null,
      chargesEnabled: false,
      payoutsEnabled: false,
    };
  }

  try {
    const acct = await stripe.accounts.retrieve(accountId);
    const chargesEnabled = acct.charges_enabled ?? false;
    const payoutsEnabled = acct.payouts_enabled ?? false;

    await admin
      .from("organizer_payment_accounts")
      .update({
        charges_enabled: chargesEnabled,
        payouts_enabled: payoutsEnabled,
      })
      .eq("organizer_id", organizerId);

    return {
      hasAccount: true,
      isSeed: false,
      accountId,
      chargesEnabled,
      payoutsEnabled,
    };
  } catch {
    // Sem chave válida / erro de rede: cai para os valores já salvos.
    return {
      hasAccount: true,
      isSeed: false,
      accountId,
      chargesEnabled: pay?.charges_enabled ?? false,
      payoutsEnabled: pay?.payouts_enabled ?? false,
    };
  }
}
