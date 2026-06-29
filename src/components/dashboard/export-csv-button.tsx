"use client";

import { Download } from "lucide-react";
import type { EventOrder } from "@/lib/queries/dashboard";

const STATUS_LABEL: Record<string, string> = {
  paid: "Pago",
  refunded: "Reembolsado",
};

/** Escapa uma célula para CSV (separador `;`, padrão Excel pt-BR). */
function cell(value: string | number): string {
  const s = String(value);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function ExportCsvButton({
  orders,
  filename,
}: {
  orders: EventOrder[];
  filename: string;
}) {
  function download() {
    const header = [
      "Nome",
      "E-mail",
      "CPF",
      "Ingressos",
      "Total (R$)",
      "Status",
      "Data",
    ];
    const rows = orders.map((o) => [
      cell(o.buyerName ?? ""),
      cell(o.buyerEmail),
      cell(o.buyerCpf ?? ""),
      cell(o.ticketsCount),
      cell((o.totalCents / 100).toFixed(2).replace(".", ",")),
      cell(STATUS_LABEL[o.status] ?? o.status),
      cell(new Date(o.createdAt).toLocaleString("pt-BR")),
    ]);
    const csv = [header, ...rows].map((r) => r.join(";")).join("\r\n");
    // BOM para o Excel reconhecer UTF-8 (acentos).
    const blob = new Blob(["﻿" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={orders.length === 0}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary disabled:opacity-50"
    >
      <Download className="size-4" />
      Exportar CSV
    </button>
  );
}
