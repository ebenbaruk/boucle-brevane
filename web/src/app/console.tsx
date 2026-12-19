"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentSpec, Action } from "@/lib/factory";
import { streamEvents } from "@/lib/client";

type Msg = { role: "user" | "assistant"; content: string; steps?: string[]; actions?: Action[] };
type Tech = { matricule: string; nom: string; site: string; visites: number };

// Web Speech API (Chrome, Safari)
type Rec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> & { length: number } }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
function makeRecognizer(): Rec | null {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  const C = w.SpeechRecognition || w.webkitSpeechRecognition;
  return C ? new C() : null;
}
function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  const v = window.speechSynthesis.getVoices().find((x) => x.lang.startsWith("fr"));
  if (v) u.voice = v;
  u.rate = 1.05;
  window.speechSynthesis.speak(u);
}

export function AgentConsole({ spec, onClose, onAction }: { spec: AgentSpec; onClose: () => void; onAction: (a: Action) => void }) {
  const voice = spec.canal === "voix";
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: spec.message_accueil }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [techs, setTechs] = useState<Tech[]>([]);
  const [who, setWho] = useState("");
  const [tab, setTab] = useState<"parler" | "comment">("parler");
  const recRef = useRef<Rec | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (/technicien/i.test(spec.utilisateur + spec.titre)) {
      fetch("/api/techniciens").then((r) => r.json()).then((t: Tech[]) => { setTechs(t); if (t[0]) setWho(`${t[0].nom} (${t[0].matricule}, technicien ${t[0].site})`); }).catch(() => {});
    }
  }, [spec]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [msgs]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: text.trim() }];
    setMsgs([...history, { role: "assistant", content: "", steps: [], actions: [] }]);
    setInput(""); setBusy(true);
    let answer = "";
    const patch = (f: (m: Msg) => Msg) => setMsgs((all) => { const n = [...all]; n[n.length - 1] = f(n[n.length - 1]); return n; });
    try {
      await streamEvents("/api/agent", { spec, who: who || spec.utilisateur, messages: history.filter((m) => m.content).map(({ role, content }) => ({ role, content })) }, (e) => {
        if (e.t === "text") { answer += e.delta; patch((m) => ({ ...m, content: answer })); }
        if (e.t === "step") patch((m) => ({ ...m, steps: [...(m.steps || []), e.label] }));
        if (e.t === "action") { onAction(e.action); patch((m) => ({ ...m, actions: [...(m.actions || []), e.action] })); }
        if (e.t === "error") patch((m) => ({ ...m, content: (m.content ? m.content + "\n" : "") + "Erreur : " + e.message }));
      });
    } catch (err) {
      patch((m) => ({ ...m, content: "Erreur : " + (err as Error).message }));
    }
    setBusy(false);
    if (voice && answer) speak(answer);
  }

  function mic() {
    if (listening) { recRef.current?.stop(); return; }
    const r = makeRecognizer();
    if (!r) { alertless("La dictée vocale n'est pas disponible dans ce navigateur : utilisez Chrome ou Safari, ou tapez le message."); return; }
    r.lang = "fr-FR"; r.interimResults = true; r.continuous = false;
    let final = "";
    r.onresult = (e) => { final = Array.from({ length: e.results.length }, (_, i) => e.results[i][0].transcript).join(" "); setInput(final); };
    r.onend = () => { setListening(false); if (final.trim()) send(final); };
    r.onerror = () => setListening(false);
    recRef.current = r; setListening(true); window.speechSynthesis?.cancel(); r.start();
  }
  function alertless(t: string) { setMsgs((m) => [...m, { role: "assistant", content: t }]); }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="flex h-[92vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[32px] bg-[#f2f2f7] shadow-2xl sm:h-[86vh] sm:rounded-[36px]" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-line bg-white/90 px-5 pb-3 pt-4">
          <div className="flex items-center justify-between">
            <button onClick={onClose} className="text-[15px] text-accent">Fermer</button>
            <div className="flex rounded-full bg-[#ececf0] p-0.5 text-[12px] font-medium">
              {(["parler", "comment"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1 ${tab === t ? "bg-white shadow-sm" : "text-muted"}`}>{t === "parler" ? "Parler" : "Comment il marche"}</button>)}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-fg text-[16px] font-semibold text-white">{spec.prenom[0]}</div>
            <div><p className="text-[16px] font-semibold leading-tight">{spec.prenom}</p><p className="text-[12px] text-muted">{spec.titre}</p></div>
          </div>
          {techs.length > 0 && tab === "parler" && (
            <select value={who} onChange={(e) => setWho(e.target.value)} className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2 text-[13px]">
              {techs.map((t) => <option key={t.matricule} value={`${t.nom} (${t.matricule}, technicien ${t.site})`}>Je suis {t.nom} · {t.matricule} · {t.site} · {t.visites} visites cette semaine</option>)}
            </select>
          )}
        </div>

        {tab === "parler" ? (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {msgs.map((m, i) => (
                <div key={i} className={`rise flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  {m.steps && m.steps.length > 0 && <div className="mb-1 space-y-0.5 px-1 text-[11px] text-muted">{m.steps.map((s, j) => <p key={j}>⌕ {s}</p>)}</div>}
                  {(m.content || (busy && i === msgs.length - 1)) && (
                    <div className={`max-w-[85%] whitespace-pre-wrap rounded-[20px] px-4 py-2.5 text-[15px] leading-snug ${m.role === "user" ? "rounded-br-md bg-accent text-white" : "rounded-bl-md bg-white shadow-sm"}`}>{m.content || "…"}</div>
                  )}
                  {m.actions && m.actions.map((a, j) => (
                    <div key={j} className="rise mt-1.5 max-w-[85%] rounded-2xl border border-[#cfe8d8] bg-[#f1faf4] px-3 py-2 text-[12px]">
                      <p className="font-medium text-ok">✓ {a.titre}</p><p className="text-muted">{a.details}</p>
                    </div>
                  ))}
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <div className="border-t border-line bg-white/90 p-3">
              {voice && (
                <div className="mb-3 flex flex-col items-center">
                  <button onClick={mic} disabled={busy} className={`grid h-16 w-16 place-items-center rounded-full text-[26px] text-white transition disabled:opacity-40 ${listening ? "bg-red-500 pulse" : "bg-fg"}`} aria-label="Parler">{listening ? "■" : "🎙"}</button>
                  <p className="mt-1.5 text-[11px] text-muted">{listening ? "Je vous écoute…" : "Appuyez et parlez en français"}</p>
                </div>
              )}
              <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={voice ? "…ou tapez ici" : "Écrivez à " + spec.prenom} className="flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-[15px] outline-none focus:border-accent" />
                <button disabled={busy || !input.trim()} className="rounded-full bg-accent px-4 text-[15px] font-medium text-white disabled:opacity-30">Envoyer</button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 text-[13px]">
            <div><p className="font-semibold">Pourquoi il existe</p><p className="mt-1 text-muted">{spec.opportunite.probleme} {spec.opportunite.preuve}</p></div>
            <div><p className="font-semibold">Ses outils (écrits par le FDE)</p>
              {spec.outils.map((o) => <details key={o.nom} className="mt-2 rounded-xl bg-white p-3"><summary className="cursor-pointer">{o.description}</summary><pre className="mt-2 overflow-x-auto rounded-lg bg-[#1d1d1f] p-2 font-mono text-[10px] text-[#e8e8ed]">{o.sql}</pre></details>)}
            </div>
            <div><p className="font-semibold">Tests passés avant la mise en poste</p>
              {spec.tests.map((t, i) => <div key={i} className="mt-2 rounded-xl bg-white p-3"><p><span className={t.ok ? "text-ok" : "text-red-600"}>{t.ok ? "✓" : "✕"}</span> {t.scenario}</p>{t.verdict && <p className="mt-1 text-muted">{t.verdict}</p>}</div>)}
            </div>
            <div><p className="font-semibold">Ses consignes</p><p className="mt-1 whitespace-pre-wrap rounded-xl bg-white p-3 text-muted">{spec.instructions}</p></div>
          </div>
        )}
      </div>
    </div>
  );
}
