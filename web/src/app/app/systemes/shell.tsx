"use client";

import type { ReactNode } from "react";

export function Shell({ titre, sous, briques, children }: { titre: string; sous: string; briques: string[]; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-6 sm:px-8">
      <a href="/app" className="text-[14px] text-accent">‹ Forge</a>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[12px] font-medium text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok pulse" />En production · construit par Forge</p>
          <h1 className="mt-2 text-[40px] font-semibold tracking-[-0.03em] sm:text-[52px]">{titre}</h1>
          <p className="mt-1 text-[17px] text-muted">{sous}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">{briques.map((b) => <span key={b} className="rounded-lg border border-line bg-card px-2.5 py-1 font-mono text-[11px] text-muted">▢ {b}</span>)}</div>
      </div>
      <div className="mt-10">{children}</div>
    </main>
  );
}

export function Stat({ v, l, accent }: { v: string; l: string; accent?: boolean }) {
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
      <p className={`text-[30px] font-semibold tracking-tight tabular-nums ${accent ? "text-accent" : ""}`}>{v}</p>
      <p className="mt-1 text-[13px] text-muted">{l}</p>
    </div>
  );
}
