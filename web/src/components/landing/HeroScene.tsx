"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Bob, Brick, Sprite } from "@/components/pixel";
import { BRICK_COLORS, CITY_PALETTE, CITY_ROWS, CLOUD_PALETTE, CLOUD_ROWS, CRANE_PALETTE, CRANE_ROWS, SUN_PALETTE, SUN_ROWS } from "./sprites";

const CLOUDS = [
  { top: "8%", scale: 6, dur: 90, delay: -20 },
  { top: "22%", scale: 4, dur: 120, delay: -70 },
  { top: "14%", scale: 5, dur: 105, delay: -45 },
  { top: "34%", scale: 3, dur: 140, delay: -110 },
];

// Cheminées des usines (en % de l'image de la ville).
const SMOKE = [18.5, 51.8, 85.1];

const MAX_BRICKS = 6;

export function HeroScene({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(47);
  const [dur, setDur] = useState(0);
  const [face, setFace] = useState<1 | -1>(1);
  const [walking, setWalking] = useState(false);
  const [talk, setTalk] = useState(false);
  const [bricks, setBricks] = useState<number[]>([0, 1, 2, 3]);
  const nextId = useRef(4);
  const walkT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const talkT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => {
      clearTimeout(walkT.current);
      clearTimeout(talkT.current);
    };
  }, []);

  const walkTo = (e: MouseEvent<HTMLDivElement>) => {
    const box = sceneRef.current?.getBoundingClientRect();
    if (!box) return;
    const target = Math.max(5, Math.min(95, ((e.clientX - box.left) / box.width) * 100));
    const px = (Math.abs(target - x) / 100) * box.width;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = reduce ? 0 : Math.round((px / 170) * 1000);
    setFace(target < x ? -1 : 1);
    setDur(ms);
    setX(target);
    setWalking(ms > 0);
    clearTimeout(walkT.current);
    walkT.current = setTimeout(() => setWalking(false), ms);
  };

  const sayHi = () => {
    setTalk(true);
    clearTimeout(talkT.current);
    talkT.current = setTimeout(() => setTalk(false), 4200);
  };

  const addBrick = () => {
    setBricks((b) => (b.length >= MAX_BRICKS ? [nextId.current++] : [...b, nextId.current++]));
  };

  return (
    <div
      ref={sceneRef}
      className="relative h-[820px] overflow-hidden border-y-2 border-fg sm:h-[720px]"
      style={{ background: "linear-gradient(#78b0e2 0 28%, #8cbde8 28% 50%, #a3cbee 50% 68%, #bddcf1 68% 82%, #d6e9f3 82%)" }}
    >
      {/* Soleil et nuages */}
      <div className="absolute right-[7%] top-[9%] hidden sm:block">
        <Sprite rows={SUN_ROWS} palette={SUN_PALETTE} scale={7} />
      </div>
      {CLOUDS.map((c, i) => (
        <div key={i} className="bob-cloud pointer-events-none absolute left-0" style={{ top: c.top, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}>
          <Sprite rows={CLOUD_ROWS} palette={CLOUD_PALETTE} scale={c.scale} />
        </div>
      ))}

      {/* Ville et usines au loin */}
      <div className="pointer-events-none absolute bottom-[94px] left-1/2 w-[1080px] -translate-x-1/2 sm:w-[1440px]">
        <Sprite rows={CITY_ROWS} palette={CITY_PALETTE} scale={4} className="block h-auto w-full" />
        {SMOKE.map((l, i) => (
          <span key={l} className="absolute top-[12%]" style={{ left: `${l}%` }}>
            {[0, 1, 2].map((k) => (
              <span key={k} className="bob-smoke absolute block h-3 w-3 bg-white/80" style={{ animationDelay: `${-(k * 1.05 + i * 0.4)}s` }} />
            ))}
          </span>
        ))}
      </div>

      {/* Texte du héros */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">{children}</div>

      {/* Sol cliquable */}
      <div
        onClick={walkTo}
        className="bob-grass absolute inset-x-0 bottom-0 z-10 h-[96px] cursor-pointer"
        role="presentation"
        title="clique pour faire marcher BOB"
      >
        <span className="pointer-events-none absolute bottom-3 right-3 hidden font-pixel text-[12px] lowercase text-white/90 sm:block">clique sur le sol pour déplacer bob · clique sur bob pour lui parler</span>
        <span className="pointer-events-none absolute bottom-3 left-3 font-pixel text-[12px] lowercase text-white/90 sm:hidden">touche le sol, puis bob</span>
      </div>

      {/* Grue et tour de briques */}
      <div className="absolute bottom-[86px] left-[54%] z-10 sm:left-[60%]">
        <div className="absolute bottom-0 left-[11px] w-[192px] sm:left-[4px] sm:w-[256px]">
          <Sprite rows={CRANE_ROWS} palette={CRANE_PALETTE} scale={4} className="block h-auto w-full" />
          <div className="bob-cable absolute left-[11.72%] top-[16.3%] w-[3px] -translate-x-1/2 bg-fg" style={{ height: "22%" }}>
            <div className="absolute left-1/2 top-full -translate-x-1/2">
              <Brick color="#f2b632" studs={2} scale={3} />
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={addBrick}
          aria-label="ajouter une brique à la tour"
          className="absolute bottom-0 left-0 flex w-[72px] cursor-pointer flex-col-reverse items-start"
        >
          {bricks.map((id, i) => (
            <span
              key={id}
              className="bob-drop block"
              style={{ marginLeft: i % 2 ? 12 : 0, marginBottom: i ? -8 : 0, animationDelay: id < 4 ? `${0.5 + id * 0.35}s` : "0s" }}
            >
              <Brick color={BRICK_COLORS[id % 4]} studs={2} scale={4} />
            </span>
          ))}
        </button>
      </div>

      {/* BOB */}
      <div
        className="absolute bottom-[84px] z-30 -translate-x-1/2"
        style={{ left: `${x}%`, transition: `left ${dur}ms linear` }}
      >
        {talk && (
          <div className="bob-pop absolute bottom-[calc(100%+14px)] left-1/2 w-[220px] -translate-x-1/2 sm:w-[250px]">
            <div className="px-box px-3 py-2.5 text-[14px] font-medium lowercase leading-snug">salut, je suis BOB. je construis ton entreprise.</div>
            <span className="absolute -bottom-[8px] left-1/2 block h-[10px] w-[10px] -translate-x-1/2 bg-fg" style={{ clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
          </div>
        )}
        <button type="button" onClick={sayHi} aria-label="parler à BOB" className="block cursor-pointer">
          <span className="block" style={{ transform: `scaleX(${face})` }}>
            <span className={`block ${walking ? "bob-walking" : "bob-idle"}`}>
              <Bob scale={5} />
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
