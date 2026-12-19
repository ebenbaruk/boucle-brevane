"use client";

import { useState } from "react";
import { LOGO } from "@/components/pixel";

type Src = { id: string; nom: string; quoi: string; mono: string; c1: string; c2: string; key?: string };
const DOMAINS: Record<string, string> = {"sage": "sage.com", "ebp": "ebp.com", "sellsy": "sellsy.com", "aircall": "aircall.io", "outlook": "outlook.com", "teams": "teams.microsoft.com", "terrain": "", "papier": "", "excel": "microsoft.com/excel", "docs": "", "salesforce": "salesforce.com", "sap": "sap.com", "slack": "slack.com", "hubspot": "hubspot.com"};
const SOURCES: Src[] = [
  { id: "sage", nom: "Sage 100", quoi: "Paris invoices", mono: "S", c1: "#00d639", c2: "#00a82d", key: "sage" },
  { id: "ebp", nom: "EBP", quoi: "Lyon customers and invoices", mono: "E", c1: "#ff7a1a", c2: "#e0560b", key: "ebp" },
  { id: "sellsy", nom: "Sellsy", quoi: "Paris CRM and quotes", mono: "Se", c1: "#3b82f6", c2: "#1d4ed8", key: "sellsy" },
  { id: "aircall", nom: "Aircall", quoi: "Inbound calls", mono: "A", c1: "#22c55e", c2: "#15803d", key: "aircall" },
  { id: "outlook", nom: "Outlook", quoi: "7 shared inboxes", mono: "O", c1: "#0ea5e9", c2: "#0369a1", key: "outlook" },
  { id: "teams", nom: "Teams", quoi: "Dispatch and warehouse", mono: "T", c1: "#6366f1", c2: "#4338ca", key: "teams" },
  { id: "terrain", nom: "Field app", quoi: "Paris service calls", mono: "At", c1: "#14b8a6", c2: "#0f766e", key: "terrain" },
  { id: "papier", nom: "Paper job sheets", quoi: "Lyon service calls, retyped", mono: "B", c1: "#a3a3a3", c2: "#525252", key: "papier" },
  { id: "excel", nom: "Excel", quoi: "Fleet, schedule, stock, contracts", mono: "X", c1: "#16a34a", c2: "#166534", key: "excel" },
  { id: "docs", nom: "Notes and interviews", quoi: "28 internal documents", mono: "D", c1: "#f59e0b", c2: "#b45309", key: "docs" },
  { id: "salesforce", nom: "Salesforce", quoi: "Not used by Brévane", mono: "Sf", c1: "#38bdf8", c2: "#0284c7" },
  { id: "sap", nom: "SAP", quoi: "Not used by Brévane", mono: "SAP", c1: "#60a5fa", c2: "#1e40af" },
  { id: "slack", nom: "Slack", quoi: "Not used by Brévane", mono: "Sl", c1: "#e879f9", c2: "#a21caf" },
  { id: "hubspot", nom: "HubSpot", quoi: "Not used by Brévane", mono: "H", c1: "#fb923c", c2: "#c2410c" },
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
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Step 1 · Connect</p>
      <h1 className="mx-auto mt-4 max-w-3xl text-[44px] font-semibold leading-[1.03] tracking-[-0.035em] sm:text-[64px]">plug bob into your whole company.</h1>
      <p className="mx-auto mt-5 max-w-lg text-[18px] text-muted">bob reads your tools exactly as they are. Paris and Lyon, even though they don&apos;t talk to each other.</p>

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
              <p className="mt-0.5 text-[11px] leading-tight text-muted">{on ? `${(v as number).toLocaleString("en-US")} rows` : s.quoi}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col items-center gap-3">
        {phase === "idle" && <button onClick={go} className="rounded-full bg-fg px-7 py-3 text-[15px] font-medium text-white transition hover:opacity-85">Connect everything</button>}
        {phase === "run" && <p className="text-[15px] text-muted">Connecting… {total.toLocaleString("en-US")} rows read</p>}
        {phase === "done" && (
          <>
            <p className="text-[17px] font-medium">{total.toLocaleString("en-US")} rows · 10 sources · 2 sites unified</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => onDone(true)} className="rounded-full bg-accent px-7 py-3 text-[15px] font-medium text-white transition hover:brightness-110">Analyze the company</button>
              <button onClick={() => onDone(false)} className="rounded-full border border-line bg-card px-6 py-3 text-[15px] font-medium">See the latest diagnosis</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
