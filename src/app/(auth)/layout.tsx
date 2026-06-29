import Link from "next/link";
import { Ticket } from "lucide-react";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-secondary/40 px-4 py-12">
      <div className="pointer-events-none absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <Link
        href="/"
        className="relative mb-6 flex items-center gap-2.5 text-xl font-semibold"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-sm">
          <Ticket className="size-5" />
        </span>
        Rolezz
      </Link>

      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-soft">
        {children}
      </div>
    </div>
  );
}
