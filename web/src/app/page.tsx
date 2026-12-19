"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentSpec, Opportunity, FEvent, TestCase, Action } from "@/lib/factory";
import { streamEvents, load, save, eur } from "@/lib/client";
import seed from "@/data/seed-agents.json";
import { AgentConsole } from "./console";

type Tab = "usine" | "equipe" | "journal";
type Feed = { id: number; kind: string; label: string; detail?: string };
type Stage = "discovery" | "validation" | "build" | "test" | "ship";
export type JournalItem = { at: string; agent: string; action: Action };

const STAGES: { id: Stage; label: string; sub: string }[] = [
  { id: "discovery", label: "Discovery", sub: "Comprend l'entreprise" },
  { id: "validation", label: "Validation", sub: "Un humain choisit" },
  { id: "build", label: "Build", sub: "Construit l'agent" },
  { id: "test", label: "Test", sub: "Sur de vrais cas" },
  { id: "ship", label: "Ship", sub: "L'agent prend son poste" },
];
const K = { opp: "fde.opps.v2", agents: "fde.agents.v2", journal: "fde.journal.v2" };
const SEED = seed as unknown as AgentSpec[];

export default function Home() {
  const [tab, setTab] = useState<Tab>("usine");
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [agents, setAgents] = useState<AgentSpec[]>([]);
  const [journal, setJournal] = useState<JournalItem[]>([]);
  const [stage, setStage] = useState<Stage | null>(null);
  const [feed, setFeed] = useState<Feed[]>([]);
  const [busy, setBusy] = useState<"discover" | "build" | null>(null);
  const [building, setBuilding] = useState<Opportunity | null>(null);
  const [draft, setDraft] = useState<Partial<AgentSpec>>({});
  const [tests, setTests] = useState<TestCase[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<AgentSpec | null>(null);
  const idRef = useRef(0);
  const feedEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- lecture du stockage local au montage */
    setOpps(load(K.opp, []));
    setAgents(load<AgentSpec[]>(K.agents, SEED));
    setJournal(load(K.journal, []));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  useEffect(() => { feedEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [feed]);

  const push = (f: Omit<Feed, "id">) => setFeed((x) => [...x.slice(-60), { ...f, id: ++idRef.current }]);
  const impact = agents.reduce((s, a) => s + (a.opportunite?.gain_annuel_eur || 0), 0);

  function handler() {
    let text = "";
    const flush = () => { if (text.trim()) push({ kind: "say", label: text.trim() }); text = ""; };
    const on = (e: FEvent) => {
      if (e.t === "text") { text += e.delta; return; }
      flush();
      if (e.t === "phase") setStage(e.phase === "discovery" ? "discovery" : e.phase);
      if (e.t === "step") push({ kind: e.kind, label: e.label, detail: e.detail });
      if (e.t === "proposals") { setOpps(e.items); save(K.opp, e.items); setStage("validation"); }
      if (e.t === "spec") setDraft((d) => ({ ...d, ...e.spec }));
      if (e.t === "test") setTests((t) => { const n = [...t]; n[e.index] = e.test; return n; });
      if (e.t === "shipped") {
        setAgents((a) => { const n = [...a, e.spec]; save(K.agents, n); return n; });
        push({ kind: "ship", label: `${e.spec.prenom} a pris son poste : ${e.spec.titre}` });
      }
      if (e.t === "error") setError(e.message);
    };
    return { on, flush };
  }

  async function runDiscovery() {
    setBusy("discover"); setError(null); setFeed([]); setStage("discovery"); setOpps([]); setBuilding(null);
    push({ kind: "cycle", label: "Discovery" });
    const h = handler();
    try { await streamEvents("/api/discover", { already: agents.map((a) => a.titre) }, h.on); } catch (e) { setError((e as Error).message); }
    h.flush(); setBusy(null);
  }

  async function runBuild(o: Opportunity) {
    setBusy("build"); setError(null); setBuilding(o); setDraft({}); setTests([]); setStage("build");
    push({ kind: "cycle", label: `Validé par un humain · construction de « ${o.solution.nom_agent} »` });
    const h = handler();
    try { await streamEvents("/api/build", { opportunity: o }, h.on); } catch (e) { setError((e as Error).message); }
    h.flush(); setBusy(null);
    setOpps((x) => { const n = x.filter((y) => y.id !== o.id); save(K.opp, n); return n; });
  }

  function addJournal(agent: string, action: Action) {
    setJournal((j) => { const n = [{ at: new Date().toISOString(), agent, action }, ...j].slice(0, 200); save(K.journal, n); return n; });
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-6 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-[9px] bg-fg text-[13px] font-semibold text-white">F</div>
          <span className="text-[17px] font-semibold tracking-tight">FDE</span>
          <span className="hidden text-[13px] text-muted sm:inline">· l&apos;ingénieur IA de Brévane Froid &amp; Cuisine</span>
        </div>
        <nav className="flex rounded-full bg-[#ececf0] p-1 text-[13px] font-medium">
          {([["usine", "Usine"], ["equipe", `Équipe IA · ${agents.length}`], ["journal", "Journal"]] as [Tab, string][]).map(([id, l]) => (
            <button key={id} onClick={() => setTab(id)} className={`rounded-full px-4 py-1.5 transition ${tab === id ? "bg-white shadow-sm" : "text-muted"}`}>{l}</button>
          ))}
        </nav>
      </header>

      {tab === "usine" && (
        <>
          <section className="mt-14 text-center">
            <p className="text-[15px] font-medium text-muted">Il trouve les problèmes. Vous validez. Il construit les agents.</p>
            <h1 className="mx-auto mt-3 max-w-3xl text-[44px] font-semibold leading-[1.05] tracking-tight sm:text-[64px]">L&apos;usine à logiciels qui grandit avec l&apos;entreprise.</h1>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-8">
              <Kpi v={String(agents.length)} l="employés IA en poste" />
              <Kpi v={eur(impact)} l="d'impact estimé par an" />
              <Kpi v={String(journal.length)} l="actions faites" />
            </div>
            <button onClick={runDiscovery} disabled={!!busy} className="mt-9 rounded-full bg-accent px-7 py-3 text-[15px] font-medium text-white transition hover:brightness-110 disabled:opacity-40">
              {busy === "discover" ? "Analyse en cours…" : opps.length ? "Relancer l'analyse" : "Analyser l'entreprise"}
            </button>
          </section>

          <section className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {STAGES.map((s, i) => {
              const active = stage === s.id;
              return (
                <div key={s.id} className={`rounded-2xl border bg-card px-4 py-3.5 transition ${active ? "border-accent shadow-[0_8px_30px_rgba(0,113,227,0.12)]" : "border-line"}`}>
                  <div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${active ? "bg-accent pulse" : "bg-line"}`} /><span className="text-[11px] font-medium text-muted">0{i + 1}</span></div>
                  <p className="mt-1.5 text-[16px] font-semibold tracking-tight">{s.label}</p>
                  <p className="text-[12px] text-muted">{s.sub}</p>
                </div>
              );
            })}
          </section>

          {(feed.length > 0 || busy) && (
            <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="rounded-3xl border border-line bg-card p-6">
                <h2 className="text-[17px] font-semibold tracking-tight">En direct</h2>
                <div className="mt-3 max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                  {feed.map((f) => <FeedRow key={f.id} f={f} />)}
                  {busy && <p className="text-[13px] text-muted">…</p>}
                  <div ref={feedEnd} />
                </div>
                {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">Erreur : {error}</p>}
              </div>
              {building ? <BuildPanel o={building} draft={draft} tests={tests} /> : <DiscoveryHint />}
            </section>
          )}

          {opps.length > 0 && (
            <section className="mt-14">
              <h2 className="text-[28px] font-semibold tracking-tight">À valider</h2>
              <p className="text-[15px] text-muted">Ce que le FDE propose de construire. Rien ne se fait sans votre accord.</p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {opps.map((o) => <OppCard key={o.id} o={o} disabled={!!busy} onGo={() => runBuild(o)} />)}
              </div>
            </section>
          )}
        </>
      )}

      {tab === "equipe" && (
        <section className="mt-12">
          <h2 className="text-[34px] font-semibold tracking-tight">Équipe IA</h2>
          <p className="text-[15px] text-muted">Chaque agent a été construit et testé par le FDE sur les données de Brévane. Cliquez pour lui parler.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((a) => (
              <button key={a.id} onClick={() => setOpen(a)} className="rise rounded-3xl border border-line bg-card p-6 text-left transition hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-full bg-[#f0f0f5] text-[17px] font-semibold">{a.prenom?.[0]}</div>
                  <div><p className="text-[17px] font-semibold leading-tight">{a.prenom}</p><p className="text-[13px] text-muted">{a.titre}</p></div>
                </div>
                <p className="mt-4 text-[14px] leading-relaxed">{a.opportunite?.solution.role}</p>
                <div className="mt-5 flex flex-wrap gap-2 text-[12px]">
                  <span className="rounded-full bg-[#e9f6ee] px-2.5 py-1 font-medium text-ok">En poste</span>
                  <span className="rounded-full bg-[#f5f5f7] px-2.5 py-1 text-muted">{a.canal === "voix" ? "Vocal" : "Chat"}</span>
                  <span className="rounded-full bg-[#f5f5f7] px-2.5 py-1 text-muted">Tests {a.tests.filter((t) => t.ok).length}/{a.tests.length}</span>
                  <span className="rounded-full bg-[#f5f5f7] px-2.5 py-1 text-muted">{a.outils.length} outils</span>
                </div>
              </button>
            ))}
            {agents.length === 0 && <p className="text-muted">Aucun agent pour l&apos;instant : lancez l&apos;analyse dans l&apos;Usine.</p>}
          </div>
        </section>
      )}

      {tab === "journal" && (
        <section className="mt-12">
          <h2 className="text-[34px] font-semibold tracking-tight">Journal</h2>
          <p className="text-[15px] text-muted">Tout ce que les agents ont fait pour les équipes.</p>
          <div className="mt-6 divide-y divide-line rounded-3xl border border-line bg-card">
            {journal.length === 0 && <p className="p-6 text-muted">Rien encore. Parlez à un agent dans l&apos;Équipe IA.</p>}
            {journal.map((j, i) => (
              <div key={i} className="flex items-start gap-4 p-5">
                <span className="mt-0.5 rounded-full bg-[#f0f7ff] px-2.5 py-1 text-[11px] font-medium text-accent">{j.action.type}</span>
                <div className="flex-1"><p className="text-[15px] font-medium">{j.action.titre}</p><p className="text-[13px] text-muted">{j.action.details}</p></div>
                <div className="text-right text-[12px] text-muted"><p>{j.agent}</p><p>{new Date(j.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</p>{j.action.montant_eur ? <p className="font-medium text-fg">{eur(j.action.montant_eur)}</p> : null}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {open && <AgentConsole spec={open} onClose={() => setOpen(null)} onAction={(a) => addJournal(open.prenom, a)} />}

      <footer className="mt-20 text-center text-[12px] text-muted">Données 100 % fictives fournies par Kaoly. Chaque chiffre vient d&apos;une requête exécutée par l&apos;IA sur ces données.</footer>
    </main>
  );
}

function Kpi({ v, l }: { v: string; l: string }) {
  return <div><p className="text-[28px] font-semibold tracking-tight tabular-nums">{v}</p><p className="text-[12px] text-muted">{l}</p></div>;
}

function DiscoveryHint() {
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
      <h3 className="text-[17px] font-semibold tracking-tight">Ce qu&apos;il regarde</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">Les 20 exports de Brévane, Paris et Lyon réunis : 54 000 interventions, 93 000 appels, 37 000 mails, les factures, le stock des camions, les contrats, et les 15 entretiens des salariés.</p>
    </div>
  );
}

function BuildPanel({ o, draft, tests }: { o: Opportunity; draft: Partial<AgentSpec>; tests: TestCase[] }) {
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
      <p className="text-[12px] font-medium uppercase tracking-wide text-muted">En construction</p>
      <h3 className="mt-1 text-[19px] font-semibold tracking-tight">{draft.prenom ? `${draft.prenom}, ${draft.titre}` : o.solution.nom_agent}</h3>
      <p className="mt-1 text-[13px] text-muted">Pour : {o.utilisateur} · {o.solution.canal === "voix" ? "vocal" : "chat"}</p>
      <p className="mt-4 text-[12px] font-medium text-muted">Outils branchés sur les données</p>
      <ul className="mt-1.5 space-y-1 text-[13px]">
        {(draft.outils || []).map((t) => <li key={t.nom} className="rise flex gap-2"><span className="text-ok">●</span>{t.description}</li>)}
        {!draft.outils?.length && <li className="text-muted">…</li>}
      </ul>
      {draft.message_accueil && (<><p className="mt-4 text-[12px] font-medium text-muted">Première phrase</p><p className="rise mt-1 rounded-2xl bg-[#f5f5f7] px-3 py-2 text-[13px]">{draft.message_accueil}</p></>)}
      {tests.length > 0 && (
        <>
          <p className="mt-4 text-[12px] font-medium text-muted">Tests</p>
          <ul className="mt-1.5 space-y-2 text-[13px]">
            {tests.map((t, i) => t && (
              <li key={i} className="rise flex gap-2"><span className={t.ok === undefined ? "text-muted" : t.ok ? "text-ok" : "text-red-600"}>{t.ok === undefined ? "○" : t.ok ? "✓" : "✕"}</span><span>{t.scenario}</span></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function OppCard({ o, onGo, disabled }: { o: Opportunity; onGo: () => void; disabled: boolean }) {
  return (
    <article className="rise flex flex-col rounded-3xl border border-line bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-[19px] font-semibold leading-tight tracking-tight">{o.titre}</h3>
        <span className="shrink-0 text-[17px] font-semibold tabular-nums">{eur(o.gain_annuel_eur)}<span className="text-[12px] font-normal text-muted"> /an</span></span>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed">{o.probleme}</p>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">{o.preuve}</p>
      <div className="mt-5 rounded-2xl bg-[#f5f5f7] p-4">
        <p className="text-[12px] font-medium text-muted">Agent proposé · pour {o.utilisateur}</p>
        <p className="mt-1 text-[15px] font-semibold">{o.solution.nom_agent}</p>
        <ul className="mt-2 space-y-1 text-[13px]">{o.solution.ce_quil_fait.map((c, i) => <li key={i}>· {c}</li>)}</ul>
      </div>
      <p className="mt-3 text-[12px] text-muted">Gain : {o.calcul}</p>
      <button onClick={onGo} disabled={disabled} className="mt-5 self-start rounded-full bg-fg px-5 py-2.5 text-[14px] font-medium text-white transition hover:opacity-90 disabled:opacity-30">Valider et construire</button>
    </article>
  );
}

function FeedRow({ f }: { f: Feed }) {
  const [open, setOpen] = useState(false);
  if (f.kind === "cycle") return <div className="rise flex items-center gap-3 pt-2 text-[12px] font-medium uppercase tracking-wide text-muted"><span className="h-px flex-1 bg-line" />{f.label}<span className="h-px flex-1 bg-line" /></div>;
  if (f.kind === "say") return <p className="rise whitespace-pre-line text-[15px] leading-relaxed">{f.label.replace(/\*\*|`|^#+\s/gm, "")}</p>;
  const icon = ({ sql: "⌕", doc: "❐", build: "⚒", fix: "↺", ship: "↗", tool: "⌕" } as Record<string, string>)[f.kind] || "•";
  const strong = f.kind === "ship" || f.kind === "build";
  return (
    <div className="rise">
      <button onClick={() => f.detail && setOpen(!open)} className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] ${strong ? "bg-[#f0f7ff] text-fg" : "bg-[#f5f5f7] text-muted"}`}>
        <span className="mt-px w-4 text-center">{icon}</span><span className="flex-1">{f.label}</span>
        {f.detail && <span className="text-[11px] text-accent">{open ? "masquer" : "SQL"}</span>}
      </button>
      {open && f.detail && <pre className="mt-1 overflow-x-auto rounded-xl bg-[#1d1d1f] p-3 font-mono text-[11px] leading-relaxed text-[#e8e8ed]">{f.detail}</pre>}
    </div>
  );
}
