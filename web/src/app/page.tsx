"use client";

import { useEffect, useRef, useState } from "react";
import type { Automation, LoopEvent } from "@/lib/agent";

type Phase = "discovery" | "build" | "test" | "ship";
type FeedItem = { id: number; kind: string; label: string; detail?: string };

const PHASES: { id: Phase; label: string; sub: string }[] = [
  { id: "discovery", label: "Discovery", sub: "Trouve un problème" },
  { id: "build", label: "Build", sub: "Construit la solution" },
  { id: "test", label: "Test", sub: "La rejoue sur 2 ans" },
  { id: "ship", label: "Ship", sub: "La met en production" },
];
const GOAL = 1_000_000; // objectif du plan de sauvegarde
const STORE = "boucle.automations.v1";

const eur = (v: number) => Math.round(v).toLocaleString("fr-FR") + " €";

export default function Home() {
  const [autos, setAutos] = useState<Automation[]>([]);
  const [running, setRunning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<Phase | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cycle, setCycle] = useState(0);
  const runningRef = useRef(false);
  const autosRef = useRef<Automation[]>([]);
  const idRef = useRef(0);
  const feedEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "[]");
      if (Array.isArray(saved)) { setAutos(saved); autosRef.current = saved; }
    } catch {}
  }, []);
  useEffect(() => { feedEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [feed]);

  const total = autos.reduce((s, a) => s + (a.gain_annuel_eur || 0), 0);
  const lastMessages = autos.slice().reverse().flatMap((a) => (a.messages || []).slice(0, 3).map((m) => ({ ...m, from: a.nom }))).slice(0, 8);

  function push(item: Omit<FeedItem, "id">) {
    setFeed((f) => [...f.slice(-80), { ...item, id: ++idRef.current }]);
  }

  async function oneCycle() {
    setBusy(true); setError(null); setPhase("discovery");
    setCycle((c) => c + 1);
    push({ kind: "cycle", label: `Nouveau cycle` });
    let text = "";
    const flush = () => { if (text.trim()) push({ kind: "say", label: text.trim() }); text = ""; };
    try {
      const res = await fetch("/api/loop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ known: autosRef.current.map((a) => a.nom) }) });
      if (!res.body) throw new Error("Pas de réponse du serveur.");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop() || "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const e = JSON.parse(line) as LoopEvent;
          if (e.t === "text") text += e.delta;
          else { flush(); }
          if (e.t === "phase") setPhase(e.phase);
          if (e.t === "step") push({ kind: e.kind, label: e.label, detail: e.detail });
          if (e.t === "shipped") {
            const next = [...autosRef.current.filter((a) => a.nom !== e.automation.nom), e.automation];
            autosRef.current = next; setAutos(next);
            localStorage.setItem(STORE, JSON.stringify(next));
            push({ kind: "ship", label: `En production : ${e.automation.nom}` });
          }
          if (e.t === "error") { setError(e.message); }
        }
      }
      flush();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false); setPhase(null);
  }

  async function start() {
    if (runningRef.current) { runningRef.current = false; setRunning(false); return; }
    runningRef.current = true; setRunning(true);
    while (runningRef.current) {
      await oneCycle();
      if (!runningRef.current) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
    setRunning(false);
  }

  function reset() {
    if (busy) return;
    localStorage.removeItem(STORE); autosRef.current = []; setAutos([]); setFeed([]); setCycle(0);
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8">
      {/* Barre du haut */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-full bg-fg text-[13px] font-semibold text-white">↻</div>
          <span className="text-[17px] font-semibold tracking-tight">Boucle</span>
          <span className="hidden text-[13px] text-muted sm:inline">pour Brévane Froid &amp; Cuisine</span>
        </div>
        <div className="flex items-center gap-2 text-[13px] text-muted">
          <span className={`h-2 w-2 rounded-full ${running ? "bg-ok pulse" : "bg-line"}`} />
          {running ? "En marche" : "En pause"}
        </div>
      </header>

      {/* Héros */}
      <section className="mt-14 text-center">
        <p className="text-[15px] font-medium text-muted">L&apos;ingénieur IA qui fait grandir l&apos;entreprise, tout seul.</p>
        <h1 className="mt-3 text-[56px] font-semibold leading-none tracking-tight tabular-nums sm:text-[88px]">{eur(total)}</h1>
        <p className="mt-3 text-[17px] text-muted">
          récupérés par an · {autos.length} automatisme{autos.length > 1 ? "s" : ""} en production{cycle ? ` · cycle ${cycle}` : ""}
        </p>
        <div className="mx-auto mt-6 h-1.5 max-w-md overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${Math.min(100, (total / GOAL) * 100)}%` }} />
        </div>
        <p className="mt-2 text-[12px] text-muted">Objectif du plan de sauvegarde : {eur(GOAL)} par an, sans embaucher</p>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button onClick={start} className={`rounded-full px-7 py-3 text-[15px] font-medium text-white transition ${running ? "bg-fg" : "bg-accent hover:brightness-110"}`}>
            {running ? (busy ? "Arrêter après ce cycle" : "Arrêter") : autos.length ? "Relancer la boucle" : "Lancer la boucle"}
          </button>
          {!running && autos.length > 0 && (
            <button onClick={reset} className="rounded-full px-5 py-3 text-[15px] text-accent hover:underline">Repartir de zéro</button>
          )}
        </div>
      </section>

      {/* La boucle */}
      <section className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PHASES.map((p, i) => {
          const active = phase === p.id;
          return (
            <div key={p.id} className={`rounded-2xl border bg-card px-5 py-4 transition ${active ? "border-accent shadow-[0_8px_30px_rgba(0,113,227,0.12)]" : "border-line"}`}>
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${active ? "bg-accent pulse" : "bg-line"}`} />
                <span className="text-[12px] font-medium text-muted">0{i + 1}</span>
              </div>
              <p className="mt-2 text-[17px] font-semibold tracking-tight">{p.label}</p>
              <p className="text-[13px] text-muted">{p.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Agent + terrain */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="rounded-3xl border border-line bg-card p-6">
          <h2 className="text-[17px] font-semibold tracking-tight">Ce que fait l&apos;agent</h2>
          <p className="text-[13px] text-muted">En direct, sur les 20 fichiers de Brévane (Paris et Lyon réunis).</p>
          <div className="mt-4 max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
            {feed.length === 0 && (
              <p className="py-10 text-center text-[15px] text-muted">Appuie sur « Lancer la boucle ». L&apos;agent va fouiller les données, trouver un problème qui coûte de l&apos;argent, construire la solution, la tester sur 2 ans d&apos;historique et la mettre en production.</p>
            )}
            {feed.map((f) => <FeedRow key={f.id} f={f} />)}
            {busy && <p className="text-[13px] text-muted">…</p>}
            <div ref={feedEnd} />
          </div>
          {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">Erreur : {error}</p>}
        </div>

        {/* Téléphone */}
        <div className="mx-auto w-full max-w-[340px]">
          <div className="rounded-[44px] border border-line bg-fg p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
            <div className="flex h-[560px] flex-col overflow-hidden rounded-[36px] bg-[#f2f2f7]">
              <div className="border-b border-line bg-white/80 px-5 pb-3 pt-5 text-center">
                <p className="text-[13px] font-semibold">Brévane · Terrain</p>
                <p className="text-[11px] text-muted">Ce que reçoivent les équipes et les clients</p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
                {lastMessages.length === 0 && <p className="pt-16 text-center text-[13px] text-muted">Les messages envoyés par les automatismes arriveront ici.</p>}
                {lastMessages.map((m, i) => (
                  <div key={i} className="rise">
                    <p className="mb-1 px-2 text-[11px] text-muted">À : {m.a}</p>
                    <div className="max-w-[92%] rounded-[18px] rounded-bl-md bg-white px-3.5 py-2.5 text-[14px] leading-snug shadow-sm">{m.texte}</div>
                    <p className="mt-1 px-2 text-[10px] text-muted">{m.from}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* En production */}
      <section className="mt-14">
        <h2 className="text-[28px] font-semibold tracking-tight">En production</h2>
        <p className="text-[15px] text-muted">Chaque automatisme a été construit, testé sur l&apos;historique et déployé par l&apos;agent.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {autos.length === 0 && <p className="text-[15px] text-muted">Rien encore.</p>}
          {autos.slice().reverse().map((a) => <AutoCard key={a.nom} a={a} />)}
        </div>
      </section>

      <footer className="mt-20 text-center text-[12px] text-muted">
        Données 100 % fictives fournies par Kaoly. Chaque chiffre vient d&apos;une requête SQL exécutée par l&apos;agent sur ces données.
      </footer>
    </main>
  );
}

function FeedRow({ f }: { f: FeedItem }) {
  const [open, setOpen] = useState(false);
  if (f.kind === "cycle") return <div className="rise flex items-center gap-3 pt-2 text-[12px] font-medium uppercase tracking-wide text-muted"><span className="h-px flex-1 bg-line" />{f.label}<span className="h-px flex-1 bg-line" /></div>;
  if (f.kind === "say") return <p className="rise text-[15px] leading-relaxed">{f.label}</p>;
  const icon = { sql: "⌕", doc: "❐", build: "⚒", test: "✓", ship: "↗" }[f.kind] || "•";
  const strong = f.kind === "ship" || f.kind === "test";
  return (
    <div className="rise">
      <button onClick={() => f.detail && setOpen(!open)} className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] ${strong ? "bg-[#f0f7ff] text-fg" : "bg-[#f5f5f7] text-muted"}`}>
        <span className="mt-px w-4 text-center">{icon}</span>
        <span className="flex-1">{f.label}</span>
        {f.detail && <span className="text-[11px] text-accent">{open ? "masquer" : "SQL"}</span>}
      </button>
      {open && f.detail && <pre className="mt-1 overflow-x-auto rounded-xl bg-[#1d1d1f] p-3 font-mono text-[11px] leading-relaxed text-[#e8e8ed]">{f.detail}</pre>}
    </div>
  );
}

function AutoCard({ a }: { a: Automation }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="rise rounded-3xl border border-line bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-[19px] font-semibold leading-tight tracking-tight">{a.nom}</h3>
        <span className="shrink-0 rounded-full bg-[#e9f6ee] px-2.5 py-1 text-[12px] font-medium text-ok">En production</span>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed">{a.probleme}</p>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">{a.preuve}</p>
      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
        <Stat label="Gain estimé / an" value={eur(a.gain_annuel_eur || 0)} strong />
        <Stat label="Cas sur 2 ans" value={(a.test?.cas ?? 0).toLocaleString("fr-FR")} />
        <Stat label="Ouverts aujourd'hui" value={(a.cas_ouverts ?? 0).toLocaleString("fr-FR")} />
      </div>
      {a.calcul_gain && <p className="mt-3 text-[12px] text-muted">Calcul : {a.calcul_gain}</p>}
      <button onClick={() => setOpen(!open)} className="mt-3 text-[13px] text-accent hover:underline">{open ? "Masquer le détail" : "Voir comment il marche"}</button>
      {open && (
        <div className="mt-3 space-y-3 text-[12px]">
          <p className="text-muted">Envoie un message à : {a.destinataire}</p>
          <p className="rounded-xl bg-[#f5f5f7] p-3">{a.message_modele}</p>
          <p className="font-medium">Détection</p>
          <pre className="overflow-x-auto rounded-xl bg-[#1d1d1f] p-3 font-mono text-[11px] text-[#e8e8ed]">{a.sql_detection}</pre>
          {a.sql_actuel && (<><p className="font-medium">Cas ouverts</p><pre className="overflow-x-auto rounded-xl bg-[#1d1d1f] p-3 font-mono text-[11px] text-[#e8e8ed]">{a.sql_actuel}</pre></>)}
        </div>
      )}
    </article>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <p className={`tabular-nums ${strong ? "text-[20px] font-semibold text-fg" : "text-[17px] font-medium"}`}>{value}</p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}
