import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "Rolezz — Descubra eventos e compre ingressos",
  description:
    "Descubra festas e eventos universitários, compre ingressos em segundos e gerencie suas vendas.",
  openGraph: {
    title: "Rolezz — ingressos pro seu rolê",
    description:
      "Descubra festas e eventos universitários e garanta seu ingresso em segundos.",
    type: "website",
    locale: "pt_BR",
  },
};

// Aplica o tema salvo (ou a preferência do sistema) antes da pintura, evitando flash.
const themeScript = `(function(){try{var t=localStorage.getItem('rolezz:theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
