"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Check, Loader2, ScanLine, X } from "lucide-react";
import { checkInTicket } from "@/app/(organizer)/dashboard/actions";
import type { CheckInResult } from "@/types/checkin";

const STYLES: Record<CheckInResult["status"], string> = {
  ok: "border-green-200 bg-green-50 text-green-800",
  already: "border-amber-200 bg-amber-50 text-amber-800",
  cancelled: "border-destructive/30 bg-destructive/10 text-destructive",
  notfound: "border-destructive/30 bg-destructive/10 text-destructive",
  invalid: "border-destructive/30 bg-destructive/10 text-destructive",
};

type Detector = {
  detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]>;
};

export function CheckinScanner({
  eventId,
  initialCheckedIn,
  total,
}: {
  eventId: string;
  initialCheckedIn: number;
  total: number;
}) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkedIn, setCheckedIn] = useState(initialCheckedIn);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastRef = useRef<{ code: string; at: number }>({ code: "", at: 0 });

  async function submit(value: string) {
    const v = value.trim();
    if (!v || loading) return;

    const now = Date.now();
    if (v === lastRef.current.code && now - lastRef.current.at < 4000) return;
    lastRef.current = { code: v, at: now };

    setLoading(true);
    try {
      const res = await checkInTicket(eventId, v);
      setResult(res);
      if (res.status === "ok") setCheckedIn((c) => c + 1);
    } catch {
      setResult({ status: "invalid", message: "Erro ao validar o ingresso." });
    } finally {
      setLoading(false);
      setCode("");
    }
  }

  useEffect(() => {
    if (!cameraOn) return;

    const Ctor = (
      window as unknown as {
        BarcodeDetector?: new (o: { formats: string[] }) => Detector;
      }
    ).BarcodeDetector;

    if (!Ctor) {
      setCameraError(
        "Leitura por câmera não é suportada neste navegador. Use a entrada manual.",
      );
      setCameraOn(false);
      return;
    }

    const detector = new Ctor({ formats: ["qr_code"] });
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (cancelled) return;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        timer = setInterval(async () => {
          if (!videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes[0]?.rawValue) await submit(codes[0].rawValue);
          } catch {
            // frame sem leitura — ignora
          }
        }, 400);
      } catch {
        setCameraError("Não foi possível acessar a câmera.");
        setCameraOn(false);
      }
    })();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraOn]);

  const pct = total ? Math.min(100, Math.round((checkedIn / total) * 100)) : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Check-ins</p>
          <p className="text-sm font-semibold tabular-nums">
            {checkedIn} / {total}
          </p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {cameraOn && (
        <div className="overflow-hidden rounded-2xl border border-border bg-black shadow-card">
          <video
            ref={videoRef}
            playsInline
            muted
            className="aspect-square w-full object-cover"
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setCameraError(null);
          setCameraOn((v) => !v);
        }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 font-medium transition-colors hover:bg-secondary"
      >
        <Camera className="size-4" />
        {cameraOn ? "Parar câmera" : "Ler QR pela câmera"}
      </button>
      {cameraError && <p className="text-sm text-destructive">{cameraError}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(code);
        }}
        className="flex gap-2"
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Ou digite o código do ingresso"
          className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ScanLine className="size-4" />
          )}
          Validar
        </button>
      </form>

      {result && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${STYLES[result.status]}`}
        >
          <span className="mt-0.5">
            {result.status === "ok" ? (
              <Check className="size-6" />
            ) : result.status === "already" ? (
              <ScanLine className="size-6" />
            ) : (
              <X className="size-6" />
            )}
          </span>
          <div>
            <p className="font-semibold">{result.message}</p>
            {result.attendeeName && (
              <p className="text-sm">
                {result.attendeeName}
                {result.ticketName ? ` · ${result.ticketName}` : ""}
              </p>
            )}
            {result.document && (
              <p className="text-xs opacity-80">CPF: {result.document}</p>
            )}
            {result.status === "already" && result.checkedInAt && (
              <p className="text-xs opacity-80">
                Entrada anterior:{" "}
                {new Date(result.checkedInAt).toLocaleString("pt-BR")}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
