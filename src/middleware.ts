import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Content-Security-Policy.
 * - `'unsafe-inline'` em script/style é necessário (scripts de hidratação do
 *   Next, estilos inline do Tailwind/Next e o script de tema no layout). Como
 *   não há sink de XSS com dado do usuário (React escapa tudo), o ganho do
 *   nonce é marginal aqui — evolução futura.
 * - O resto é estrito: default-src self, sem objetos, sem ser embutido em iframe.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  // QR codes são data: URLs; capas vêm do Supabase/picsum/unsplash
  "img-src 'self' data: blob: https://*.supabase.co https://picsum.photos https://images.unsplash.com",
  "font-src 'self' data:",
  // chamadas do client do Supabase (auth/storage) + realtime (wss)
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy": CSP,
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  // câmera liberada pro check-in (leitura de QR); demais bloqueados
  "Permissions-Policy": "camera=(self), microphone=(), geolocation=(), payment=()",
};

export async function middleware(request: NextRequest) {
  const response = await updateSession(request);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  matcher: [
    /*
     * Roda em tudo, exceto assets estáticos e imagens.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
