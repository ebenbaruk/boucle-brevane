"use client";

import { useEffect, useState } from "react";
import { Bob, Ceo, Brick } from "@/components/pixel";

const STEPS = [
  { who: "bob", t: "Discovery", d: "Lit toutes les données. Trouve les goulots et les fuites.", c: "#3b6fd9" },
  { who: "bob", t: "Propose", d: "Un plan chiffré, sourcé, classé par impact.", c: "#3b6fd9" },
  { who: "ceo", t: "Décide", d: "Le CEO choisit quoi construire. Rien sans son accord.", c: "#1e2433" },
  { who: "bob", t: "Build", d: "Assemble les briques et les règle pour l'entreprise.", c: "#f2b632" },
  { who: "bob", t: "Test", d: "Rejoue le système sur l'historique avant de livrer.", c: "#5b8a1e" },
  { who: "bob", t: "Production", d: "Met en ligne, mesure, corrige, maintient.", c: "#d94a3d" },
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
      <span className="px-box inline-flex px-2.5 py-1 font-pixel text-[13px] lowercase">la boucle</span>
      <h2 className="mt-5 max-w-3xl text-[40px] leading-[1.02] sm:text-[60px]">BOB et le CEO. Main dans la main.</h2>
      <p className="mt-4 max-w-2xl text-[18px] text-muted">BOB fait le travail d&apos;une équipe d&apos;ingénieurs. Le CEO garde la main sur chaque décision. Et la boucle ne s&apos;arrête jamais.</p>

      <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
        {/* Les deux personnages */}
        <div className="px-box flex flex-col items-center bg-[#dcebf7] p-8">
          <div className="flex items-end gap-10">
            <div className={`flex flex-col items-center transition ${s.who === "ceo" ? "scale-110" : "opacity-60"}`}>
              <Ceo scale={6} />
              <span className="mt-3 px-box px-2 py-0.5 font-pixel text-[14px]">le CEO</span>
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
            <p className="font-pixel text-[13px] lowercase text-muted">{s.who === "ceo" ? "le CEO" : "BOB"} · étape {i + 1} sur 6</p>
            <p className="mt-1 text-[22px] font-bold tracking-tight" style={{ color: s.c }}>{s.t}</p>
            <p className="mt-1 text-[15px]">{s.d}</p>
          </div>
        </div>

        {/* La boucle */}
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
            ↻ puis on recommence, avec ce qui a été appris
          </li>
        </ol>
      </div>
    </section>
  );
}
