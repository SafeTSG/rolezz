"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { processOrderRefund } from "@/lib/refunds";
import { getCurrentOrganizer } from "@/lib/queries/dashboard";
import { slugify } from "@/lib/format";
import type { FormState } from "@/types/forms";
import type { CheckInResult } from "@/types/checkin";

const EventSchema = z.object({
  title: z.string().min(3, "Título muito curto."),
  description: z.string().optional(),
  category: z.string().min(1),
  startsAt: z.string().min(1, "Informe a data e hora."),
  endsAt: z.string().optional(),
  isOnline: z.boolean().optional(),
  venueName: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  coverImageUrl: z
    .string()
    .url("URL de imagem inválida.")
    .optional()
    .or(z.literal("")),
});

function parseEvent(formData: FormData) {
  return EventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    category: formData.get("category"),
    startsAt: formData.get("startsAt"),
    endsAt: formData.get("endsAt") || undefined,
    isOnline: formData.get("isOnline") === "on",
    venueName: formData.get("venueName") || undefined,
    address: formData.get("address") || undefined,
    city: formData.get("city") || undefined,
    state: formData.get("state") || undefined,
    coverImageUrl: formData.get("coverImageUrl") || "",
  });
}

/** Campos de local/horário derivados (null no local quando o evento é online). */
function eventLocationFields(v: z.infer<typeof EventSchema>) {
  return {
    starts_at: new Date(v.startsAt).toISOString(),
    ends_at: v.endsAt ? new Date(v.endsAt).toISOString() : null,
    is_online: v.isOnline ?? false,
    venue_name: v.isOnline ? null : (v.venueName ?? null),
    address: v.isOnline ? null : (v.address ?? null),
    city: v.isOnline ? null : (v.city ?? null),
    state: v.isOnline ? null : (v.state ?? null),
  };
}

export async function createEvent(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const organizer = await getCurrentOrganizer();
  if (!organizer) return { error: "Produtora não encontrada." };

  const parsed = parseEvent(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const v = parsed.data;

  const supabase = await createClient();
  const slug = `${slugify(v.title) || "evento"}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const { data, error } = await supabase
    .from("events")
    .insert({
      organizer_id: organizer.id,
      title: v.title,
      slug,
      description: v.description ?? null,
      category: v.category,
      status: "draft",
      cover_image_url: v.coverImageUrl || null,
      ...eventLocationFields(v),
    })
    .select("id")
    .single();

  if (error || !data) return { error: "Não foi possível criar o evento." };

  revalidatePath("/dashboard");
  redirect(`/dashboard/eventos/${data.id}`);
}

export async function updateEvent(
  eventId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseEvent(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const v = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase
    .from("events")
    .update({
      title: v.title,
      description: v.description ?? null,
      category: v.category,
      cover_image_url: v.coverImageUrl || null,
      ...eventLocationFields(v),
    })
    .eq("id", eventId);

  if (error) return { error: "Não foi possível salvar as alterações." };

  revalidatePath(`/dashboard/eventos/${eventId}`);
  revalidatePath("/dashboard");
  return { message: "Alterações salvas." };
}

export async function setEventStatus(
  eventId: string,
  status: "draft" | "published",
): Promise<void> {
  const supabase = await createClient();
  await supabase.from("events").update({ status }).eq("id", eventId);
  revalidatePath(`/dashboard/eventos/${eventId}`);
  revalidatePath("/dashboard");
  revalidatePath("/eventos");
}

const LoteSchema = z.object({
  name: z.string().min(1, "Informe o nome do lote."),
  price: z.string(),
  quantity: z.coerce.number().int().positive("Quantidade inválida."),
  maxPerOrder: z.coerce.number().int().positive().default(6),
});

export async function createTicketType(
  eventId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = LoteSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price") ?? "0",
    quantity: formData.get("quantity"),
    maxPerOrder: formData.get("maxPerOrder") || 6,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const priceCents = Math.round(
    parseFloat(String(parsed.data.price).replace(",", ".")) * 100,
  );
  if (Number.isNaN(priceCents) || priceCents < 0) {
    return { error: "Preço inválido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("ticket_types").insert({
    event_id: eventId,
    name: parsed.data.name,
    price_cents: priceCents,
    quantity_total: parsed.data.quantity,
    max_per_order: parsed.data.maxPerOrder,
  });

  if (error) return { error: "Não foi possível criar o lote." };

  revalidatePath(`/dashboard/eventos/${eventId}`);
  return { message: "Lote adicionado." };
}

export async function deleteTicketType(
  eventId: string,
  ticketTypeId: string,
): Promise<void> {
  const supabase = await createClient();
  await supabase.from("ticket_types").delete().eq("id", ticketTypeId);
  revalidatePath(`/dashboard/eventos/${eventId}`);
}

/** Valida um ingresso na portaria (por QR/código) e marca como utilizado. */
export async function checkInTicket(
  eventId: string,
  rawCode: string,
): Promise<CheckInResult> {
  const code = rawCode.trim();
  if (!code) return { status: "invalid", message: "Código vazio." };

  const organizer = await getCurrentOrganizer();
  if (!organizer) return { status: "invalid", message: "Não autorizado." };

  // confirma que o evento é do organizador logado
  const supabase = await createClient();
  const { data: ev } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("organizer_id", organizer.id)
    .maybeSingle();
  if (!ev) return { status: "invalid", message: "Evento não encontrado." };

  const admin = createAdminClient();
  const { data: ticketData } = await admin
    .from("tickets")
    .select(
      "id, status, attendee_name, attendee_document, checked_in_at, event_id, ticket_types(name)",
    )
    .eq("qr_code", code)
    .maybeSingle();

  if (!ticketData) return { status: "notfound", message: "Ingresso não encontrado." };

  const t = ticketData as unknown as {
    id: string;
    status: string;
    attendee_name: string | null;
    attendee_document: string | null;
    checked_in_at: string | null;
    event_id: string;
    ticket_types: { name: string } | { name: string }[] | null;
  };

  if (t.event_id !== eventId) {
    return { status: "invalid", message: "Ingresso de outro evento." };
  }

  const ticketName = Array.isArray(t.ticket_types)
    ? (t.ticket_types[0]?.name ?? null)
    : (t.ticket_types?.name ?? null);

  if (t.status === "cancelled") {
    return {
      status: "cancelled",
      message: "Ingresso cancelado.",
      attendeeName: t.attendee_name,
      ticketName,
      document: t.attendee_document,
    };
  }
  if (t.status === "used") {
    return {
      status: "already",
      message: "Ingresso já utilizado.",
      attendeeName: t.attendee_name,
      ticketName,
      document: t.attendee_document,
      checkedInAt: t.checked_in_at,
    };
  }

  const nowIso = new Date().toISOString();
  await admin
    .from("tickets")
    .update({ status: "used", checked_in_at: nowIso })
    .eq("id", t.id);

  revalidatePath(`/dashboard/eventos/${eventId}/checkin`);
  return {
    status: "ok",
    message: "Entrada liberada!",
    attendeeName: t.attendee_name,
    ticketName,
    document: t.attendee_document,
    checkedInAt: nowIso,
  };
}

/** Reembolsa um pedido pago: estorna na Stripe, cancela ingressos e repõe estoque. */
export async function refundOrder(
  eventId: string,
  orderId: string,
): Promise<FormState> {
  const organizer = await getCurrentOrganizer();
  if (!organizer) return { error: "Não autorizado." };

  const supabase = await createClient();
  const { data: ev } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("organizer_id", organizer.id)
    .maybeSingle();
  if (!ev) return { error: "Evento não encontrado." };

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("event_id")
    .eq("id", orderId)
    .maybeSingle();
  if (!order || (order as { event_id: string }).event_id !== eventId) {
    return { error: "Pedido de outro evento." };
  }

  const res = await processOrderRefund(orderId);
  if (!res.ok) return { error: res.error ?? "Falha ao reembolsar." };

  revalidatePath(`/dashboard/eventos/${eventId}/vendas`);
  revalidatePath(`/dashboard/eventos/${eventId}`);
  revalidatePath("/dashboard");
  return null;
}

const OrgSchema = z.object({
  name: z.string().min(2, "Informe o nome da produtora."),
  description: z.string().optional(),
  logoUrl: z.string().url("URL inválida.").optional().or(z.literal("")),
});

/** Atualiza o perfil público da produtora (nome, descrição, logo). */
export async function updateOrganizer(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const organizer = await getCurrentOrganizer();
  if (!organizer) return { error: "Produtora não encontrada." };

  const parsed = OrgSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    logoUrl: formData.get("logoUrl") || "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("organizers")
    .update({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      logo_url: parsed.data.logoUrl || null,
    })
    .eq("id", organizer.id);

  if (error) return { error: "Não foi possível salvar as alterações." };

  revalidatePath("/dashboard/configuracoes");
  revalidatePath(`/produtor/${organizer.slug}`);
  revalidatePath("/dashboard");
  return { message: "Perfil atualizado com sucesso." };
}

/** Verifica se a solicitação de reembolso pertence a um evento do organizador logado. */
async function ownedRefundRequest(requestId: string) {
  const organizer = await getCurrentOrganizer();
  if (!organizer) return null;
  const admin = createAdminClient();
  const { data } = await admin
    .from("refund_requests")
    .select("id, status, order_id, event_id, events(organizer_id)")
    .eq("id", requestId)
    .maybeSingle();
  if (!data) return null;
  const r = data as unknown as {
    id: string;
    status: string;
    order_id: string;
    event_id: string;
    events: { organizer_id: string } | { organizer_id: string }[] | null;
  };
  const ev = Array.isArray(r.events) ? r.events[0] : r.events;
  if (!ev || ev.organizer_id !== organizer.id) return null;
  return r;
}

/** Organizador aprova uma solicitação de reembolso → estorna o pedido. */
export async function approveRefundRequest(
  requestId: string,
): Promise<FormState> {
  const req = await ownedRefundRequest(requestId);
  if (!req) return { error: "Solicitação não encontrada." };
  if (req.status !== "pending") return { error: "Solicitação já resolvida." };

  const res = await processOrderRefund(req.order_id);
  if (!res.ok) return { error: res.error ?? "Falha ao reembolsar." };

  const admin = createAdminClient();
  await admin
    .from("refund_requests")
    .update({ status: "approved", resolved_at: new Date().toISOString() })
    .eq("id", requestId);

  revalidatePath("/dashboard/reembolsos");
  revalidatePath("/dashboard");
  return { message: "Reembolso aprovado." };
}

/** Organizador recusa uma solicitação de reembolso. */
export async function denyRefundRequest(
  requestId: string,
): Promise<FormState> {
  const req = await ownedRefundRequest(requestId);
  if (!req) return { error: "Solicitação não encontrada." };
  if (req.status !== "pending") return { error: "Solicitação já resolvida." };

  const admin = createAdminClient();
  await admin
    .from("refund_requests")
    .update({ status: "denied", resolved_at: new Date().toISOString() })
    .eq("id", requestId);

  revalidatePath("/dashboard/reembolsos");
  return { message: "Solicitação recusada." };
}
