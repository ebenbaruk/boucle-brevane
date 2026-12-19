"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { AgentSpec, Opportunity, FEvent, TestCase, Action, Diagnostic, BuiltSystem } from "@/lib/factory";
import { Connect } from "./connect";
import { streamEvents, load, save, eur } from "@/lib/client";
import seedAgents from "@/data/seed-agents.json";
import seedDiag from "@/data/seed-diagnostic.json";
import { AgentConsole } from "./console";
import { Avatar } from "./ui";
import { Bob, Brick } from "@/components/pixel";

type Tab = "diagnostic" | "equipe" | "journal";
type Feed = { id: number; kind: string; label: string; detail?: string };
type Stage = "discovery" | "validation" | "build" | "test" | "ship";
type Diag = Diagnostic;
export type JournalItem = { at: string; agent: string; action: Action };

const STAGES: { id: Stage; n: string; label: string; who: string }[] = [
  { id: "discovery", n: "01", label: "Discovery", who: "bob" },
  { id: "validation", n: "02", label: "Decision", who: "you" },
  { id: "build", n: "03", label: "Build", who: "bob" },
  { id: "test", n: "04", label: "Test", who: "bob" },
  { id: "ship", n: "05", label: "Production", who: "bob" },
];
// The AI may answer in French (older data) or English: normalize for display and logic.
const LEVER: Record<string, string> = { "Chiffre d'affaires": "Revenue", "Trésorerie": "Cash", "Coûts": "Costs", "Capacité": "Capacity" };
const lever = (l?: string) => (l ? LEVER[l] || l : "");
const isCash = (l?: string) => l === "Trésorerie" || l === "Cash";
const HORIZON: Record<string, string> = { "Semaine 1": "Week 1", "Mois 1": "Month 1", "Trimestre 1": "Quarter 1" };
const horizonOf = (h?: string) => (h ? HORIZON[h] || h : "Month 1");
const SYSTEM_TYPE: Record<string, string> = { kit_camion_predictif: "Predictive model", relances_factures: "Automation", app_terrain_vocale: "Voice field app" };
const K = { diag: "bob.diag.v6", agents: "bob.agents.v6", journal: "bob.journal.v6", systems: "bob.systems.v6", connected: "bob.connected.v6" };

export default function Home() {
  const [tab, setTab] = useState<Tab>("diagnostic");
  const [diag, setDiag] = useState<Diag | null>(null);
  const [agents, setAgents] = useState<AgentSpec[]>([]);
  const [systems, setSystems] = useState<BuiltSystem[]>([]);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [lastSystem, setLastSystem] = useState<BuiltSystem | null>(null);
  const [journal, setJournal] = useState<JournalItem[]>([]);
  const [stage, setStage] = useState<Stage | null>(null);
  const [feed, setFeed] = useState<Feed[]>([]);
  const [busy, setBusy] = useState<"discover" | "build" | null>(null);
  const [building, setBuilding] = useState<Opportunity | null>(null);
  const [draft, setDraft] = useState<Partial<AgentSpec>>({});
  const [tests, setTests] = useState<TestCase[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<AgentSpec | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [auto, setAuto] = useState(false);
  const autoRef = useRef(false);
  const diagRef = useRef<Diag | null>(null);
  useEffect(() => { diagRef.current = diag; }, [diag]);
  const idRef = useRef(0);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- lecture du stockage local au montage */
    // Données relues du navigateur : on ne garde que ce qui a la bonne forme, sinon on repart des valeurs d'origine.
    const d = load<Diag | null>(K.diag, null);
    const okDiag = d && Array.isArray(d.items) && d.items.every((o) => o && o.solution && Array.isArray(o.solution.ce_quil_fait));
    setDiag(okDiag ? d : (seedDiag as unknown as Diag));
    const a = load<AgentSpec[]>(K.agents, []);
    setAgents(Array.isArray(a) && a.length && a.every((x) => x && x.prenom && Array.isArray(x.outils) && x.opportunite) ? a : (seedAgents as unknown as AgentSpec[]));
    const j = load<JournalItem[]>(K.journal, []);
    setJournal(Array.isArray(j) ? j.filter((x) => x && x.action) : []);
    const sy = load<BuiltSystem[]>(K.systems, []);
    setSystems(Array.isArray(sy) ? sy.filter((x) => x && x.page && Array.isArray(x.briques) && Array.isArray(x.metriques) && x.opportunite) : []);
    setConnected(load<boolean>(K.connected, false));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const push = (f: Omit<Feed, "id">) => setFeed((x) => [...x.slice(-80), { ...f, id: ++idRef.current }]);
  const impact = agents.reduce((s, a) => s + (a.opportunite?.gain_annuel_eur || 0), 0) + systems.filter((x) => !isCash(x.opportunite.levier)).reduce((s, x) => s + (x.opportunite?.gain_annuel_eur || 0), 0);
  const queries = feed.filter((f) => f.kind === "sql").length;
  const docs = feed.filter((f) => f.kind === "doc").length;
  const last = [...feed].reverse().find((f) => f.kind !== "cycle");

  function handler() {
    let text = "";
    const flush = () => { if (text.trim()) push({ kind: "say", label: text.trim().replace(/\*\*|`|^#+\s/gm, "") }); text = ""; };
    const on = (e: FEvent) => {
      if (e.t === "text") { text += e.delta; return; }
      flush();
      if (e.t === "phase") setStage(e.phase);
      if (e.t === "step") push({ kind: e.kind, label: e.label, detail: e.detail });
      if (e.t === "proposals") { setDiag(e.diag); save(K.diag, e.diag); setStage("validation"); }
      if (e.t === "spec") setDraft((d) => ({ ...d, ...e.spec }));
      if (e.t === "test") setTests((t) => { const n = [...t]; n[e.index] = e.test; return n; });
      if (e.t === "shipped") {
        setAgents((a) => { const n = [...a, e.spec]; save(K.agents, n); return n; });
        setStage("ship");
      }
      if (e.t === "system") {
        setSystems((a) => { const n = [...a.filter((x) => x.kind !== e.system.kind), e.system]; save(K.systems, n); return n; });
        save(`bob.sys.${e.system.kind}`, e.system);
        setLastSystem(e.system); setStage("ship");
      }
      if (e.t === "error") setError(e.message);
    };
    return { on, flush };
  }

  async function runDiscovery() {
    // L'ancien diagnostic disparaît : seul ce que l'agent produit maintenant s'affichera.
    const prev = diagRef.current;
    let produced = false;
    setDiag(null); setBusy("discover"); setError(null); setFeed([]); setStage("discovery"); setBuilding(null); setShowLog(true);
    const h = handler();
    const on = (e: FEvent) => { if (e.t === "proposals") produced = true; h.on(e); };
    try { await streamEvents("/api/discover", { already: agents.map((a) => a.titre) }, on); } catch (e) { setError((e as Error).message); }
    h.flush(); setBusy(null);
    if (!produced && prev) setDiag(prev);
    else setShowLog(false);
  }

  async function runBuild(o: Opportunity) {
    setBusy("build"); setError(null); setBuilding(o); setDraft({}); setTests([]); setFeed([]); setStage("build"); setLastSystem(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    const h = handler();
    const url = o.systeme && o.systeme !== "agent" ? "/api/forge" : "/api/build";
    try { await streamEvents(url, { opportunity: o }, h.on); } catch (e) { setError((e as Error).message); }
    h.flush(); setBusy(null);
    setDiag((d) => { if (!d) return d; const n = { ...d, items: d.items.filter((y) => y.id !== o.id) }; save(K.diag, n); return n; });
  }

  async function autopilot(on: boolean) {
    autoRef.current = on; setAuto(on);
    if (!on || busy) return;
    if (!diagRef.current?.items.length) await runDiscovery();
    while (autoRef.current && diagRef.current?.items.length) {
      const next = [...diagRef.current.items].sort((a, b) => b.gain_annuel_eur / Math.max(1, b.effort_jours || 10) - a.gain_annuel_eur / Math.max(1, a.effort_jours || 10))[0];
      await runBuild(next);
    }
    autoRef.current = false; setAuto(false);
  }

  function addJournal(agent: string, action: Action) {
    setJournal((j) => { const n = [{ at: new Date().toISOString(), agent, action }, ...j].slice(0, 200); save(K.journal, n); return n; });
  }

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2"><Bob scale={2} /><span className="font-pixel text-[20px] font-bold">bob</span></Link>
            <span className="hidden rounded-full border border-line px-2.5 py-0.5 text-[12px] text-muted sm:inline">Brévane Froid &amp; Cuisine</span>
          </div>
          <div className="flex gap-1 text-[13px]">
            {([["diagnostic", "Diagnosis"], ["equipe", "Systems"], ["journal", "Activity log"]] as [Tab, string][]).map(([id, l]) => (
              <button key={id} onClick={() => setTab(id)} className={`rounded-full px-3.5 py-1.5 transition ${tab === id ? "bg-fg text-white" : "text-muted hover:text-fg"}`}>
                {l}{id === "equipe" && <span className="ml-1.5 opacity-60">{agents.length + systems.length}</span>}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
        {tab === "diagnostic" && connected === false && <Connect onDone={(live) => { setConnected(true); save(K.connected, true); if (live) runDiscovery(); }} />}
        {tab === "diagnostic" && connected && (
          <>
            <section className="pt-20 text-center">
              <div className="mb-6 flex items-end justify-center gap-1"><Bob scale={5} /><Brick color="#d94a3d" scale={3} /><Brick color="#f2b632" scale={3} /><Brick color="#3b6fd9" scale={3} /></div>
              <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-muted">CEO workspace · Brévane Froid &amp; Cuisine</p>
              <h1 className="mx-auto mt-4 max-w-4xl text-[46px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[72px]">
                Hello Marion.<br /><span className="text-muted">Here&apos;s your company.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-[19px] leading-snug text-muted">bob has read your 10 sources. bob proposes, you decide. bob builds, tests and ships. Then the loop starts again.</p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <button onClick={runDiscovery} disabled={!!busy} className="rounded-full bg-fg px-6 py-3 text-[15px] font-medium text-white transition hover:opacity-85 disabled:opacity-30">
                  {busy === "discover" ? "Diagnosing…" : "Run diagnosis"}
                </button>
                <button onClick={() => autopilot(!auto)} className={`flex items-center gap-3 rounded-full border px-5 py-3 text-[15px] font-medium transition ${auto ? "border-accent bg-[#e9f0d8] text-accent" : "border-line bg-card"}`}>
                  <span className={`relative h-5 w-9 rounded-full transition ${auto ? "bg-accent" : "bg-line"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${auto ? "left-[18px]" : "left-0.5"}`} /></span>
                  Autopilot
                </button>
              </div>
              {auto && <p className="mt-3 text-[12px] text-accent">bob decides on his own and builds initiatives in order of impact vs. effort.</p>}
            </section>

            <section className="mx-auto mt-16 grid max-w-3xl grid-cols-3 divide-x divide-line rounded-3xl border border-line bg-card py-6 text-center">
              <Kpi v={eur(-660000 + impact)} l="net profit with live systems" />
              <Kpi v={String(agents.length + systems.length)} l="systems in production" />
              <Kpi v={String(journal.length)} l="actions taken" />
            </section>

            <section className="mt-16 flex items-center justify-center gap-1 overflow-x-auto text-[13px]">
              {STAGES.map((s, i) => {
                const idx = STAGES.findIndex((x) => x.id === stage);
                const state = stage === s.id ? "on" : idx > i ? "done" : "off";
                return (
                  <div key={s.id} className="flex items-center gap-1">
                    <div className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 transition ${state === "on" ? "bg-accent text-white" : state === "done" ? "text-fg" : "text-muted"}`}>
                      <span className={`font-mono text-[11px] ${state === "on" ? "opacity-80" : "opacity-50"}`}>{s.n}</span>{s.label}<span className={`ml-1 px-1 font-mono text-[10px] ${s.who === "you" ? "bg-fg text-white" : "bg-[#f2b632] text-fg"}`}>{s.who}</span>
                    </div>
                    {i < STAGES.length - 1 && <span className="h-px w-5 bg-line" />}
                  </div>
                );
              })}
            </section>

            {(busy || feed.length > 0) && (
              <section className="mx-auto mt-8 max-w-3xl">
                <div className="flex items-center gap-4 rounded-2xl border border-line bg-card px-5 py-4">
                  {busy ? <Spinner /> : <span className="text-ok">✓</span>}
                  <p className="flex-1 truncate text-[14px]">{last?.label || "Starting…"}</p>
                  <span className="hidden font-mono text-[11px] text-muted sm:inline">{queries} queries · {docs} docs</span>
                  <button onClick={() => setShowLog(!showLog)} className="text-[12px] text-accent">{showLog ? "Hide" : "Details"}</button>
                </div>
                {showLog && <Log feed={feed} />}
                {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-[13px] text-red-700">{error}</p>}
              </section>
            )}

            {building && <BuildCard o={building} draft={draft} tests={tests} done={stage === "ship" && !busy} link={lastSystem?.page} onMeet={() => { const a = agents[agents.length - 1]; if (a) setOpen(a); }} />}

            {diag && <DiagView diag={diag} agents={agents} busy={!!busy} onGo={runBuild} />}
          </>
        )}

        {tab === "equipe" && (
          <section className="pt-16">
            <h1 className="text-[44px] font-semibold tracking-[-0.03em]">Systems</h1>
            <p className="mt-1 text-[17px] text-muted">Assembled, tested and maintained by BOB.</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {systems.map((x) => (
                <a key={x.id} href={x.page} className="rise group rounded-3xl border border-line bg-card p-6 transition hover:-translate-y-0.5 hover:shadow-[0_16px_50px_rgba(0,0,0,0.07)]">
                  <div className="flex items-center justify-between"><Brick color={({ kit_camion_predictif: "#3b6fd9", relances_factures: "#f2b632", app_terrain_vocale: "#d94a3d" } as Record<string, string>)[x.kind] || "#5b8a1e"} scale={3} /><span className="flex items-center gap-1.5 text-[12px] text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok" />In production</span></div>
                  <p className="mt-5 text-[20px] font-semibold tracking-tight">{x.nom}</p>
                  <p className="text-[14px] text-muted">{x.opportunite.titre}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">{x.briques.map((b) => <span key={b} className="rounded-md border border-line px-2 py-0.5 font-mono text-[10.5px] text-muted">{b}</span>)}</div>
                  <div className="mt-5 grid grid-cols-3 gap-2">{x.metriques.map((m) => <div key={m.label}><p className="text-[16px] font-semibold tabular-nums">{m.valeur}</p><p className="text-[11px] text-muted">{m.label}</p></div>)}</div>
                  <p className="mt-5 text-[13px] font-medium text-accent">Open ›</p>
                </a>
              ))}
              {agents.map((a) => (
                <button key={a.id} onClick={() => setOpen(a)} className="rise group rounded-3xl border border-line bg-card p-6 text-left transition hover:-translate-y-0.5 hover:shadow-[0_16px_50px_rgba(0,0,0,0.07)]">
                  <div className="flex items-center justify-between">
                    <Avatar name={a.prenom} />
                    <span className="flex items-center gap-1.5 text-[12px] text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok" />Live</span>
                  </div>
                  <p className="mt-5 text-[20px] font-semibold tracking-tight">{a.prenom}</p>
                  <p className="text-[14px] text-muted">{a.titre}</p>
                  <div className="mt-6 flex items-end justify-between">
                    <div><p className="text-[17px] font-semibold tabular-nums">{eur(a.opportunite?.gain_annuel_eur || 0)}</p><p className="text-[11px] text-muted">per year</p></div>
                    <span className="rounded-full bg-[#f5f5f7] px-3 py-1.5 text-[12px] font-medium transition group-hover:bg-fg group-hover:text-white">{a.canal === "voix" ? "🎙 Talk" : "Message"}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === "journal" && (
          <section className="pt-16">
            <h1 className="text-[44px] font-semibold tracking-[-0.03em]">Activity log</h1>
            <p className="mt-1 text-[17px] text-muted">Everything your agents and systems have done.</p>
            <div className="mt-10 divide-y divide-line rounded-3xl border border-line bg-card">
              {journal.length === 0 && <p className="p-8 text-center text-muted">Nothing yet.</p>}
              {journal.map((j, i) => (
                <div key={i} className="flex items-center gap-4 px-6 py-4">
                  <Avatar name={j.agent} small />
                  <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-medium">{j.action.titre}</p><p className="truncate text-[13px] text-muted">{j.action.details}</p></div>
                  <span className="rounded-full bg-[#f5f5f7] px-2.5 py-1 text-[11px] text-muted">{j.action.type}</span>
                  <span className="w-12 text-right font-mono text-[11px] text-muted">{new Date(j.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {open && <AgentConsole spec={open} onClose={() => setOpen(null)} onAction={(a) => addJournal(open.prenom, a)} />}
      <footer className="pb-10 text-center text-[11px] text-muted">Fictional data provided by Kaoly · every number comes from a query run by the AI</footer>
    </div>
  );
}

function Kpi({ v, l }: { v: string; l: string }) {
  return <div className="px-2"><p className="text-[26px] font-semibold tracking-tight tabular-nums sm:text-[32px]">{v}</p><p className="text-[12px] text-muted">{l}</p></div>;
}
function Spinner() {
  return <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-accent" />;
}

function Log({ feed }: { feed: Feed[] }) {
  return (
    <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto rounded-2xl border border-line bg-card p-4">
      {feed.map((f) => (
        <details key={f.id} className="text-[13px]">
          <summary className={`cursor-pointer list-none ${f.kind === "say" ? "text-fg" : "text-muted"}`}><span className="mr-2 font-mono text-[10px] uppercase opacity-60">{f.kind}</span>{f.label}</summary>
          {f.detail && <pre className="mt-1 overflow-x-auto rounded-lg bg-[#1d1d1f] p-3 font-mono text-[11px] text-[#e8e8ed]">{f.detail}</pre>}
        </details>
      ))}
    </div>
  );
}

function H2({ n, t, sub }: { n: string; t: string; sub?: string }) {
  return (
    <div className="mb-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{n}</p>
      <h2 className="mt-2 text-[30px] font-semibold tracking-[-0.025em] sm:text-[38px]">{t}</h2>
      {sub && <p className="mt-1 text-[15px] text-muted">{sub}</p>}
    </div>
  );
}

function DiagView({ diag, agents, busy, onGo }: { diag: Diag; agents: AgentSpec[]; busy: boolean; onGo: (o: Opportunity) => void }) {
  const fmtK = (v: number) => (v < 0 ? "−" : "+") + "€" + Math.abs(Math.round(v / 1000)).toLocaleString("en-US") + "k";
  const live = agents.map((a) => ({ label: `${a.prenom} · ${a.titre}`, v: a.opportunite?.gain_annuel_eur || 0, done: true }));
  const todo = diag.items.filter((o) => !isCash(o.levier)).map((o) => ({ label: `${o.solution.nom_agent} · ${o.titre}`, v: o.gain_annuel_eur, done: false }));
  const cash = diag.items.filter((o) => isCash(o.levier)).reduce((s, o) => s + o.gain_annuel_eur, 0);
  const steps = [...live, ...todo];
  const start = diag.resultat_actuel_eur ?? -660000;
  const end = start + steps.reduce((s, x) => s + x.v, 0);
  const lo = Math.min(start, 0), hi = Math.max(end, 0, 1);
  const X = (v: number) => ((v - lo) / (hi - lo)) * 100;
  let acc = start;
  const horizons = ["Week 1", "Month 1", "Quarter 1"];
  return (
    <div className="mt-24 space-y-28">
      <section className="text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Thesis · {new Date(diag.at).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</p>
        <h2 className="mx-auto mt-5 max-w-4xl text-[32px] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[46px]">{diag.these}</h2>
      </section>

      {diag.raisonnement?.length > 0 && (
        <section className="mx-auto max-w-4xl">
          <H2 n="01 · First principles" t="How Brévane makes money, and where it loses it." />
          <ol className="divide-y divide-line border-y border-line">
            {diag.raisonnement.map((r, i) => (
              <li key={i} className="rise grid grid-cols-[40px_1fr] items-baseline gap-4 py-5 sm:grid-cols-[40px_1fr_220px]">
                <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-[19px] leading-snug tracking-tight">{r.idee}</p>
                <p className="col-start-2 font-mono text-[14px] font-medium text-accent sm:col-start-3 sm:text-right">{r.chiffre}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {diag.angles_morts?.length > 0 && (
        <section className="mx-auto max-w-5xl">
          <H2 n="02 · Blind spots" t="What they believe. What the data says." />
          <div className="grid gap-4 md:grid-cols-3">
            {diag.angles_morts.map((a, i) => (
              <div key={i} className="rise rounded-3xl border border-line bg-card p-6">
                <p className="text-[12px] font-medium text-muted">{a.qui}</p>
                <p className="mt-3 text-[17px] leading-snug text-muted line-through decoration-red-400/60">“{a.croyance.replace(/^[\s«"“]+|[\s»"”]+$/g, "")}”</p>
                <p className="mt-4 text-[17px] font-semibold leading-snug">{a.realite}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-4xl">
        <H2 n="03 · Profit bridge" t={`From ${fmtK(start)} to ${fmtK(end)} a year.`} sub="No new hires. Every step is a system bob builds." />
        <div className="space-y-2.5">
          <Bar label="2026 net profit" from={X(Math.min(start, 0))} to={X(Math.max(start, 0))} value={fmtK(start)} tone="bad" />
          {steps.map((s, i) => { const a0 = acc; acc += s.v; return <Bar key={i} label={s.label} from={X(a0)} to={X(acc)} value={fmtK(s.v)} tone={s.done ? "ok" : "todo"} />; })}
          <Bar label="Projected profit" from={X(Math.min(end, 0))} to={X(Math.max(end, 0))} value={fmtK(end)} tone={end >= 0 ? "ok" : "bad"} strong />
        </div>
        {cash > 0 && <p className="mt-6 rounded-2xl bg-[#e9f0d8] px-5 py-4 text-[15px]"><span className="font-semibold text-accent">+€{Math.round(cash / 1000).toLocaleString("en-US")}k in cash</span> freed up on top, by collecting overdue invoices (not counted in profit).</p>}
        <p className="mt-4 text-[12px] text-muted">Solid green: live in production. Light green: ready to build. Gains are conservative estimates drawn from the data.</p>
      </section>

      <section className="mx-auto max-w-6xl">
        <H2 n="04 · 90-day plan" t="bob proposes. You decide." sub="Nothing gets built without your approval, unless you turn on Autopilot." />
        <div className="grid gap-4 lg:grid-cols-3">
          {horizons.filter((h) => diag.items.some((o) => horizonOf(o.horizon) === h)).map((h) => (
            <div key={h}>
              <p className="mb-3 font-mono text-[12px] uppercase tracking-wider text-muted">{h}</p>
              <div className="space-y-4">
                {diag.items.filter((o) => horizonOf(o.horizon) === h).map((o) => <PlanCard key={o.id} o={o} disabled={busy} onGo={() => onGo(o)} />)}
              </div>
            </div>
          ))}
        </div>
        {diag.risques?.length > 0 && (
          <div className="mt-10 rounded-3xl border border-line bg-card p-6">
            <p className="text-[12px] font-medium uppercase tracking-wide text-muted">Risks bob is watching</p>
            <ul className="mt-3 grid gap-2 text-[14px] sm:grid-cols-3">{diag.risques.map((r, i) => <li key={i}>· {r}</li>)}</ul>
          </div>
        )}
      </section>
    </div>
  );
}

function Bar({ label, from, to, value, tone, strong }: { label: string; from: number; to: number; value: string; tone: "ok" | "bad" | "todo"; strong?: boolean }) {
  const color = tone === "bad" ? "bg-red-400" : tone === "ok" ? "bg-ok" : "bg-[#9fd8b2]";
  return (
    <div className="rise grid grid-cols-[1fr] items-center gap-2 sm:grid-cols-[260px_1fr_80px] sm:gap-4">
      <p className={`truncate text-[13px] ${strong ? "font-semibold" : "text-muted"}`}>{label}</p>
      <div className="relative h-7 rounded-md bg-[#f2f2f5]">
        <div className={`absolute top-0 h-7 rounded-md ${color}`} style={{ left: `${Math.min(from, to)}%`, width: `${Math.max(0.6, Math.abs(to - from))}%` }} />
      </div>
      <p className={`font-mono text-[13px] tabular-nums sm:text-right ${strong ? "font-semibold" : ""}`}>{value}</p>
    </div>
  );
}

function PlanCard({ o, onGo, disabled }: { o: Opportunity; onGo: () => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="rise rounded-3xl border border-line bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[18px] font-semibold leading-tight tracking-tight">{o.titre}</h3>
        <p className="shrink-0 text-[18px] font-semibold tabular-nums">{eur(o.gain_annuel_eur)}</p>
      </div>
      <p className="mt-2 text-[14px] text-muted">{o.probleme}</p>
      <div className="mt-5 flex items-center gap-3">
        <Brick color={({ kit_camion_predictif: "#3b6fd9", relances_factures: "#f2b632", app_terrain_vocale: "#d94a3d" } as Record<string, string>)[o.systeme || ""] || "#5b8a1e"} scale={2} />
        <div className="min-w-0 flex-1"><p className="text-[14px] font-medium leading-tight">{o.systeme && o.systeme !== "agent" ? SYSTEM_TYPE[o.systeme] || "AI agent" : "AI agent"}</p><p className="truncate text-[12px] text-muted">{o.solution.role}</p></div>
      </div>
      <p className="mt-3 text-[12px] text-muted">Owner: {o.responsable || o.utilisateur} · {lever(o.levier)} · {o.effort_jours} {o.effort_jours === 1 ? "day" : "days"}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">{(o.sources || []).map((s, j) => <span key={j} className="rounded-md border border-line px-2 py-0.5 font-mono text-[10.5px] text-muted">{s}</span>)}</div>
      {open && <div className="mt-3 space-y-1.5 text-[13px]"><p><span className="text-muted">Evidence · </span>{o.preuve}</p><p><span className="text-muted">Math · </span>{o.calcul}</p><p><span className="text-muted">What it does · </span>{o.solution.ce_quil_fait.join(" · ")}</p></div>}
      <div className="mt-5 flex items-center gap-3">
        <button onClick={onGo} disabled={disabled} className="rounded-full bg-fg px-4 py-2 text-[13px] font-medium text-white transition hover:opacity-85 disabled:opacity-25">Approve · bob builds</button>
        <button onClick={() => setOpen(!open)} className="text-[12px] text-accent">{open ? "Less" : "Why"}</button>
      </div>
    </article>
  );
}

function OppRow({ o, i, onGo, disabled }: { o: Opportunity; i: number; onGo: () => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rise px-6 py-6 sm:px-8">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <span className="font-mono text-[12px] text-muted">0{i + 1}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[19px] font-semibold tracking-tight">{o.titre}</h3>
            {o.levier && <span className="rounded-full bg-[#e9f0d8] px-2 py-0.5 text-[11px] font-medium text-accent">{lever(o.levier)}</span>}
          </div>
          <p className="mt-1 text-[14px] text-muted">{o.probleme}</p>
        </div>
        <div className="flex items-center gap-3">
          <Avatar name={o.solution.nom_agent} small />
          <div className="w-44"><p className="text-[14px] font-medium leading-tight">{o.solution.nom_agent.split(",")[0]}</p><p className="truncate text-[12px] text-muted">{o.solution.role}</p></div>
        </div>
        <div className="w-28 text-right"><p className="text-[20px] font-semibold tabular-nums">{eur(o.gain_annuel_eur)}</p><p className="text-[11px] text-muted">per year{o.effort_jours ? ` · ${o.effort_jours} d` : ""}</p></div>
        <button onClick={onGo} disabled={disabled} className="rounded-full bg-fg px-4 py-2 text-[13px] font-medium text-white transition hover:opacity-85 disabled:opacity-25">Build</button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-0 sm:pl-[42px]">
        {(o.sources || []).map((s, j) => <span key={j} className="rounded-md border border-line px-2 py-0.5 font-mono text-[10.5px] text-muted">{s}</span>)}
        <button onClick={() => setOpen(!open)} className="ml-1 text-[12px] text-accent">{open ? "Less" : "Why"}</button>
      </div>
      {open && (
        <div className="mt-3 grid gap-3 text-[13px] sm:grid-cols-3 sm:pl-[42px]">
          <p><span className="text-muted">Evidence · </span>{o.preuve}</p>
          <p><span className="text-muted">Math · </span>{o.calcul}</p>
          <p><span className="text-muted">For · </span>{o.utilisateur}. {o.solution.ce_quil_fait.join(" · ")}</p>
        </div>
      )}
    </div>
  );
}

function BuildCard({ o, draft, tests, done, onMeet, link }: { o: Opportunity; draft: Partial<AgentSpec>; tests: TestCase[]; done: boolean; onMeet: () => void; link?: string }) {
  const passed = tests.filter((t) => t?.ok).length;
  const steps = [
    { l: link || (o.systeme && o.systeme !== "agent") ? "Bricks assembled" : "Tools wired to the data", ok: (draft.outils?.length || 0) > 0, v: draft.outils?.length ? `${draft.outils.length}` : "" },
    { l: o.systeme && o.systeme !== "agent" ? "Tuned for Brévane" : "Instructions written", ok: !!draft.message_accueil, v: "" },
    { l: "Tested on real cases", ok: tests.length > 0 && passed === tests.length, v: tests.length ? `${passed}/${tests.length}` : "" },
    { l: "Live", ok: done, v: "" },
  ];
  const name = draft.prenom || o.solution.nom_agent.split(",")[0];
  return (
    <section className="rise mx-auto mt-6 max-w-3xl rounded-3xl border border-line bg-card p-7">
      <div className="flex items-center gap-4">
        <Avatar name={name} />
        <div className="flex-1"><p className="text-[12px] font-medium uppercase tracking-wide text-muted">{done ? "Ready" : "Building"}</p><p className="text-[22px] font-semibold tracking-tight">{name} · <span className="text-muted">{draft.titre || o.solution.role}</span></p></div>
        {done && link && <a href={link} className="rounded-full bg-accent px-5 py-2.5 text-[14px] font-medium text-white">Open the system</a>}
        {done && !link && <button onClick={onMeet} className="rounded-full bg-accent px-5 py-2.5 text-[14px] font-medium text-white">{o.solution.canal === "voix" ? "🎙 Start talking" : "Send a message"}</button>}
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-4">
        {steps.map((s) => (
          <div key={s.l} className={`rounded-2xl px-4 py-3 text-[13px] ${s.ok ? "bg-[#eef8f1]" : "bg-[#f5f5f7]"}`}>
            <p className={s.ok ? "text-ok" : "text-muted"}>{s.ok ? "✓" : "○"} <span className="font-mono">{s.v}</span></p>
            <p className="mt-1 leading-tight">{s.l}</p>
          </div>
        ))}
      </div>
      {draft.message_accueil && <p className="mt-5 rounded-2xl bg-[#f5f5f7] px-4 py-3 text-[14px]">“{draft.message_accueil}”</p>}
      {tests.length > 0 && <ul className="mt-4 space-y-1.5 text-[13px]">{tests.map((t, i) => t && <li key={i} className="rise flex gap-2"><span className={t.ok ? "text-ok" : t.ok === false ? "text-red-600" : "text-muted"}>{t.ok ? "✓" : t.ok === false ? "✕" : "○"}</span><span>{t.scenario}{t.verdict ? <span className="text-muted"> · {t.verdict}</span> : null}</span></li>)}</ul>}
    </section>
  );
}
