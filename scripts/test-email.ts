/**
 * Diagnóstico de envio de e-mail (Resend) — Rolezz
 * -----------------------------------------------------------
 * Carrega o .env.local e dispara UM e-mail de teste, imprimindo a
 * resposta/erro exata do Resend. Independe do servidor `npm run dev`.
 *
 * Uso:
 *   npm run test:email -- voce@gmail.com
 */
import { config } from "dotenv";
import { Resend } from "resend";

config({ path: ".env.local" });

const to = process.argv[2];
const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM ?? "Rolezz <onboarding@resend.dev>";

async function main() {
  if (!to) {
    console.error("✗ Uso: npm run test:email -- voce@gmail.com");
    process.exit(1);
  }

  console.log("RESEND_API_KEY:", apiKey ? `presente (${apiKey.slice(0, 6)}…)` : "AUSENTE");
  console.log("EMAIL_FROM:", from);
  console.log("Destinatário:", to);
  console.log("");

  if (!apiKey) {
    console.error("✗ RESEND_API_KEY ausente no .env.local — sem isso nada é enviado.");
    process.exit(1);
  }

  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from,
    to,
    subject: "Teste de e-mail — Rolezz 🎟️",
    html: "<p>Se você recebeu isto, o envio pelo <strong>Resend</strong> está funcionando.</p>",
  });

  console.log("--- Resposta do Resend ---");
  console.dir(result, { depth: null });

  if (result.error) {
    console.error("\n✗ FALHOU:", result.error.message);
    process.exit(1);
  }
  console.log("\n✓ Aceito pelo Resend. id:", result.data?.id);
  console.log("  → confira a caixa de entrada (e o Spam) do destinatário.");
}

main().catch((e) => {
  console.error("Exceção não tratada:", e);
  process.exit(1);
});
