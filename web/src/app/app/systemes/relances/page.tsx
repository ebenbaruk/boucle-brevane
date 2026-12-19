"use client";

import { useEffect, useState } from "react";
import { Shell, Stat } from "../shell";

type Item = { facture: string; site: string; client: string; groupe: string | null; montant: number; retard: number; relances: number; niveau: string; message: string };
type Data = { config: { taux_recouvrement: number }; resultat: { factures: number; montant_ttc: number; jamais_relancees: number; montant_jamais_relance: number; tresorerie_attendue: number; par_niveau: { niveau: string; n: number; montant: number }[]; file: Item[] } };
const k = (v: number) => Math.round(v / 1000).toLocaleString("fr-FR") + " k€";

export default function Relances() {
  const [d, setD] = useState<Data | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const cfg = JSON.parse(localStorage.getItem("forge.sys.relances_factures") || "null");
    fetch("/api/systemes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "relances_factures", config: cfg?.config }) }).then((r) => r.json()).then(setD);
  }, []);
  const r = d?.resultat;
  return (
    <Shell titre="Relances automatiques" sous="Chaque facture échue est relancée au bon moment, avec le bon ton." briques={["Connecteurs Sage + EBP", "Score de priorité", "Moteur de relances", "Juge qualité"]}>
      {!r ? <p className="text-muted">Lecture de 41 000 factures…</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <Stat v={k(r.montant_ttc)} l={`échus sur ${r.factures.toLocaleString("fr-FR")} factures`} />
            <Stat v={r.jamais_relancees.toLocaleString("fr-FR")} l={`jamais relancées (${k(r.montant_jamais_relance)})`} />
            <Stat v={k(r.tresorerie_attendue)} l={`de trésorerie attendue (hypothèse ${Math.round((d!.config.taux_recouvrement || 0) * 100)} % encaissés)`} accent />
            <Stat v="0 h" l="de travail manuel pour la chargée de recouvrement" />
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {r.par_niveau.map((n) => (
              <div key={n.niveau} className="rounded-3xl border border-line bg-card p-5"><p className="text-[13px] text-muted">{n.niveau}</p><p className="mt-1 text-[22px] font-semibold">{n.n.toLocaleString("fr-FR")} <span className="text-[14px] font-normal text-muted">· {k(n.montant)}</span></p></div>
            ))}
          </div>
          <h2 className="mt-14 text-[28px] font-semibold tracking-tight">File de relance du jour</h2>
          <p className="text-[15px] text-muted">Classée par montant, retard et type de client. Brouillons prêts à partir.</p>
          <div className="mt-6 divide-y divide-line rounded-3xl border border-line bg-card">
            {r.file.slice(0, 25).map((i) => (
              <div key={i.facture} className="px-6 py-4">
                <button onClick={() => setOpen(open === i.facture ? null : i.facture)} className="flex w-full items-center gap-4 text-left">
                  <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-medium">{i.client}{i.groupe ? <span className="text-muted"> · {i.groupe}</span> : null}</p><p className="font-mono text-[12px] text-muted">{i.facture} · {i.site} · {i.retard} j de retard · {i.relances} relance{i.relances > 1 ? "s" : ""}</p></div>
                  <span className="rounded-full bg-[#f5f5f7] px-2.5 py-1 text-[12px]">{i.niveau}</span>
                  <span className="w-28 text-right font-mono text-[14px] tabular-nums">{i.montant.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} €</span>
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
