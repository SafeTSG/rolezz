/** Dados de um evento exibidos na vitrine (listagem/cards). */
export type EventListItem = {
  id: string;
  title: string;
  slug: string;
  category: string;
  coverImageUrl: string | null;
  city: string | null;
  state: string | null;
  venueName: string | null;
  startsAt: string;
  organizerName: string | null;
  /** Menor preço entre os lotes disponíveis (em centavos). null = sem lotes. */
  minPriceCents: number | null;
  isSoldOut: boolean;
};

/** Lote de ingresso ofertado na página de detalhe. */
export type TicketTypeOption = {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  remaining: number;
  maxPerOrder: number;
  status: string;
  salesStartAt: string | null;
  salesEndAt: string | null;
};

/** Evento completo para a página de detalhe + checkout. */
export type EventDetail = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string;
  coverImageUrl: string | null;
  venueName: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  isOnline: boolean;
  startsAt: string;
  endsAt: string | null;
  soldCount: number;
  organizer: {
    name: string;
    slug: string;
    description: string | null;
    logoUrl: string | null;
  } | null;
  ticketTypes: TicketTypeOption[];
};
