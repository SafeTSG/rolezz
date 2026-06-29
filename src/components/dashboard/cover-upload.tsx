"use client";

import { useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "event-covers";
const MAX_MB = 5;
// Allowlist de imagens rasterizadas (SVG fica de fora — vetor de XSS).
const ALLOWED_IMAGE: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function CoverUpload({
  name = "coverImageUrl",
  defaultUrl,
  aspect = "video",
}: {
  name?: string;
  defaultUrl?: string;
  aspect?: "video" | "square";
}) {
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ratio = aspect === "square" ? "aspect-square" : "aspect-video";

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const ext = ALLOWED_IMAGE[file.type];
    if (!ext) {
      setError("Use uma imagem PNG, JPG, WEBP ou GIF.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Imagem muito grande (máx. ${MAX_MB}MB).`);
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Sessão expirada — faça login novamente.");
        return;
      }

      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });
      if (upErr) {
        setError("Falha no upload. Tente novamente.");
        return;
      }

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      setUrl(data.publicUrl);
    } catch {
      setError("Erro inesperado no upload.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />

      {url ? (
        <div className="relative w-full overflow-hidden rounded-xl border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Imagem" className={`${ratio} w-full object-cover`} />
          <button
            type="button"
            onClick={() => setUrl("")}
            aria-label="Remover imagem"
            className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg bg-background/90 text-foreground transition-colors hover:bg-background"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <label
          className={`flex ${ratio} w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/30 text-muted-foreground transition-colors hover:bg-secondary`}
        >
          {uploading ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <ImagePlus className="size-6" />
          )}
          <span className="text-sm">
            {uploading ? "Enviando…" : "Enviar imagem"}
          </span>
          <span className="text-xs">PNG ou JPG, até {MAX_MB}MB</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFile}
            disabled={uploading}
          />
        </label>
      )}

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
