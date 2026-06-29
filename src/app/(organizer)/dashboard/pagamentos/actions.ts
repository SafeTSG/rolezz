"use server";

import { redirect } from "next/navigation";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentOrganizer } from "@/lib/queries/dashboard";
import { getCurrentUser } from "@/lib/auth";

/**
 * Cria (se necessário) a conta Connect Express do organizador e redireciona
 * para o onboarding hospedado pela Stripe.
 */
export async function startConnectOnboarding(): Promise<void> {
  if (!isStripeConfigured) {
    redirect("/dashboard/pagamentos?erro=stripe");
  }

  const organizer = await getCurrentOrganizer();
  if (!organizer) redirect("/dashboard");
  const user = await getCurrentUser();

  const admin = createAdminClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  let onboardingUrl: string;
  try {
    const { data: pay } = await admin
      .from("organizer_payment_accounts")
      .select("stripe_account_id")
      .eq("organizer_id", organizer.id)
      .maybeSingle();

    let accountId = pay?.stripe_account_id ?? null;

    // Sem conta real ainda (ou conta fictícia do seed) → cria uma nova.
    if (!accountId || accountId.startsWith("acct_seed_")) {
      const account = await stripe.accounts.create({
        type: "express",
        country: "BR",
        email: user?.email ?? undefined,
        business_type: "individual",
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        business_profile: { name: organizer.name },
        metadata: { organizer_id: organizer.id },
      });
      accountId = account.id;

      await admin.from("organizer_payment_accounts").upsert({
        organizer_id: organizer.id,
        stripe_account_id: accountId,
        charges_enabled: false,
        payouts_enabled: false,
      });
    }

    const link = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${siteUrl}/dashboard/pagamentos`,
      return_url: `${siteUrl}/dashboard/pagamentos?conectado=1`,
      type: "account_onboarding",
    });
    onboardingUrl = link.url;
  } catch (err) {
    // Ex.: Connect não habilitado na plataforma, ou indisponibilidade da Stripe.
    console.error("startConnectOnboarding:", err);
    redirect("/dashboard/pagamentos?erro=conexao");
  }

  redirect(onboardingUrl);
}
