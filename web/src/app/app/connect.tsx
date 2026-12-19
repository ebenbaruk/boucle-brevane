"use client";

import { useState } from "react";
import { LOGO } from "@/components/pixel";

type Src = { id: string; nom: string; quoi: string; mono: string; c1: string; c2: string; key?: string };
const DOMAINS: Record<string, string> = {"sage": "sage.com", "ebp": "ebp.com", "sellsy": "sellsy.com", "aircall": "aircall.io", "outlook": "outlook.com", "teams": "teams.microsoft.com", "terrain": "", "papier": "", "excel": "microsoft.com/excel", "docs": "", "salesforce": "salesforce.com", "sap": "sap.com", "slack": "slack.com", "hubspot": "hubspot.com"};
const SOURCES: Src[] = [
  { id: "sage", nom: "Sage 100", quoi: "Factures Paris", mono: "S", c1: "#00d639", c2: "#00a82d", key: "sage" },
  { id: "ebp", nom: "EBP", quoi: "Clients et factures Lyon", mono: "E", c1: "#ff7a1a", c2: "#e0560b", key: "ebp" },
  { id: "sellsy", nom: "Sellsy", quoi: "CRM Paris et devis", mono: "Se", c1: "#3b82f6", c2: "#1d4ed8", key: "sellsy" },
  { id: "aircall", nom: "Aircall", quoi: "Appels entrants", mono: "A", c1: "#22c55e", c2: "#15803d", key: "aircall" },
  { id: "outlook", nom: "Outlook", quoi: "7 boîtes partagées", mono: "O", c1: "#0ea5e9", c2: "#0369a1", key: "outlook" },
  { id: "teams", nom: "Teams", quoi: "Dispatch et magasin", mono: "T", c1: "#6366f1", c2: "#4338ca", key: "teams" },
  { id: "terrain", nom: "App terrain", quoi: "Interventions Paris", mono: "At", c1: "#14b8a6", c2: "#0f766e", key: "terrain" },
  { id: "papier", nom: "Bons papier", quoi: "Interventions Lyon ressaisies", mono: "B", c1: "#a3a3a3", c2: "#525252", key: "papier" },
  { id: "excel", nom: "Excel", quoi: "Parc, planning, stock, contrats", mono: "X", c1: "#16a34a", c2: "#166534", key: "excel" },
  { id: "docs", nom: "Notes et entretiens", quoi: "28 documents internes", mono: "D", c1: "#f59e0b", c2: "#b45309", key: "docs" },
  { id: "salesforce", nom: "Salesforce", quoi: "Non utilisé par Brévane", mono: "Sf", c1: "#38bdf8", c2: "#0284c7" },
  { id: "sap", nom: "SAP", quoi: "Non utilisé par Brévane", mono: "SAP", c1: "#60a5fa", c2: "#1e40af" },
  { id: "slack", nom: "Slack", quoi: "Non utilisé par Brévane", mono: "Sl", c1: "#e879f9", c2: "#a21caf" },
  { id: "hubspot", nom: "HubSpot", quoi: "Non utilisé par Brévane", mono: "H", c1: "#fb923c", c2: "#c2410c" },
];

export function Connect({ onDone }: { onDone: (live: boolean) => void }) {
  const [state, setState] = useState<Record<string, number | "wait">>({});
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");

  async function go() {
    setPhase("run");
    const counts = (await fetch("/api/sources").then((r) => r.json()).catch(() => ({}))) as Record<string, number>;
    for (const s of SOURCES.filter((x) => x.key)) {
      setState((st) => ({ ...st, [s.id]: "wait" }));
      await new Promise((r) => setTimeout(r, 260));
      setState((st) => ({ ...st, [s.id]: counts[s.key!] || 0 }));
    }
    setPhase("done");
  }
  const total = Object.values(state).reduce<number>((a, v) => a + (typeof v === "number" ? v : 0), 0);

  return (
    <section className="pt-16 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Étape 1 · Connecter</p>
      <h1 className="mx-auto mt-4 max-w-3xl text-[44px] font-semibold leading-[1.03] tracking-[-0.035em] sm:text-[64px]">branchez bob sur toute l&apos;entreprise.</h1>
      <p className="mx-auto mt-5 max-w-lg text-[18px] text-muted">Il lit vos outils tels qu&apos;ils sont. Paris et Lyon, même s&apos;ils ne se parlent pas.</p>

      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {SOURCES.map((s) => {
          const v = state[s.id];
          const on = typeof v === "number";
          const off = !s.key;
          return (
            <div key={s.id} className={`rounded-2xl border bg-card p-4 text-left transition duration-500 ${on ? "border-ok/40 shadow-[0_10px_30px_rgba(26,143,60,0.10)]" : "border-line"} ${off ? "opacity-45" : ""}`}>
              <div className="flex items-center justify-between">
                {DOMAINS[s.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={LOGO(DOMAINS[s.id])} alt={s.nom} width={36} height={36} className="h-9 w-9 rounded-md" />
                ) : (
                  <div className="grid h-9 w-9 place-items-center text-[12px] font-bold text-white" style={{ background: `linear-gradient(135deg, ${s.c1}, ${s.c2})` }}>{s.mono}</div>
                )}
                {v === "wait" && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-line border-t-accent" />}
                {on && <span className="text-[13px] text-ok">✓</span>}
              </div>
              <p className="mt-3 text-[13px] font-semibold leading-tight">{s.nom}</p>
              <p className="mt-0.5 text-[11px] leading-tight text-muted">{on ? `${(v as number).toLocaleString("fr-FR")} lignes` : s.quoi}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col items-center gap-3">
        {phase === "idle" && <button onClick={go} className="rounded-full bg-fg px-7 py-3 text-[15px] font-medium text-white transition hover:opacity-85">Tout connecter</button>}
        {phase === "run" && <p className="text-[15px] text-muted">Connexion… {total.toLocaleString("fr-FR")} lignes lues</p>}
        {phase === "done" && (
          <>
            <p className="text-[17px] font-medium">{total.toLocaleString("fr-FR")} lignes · 10 sources · 2 sites réunis</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => onDone(true)} className="rounded-full bg-accent px-7 py-3 text-[15px] font-medium text-white transition hover:brightness-110">Analyser l&apos;entreprise</button>
              <button onClick={() => onDone(false)} className="rounded-full border border-line bg-card px-6 py-3 text-[15px] font-medium">Voir le dernier diagnostic</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
