"use client";

import { useEffect, useState } from "react";
import { Shell, Stat } from "../shell";

type Item = { facture: string; site: string; client: string; groupe: string | null; montant: number; retard: number; relances: number; niveau: string; message: string };
type Data = { config: { taux_recouvrement: number }; resultat: { factures: number; montant_ttc: number; jamais_relancees: number; montant_jamais_relance: number; tresorerie_attendue: number; par_niveau: { niveau: string; n: number; montant: number }[]; file: Item[] } };
const k = (v: number) => "€" + Math.round(v / 1000).toLocaleString("en-US") + "k";

export default function Relances() {
  const [d, setD] = useState<Data | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const cfg = JSON.parse(localStorage.getItem("bob.sys.relances_factures") || "null");
    fetch("/api/systemes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "relances_factures", config: cfg?.config }) }).then((r) => r.json()).then(setD);
  }, []);
  const r = d?.resultat;
  return (
    <Shell titre="Automated invoice follow-ups" sous="Every overdue invoice gets chased at the right time, in the right tone." briques={["Sage + EBP connectors", "Priority score", "Follow-up engine", "Quality judge"]}>
      {!r ? <p className="text-muted">Reading 41,000 invoices…</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat v={k(r.montant_ttc)} l={`overdue across ${r.factures.toLocaleString("en-US")} invoices`} />
            <Stat v={r.jamais_relancees.toLocaleString("en-US")} l={`never followed up (${k(r.montant_jamais_relance)})`} />
            <Stat v={k(r.tresorerie_attendue)} l={`in expected cash (assuming ${Math.round((d!.config.taux_recouvrement || 0) * 100)}% collected)`} accent />
            <Stat v="0 h" l="of manual work for the collections officer" />
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {r.par_niveau.map((n) => (
              <div key={n.niveau} className="rounded-3xl border border-line bg-card p-5"><p className="text-[13px] text-muted">{n.niveau}</p><p className="mt-1 text-[22px] font-semibold">{n.n.toLocaleString("en-US")} <span className="text-[14px] font-normal text-muted">· {k(n.montant)}</span></p></div>
            ))}
          </div>
          <h2 className="mt-14 text-[28px] font-semibold tracking-tight">Today&apos;s follow-up queue</h2>
          <p className="text-[15px] text-muted">Ranked by amount, days overdue and customer type. Drafts ready to send.</p>
          <div className="mt-6 divide-y divide-line rounded-3xl border border-line bg-card">
            {r.file.slice(0, 25).map((i) => (
              <div key={i.facture} className="px-6 py-4">
                <button onClick={() => setOpen(open === i.facture ? null : i.facture)} className="flex w-full items-center gap-4 text-left">
                  <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-medium">{i.client}{i.groupe ? <span className="text-muted"> · {i.groupe}</span> : null}</p><p className="font-mono text-[12px] text-muted">{i.facture} · {i.site} · {i.retard} days overdue · {i.relances} {i.relances === 1 ? "reminder" : "reminders"}</p></div>
                  <span className="rounded-full bg-[#f5f5f7] px-2.5 py-1 text-[12px]">{i.niveau}</span>
                  <span className="w-28 text-right font-mono text-[14px] tabular-nums">€{i.montant.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                </button>
                {open === i.facture && <p className="rise mt-3 rounded-2xl bg-[#f5f5f7] p-4 text-[14px]">{i.message}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </Shell>
  );
}
