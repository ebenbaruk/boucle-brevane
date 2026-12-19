"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Données                                                             */
/* ------------------------------------------------------------------ */

type Kind = "data" | "model" | "act" | "ctrl";

const GRAD: Record<Kind, string> = {
  data: "linear-gradient(135deg,#0071e3,#4fa8ff)",
  model: "linear-gradient(135deg,#6e3bf5,#a98bff)",
  act: "linear-gradient(135deg,#12915a,#3fcf8e)",
  ctrl: "linear-gradient(135deg,#1d1d1f,#5b5b63)",
};

const KIND_LABEL: Record<Kind, string> = {
  data: "Connecter",
  model: "Modéliser",
  act: "Agir",
  ctrl: "Contrôler",
};

const TOOLS = [
  { n: "Sage", m: "S", c: "#00a651" },
  { n: "EBP", m: "E", c: "#e4002b" },
  { n: "Sellsy", m: "Se", c: "#1c6cf4" },
  { n: "Salesforce", m: "Sf", c: "#00a1e0" },
  { n: "SAP", m: "SAP", c: "#0a6ed1" },
  { n: "Slack", m: "Sl", c: "#4a154b" },
  { n: "Teams", m: "T", c: "#5059c9" },
  { n: "Outlook", m: "O", c: "#0078d4" },
  { n: "Aircall", m: "A", c: "#00b388" },
  { n: "Excel", m: "X", c: "#217346" },
  { n: "HubSpot", m: "H", c: "#ff7a59" },
  { n: "Notion", m: "N", c: "#1d1d1f" },
];

const BRICKS: { t: string; s: string; k: Kind }[] = [
  { t: "Connecteurs", s: "ERP, CRM, compta, téléphonie", k: "data" },
  { t: "Lecture de documents", s: "Factures, bons, contrats", k: "data" },
  { t: "Prévision de demande", s: "Modèle entraîné sur vos données", k: "model" },
  { t: "Optimiseur", s: "Tournées, stock, planning", k: "model" },
  { t: "Capture vocale terrain", s: "Un bouton, zéro saisie", k: "act" },
  { t: "Moteur de relances", s: "Mails, SMS, appels", k: "act" },
  { t: "Agent conversationnel", s: "Clients, équipes, fournisseurs", k: "act" },
  { t: "Juge qualité", s: "Tests automatiques, garde-fous", k: "ctrl" },
  { t: "Tableau de bord dirigeant", s: "Ce qui compte, en direct", k: "ctrl" },
];

const RECIPES: { name: string; out: string; bricks: { t: string; k: Kind }[] }[] = [
  {
    name: "Kit camion prédictif",
    out: "La bonne pièce dans le bon camion, avant le départ.",
    bricks: [
      { t: "Connecteur ERP", k: "data" },
      { t: "Prévision de demande", k: "model" },
      { t: "Optimiseur de stock", k: "model" },
      { t: "Tests sur historique", k: "ctrl" },
    ],
  },
  {
    name: "Relances automatiques",
    out: "Chaque facture suivie jusqu’au paiement.",
    bricks: [
      { t: "Connecteur compta", k: "data" },
      { t: "Lecture de documents", k: "data" },
      { t: "Moteur de relances", k: "act" },
      { t: "Juge qualité", k: "ctrl" },
    ],
  },
  {
    name: "App terrain vocale",
    out: "Le technicien parle. Rapport et reçu partent.",
    bricks: [
      { t: "Capture vocale terrain", k: "act" },
      { t: "Agent conversationnel", k: "act" },
      { t: "Connecteur ERP", k: "data" },
      { t: "Juge qualité", k: "ctrl" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Hooks et primitives                                                 */
/* ------------------------------------------------------------------ */

function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);
  return (
    <div ref={ref} data-in={seen} className={`rv ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function Counter({
  to,
  decimals = 0,
  suffix = "",
  className = "",
}: {
  to: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setV(to);
          return;
        }
        const start = performance.now();
        const dur = 1600;
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          setV(to * eased);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {v.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

function Logo() {
  return (
    <div className="grid h-7 w-7 place-items-center rounded-lg bg-fg">
      <div className="h-2.5 w-2.5 rotate-45 rounded-[3px] border-2 border-white" />
    </div>
  );
}

function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 ${className}`} fill="none" aria-hidden>
      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" aria-hidden>
      <path d="M3 8h10m-4-4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Cta({ dark = true, children }: { dark?: boolean; children: ReactNode }) {
  return (
    <a
      href="/app"
      className={`group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium transition-all hover:scale-[1.02] active:scale-[0.98] ${
        dark ? "bg-fg text-white shadow-[0_8px_30px_-8px_rgba(0,0,0,0.45)]" : "bg-white text-fg"
      }`}
    >
      {children}
      <Arrow />
    </a>
  );
}

function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`text-[13px] font-semibold uppercase tracking-[0.14em] ${light ? "text-white/50" : "text-accent"}`}>
      {children}
    </p>
  );
}

function Brick({ t, k, s, className = "", style }: { t: string; k: Kind; s?: string; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative ${className}`} style={style}>
      <div className="absolute -top-[5px] left-5 flex gap-2.5" aria-hidden>
        <span className="h-[7px] w-6 rounded-t-md opacity-90" style={{ background: GRAD[k] }} />
        <span className="h-[7px] w-6 rounded-t-md opacity-90" style={{ background: GRAD[k] }} />
      </div>
      <div
        className="relative rounded-xl px-4 py-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_16px_-8px_rgba(0,0,0,0.35)]"
        style={{ background: GRAD[k] }}
      >
        <p className="text-[14px] font-semibold leading-tight tracking-tight">{t}</p>
        {s && <p className="mt-0.5 text-[12px] leading-tight text-white/75">{s}</p>}
      </div>
    </div>
  );
}

function BrickStack({ recipe, on }: { recipe: (typeof RECIPES)[number]; on: boolean }) {
  return (
    <div className="flex flex-col items-stretch gap-3">
      {recipe.bricks.map((b, i) => (
        <Brick
          key={`${recipe.name}-${b.t}`}
          t={b.t}
          k={b.k}
          className={on ? "drop" : "opacity-0"}
          style={{ animationDelay: `${i * 140}ms`, marginLeft: `${(i % 2) * 18}px`, marginRight: `${((i + 1) % 2) * 18}px` }}
        />
      ))}
      <div
        className={`mt-2 rounded-2xl border border-line bg-white p-4 ${on ? "drop" : "opacity-0"}`}
        style={{ animationDelay: `${recipe.bricks.length * 140 + 120}ms` }}
      >
        <div className="flex items-center gap-2">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-ok text-white">
            <Check className="h-3 w-3" />
          </span>
          <p className="text-[15px] font-semibold tracking-tight">{recipe.name}</p>
        </div>
        <p className="mt-1 text-[13px] text-muted">{recipe.out}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Visuels des étapes                                                  */
/* ------------------------------------------------------------------ */

function VisConnect({ on }: { on: boolean }) {
  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
      {TOOLS.map((t, i) => (
        <div
          key={t.n}
          data-on={on}
          className="tile flex flex-col items-center gap-2 rounded-2xl border border-line bg-white px-1 py-3.5"
          style={{ transitionDelay: `${i * 90}ms` }}
        >
          <div className="relative">
            <div
              className="grid h-10 w-10 place-items-center rounded-xl text-[13px] font-bold tracking-tight text-white"
              style={{ background: t.c }}
            >
              {t.m}
            </div>
            <span className="tile-dot absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-ok" />
          </div>
          <span className="text-[11px] font-medium text-muted">{t.n}</span>
        </div>
      ))}
    </div>
  );
}

function VisUnderstand({ on }: { on: boolean }) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-line bg-white p-5">
        <p className="text-[12px] font-semibold uppercase tracking-wider text-muted">Ce que l’équipe croit</p>
        <p className="mt-2 text-[17px] text-muted line-through decoration-[#ff3b30]/60 decoration-2">
          « On règle 9 pannes sur 10 au premier passage. »
        </p>
      </div>
      <div
        className={`rounded-2xl p-5 text-white transition-all duration-700 ${on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
        style={{ background: "linear-gradient(135deg,#0b0b12,#1b1640)", transitionDelay: "350ms" }}
      >
        <p className="text-[12px] font-semibold uppercase tracking-wider text-[#a98bff]">Ce que montrent les données</p>
        <p className="mt-2 text-[20px] font-semibold leading-snug tracking-tight">
          66 % seulement. Et 85 % des échecs viennent d’une pièce absente du camion.
        </p>
        <p className="mt-3 text-[12px] text-white/50">Source · 54 000 interventions croisées avec le stock</p>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        {["Goulot", "Fuite d’argent", "Angle mort"].map((c, i) => (
          <span
            key={c}
            className={`rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-medium transition-all duration-500 ${on ? "opacity-100" : "opacity-0"}`}
            style={{ transitionDelay: `${700 + i * 120}ms` }}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function VisDecide({ on }: { on: boolean }) {
  const rows = [
    { t: "Kit camion prédictif", i: "85 % des échecs ciblés", s: 0, w: 34, c: GRAD.model },
    { t: "Relances automatiques", i: "3,47 M€ de créances", s: 16, w: 36, c: GRAD.act },
    { t: "App terrain vocale", i: "Zéro saisie au retour", s: 44, w: 56, c: GRAD.data },
  ];
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="mb-4 flex items-center justify-between text-[11px] font-medium text-muted">
        <span>Plan à 90 jours</span>
        <span className="flex gap-6 tabular-nums">
          <span>J0</span>
          <span>J30</span>
          <span>J60</span>
          <span>J90</span>
        </span>
      </div>
      <div className="space-y-4">
        {rows.map((r, i) => (
          <div key={r.t}>
            <div className="flex items-center gap-3">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent text-white">
                <Check className="h-3 w-3" />
              </span>
              <p className="text-[14px] font-semibold tracking-tight">{r.t}</p>
              <p className="ml-auto text-right text-[12px] text-muted">{r.i}</p>
            </div>
            <div className="relative mt-2 ml-8 h-2 rounded-full bg-[#f2f2f5]">
              <div
                className="absolute inset-y-0 rounded-full transition-[width] duration-[1100ms] ease-out"
                style={{ left: `${r.s}%`, width: on ? `${r.w}%` : "0%", background: r.c, transitionDelay: `${200 + i * 220}ms` }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 border-t border-line pt-4 text-[12px] text-muted">Chaque ligne : coût, gain, source, risque.</p>
    </div>
  );
}

function VisOperate({ on }: { on: boolean }) {
  const steps = [
    "Testé sur l’historique",
    "Mis en production",
    "Dérive détectée, modèle réentraîné",
    "Nouvelle boucle lancée",
  ];
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-semibold tracking-tight">Kit camion prédictif</p>
        <span className="flex items-center gap-1.5 rounded-full bg-ok/10 px-2.5 py-1 text-[11px] font-semibold text-ok">
          <span className="live h-1.5 w-1.5 rounded-full bg-ok" />
          En production
        </span>
      </div>
      <svg viewBox="0 0 300 80" className="mt-4 h-20 w-full" fill="none" aria-hidden>
        <defs>
          <linearGradient id="sp" x1="0" x2="1">
            <stop offset="0" stopColor="#6e3bf5" />
            <stop offset="1" stopColor="#12915a" />
          </linearGradient>
        </defs>
        <path
          d="M0 62 C30 60 45 56 70 50 S110 44 130 52 S160 58 180 40 S230 22 260 18 S290 14 300 12"
          stroke="url(#sp)"
          strokeWidth="3"
          strokeLinecap="round"
          className={on ? "draw" : "opacity-0"}
          pathLength={1}
        />
      </svg>
      <ul className="mt-3 space-y-2.5">
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex items-center gap-2.5 text-[13px] transition-all duration-500 ${on ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}
            style={{ transitionDelay: `${500 + i * 180}ms` }}
          >
            <span className="grid h-4 w-4 place-items-center rounded-full bg-fg text-white">
              <Check className="h-2.5 w-2.5" />
            </span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

const STEPS: { n: string; t: string; line: string; vis: (on: boolean) => ReactNode }[] = [
  { n: "01", t: "Connecter", line: "Branché sur tous vos outils. En un jour, sans projet IT.", vis: (on) => <VisConnect on={on} /> },
  {
    n: "02",
    t: "Comprendre",
    line: "Il raisonne en premiers principes, comme un dirigeant opérationnel. Il trouve ce que personne ne voit.",
    vis: (on) => <VisUnderstand on={on} />,
  },
  {
    n: "03",
    t: "Décider",
    line: "Vous choisissez ce qui compte. Chaque proposition est chiffrée, sourcée, séquencée.",
    vis: (on) => <VisDecide on={on} />,
  },
  {
    n: "04",
    t: "Construire",
    line: "De vrais logiciels, pas des chatbots. Assemblés à partir de briques testées.",
    vis: (on) => <BrickStack recipe={RECIPES[0]} on={on} />,
  },
  {
    n: "05",
    t: "Opérer",
    line: "Il teste, déploie, surveille et corrige. Seul. Puis la boucle recommence.",
    vis: (on) => <VisOperate on={on} />,
  },
];

function StepRow({ step, flip }: { step: (typeof STEPS)[number]; flip: boolean }) {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="grid items-center gap-10 py-14 md:grid-cols-2 md:gap-20 md:py-20">
      <div className={`rv ${flip ? "md:order-2" : ""}`} data-in={on}>
        <p className="font-mono text-[13px] text-muted">{step.n}</p>
        <h3 className="mt-3 text-[clamp(36px,5vw,56px)] font-semibold leading-[1] tracking-[-0.04em]">{step.t}</h3>
        <p className="mt-5 max-w-md text-[19px] leading-relaxed text-muted">{step.line}</p>
      </div>
      <div className={`mx-auto w-full max-w-[460px] ${flip ? "md:order-1" : ""}`}>{step.vis(on)}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

const FEED: { tag: string; c: string; txt: string }[] = [
  { tag: "Connexion", c: "#0071e3", txt: "Sage, Aircall, Outlook, Excel" },
  { tag: "Lecture", c: "#0071e3", txt: "54 000 interventions, 93 000 appels, 37 000 mails" },
  { tag: "Goulot", c: "#6e3bf5", txt: "85 % des échecs : pièce absente du camion" },
  { tag: "Fuite", c: "#6e3bf5", txt: "2 252 interventions Lyon jamais facturées" },
  { tag: "Décision", c: "#1d1d1f", txt: "Kit camion prédictif, validé par le CEO" },
  { tag: "Build", c: "#12915a", txt: "4 briques assemblées, testées sur l’historique" },
  { tag: "Live", c: "#12915a", txt: "En production, surveillé en continu" },
];

function HeroConsole() {
  const pills = ["Connecter", "Comprendre", "Décider", "Construire", "Opérer"];
  return (
    <div className="relative mx-auto mt-16 w-full max-w-3xl md:mt-20">
      <div className="absolute -inset-x-10 -inset-y-8 -z-10 rounded-[40px] bg-[radial-gradient(60%_60%_at_30%_30%,rgba(0,113,227,0.16),transparent),radial-gradient(50%_60%_at_80%_70%,rgba(110,59,245,0.16),transparent)] blur-2xl" />
      <div className="f-in overflow-hidden rounded-3xl border border-black/[0.06] bg-white/80 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)] backdrop-blur-xl" style={{ animationDelay: "350ms" }}>
        <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5ea]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5ea]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5ea]" />
          </div>
          <p className="truncate text-[12px] font-medium text-muted">Forge · Brévane Froid &amp; Cuisine</p>
          <span className="ml-auto flex items-center gap-1.5 text-[11px] font-semibold text-ok">
            <span className="live h-1.5 w-1.5 rounded-full bg-ok" />
            Actif
          </span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto px-5 pt-4 [scrollbar-width:none]">
          {pills.map((p, i) => (
            <span
              key={p}
              className="f-pill shrink-0 rounded-full border border-line px-3 py-1 text-[12px] font-medium"
              style={{ animationDelay: `${700 + i * 650}ms` }}
            >
              {p}
            </span>
          ))}
        </div>
        <ul className="space-y-2.5 px-5 pb-6 pt-5 text-left font-mono text-[12.5px] sm:text-[13px]">
          {FEED.map((f, i) => (
            <li key={f.tag} className="f-in flex items-baseline gap-3" style={{ animationDelay: `${800 + i * 460}ms` }}>
              <span className="w-[74px] shrink-0 font-sans text-[11px] font-semibold uppercase tracking-wider" style={{ color: f.c }}>
                {f.tag}
              </span>
              <span className="text-fg/80">{f.txt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-36 text-center md:pb-32 md:pt-44">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] [background-image:linear-gradient(to_right,#e8e8ed_1px,transparent_1px),linear-gradient(to_bottom,#e8e8ed_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_40%,transparent_100%)]"
      />
      <div className="f-in mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-[13px] font-medium backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: GRAD.model }} />
        AI Factory pour dirigeants
      </div>
      <h1
        className="f-in mx-auto mt-7 max-w-5xl text-[clamp(46px,9vw,112px)] font-semibold leading-[0.95] tracking-[-0.055em]"
        style={{ animationDelay: "80ms" }}
      >
        Votre entreprise,
        <br />
        <span className="grad-text">reconstruite par l’IA.</span>
      </h1>
      <p
        className="f-in mx-auto mt-7 max-w-2xl text-[clamp(18px,2.2vw,22px)] leading-snug text-muted"
        style={{ animationDelay: "160ms" }}
      >
        Forge remplace les ingénieurs que vous ne pouvez pas recruter. Il comprend tout, décide avec vous, construit et maintient.
      </p>
      <div className="f-in mt-10 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "240ms" }}>
        <Cta>Lancer la démo</Cta>
        <a href="#methode" className="inline-flex h-12 items-center rounded-full px-5 text-[15px] font-medium text-accent hover:underline">
          Voir la méthode
        </a>
      </div>
      <HeroConsole />
    </section>
  );
}

function Bottleneck() {
  return (
    <section className="px-6 py-24 md:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Eyebrow>Le problème</Eyebrow>
          <h2 className="mt-4 max-w-4xl text-[clamp(38px,6vw,76px)] font-semibold leading-[1] tracking-[-0.045em]">
            Le goulot, ce n’est pas l’IA.
            <br />
            <span className="text-muted">C’est l’humain.</span>
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <Reveal delay={80}>
            <div className="h-full rounded-3xl border border-line bg-white p-8 md:p-10">
              <p className="text-[13px] font-semibold uppercase tracking-wider text-muted">Forward deployed engineers</p>
              <ul className="mt-6 space-y-4 text-[19px] tracking-tight text-muted">
                <li>Rares, chers, longs à recruter.</li>
                <li>Un chantier à la fois.</li>
                <li>Ils partent, le savoir aussi.</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div
              className="h-full rounded-3xl p-8 text-white md:p-10"
              style={{ background: "linear-gradient(140deg,#0b0b12 0%,#1a1640 60%,#0f2a4a 100%)" }}
            >
              <p className="text-[13px] font-semibold uppercase tracking-wider text-[#a98bff]">Forge</p>
              <ul className="mt-6 space-y-4 text-[19px] font-medium tracking-tight">
                <li>Branché en un jour.</li>
                <li>Tous les chantiers en parallèle.</li>
                <li>Il construit, puis il maintient.</li>
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Method() {
  return (
    <section id="methode" className="scroll-mt-20 border-t border-line bg-white px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <Eyebrow>La méthode</Eyebrow>
          <h2 className="mx-auto mt-4 max-w-3xl text-[clamp(38px,6vw,76px)] font-semibold leading-[1] tracking-[-0.045em]">
            Cinq gestes.
            <br />
            Une boucle sans fin.
          </h2>
        </Reveal>
        <div className="mt-8 divide-y divide-line">
          {STEPS.map((s, i) => (
            <StepRow key={s.n} step={s} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Bricks() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!on || !auto) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % RECIPES.length), 4200);
    return () => window.clearInterval(id);
  }, [on, auto]);

  return (
    <section id="briques" className="scroll-mt-20 px-6 py-24 md:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Eyebrow>Les briques</Eyebrow>
          <h2 className="mt-4 max-w-4xl text-[clamp(38px,6vw,76px)] font-semibold leading-[1] tracking-[-0.045em]">
            Des briques Lego.
            <br />
            <span className="grad-text">Des systèmes sur mesure.</span>
          </h2>
          <p className="mt-6 max-w-xl text-[19px] leading-relaxed text-muted">
            Nous concevons des briques testées et maintenables. Forge les assemble pour votre entreprise.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {BRICKS.map((b, i) => (
            <Reveal key={b.t} delay={(i % 3) * 80}>
              <div className="group">
                <Brick t={b.t} s={b.s} k={b.k} className="transition-transform duration-300 group-hover:-translate-y-1" />
                <p className="mt-2 pl-1 text-[11px] font-medium uppercase tracking-wider text-muted">{KIND_LABEL[b.k]}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div ref={ref} className="mt-20 overflow-hidden rounded-[32px] border border-line bg-white">
          <div className="grid md:grid-cols-[1fr_1.1fr]">
            <div className="border-b border-line p-8 md:border-b-0 md:border-r md:p-12">
              <p className="text-[13px] font-semibold uppercase tracking-wider text-muted">Un système = des briques</p>
              <h3 className="mt-3 text-[clamp(28px,3.4vw,40px)] font-semibold leading-[1.05] tracking-[-0.035em]">
                Assemblé, testé,
                <br />
                livré.
              </h3>
              <div className="mt-8 flex flex-col gap-2" role="tablist">
                {RECIPES.map((r, i) => (
                  <button
                    key={r.name}
                    role="tab"
                    aria-selected={i === idx}
                    onClick={() => {
                      setIdx(i);
                      setAuto(false);
                    }}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-left text-[15px] font-medium transition-colors ${
                      i === idx ? "bg-fg text-white" : "text-muted hover:bg-[#f5f5f7] hover:text-fg"
                    }`}
                  >
                    {r.name}
                    <span className="text-[12px] opacity-60">{r.bricks.length} briques</span>
                  </button>
                ))}
              </div>
              <p className="mt-8 text-[14px] leading-relaxed text-muted">
                Une brique manque ? Forge la crée. Un modèle n’existe pas ? Il l’entraîne.
              </p>
            </div>
            <div className="bg-[#f7f7fa] p-8 md:p-12">
              <BrickStack key={RECIPES[idx].name} recipe={RECIPES[idx]} on={on} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CaseStudy() {
  const facts: { v: ReactNode; l: string }[] = [
    { v: <Counter to={66} suffix=" %" />, l: "des pannes réglées au 1er passage" },
    { v: <Counter to={85} suffix=" %" />, l: "des échecs : une pièce absente du camion" },
    { v: <Counter to={2252} />, l: "interventions Lyon jamais facturées" },
    { v: <Counter to={75} suffix=" j" />, l: "pour être payé" },
    { v: <Counter to={3.47} decimals={2} suffix=" M€" />, l: "de créances clients" },
  ];
  return (
    <section id="cas" className="scroll-mt-20 bg-[#0a0a0f] px-6 py-24 text-white md:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Eyebrow light>Le cas réel</Eyebrow>
          <h2 className="mt-4 max-w-4xl text-[clamp(38px,6vw,76px)] font-semibold leading-[1] tracking-[-0.045em]">
            Brévane Froid &amp; Cuisine.
          </h2>
          <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-white/60">
            150 personnes. Froid commercial, Paris et Lyon. En procédure de sauvegarde. Forge a tout lu.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-3">
          {[
            { n: 54000, l: "interventions" },
            { n: 93000, l: "appels" },
            { n: 37000, l: "mails" },
          ].map((x) => (
            <div key={x.l} className="bg-[#0a0a0f] p-8">
              <p className="text-[clamp(40px,5vw,60px)] font-semibold tracking-[-0.045em]">
                <Counter to={x.n} />
              </p>
              <p className="mt-1 text-[15px] text-white/50">{x.l} analysés</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5">
          {facts.map((f, i) => (
            <Reveal key={f.l} delay={i * 70}>
              <p className="cs-num text-[clamp(32px,3.6vw,46px)] font-semibold leading-none tracking-[-0.04em]">{f.v}</p>
              <p className="mt-3 text-[14px] leading-snug text-white/55">{f.l}</p>
            </Reveal>
          ))}
        </div>

        <p className="mt-24 text-[13px] font-semibold uppercase tracking-wider text-white/40">Construit par Forge</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Reveal>
            <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7">
              <div className="flex h-28 items-end gap-2">
                {[40, 72, 55, 90, 64, 82, 48].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-md" style={{ height: `${h}%`, background: i === 3 ? GRAD.model : "rgba(255,255,255,0.12)" }} />
                ))}
              </div>
              <p className="mt-6 text-[19px] font-semibold tracking-tight">Kit camion prédictif</p>
              <p className="mt-1.5 text-[14px] text-white/55">Prévoit les pièces de demain. Charge le bon camion.</p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7">
              <div className="flex h-28 flex-col justify-center gap-2.5">
                {[
                  { d: "J+5", t: "Rappel courtois" },
                  { d: "J+30", t: "Relance ferme" },
                  { d: "J+45", t: "Mise en demeure" },
                ].map((r, i) => (
                  <div key={r.d} className="flex items-center gap-3 text-[13px]">
                    <span className="w-10 font-mono text-white/40">{r.d}</span>
                    <span className="h-2 w-2 rounded-full" style={{ background: i === 2 ? "#3fcf8e" : "rgba(255,255,255,0.35)" }} />
                    <span className="text-white/80">{r.t}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-[19px] font-semibold tracking-tight">Relances automatiques</p>
              <p className="mt-1.5 text-[14px] text-white/55">Chaque facture suivie. Les 2 252 oubliées, rattrapées.</p>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7">
              <div className="flex h-28 items-center justify-center">
                <div className="relative grid h-28 w-16 place-items-center rounded-[18px] border border-white/20 bg-black">
                  <span className="mic grid h-9 w-9 place-items-center rounded-full" style={{ background: GRAD.data }}>
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
                      <rect x="5.5" y="2" width="5" height="8" rx="2.5" fill="white" />
                      <path d="M3.5 8a4.5 4.5 0 009 0M8 12.5V14" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              </div>
              <p className="mt-6 text-[19px] font-semibold tracking-tight">App terrain vocale</p>
              <p className="mt-1.5 text-[14px] text-white/55">Un bouton. Le technicien parle. Rapport et reçu partent.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ForWho() {
  const pts = [
    { t: "PME et ETI", s: "De 50 à 500 personnes." },
    { t: "Sans équipe tech", s: "Pas d’ingénieurs à recruter." },
    { t: "Un seul utilisateur", s: "Vous. Forge fait le reste." },
  ];
  return (
    <section id="pour-qui" className="scroll-mt-20 px-6 py-24 md:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Eyebrow>Pour qui</Eyebrow>
          <h2 className="mt-4 max-w-4xl text-[clamp(38px,6vw,76px)] font-semibold leading-[1] tracking-[-0.045em]">
            Pour le CEO.
            <br />
            <span className="text-muted">Et seulement lui.</span>
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {pts.map((p, i) => (
            <Reveal key={p.t} delay={i * 90}>
              <div className="h-full rounded-3xl border border-line bg-white p-8">
                <p className="text-[24px] font-semibold tracking-[-0.03em]">{p.t}</p>
                <p className="mt-2 text-[16px] text-muted">{p.s}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="px-6 pb-24">
      <Reveal>
        <div
          className="relative mx-auto max-w-6xl overflow-hidden rounded-[36px] px-8 py-20 text-center text-white md:py-28"
          style={{ background: "linear-gradient(135deg,#0071e3 0%,#6e3bf5 55%,#12915a 120%)" }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(255,255,255,0.25),transparent)]" />
          <h2 className="relative mx-auto max-w-3xl text-[clamp(38px,6vw,72px)] font-semibold leading-[1] tracking-[-0.045em]">
            Votre premier système, cette semaine.
          </h2>
          <p className="relative mt-5 text-[19px] text-white/80">Connectez vos outils. Forge s’occupe du reste.</p>
          <div className="relative mt-10">
            <Cta dark={false}>Lancer la démo</Cta>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Nav() {
  const links = [
    { h: "#methode", t: "Méthode" },
    { h: "#briques", t: "Briques" },
    { h: "#cas", t: "Cas réel" },
    { h: "#pour-qui", t: "Pour qui" },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/[0.05] bg-[#fbfbfd]/75 backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-8 px-6">
        <a href="#top" className="flex items-center gap-2.5">
          <Logo />
          <span className="text-[17px] font-semibold tracking-[-0.02em]">Forge</span>
        </a>
        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a key={l.h} href={l.h} className="text-[13px] text-muted transition-colors hover:text-fg">
              {l.t}
            </a>
          ))}
        </div>
        <a
          href="/app"
          className="ml-auto inline-flex h-8 items-center rounded-full bg-fg px-4 text-[13px] font-medium text-white transition-transform hover:scale-[1.03]"
        >
          Lancer la démo
        </a>
      </nav>
    </header>
  );
}

const CSS = `
.rv{opacity:0;transform:translateY(18px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.rv[data-in="true"]{opacity:1;transform:none}
@keyframes f-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.f-in{animation:f-up .8s cubic-bezier(.2,.7,.2,1) both}
@keyframes f-pill{from{background:transparent;color:#6e6e73;border-color:#e8e8ed}to{background:#1d1d1f;color:#fff;border-color:#1d1d1f}}
.f-pill{color:#6e6e73;animation:f-pill .35s ease-out both}
@keyframes drop{0%{opacity:0;transform:translateY(-28px) scale(.97)}70%{opacity:1;transform:translateY(3px)}100%{opacity:1;transform:none}}
.drop{animation:drop .6s cubic-bezier(.2,.8,.2,1) both}
.tile{opacity:.35;filter:grayscale(1);transform:scale(.96);transition:opacity .5s ease,filter .5s ease,transform .5s cubic-bezier(.2,.8,.2,1)}
.tile .tile-dot{opacity:0;transform:scale(.4);transition:all .35s ease;transition-delay:inherit}
.tile[data-on="true"]{opacity:1;filter:none;transform:none}
.tile[data-on="true"] .tile-dot{opacity:1;transform:none}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.draw{stroke-dasharray:1;animation:draw 1.6s cubic-bezier(.4,0,.2,1) .2s both}
@keyframes live{0%,100%{opacity:1}50%{opacity:.35}}
.live{animation:live 1.6s ease-in-out infinite}
@keyframes mic{0%{box-shadow:0 0 0 0 rgba(79,168,255,.55)}100%{box-shadow:0 0 0 16px rgba(79,168,255,0)}}
.mic{animation:mic 1.6s ease-out infinite}
.grad-text{background:linear-gradient(92deg,#0071e3 0%,#6e3bf5 55%,#12915a 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.cs-num{background:linear-gradient(180deg,#fff 30%,rgba(255,255,255,.55));-webkit-background-clip:text;background-clip:text;color:transparent}
@media (prefers-reduced-motion:reduce){
  .rv,.f-in,.drop,.tile,.tile .tile-dot{opacity:1!important;transform:none!important;filter:none!important;animation:none!important;transition:none!important}
  .f-pill,.live,.mic,.draw{animation:none!important}
  .draw{stroke-dasharray:none}
  html{scroll-behavior:auto}
}
html{scroll-behavior:smooth}
`;

export default function Landing() {
  return (
    <main id="top" className="overflow-x-clip">
      <style>{CSS}</style>
      <Nav />
      <Hero />
      <Bottleneck />
      <Method />
      <Bricks />
      <CaseStudy />
      <ForWho />
      <FinalCta />
      <footer className="border-t border-line px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-[13px] text-muted">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="font-medium text-fg">Forge</span>
            <span>· L’usine à IA des dirigeants</span>
          </div>
          <a href="/app" className="text-accent hover:underline">
            Lancer la démo
          </a>
        </div>
      </footer>
    </main>
  );
}
