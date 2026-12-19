"use client";

import { useEffect, useState } from "react";
import { Bob, Ceo, Brick } from "@/components/pixel";

const STEPS = [
  { who: "bob", t: "Discovery", d: "Reads all the data. Finds the bottlenecks and the leaks.", c: "#3b6fd9" },
  { who: "bob", t: "Propose", d: "A costed, sourced plan, ranked by impact.", c: "#3b6fd9" },
  { who: "ceo", t: "Decide", d: "The CEO chooses what to build. Nothing moves without their yes.", c: "#1e2433" },
  { who: "bob", t: "Build", d: "Assembles the bricks and tunes them for the company.", c: "#f2b632" },
  { who: "bob", t: "Test", d: "Replays the system on past data before shipping.", c: "#5b8a1e" },
  { who: "bob", t: "Production", d: "Goes live, measures, fixes, maintains.", c: "#d94a3d" },
] as const;

export function Loop() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % STEPS.length), 1800);
    return () => clearInterval(t);
  }, []);
  const s = STEPS[i];
  return (
    <section id="boucle" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
      <span className="px-box inline-flex px-2.5 py-1 font-pixel text-[13px] lowercase">the loop</span>
      <h2 className="mt-5 max-w-3xl text-[40px] leading-[1.02] sm:text-[60px]">BOB and the CEO. Hand in hand.</h2>
      <p className="mt-4 max-w-2xl text-[18px] text-muted">BOB does the work of a whole engineering team. The CEO keeps the final say on every decision. And the loop never stops.</p>

      <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
        {/* The two characters */}
        <div className="px-box flex flex-col items-center bg-[#dcebf7] p-8">
          <div className="flex items-end gap-10">
            <div className={`flex flex-col items-center transition ${s.who === "ceo" ? "scale-110" : "opacity-60"}`}>
              <Ceo scale={6} />
              <span className="mt-3 px-box px-2 py-0.5 font-pixel text-[14px]">the CEO</span>
            </div>
            <div className="mb-10 flex flex-col items-center gap-1">
              {[...Array(3)].map((_, k) => <Brick key={k} color={["#d94a3d", "#f2b632", "#3b6fd9"][k]} scale={2} />)}
            </div>
            <div className={`flex flex-col items-center transition ${s.who === "bob" ? "scale-110" : "opacity-60"}`}>
              <Bob scale={6} />
              <span className="mt-3 px-box px-2 py-0.5 font-pixel text-[14px]">BOB</span>
            </div>
          </div>
          <div className="mt-8 w-full px-box bg-card px-5 py-4 text-center" aria-live="polite">
            <p className="font-pixel text-[13px] lowercase text-muted">{s.who === "ceo" ? "the CEO" : "BOB"} · step {i + 1} of 6</p>
            <p className="mt-1 text-[22px] font-bold tracking-tight" style={{ color: s.c }}>{s.t}</p>
            <p className="mt-1 text-[15px]">{s.d}</p>
          </div>
        </div>

        {/* The loop */}
        <ol className="relative grid grid-cols-2 gap-3 sm:grid-cols-3">
          {STEPS.map((x, k) => (
            <li key={x.t}>
              <button type="button" onClick={() => setI(k)} className={`px-box w-full p-4 text-left transition ${k === i ? "-translate-y-1 bg-[#fff8e1]" : "bg-card"}`}>
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[13px] text-muted">0{k + 1}</span>
                  <span className={`px-1.5 py-0.5 font-pixel text-[11px] lowercase ${x.who === "ceo" ? "bg-fg text-white" : "bg-[#f2b632] text-fg"}`}>{x.who === "ceo" ? "ceo" : "bob"}</span>
                </div>
                <p className="mt-3 text-[19px] font-bold tracking-tight">{x.t}</p>
                <p className="mt-1 text-[13px] leading-snug text-muted">{x.d}</p>
                <span className="mt-3 block h-1.5" style={{ background: k <= i ? x.c : "rgba(30,36,51,0.1)" }} />
              </button>
            </li>
          ))}
          <li className="col-span-2 flex items-center justify-center gap-2 pt-2 font-pixel text-[14px] lowercase text-muted sm:col-span-3">
            ↻ then we go again, with everything we learned
          </li>
        </ol>
      </div>
    </section>
  );
}
