"use client";

import { useEffect, useState } from "react";
import { Shell, Stat } from "../shell";

type Line = { ref: string; libelle: string; proba: number; en_camion: number; a_charger: number; source: string; certain: boolean };
type Data = {
  config: { top_k: number; seuil_proba: number; budget_eur: number; date_coupure: string };
  backtest: { revisites_testees: number; evitees: number; taux_modele: number; taux_kit_2019: number; evitees_par_an: number; gain_annuel_eur: number };
  plan: { visites: number; techniciens: number; lignes: number; depuis_magasin: number; a_commander: number; achats_eur: number; par_technicien: { technicien: string; nom: string; lignes: Line[] }[] };
};
const pct = (v: number) => Math.round(v * 100) + "%";

export default function Kit() {
  const [d, setD] = useState<Data | null>(null);
  const [sel, setSel] = useState(0);
  useEffect(() => {
    const cfg = JSON.parse(localStorage.getItem("bob.sys.kit_camion_predictif") || "null");
    fetch("/api/systemes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "kit_camion_predictif", config: cfg?.config }) }).then((r) => r.json()).then(setD);
  }, []);
  return (
    <Shell titre="Predictive van kit" sous="Every morning, the right part in the right van." briques={["ERP connector", "Demand forecast", "Stock optimizer", "Historical test bench"]}>
      {!d ? <p className="text-muted">Crunching 54,000 service calls…</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat v={pct(d.backtest.taux_modele)} l={`of repeat-visit parts predicted (2019 kit: ${pct(d.backtest.taux_kit_2019)})`} accent />
            <Stat v={d.backtest.evitees_par_an.toLocaleString("en-US")} l="avoidable repeat visits per year" />
            <Stat v={"€" + Math.round(d.backtest.gain_annuel_eur / 1000).toLocaleString("en-US") + "k"} l="per year (trips saved + time freed)" />
            <Stat v={"€" + d.plan.achats_eur.toLocaleString("en-US")} l={`in purchases this week, within the €${d.config.budget_eur.toLocaleString("en-US")} cap`} />
          </div>
          <div className="mt-6 rounded-3xl border border-line bg-card p-6">
            <p className="text-[13px] text-muted">Backtest on history: model trained on data before {new Date(d.config.date_coupure).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, replayed on the {d.backtest.revisites_testees.toLocaleString("en-US")} repeat visits that followed. Parameters chosen by BOB: top {d.config.top_k} parts per brand and machine type, {pct(d.config.seuil_proba)} threshold.</p>
            <div className="mt-4 space-y-2">
              {[["BOB model", d.backtest.taux_modele, "bg-accent"], ["2019 van kit", d.backtest.taux_kit_2019, "bg-line"]].map(([l, v, c]) => (
                <div key={l as string} className="grid grid-cols-[140px_1fr_50px] items-center gap-3 text-[13px]"><p>{l as string}</p><div className="h-6 rounded-md bg-[#f2f2f5]"><div className={`h-6 rounded-md ${c}`} style={{ width: `${(v as number) * 100}%` }} /></div><p className="text-right font-mono">{pct(v as number)}</p></div>
              ))}
            </div>
          </div>
          <h2 className="mt-14 text-[28px] font-semibold tracking-tight">This week&apos;s van loading</h2>
          <p className="text-[15px] text-muted">{d.plan.visites} visits · {d.plan.techniciens} technicians · {d.plan.depuis_magasin} parts to pick up at the warehouse · {d.plan.a_commander} to order</p>
          <div className="mt-6 grid gap-4 lg:grid-cols-[260px_1fr]">
            <div className="max-h-[520px] space-y-1 overflow-y-auto rounded-3xl border border-line bg-card p-2">
              {d.plan.par_technicien.map((t, i) => (
                <button key={t.technicien} onClick={() => setSel(i)} className={`flex w-full justify-between rounded-2xl px-4 py-2.5 text-left text-[14px] ${sel === i ? "bg-fg text-white" : "hover:bg-[#f5f5f7]"}`}><span>{t.nom}</span><span className="opacity-60">{t.lignes.length}</span></button>
              ))}
            </div>
            <div className="divide-y divide-line rounded-3xl border border-line bg-card">
              {d.plan.par_technicien[sel]?.lignes.map((l) => (
                <div key={l.ref} className="flex items-center gap-4 px-6 py-4">
                  <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-medium">{l.libelle}</p><p className="font-mono text-[12px] text-muted">{l.ref} · in van: {l.en_camion}</p></div>
                  <span className={`rounded-full px-2.5 py-1 text-[12px] ${l.certain ? "bg-[#fff4e5] text-[#b25e00]" : "bg-[#f0f7ff] text-accent"}`}>{l.certain ? "Expected" : `Probability ${pct(l.proba)}`}</span>
                  <span className="w-32 text-right text-[13px] text-muted">{l.source}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
