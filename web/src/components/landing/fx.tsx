"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* Animations de la landing : apparition au scroll, compteurs, styles. Toutes en steps(), coupées si reduced motion. */

export function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

export function Reveal({ children, delay = 0, className = "", as = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "section" }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15);
  const El = as as "div";
  return (
    <El ref={ref} className={`bob-rv ${inView ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` } as CSSProperties}>
      {children}
    </El>
  );
}

export function Counter({ to, decimals = 0, suffix = "", prefix = "" }: { to: number; decimals?: number; suffix?: string; prefix?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.4);
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const D = reduce ? 0 : 1100;
    const tick = (t: number) => {
      const p = D === 0 ? 1 : Math.min(1, (t - t0) / D);
      const stepped = Math.floor(p * 14) / 14;
      setV(to * (p >= 1 ? 1 : 1 - Math.pow(1 - stepped, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  const txt = v.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {txt}
      {suffix}
    </span>
  );
}

export function Tag({ children, tone = "light", className = "" }: { children: ReactNode; tone?: "light" | "green" | "dark" | "red" | "yellow" | "blue"; className?: string }) {
  const tones = {
    light: "bg-card text-fg",
    green: "bg-accent text-white",
    dark: "bg-fg text-bg",
    red: "bg-brick-red text-white",
    yellow: "bg-brick-yellow text-fg",
    blue: "bg-brick-blue text-white",
  };
  return <span className={`px-box inline-flex items-center gap-1.5 px-2.5 py-1 font-pixel text-[12px] lowercase leading-none ${tones[tone]} ${className}`}>{children}</span>;
}

export const LANDING_CSS = `
.bob-rv{opacity:0;transform:translateY(20px)}
.bob-rv.is-in{opacity:1;transform:none;transition:opacity .45s steps(5),transform .45s steps(5)}
@keyframes bob-drop{0%{transform:translateY(-260px);opacity:0}10%{opacity:1}100%{transform:translateY(0);opacity:1}}
.bob-drop{animation:bob-drop .55s steps(7) both}
@keyframes bob-cloud{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}
.bob-cloud{animation:bob-cloud linear infinite}
@keyframes bob-cable{0%,100%{height:16%}50%{height:30%}}
.bob-cable{animation:bob-cable 5s steps(10) infinite}
@keyframes bob-walk{from{transform:translateY(0)}to{transform:translateY(-8px)}}
.bob-walking{animation:bob-walk .3s steps(2) infinite}
@keyframes bob-idle{0%,90%{transform:translateY(0)}95%{transform:translateY(-4px)}}
.bob-idle{animation:bob-idle 3s steps(1) infinite}
@keyframes bob-blink{0%,100%{opacity:1}50%{opacity:.25}}
.bob-blink{animation:bob-blink 1s steps(1) infinite}
@keyframes bob-pop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
.bob-pop{animation:bob-pop .25s steps(3) both}
@keyframes bob-eq{0%,100%{height:20%}50%{height:100%}}
.bob-eq{animation:bob-eq .8s steps(4) infinite}
@keyframes bob-smoke{0%{transform:translate(0,0);opacity:.9}100%{transform:translate(18px,-40px);opacity:0}}
.bob-smoke{animation:bob-smoke 3.2s steps(8) infinite}
.bob-lift{transition:transform .15s steps(2)}
.bob-lift:hover{transform:translateY(-6px)}
.bob-grass{background:
  linear-gradient(#5b8a1e 0 10px,#466d14 10px 14px,transparent 14px),
  repeating-linear-gradient(90deg,#9a6a3a 0 16px,#a8743f 16px 32px,#93633a 32px 40px,#a8743f 40px 56px);
}
.bob-dots{background-image:radial-gradient(#1e2433 1px,transparent 1.5px);background-size:16px 16px;opacity:.12}
@media (prefers-reduced-motion: reduce){
  .bob-rv{opacity:1;transform:none}
  .bob-drop,.bob-cloud,.bob-cable,.bob-walking,.bob-idle,.bob-blink,.bob-pop,.bob-eq,.bob-smoke{animation:none!important}
  .bob-lift,.bob-lift:hover{transition:none;transform:none}
}
`;
