/**
 * Seed de dados de teste — Rolezz
 * -----------------------------------------------------------
 * Cria organizadores, eventos variados (shows, festas universitárias,
 * eventos regionais independentes), lotes de ingressos e algumas vendas
 * já pagas para popular os dashboards.
 *
 * Uso:
 *   1. Preencha .env.local (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)
 *   2. Aplique a migration (supabase db reset  ou  db push)
 *   3. npm run seed
 *
 * ATENÇÃO: o script LIMPA os dados das tabelas de domínio antes de popular.
 * Use apenas em ambiente de desenvolvimento.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { fakerPT_BR as faker } from "@faker-js/faker";

config({ path: ".env.local" });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SEED_DOMAIN = "seed.rolezz.dev";
const SEED_PASSWORD = "rolezz123";
const PLATFORM_FEE_RATE = 0.1;

if (!SUPABASE_URL || !SERVICE_ROLE) {
  console.error(
    "✗ Faltam NEXT_PUBLIC_SUPABASE_URL e/ou SUPABASE_SERVICE_ROLE_KEY no .env.local",
  );
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ----------------------------- helpers -----------------------------
const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const daysFromNow = (d: number) => new Date(Date.now() + d * 864e5).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString();
const addHours = (iso: string, h: number) =>
  new Date(new Date(iso).getTime() + h * 36e5).toISOString();
const fakeCpf = () =>
  faker.string
    .numeric(11)
    .replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function must<T>(res: { data: T; error: unknown }, ctx: string): NonNullable<T> {
  if (res.error) {
    throw new Error(`${ctx}: ${JSON.stringify(res.error)}`);
  }
  if (res.data === null || res.data === undefined) {
    throw new Error(`${ctx}: nenhum dado retornado`);
  }
  return res.data as NonNullable<T>;
}

// ----------------------------- dados -----------------------------
type Lot = {
  name: string;
  price_cents: number;
  quantity_total: number;
  max_per_order?: number;
  description?: string;
};

type SeedEvent = {
  org: string;
  title: string;
  category: string;
  city: string;
  state: string;
  venue: string;
  daysAhead: number;
  durationH: number;
  status: "published" | "draft";
  description: string;
  lots: Lot[];
};

const ORGANIZERS = [
  {
    key: "aurora",
    name: "Produtora Aurora",
    slug: "produtora-aurora",
    email: `aurora@${SEED_DOMAIN}`,
    description: "Festivais e grandes shows por todo o Brasil.",
  },
  {
    key: "atletica",
    name: "Atlética Code & Beer",
    slug: "atletica-code-beer",
    email: `atletica@${SEED_DOMAIN}`,
    description: "A atlética por trás das melhores festas universitárias.",
  },
  {
    key: "role",
    name: "Coletivo Rolê Independente",
    slug: "coletivo-role-independente",
    email: `role@${SEED_DOMAIN}`,
    description: "Eventos regionais, autorais e fora da curva.",
  },
];

const PADRAO: Lot[] = [
  { name: "1º Lote - Pista", price_cents: 8000, quantity_total: 200 },
  { name: "2º Lote - Pista", price_cents: 10000, quantity_total: 200 },
  { name: "Camarote VIP", price_cents: 18000, quantity_total: 50, max_per_order: 4 },
];

const UNIVERSITARIO: Lot[] = [
  { name: "1º Lote - Open Bar", price_cents: 6000, quantity_total: 300 },
  { name: "2º Lote - Open Bar", price_cents: 8000, quantity_total: 300 },
  { name: "Mesa (4 pessoas)", price_cents: 24000, quantity_total: 40, max_per_order: 1 },
];

const EVENTS: SeedEvent[] = [
  {
    org: "aurora",
    title: "Festival Pôr do Sol — Edição Verão",
    category: "show",
    city: "Florianópolis",
    state: "SC",
    venue: "Praia de Jurerê",
    daysAhead: 45,
    durationH: 8,
    status: "published",
    description:
      "Um dia inteiro de música com o mar ao fundo. Line-up nacional e o melhor pôr do sol da ilha.",
    lots: PADRAO,
  },
  {
    org: "aurora",
    title: "Baile do Sertanejo Raiz",
    category: "show",
    city: "Goiânia",
    state: "GO",
    venue: "Arena Goiânia",
    daysAhead: 60,
    durationH: 6,
    status: "published",
    description: "Modão, viola e muita poeira boa. Traga o chapéu.",
    lots: PADRAO,
  },
  {
    org: "aurora",
    title: "Sinfônica sob as Estrelas",
    category: "show",
    city: "São Paulo",
    state: "SP",
    venue: "Auditório do Ibirapuera",
    daysAhead: 30,
    durationH: 3,
    status: "published",
    description: "Clássicos do cinema executados ao ar livre por orquestra completa.",
    lots: [
      { name: "1º Lote - Plateia", price_cents: 12000, quantity_total: 300 },
      { name: "Frisa (mesa)", price_cents: 20000, quantity_total: 80, max_per_order: 4 },
    ],
  },
  {
    org: "aurora",
    title: "Rave Subsolo — Techno Night",
    category: "eletronica",
    city: "São Paulo",
    state: "SP",
    venue: "Galpão Brás",
    daysAhead: 20,
    durationH: 10,
    status: "published",
    description: "Do anoitecer ao amanhecer. Som em 360°, line-up underground.",
    lots: [
      { name: "1º Lote", price_cents: 9000, quantity_total: 400 },
      { name: "2º Lote", price_cents: 12000, quantity_total: 400 },
      { name: "Last Tickets", price_cents: 15000, quantity_total: 150 },
    ],
  },
  {
    org: "atletica",
    title: "Calourada da Engenharia 2026",
    category: "universitario",
    city: "São Carlos",
    state: "SP",
    venue: "Tusca Hall",
    daysAhead: 15,
    durationH: 7,
    status: "published",
    description: "A recepção dos calouros mais aguardada do ano. Open bar liberado.",
    lots: UNIVERSITARIO,
  },
  {
    org: "atletica",
    title: "Festa Open Bar — Volta às Aulas",
    category: "universitario",
    city: "Florianópolis",
    state: "SC",
    venue: "Clube 12 de Agosto",
    daysAhead: 25,
    durationH: 7,
    status: "published",
    description: "O semestre começa com tudo. Vodka, energético e pista cheia.",
    lots: UNIVERSITARIO,
  },
  {
    org: "atletica",
    title: "Quinta da Atlética — Esquenta",
    category: "universitario",
    city: "Curitiba",
    state: "PR",
    venue: "Bar do Centro",
    daysAhead: 7,
    durationH: 5,
    status: "published",
    description: "Esquenta oficial pré-jogos. Chope em dobro até meia-noite.",
    lots: [
      { name: "Lista Amiga", price_cents: 2000, quantity_total: 150, max_per_order: 2 },
      { name: "1º Lote", price_cents: 4000, quantity_total: 200 },
    ],
  },
  {
    org: "role",
    title: "Caminhada Alcoólica de Pinheiros",
    category: "regional",
    city: "São Paulo",
    state: "SP",
    venue: "Largo da Batata",
    daysAhead: 12,
    durationH: 5,
    status: "published",
    description:
      "A clássica caminhada de bar em bar pelas ruas de Pinheiros. Percurso etílico de 2 km, 6 paradas oficiais. Hidratação (cervejas) inclusa nas paradas.",
    lots: [
      {
        name: "Contribuição Consciente",
        price_cents: 2500,
        quantity_total: 200,
        max_per_order: 4,
      },
      {
        name: "Kit Caminhante (camiseta + copo)",
        price_cents: 6000,
        quantity_total: 100,
      },
    ],
  },
  {
    org: "role",
    title: "Arraiá Tecnológico — Festa Junina Dev",
    category: "regional",
    city: "Recife",
    state: "PE",
    venue: "Pátio de Eventos do Recife",
    daysAhead: 40,
    durationH: 6,
    status: "published",
    description: "Quadrilha, forró pé de serra e correção de bugs no terminal.",
    lots: [
      { name: "Contribuição Consciente", price_cents: 2500, quantity_total: 120 },
      {
        name: "Lote Solidário (+ 1kg de alimento)",
        price_cents: 1500,
        quantity_total: 80,
      },
    ],
  },
  {
    org: "role",
    title: "Sarau Slam & Vinil",
    category: "regional",
    city: "Belo Horizonte",
    state: "MG",
    venue: "Centro Cultural da Praça",
    daysAhead: 18,
    durationH: 4,
    status: "published",
    description: "Poesia falada, batalha de slam e discotecagem só no vinil.",
    lots: [
      {
        name: "Inscrição Gratuita",
        price_cents: 0,
        quantity_total: 150,
        max_per_order: 2,
      },
    ],
  },
  {
    org: "role",
    title: "Feira Gastronômica Sabores da Serra",
    category: "gastronomia",
    city: "Gramado",
    state: "RS",
    venue: "Rua Coberta",
    daysAhead: 50,
    durationH: 9,
    status: "published",
    description: "Fondue, vinho e chocolate artesanal dos melhores produtores da serra.",
    lots: [
      {
        name: "Ingresso Degustação",
        price_cents: 3500,
        quantity_total: 300,
        max_per_order: 6,
      },
    ],
  },
  {
    org: "atletica",
    title: "Treino Aberto + Corrida 5K",
    category: "esporte",
    city: "Curitiba",
    state: "PR",
    venue: "Parque Barigui",
    daysAhead: 35,
    durationH: 3,
    status: "draft", // rascunho: NÃO deve aparecer na vitrine pública
    description: "Aquecimento coletivo seguido de corrida leve de 5 km. (em rascunho)",
    lots: [
      {
        name: "Inscrição Gratuita",
        price_cents: 0,
        quantity_total: 200,
        max_per_order: 1,
      },
    ],
  },
];

// ----------------------------- execução -----------------------------
type InsertedEvent = {
  id: string;
  status: string;
  ticketTypes: { id: string; price_cents: number }[];
};

async function cleanup() {
  console.log("→ Limpando dados existentes…");
  await db.from("tickets").delete().not("id", "is", null);
  await db.from("order_items").delete().not("id", "is", null);
  await db.from("orders").delete().not("id", "is", null);
  await db.from("ticket_types").delete().not("id", "is", null);
  await db.from("events").delete().not("id", "is", null);
  await db
    .from("organizer_payment_accounts")
    .delete()
    .not("organizer_id", "is", null);
  await db.from("organizers").delete().not("id", "is", null);

  // remove usuários de seed (cascade limpa os profiles)
  const { data } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const u of data?.users ?? []) {
    if (u.email?.endsWith(`@${SEED_DOMAIN}`)) {
      await db.auth.admin.deleteUser(u.id);
    }
  }
}

async function createUser(email: string, fullName: string, role: string) {
  const { data, error } = await db.auth.admin.createUser({
    email,
    password: SEED_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: fullName, role },
  });
  if (error || !data.user) {
    throw new Error(`Falha ao criar usuário ${email}: ${error?.message}`);
  }
  return data.user;
}

async function main() {
  console.log(`\n🌱 Seed Rolezz → ${SUPABASE_URL}\n`);
  await cleanup();

  // 1) Organizadores
  const orgIdByKey: Record<string, string> = {};
  for (const o of ORGANIZERS) {
    const user = await createUser(o.email, o.name, "organizer");
    const org = must(
      await db
        .from("organizers")
        .insert({
          owner_id: user.id,
          name: o.name,
          slug: o.slug,
          description: o.description,
          logo_url: `https://picsum.photos/seed/${o.slug}/200/200`,
        })
        .select("id")
        .single(),
      `organizer ${o.slug}`,
    );
    orgIdByKey[o.key] = org.id;
    await db.from("organizer_payment_accounts").insert({
      organizer_id: org.id,
      stripe_account_id: `acct_seed_${o.key}`,
      charges_enabled: true,
      payouts_enabled: true,
    });
    console.log(`  ✓ organizador: ${o.name}`);
  }

  // 2) Eventos + lotes
  const inserted: InsertedEvent[] = [];
  for (const ev of EVENTS) {
    const slug = slugify(ev.title);
    const startsAt = daysFromNow(ev.daysAhead);
    const event = must(
      await db
        .from("events")
        .insert({
          organizer_id: orgIdByKey[ev.org],
          title: ev.title,
          slug,
          description: ev.description,
          category: ev.category,
          status: ev.status,
          cover_image_url: `https://picsum.photos/seed/${slug}/800/450`,
          venue_name: ev.venue,
          address: `${ev.venue}, ${ev.city} - ${ev.state}`,
          city: ev.city,
          state: ev.state,
          is_online: false,
          starts_at: startsAt,
          ends_at: addHours(startsAt, ev.durationH),
        })
        .select("id, status")
        .single(),
      `event ${slug}`,
    );

    const lotsPayload = ev.lots.map((lot, i) => ({
      event_id: event.id,
      name: lot.name,
      description: lot.description ?? null,
      price_cents: lot.price_cents,
      quantity_total: lot.quantity_total,
      max_per_order: lot.max_per_order ?? 6,
      sort_order: i,
      sales_end_at: startsAt,
    }));
    const lots = must(
      await db.from("ticket_types").insert(lotsPayload).select("id, price_cents"),
      `ticket_types ${slug}`,
    );

    inserted.push({ id: event.id, status: event.status, ticketTypes: lots });
    console.log(`  ✓ evento: ${ev.title}  (${ev.lots.length} lote(s))`);
  }

  // 3) Clientes
  const customers: { id: string; email: string; name: string }[] = [];
  for (let i = 0; i < 6; i++) {
    const name = faker.person.fullName();
    const email = `cliente${i + 1}@${SEED_DOMAIN}`;
    const user = await createUser(email, name, "customer");
    customers.push({ id: user.id, email, name });
  }
  console.log(`  ✓ ${customers.length} clientes`);

  // 4) Vendas (orders + items + tickets) — só em eventos publicados e com estoque
  const sellable = inserted.filter(
    (e) => e.status === "published" && e.ticketTypes.length > 0,
  );
  const soldByType: Record<string, number> = {};
  let ticketCount = 0;

  for (let i = 0; i < 28; i++) {
    const ev = pick(sellable);
    const tt = pick(ev.ticketTypes);
    const qty = randInt(1, 4);
    const customer = pick(customers);

    const subtotal = tt.price_cents * qty;
    const fee = Math.round(subtotal * PLATFORM_FEE_RATE);
    const createdAt = daysAgo(randInt(0, 30));

    const order = must(
      await db
        .from("orders")
        .insert({
          event_id: ev.id,
          customer_id: customer.id,
          buyer_email: customer.email,
          buyer_name: customer.name,
          buyer_cpf: fakeCpf(),
          status: "paid",
          subtotal_cents: subtotal,
          service_fee_cents: fee,
          total_cents: subtotal + fee,
          application_fee_cents: fee,
          stripe_checkout_session_id: `cs_seed_${faker.string.alphanumeric(12)}`,
          stripe_payment_intent_id: `pi_seed_${faker.string.alphanumeric(12)}`,
          paid_at: createdAt,
          created_at: createdAt,
        })
        .select("id")
        .single(),
      "order",
    );

    await db.from("order_items").insert({
      order_id: order.id,
      ticket_type_id: tt.id,
      quantity: qty,
      unit_price_cents: tt.price_cents,
    });

    const tickets = Array.from({ length: qty }).map(() => {
      const used = Math.random() < 0.12;
      return {
        order_id: order.id,
        event_id: ev.id,
        ticket_type_id: tt.id,
        attendee_name: faker.person.fullName(),
        attendee_email: faker.internet.email().toLowerCase(),
        attendee_document: fakeCpf(),
        status: used ? "used" : "valid",
        checked_in_at: used ? createdAt : null,
      };
    });
    await db.from("tickets").insert(tickets);

    soldByType[tt.id] = (soldByType[tt.id] ?? 0) + qty;
    ticketCount += qty;
  }

  // mantém quantity_sold consistente com as vendas geradas
  for (const [ticketTypeId, sold] of Object.entries(soldByType)) {
    await db.from("ticket_types").update({ quantity_sold: sold }).eq("id", ticketTypeId);
  }
  console.log(`  ✓ 28 pedidos pagos · ${ticketCount} ingressos`);

  console.log("\n✅ Seed concluído!");
  console.log("   Login de organizador (todos):");
  for (const o of ORGANIZERS) console.log(`     • ${o.email}`);
  console.log(`   Senha para todos: ${SEED_PASSWORD}\n`);
}

main().catch((err) => {
  console.error("\n✗ Erro no seed:", err);
  process.exit(1);
});
