import { createClient } from "@supabase/supabase-js";

/**
 * Client com a SERVICE ROLE — ignora o RLS.
 * Use APENAS no servidor (webhooks, jobs, seed). Nunca exponha no client.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
