"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Atualiza a rota periodicamente enquanto o pagamento (Pix) ainda não confirmou.
 * A página é `force-dynamic`, então cada refresh re-busca o pedido no servidor.
 */
export function PollRefresh({
  intervalMs = 4000,
  maxAttempts = 45,
}: {
  intervalMs?: number;
  maxAttempts?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    let attempts = 0;
    const id = setInterval(() => {
      attempts += 1;
      if (attempts > maxAttempts) {
        clearInterval(id);
        return;
      }
      router.refresh();
    }, intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs, maxAttempts]);

  return null;
}
