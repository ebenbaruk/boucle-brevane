"use client";

import { useEffect, useRef, useState } from "react";
import { Bob } from "@/components/pixel";

type Tech = { matricule: string; nom: string; site: string; visites: number };
type Visit = Record<string, string | null>;
type Result = {
  erreur?: string;
  rapport?: { client: string; diagnostic: string; travaux: string; pieces: { ref: string; quantite: number }[]; duree_min: number; resultat: string; suite: string };
  recu?: { client: string; site: string; contrat: string | null; lignes: { libelle: string; montant: number; note?: string }[]; total_ht: number; tva: number; total_ttc: number; garanties: { ref: string; marque: string; avoir: number }[] };
};
type Rec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> & { length: number } }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

const eur = (v: number) => "€" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const EXEMPLE = "Je sors de chez Snack Burger Station, la vitrine Frigonord. Le régulateur était HS, je l'ai changé, une heure et quart, ça refroidit, c'est réglé.";

export default function Terrain() {
  const [techs, setTechs] = useState<Tech[]>([]);
  const [me, setMe] = useState("E085");
  const [visits, setVisits] = useState<Visit[]>([]);
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const recRef = useRef<Rec | null>(null);

  useEffect(() => { fetch("/api/techniciens").then((r) => r.json()).then(setTechs).catch(() => {}); }, []);
  // Demo: /terrain?say=... sends that dictation on load (as if the technician had spoken it).
  useEffect(() => {
    const say = new URLSearchParams(window.location.search).get("say");
    if (say) setTimeout(() => { setText(say); send(say); }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { fetch(`/api/terrain?m=${me}`).then((r) => r.json()).then(setVisits).catch(() => {}); }, [me]);

  async function send(t: string) {
    if (!t.trim()) return;
    setBusy(true); setRes(null);
    try {
      const r = await fetch("/api/terrain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ matricule: me, transcript: t }) });
      setRes(await r.json());
    } catch (e) { setRes({ erreur: (e as Error).message }); }
    setBusy(false);
  }

  function mic() {
    if (listening) { recRef.current?.stop(); return; }
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!C) { setText(EXEMPLE); return; }
    const r = new C(); r.lang = "fr-FR"; r.interimResults = true; r.continuous = true;
    let final = "";
    r.onresult = (e) => { final = Array.from({ length: e.results.length }, (_, i) => e.results[i][0].transcript).join(" "); setText(final); };
    r.onend = () => { setListening(false); if (final.trim()) send(final); };
    r.onerror = () => setListening(false);
    recRef.current = r; setText(""); setRes(null); setListening(true); r.start();
  }

  const today = visits.filter((v) => v.date_prevue === "2026-12-01");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col bg-bg px-5 pb-10 pt-6">
      <div className="flex items-center justify-between">
        <a href="/app" className="text-[14px] text-accent">‹ BOB</a>
        <p className="flex items-center gap-2 font-pixel text-[15px] font-bold"><Bob scale={2} /> bob · field</p>
        <span className="w-12" />
      </div>
      <select value={me} onChange={(e) => setMe(e.target.value)} className="mt-4 w-full rounded-2xl border border-line bg-white px-4 py-3 text-[15px]">
        {techs.map((t) => <option key={t.matricule} value={t.matricule}>{t.nom} · {t.matricule} · {t.site}</option>)}
      </select>

      <div className="mt-4 rounded-2xl bg-white p-4">
        <p className="text-[12px] font-medium uppercase tracking-wide text-muted">Today · {today.length} {today.length === 1 ? "visit" : "visits"}</p>
        {today.slice(0, 4).map((v) => (
          <p key={v.planif_id} className="mt-2 text-[14px]"><span className="font-mono text-[12px] text-muted">{v.creneau?.slice(0, 5)}</span> {v.client_nom} <span className="text-muted">· {v.machine}</span></p>
        ))}
        {today.length === 0 && <p className="mt-2 text-[14px] text-muted">No visits today.</p>}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-10">
        <button onClick={mic} disabled={busy} aria-label="Dictate the report" className={`grid h-40 w-40 place-items-center rounded-full text-[56px] text-white shadow-[0_20px_60px_rgba(0,0,0,0.18)] transition active:scale-95 disabled:opacity-40 ${listening ? "bg-red-500 pulse" : "bg-fg"}`}>{listening ? "■" : "🎙"}</button>
        <p className="mt-5 text-[17px] font-medium">{busy ? "Writing the report…" : listening ? "I'm listening" : "Tap and tell"}</p>
        <p className="mt-1 text-[13px] text-muted">Customer, machine, what you did</p>
        <p className="mt-1 text-[12px] text-muted">Speak French, bob writes the report.</p>
        {text && <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-[14px] italic text-muted">“{text}”</p>}
        {!listening && !busy && !res && (
          <button onClick={() => { setText(EXEMPLE); send(EXEMPLE); }} className="mt-4 text-[13px] text-accent">Try an example</button>
        )}
      </div>

      {res?.erreur && <p className="rounded-2xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{res.erreur}</p>}
      {res?.rapport && res.recu && (
        <div className="rise space-y-3">
          <div className="rounded-2xl bg-white p-5">
            <div className="flex items-center justify-between"><p className="text-[12px] font-medium uppercase tracking-wide text-muted">Report</p><span className="rounded-full bg-[#e9f6ee] px-2.5 py-0.5 text-[12px] font-medium text-ok">{res.rapport.resultat === "resolu" ? "Resolved" : res.rapport.resultat === "piece_a_commander" ? "Part to order" : "Unresolved"}</span></div>
            <p className="mt-2 text-[17px] font-semibold">{res.rapport.client}</p>
            <p className="mt-2 text-[14px]">{res.rapport.diagnostic}</p>
            <p className="mt-1 text-[14px] text-muted">{res.rapport.travaux}</p>
            {res.rapport.suite && <p className="mt-2 text-[13px] text-muted">→ {res.rapport.suite}</p>}
          </div>
          <div className="rounded-2xl bg-white p-5">
            <p className="text-[12px] font-medium uppercase tracking-wide text-muted">Receipt · {res.recu.contrat ? `contract ${res.recu.contrat}` : "no contract"} · {res.recu.site} rates</p>
            <div className="mt-3 space-y-2">
              {res.recu.lignes.map((l, i) => (
                <div key={i} className="flex items-start justify-between gap-3 text-[14px]"><div><p>{l.libelle}</p>{l.note && <p className="text-[12px] text-ok">{l.note}</p>}</div><p className="shrink-0 whitespace-nowrap font-mono tabular-nums">{eur(l.montant)}</p></div>
              ))}
            </div>
            <div className="mt-4 space-y-1 border-t border-line pt-3 text-[14px]">
              <div className="flex justify-between text-muted"><p>Total excl. VAT</p><p className="font-mono">{eur(res.recu.total_ht)}</p></div>
              <div className="flex justify-between text-muted"><p>VAT 20%</p><p className="font-mono">{eur(res.recu.tva)}</p></div>
              <div className="flex justify-between text-[17px] font-semibold"><p>Total incl. VAT</p><p className="font-mono">{eur(res.recu.total_ttc)}</p></div>
            </div>
          </div>
          {res.recu.garanties.length > 0 && (
            <div className="rounded-2xl border border-[#cfe8d8] bg-[#f1faf4] p-4 text-[14px]">
              <p className="font-semibold text-ok">Manufacturer warranty to claim</p>
              {res.recu.garanties.map((g) => <p key={g.ref} className="mt-1">{g.ref} · {g.marque} · expected credit {eur(g.avoir)}</p>)}
            </div>
          )}
          <p className="text-center text-[12px] text-muted">Report and receipt ready: same-day invoicing instead of 15 days.</p>
        </div>
      )}
    </main>
  );
}
