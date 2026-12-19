"use client";

import type { FEvent } from "./factory";

/** Appelle une route qui renvoie du NDJSON et passe chaque événement à onEvent. */
export async function streamEvents(url: string, body: unknown, onEvent: (e: FEvent) => void, signal?: AbortSignal) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  if (!res.ok || !res.body) throw new Error(`Server error (${res.status})`);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() || "";
    for (const l of lines) if (l.trim()) onEvent(JSON.parse(l) as FEvent);
  }
}

export function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}

export const eur = (v: number) => (v < 0 ? "−€" : "€") + Math.abs(Math.round(v || 0)).toLocaleString("en-US");
