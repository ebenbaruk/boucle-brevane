"use client";

import { useState } from "react";
import { Bob, Brick } from "@/components/pixel";
import { Tag, useInView } from "./fx";

type Part = { name: string; color: string; dark?: boolean };
type System = { name: string; short: string; parts: Part[]; result: string; facts: string[] };

const RED = "#d94a3d", YEL = "#f2b632", BLU = "#3b6fd9", GRN = "#5b8a1e";

const SYSTEMS: System[] = [
  {
    name: "Kit camion prédictif",
    short: "kit camion",
    parts: [
      { name: "connecteur", color: BLU },
      { name: "prévision", color: YEL, dark: true },
      { name: "optimiseur", color: YEL, dark: true },
      { name: "banc de test", color: GRN },
    ],
    result: "chaque camion part avec les bonnes pièces",
    facts: ["prévoit 61 % des pièces de revisite (9 % pour le kit de 2019)", "environ 1 900 revisites évitables par an", "achats sous le plafond de 10 k€ du tribunal"],
  },
  {
    name: "Relances automatiques",
    short: "relances",
    parts: [
      { name: "connecteur", color: BLU },
      { name: "score de priorité", color: YEL, dark: true },
      { name: "moteur de relances", color: RED },
      { name: "juge qualité", color: GRN },
    ],
    result: "chaque facture échue est relancée",
    facts: ["2 158 factures échues, 1,77 M€", "dont 895 jamais relancées"],
  },
  {
    name: "App terrain vocale",
    short: "app terrain",
    parts: [
      { name: "capture vocale", color: RED },
      { name: "rapport d'intervention", color: RED },
      { name: "tarification", color: YEL, dark: true },
      { name: "garanties", color: GRN },
    ],
    result: "le technicien parle, le reçu part le jour même",
    facts: ["un bouton, la voix du technicien", "rapport et reçu facturés le jour même"],
  },
];

const STEP = 0.45;

export function BrickAssembler() {
  const [active, setActive] = useState(0);
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const s = SYSTEMS[active];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="systèmes construits">
          {SYSTEMS.map((sys, i) => (
            <button
              key={sys.name}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`px-btn px-3 py-2 text-[14px] lowercase ${i === active ? "bg-accent text-white" : "bg-card text-fg"}`}
            >
              {sys.short}
            </button>
          ))}
        </div>
        <h3 className="text-[34px] leading-[1] sm:text-[44px]">{s.name}</h3>
        <p className="flex flex-wrap items-center gap-1.5 font-pixel text-[15px] lowercase">
          {s.parts.map((p, i) => (
            <span key={p.name + i} className="contents">
              {i > 0 && <span className="text-muted">+</span>}
              <span className="px-box px-2 py-0.5" style={{ background: p.color, color: p.dark ? "#1e2433" : "#fff" }}>
                {p.name}
              </span>
            </span>
          ))}
        </p>
        <ul className="flex flex-col gap-2">
          {s.facts.map((f) => (
            <li key={f} className="flex gap-2 text-[16px] leading-snug">
              <span className="mt-[7px] block h-2 w-2 shrink-0 bg-accent" />
              {f}
            </li>
          ))}
        </ul>
        <p className="text-[14px] lowercase text-muted">bob assemble, teste sur l&apos;historique, met en production, puis maintient.</p>
      </div>

      <div ref={ref} className="px-box relative min-h-[420px] overflow-hidden" style={{ background: "#dcebf5" }}>
        <div className="bob-dots absolute inset-0" />
        <div key={active + (inView ? 10 : 0)} className="relative flex h-full min-h-[420px] flex-col items-center justify-end pb-6">
          {/* Résultat */}
          <div className={`${inView ? "bob-pop" : "opacity-0"} absolute left-4 right-4 top-4 flex flex-wrap items-center gap-2`} style={{ animationDelay: `${s.parts.length * STEP + 0.3}s` }}>
            <Tag tone="green">
              <span className="bob-blink inline-block h-2 w-2 bg-white" />
              en production
            </Tag>
            <Tag tone="light">testé sur l&apos;historique</Tag>
            <p className="w-full pt-1 font-pixel text-[15px] lowercase leading-tight">= {s.result}</p>
          </div>

          {/* Plaque de base puis pile de briques, qui s'emboîtent sur les plots */}
          <div className="flex flex-col-reverse items-center">
            <Brick color="#7d92b5" studs={9} scale={4} className="block" />
            {s.parts.map((p, i) => (
              <div
                key={p.name + i}
                className={`relative ${inView ? "bob-drop" : "opacity-0"}`}
                style={{ animationDelay: `${i * STEP}s`, marginBottom: i === 0 ? -8 : -10, marginLeft: i % 2 ? 40 : 0, marginRight: i % 2 ? 0 : 40 }}
              >
                <Brick color={p.color} studs={5} scale={5} className="block" />
                <span
                  className="absolute inset-x-1 bottom-1 top-[12px] flex items-center justify-center text-center font-pixel text-[13px] lowercase leading-none"
                  style={{ color: p.dark ? "#1e2433" : "#fff" }}
                >
                  {p.name}
                </span>
              </div>
            ))}
          </div>
          <div className="absolute bottom-6 left-3 sm:left-6">
            <Bob scale={3} />
          </div>
        </div>
      </div>
    </div>
  );
}
