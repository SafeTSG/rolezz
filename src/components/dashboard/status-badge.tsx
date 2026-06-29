const MAP: Record<string, { label: string; cls: string }> = {
  draft: { label: "Rascunho", cls: "bg-secondary text-muted-foreground" },
  published: { label: "Publicado", cls: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelado", cls: "bg-destructive/10 text-destructive" },
  finished: { label: "Encerrado", cls: "bg-secondary text-muted-foreground" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = MAP[status] ?? MAP.draft;
  return (
    <span
      className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.cls}`}
    >
      {s.label}
    </span>
  );
}
