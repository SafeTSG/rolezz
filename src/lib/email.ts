import { Resend } from "resend";
import QRCode from "qrcode";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatBRL, formatEventDate } from "@/lib/format";

type EmailEvent = {
  title: string;
  starts_at: string;
  venue_name: string | null;
  city: string | null;
  state: string | null;
};

type EmailTicket = {
  qr_code: string;
  attendee_name: string | null;
  attendee_document: string | null;
  ticket_types: { name: string } | null;
};

type EmailOrder = {
  buyer_email: string;
  total_cents: number;
  events: EmailEvent | EmailEvent[] | null;
  tickets: EmailTicket[] | null;
};

type RenderTicket = {
  ticket: EmailTicket;
  cid: string;
  buffer: Buffer;
};

/**
 * Envia a confirmação de compra com os ingressos (QR inline + anexo).
 * No-op se RESEND_API_KEY não estiver configurada. Falhas não quebram o webhook.
 */
export async function sendOrderConfirmation(
  admin: SupabaseClient,
  orderId: string,
): Promise<void> {
  if (!process.env.RESEND_API_KEY) return;

  const { data } = await admin
    .from("orders")
    .select(
      "buyer_email, total_cents, events(title, starts_at, venue_name, city, state), tickets(qr_code, attendee_name, attendee_document, ticket_types(name))",
    )
    .eq("id", orderId)
    .single();

  if (!data) return;
  const order = data as unknown as EmailOrder;
  const event = Array.isArray(order.events) ? order.events[0] : order.events;
  const tickets = order.tickets ?? [];
  if (!event || tickets.length === 0) return;

  // 1 QR por ingresso, reutilizado inline (cid:) e como anexo baixável.
  const rendered: RenderTicket[] = await Promise.all(
    tickets.map(async (ticket, i) => ({
      ticket,
      cid: `qr-${i + 1}`,
      buffer: await QRCode.toBuffer(ticket.qr_code, { width: 320, margin: 1 }),
    })),
  );

  const attachments = rendered.map((r, i) => ({
    filename: `ingresso-${i + 1}.png`,
    content: r.buffer,
    contentId: r.cid,
  }));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const html = buildHtml({
    event,
    tickets: rendered,
    totalCents: order.total_cents,
    ticketsUrl: `${siteUrl}/meus-ingressos`,
  });

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.EMAIL_FROM ?? "Rolezz <onboarding@resend.dev>";

  try {
    await resend.emails.send({
      from,
      to: order.buyer_email,
      subject: `🎟️ Seus ingressos — ${event.title}`,
      html,
      attachments,
    });
  } catch (err) {
    console.error("Falha ao enviar e-mail de confirmação:", err);
  }
}

function buildHtml(args: {
  event: EmailEvent;
  tickets: RenderTicket[];
  totalCents: number;
  ticketsUrl: string;
}): string {
  const { event, tickets, totalCents, ticketsUrl } = args;
  const location = [
    event.venue_name,
    [event.city, event.state].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  const cards = tickets
    .map(({ ticket, cid }) => {
      const t = ticket;
      const sub = [t.attendee_name, t.attendee_document]
        .filter(Boolean)
        .join(" · ");
      return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;border:1px solid #e2e8f0;border-radius:12px;">
        <tr>
          <td width="128" style="padding:14px;vertical-align:middle;">
            <img src="cid:${cid}" width="100" height="100" alt="QR do ingresso"
                 style="display:block;border:1px solid #e2e8f0;border-radius:8px;" />
          </td>
          <td style="padding:14px 14px 14px 0;vertical-align:middle;">
            <div style="font-size:15px;font-weight:bold;color:#0b1220;">${t.ticket_types?.name ?? "Ingresso"}</div>
            ${sub ? `<div style="font-size:13px;color:#334155;margin-top:2px;">${sub}</div>` : ""}
            <div style="font-family:monospace;font-size:11px;color:#94a3b8;margin-top:4px;word-break:break-all;">${t.qr_code}</div>
          </td>
        </tr>
      </table>`;
    })
    .join("");

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0b1220;">
    <div style="background:#7c3aed;color:#ffffff;padding:24px;border-radius:12px 12px 0 0;">
      <div style="font-size:13px;font-weight:bold;letter-spacing:1px;opacity:0.85;">ROLEZZ 🎟️</div>
      <h1 style="margin:6px 0 0;font-size:20px;">Compra confirmada 🎉</h1>
    </div>
    <div style="border:1px solid #e2e8f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;">
      <h2 style="margin:0 0 4px;font-size:18px;">${event.title}</h2>
      <p style="margin:0;color:#64748b;font-size:14px;">${formatEventDate(event.starts_at)}</p>
      <p style="margin:2px 0 18px;color:#64748b;font-size:14px;">${location}</p>
      ${cards}
      <p style="margin:18px 0 4px;font-size:14px;">Total pago: <strong>${formatBRL(totalCents)}</strong></p>
      <p style="font-size:14px;color:#64748b;">Apresente o QR Code na entrada — ele está acima e também em anexo. Você pode acessá-lo a qualquer momento pelo botão abaixo.</p>
      <a href="${ticketsUrl}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:bold;margin-top:8px;">Ver meus ingressos</a>
    </div>
    <p style="text-align:center;color:#94a3b8;font-size:12px;margin-top:16px;">Rolezz · ingressos pro seu rolê</p>
  </div>`;
}
