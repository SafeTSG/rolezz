/** Resultado da validação de um ingresso no check-in. */
export type CheckInResult = {
  status: "ok" | "already" | "invalid" | "notfound" | "cancelled";
  message: string;
  attendeeName?: string | null;
  ticketName?: string | null;
  document?: string | null;
  checkedInAt?: string | null;
};
