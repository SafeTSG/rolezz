"use client";

import { useEffect } from "react";

const KEY = "rolezz:recent";
const MAX = 12;

/** Registra (silenciosamente) que o usuário viu este evento — em localStorage. */
export function RecordView({ eventId }: { eventId: string }) {
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      const arr: string[] = raw ? JSON.parse(raw) : [];
      const next = [eventId, ...arr.filter((x) => x !== eventId)].slice(0, MAX);
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // localStorage indisponível — ignora
    }
  }, [eventId]);

  return null;
}
