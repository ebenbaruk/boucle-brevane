"use client";

import Link from "next/link";
import { Bob, Brick, LOGO } from "@/components/pixel";
import { BrickAssembler } from "@/components/landing/BrickAssembler";
import { Counter, LANDING_CSS, Reveal, Tag } from "@/components/landing/fx";
import { HeroScene } from "@/components/landing/HeroScene";
import { Loop } from "@/components/landing/Loop";

const RED = "#d94a3d", YEL = "#f2b632", BLU = "#3b6fd9", GRN = "#5b8a1e";

const STEPS = [
  { n: "01", t: "Connect", d: "BOB plugs into all your tools and reads everything.", c: BLU },
  { n: "02", t: "Understand", d: "He reasons from first principles and finds the real bottlenecks.", c: YEL },
  { n: "03", t: "Decide", d: "You pick what matters, together. You, and only you, decide.", c: RED },
  { n: "04", t: "Build", d: "He assembles tested bricks into real software.", c: GRN },
  { n: "05", t: "Run", d: "He tests on your history, ships to production, and maintains it.", c: BLU },
];

const FAMILIES = [
  { k: "connect", c: BLU },
  { k: "predict", c: YEL },
  { k: "act", c: RED },
  { k: "control", c: GRN },
];

const BRICKS = [
  { n: "Connectors", d: "ERP, CRM, accounting, phone, email.", c: BLU },
  { n: "Demand forecasting", d: "What you will need, and when.", c: YEL },
  { n: "Stock optimizer", d: "The right stock, in the right place.", c: YEL },
  { n: "Warranty detector", d: "What you should not be paying for.", c: YEL },
  { n: "Follow-up engine", d: "Every overdue invoice, chased.", c: RED },
  { n: "Voice capture", d: "One button, the technician's voice.", c: RED },
  { n: "Field report", d: "Clean, complete, signed.", c: RED },
  { n: "Pricing & contracts", d: "The right price, the right contract.", c: RED },
  { n: "Conversational agent", d: "Answers, follows up, explains.", c: RED },
  { n: "History test bench", d: "Replays the past before anything ships.", c: GRN },
  { n: "Quality judge", d: "Checks every output.", c: GRN },
];

const TOOLS = [
  { n: "Sage", d: "sage.com" },
  { n: "EBP", d: "ebp.com" },
  { n: "Sellsy", d: "sellsy.com" },
  { n: "Aircall", d: "aircall.io" },
  { n: "Outlook", d: "outlook.com" },
  { n: "Teams", d: "teams.microsoft.com" },
  { n: "Salesforce", d: "salesforce.com" },
  { n: "SAP", d: "sap.com" },
  { n: "Slack", d: "slack.com" },
  { n: "HubSpot", d: "hubspot.com" },
  { n: "Notion", d: "notion.so" },
  { n: "Google Sheets", d: "google.com/sheets" },
];

function Cta({ className = "", children = "launch the demo" }: { className?: string; children?: string }) {
  return (
    <Link href="/app" className={`px-btn inline-flex items-center gap-2 bg-accent px-5 py-3 text-[17px] lowercase text-white ${className}`}>
      {children}
      <span aria-hidden>→</span>
    </Link>
  );
}

function PixelBar({ value, max, color, label, note }: { value: number; max: number; color: string; label: string; note: string }) {
  const N = 20;
  const on = Math.round((value / max) * N);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[14px] lowercase">
        <span className="text-muted">{label}</span>
        <span className="font-pixel text-[18px]">{note}</span>
      </div>
      <div className="flex gap-[3px]">
        {Array.from({ length: N }, (_, i) => (
          <span key={i} className="h-4 flex-1" style={{ background: i < on ? color : "rgba(30,36,51,.1)" }} />
        ))}
      </div>
    </div>
  );
}

function SectionHead({ tag, title, sub }: { tag: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-10 max-w-3xl sm:mb-14">
      <Tag>{tag}</Tag>
      <h2 className="mt-4 text-[40px] leading-[0.95] sm:text-[64px]">{title}</h2>
      {sub && <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-muted sm:text-[19px]">{sub}</p>}
    </Reveal>
  );
}

export default function Landing() {
  return (
    <main className="overflow-x-hidden bg-bg text-fg">
      <style>{LANDING_CSS}</style>

      {/* Navigation */}
      <nav className="fixed inset-x-3 top-3 z-50 mx-auto max-w-6xl">
        <div className="px-box flex items-center justify-between gap-3 px-3 py-2">
          <Link href="/" className="flex items-center gap-2" aria-label="bob, home">
            <span className="block h-[22px] w-[36px] overflow-hidden">
              <Bob scale={2} />
            </span>
            <span className="font-pixel text-[24px] leading-none">bob</span>
          </Link>
          <div className="hidden items-center gap-6 text-[15px] lowercase md:flex">
            <a href="#boucle" className="hover:text-accent">the loop</a>
            <a href="#methode" className="hover:text-accent">method</a>
            <a href="#pricing" className="hover:text-accent">pricing</a>
            <a href="#outils" className="hover:text-accent">tools</a>
            <a href="#cas" className="hover:text-accent">case study</a>
            <a href="#briques" className="hover:text-accent">bricks</a>
          </div>
<span className="px-box mr-2 inline-flex font-pixel text-[13px] align-middle"><Link href="/" className="px-2 py-1 hover:text-accent">FR</Link><span className="bg-fg px-2 py-1 text-white">EN</span></span>
                    <Link href="/app" className="px-btn bg-accent px-3 py-1.5 text-[15px] lowercase text-white">
            launch the demo
          </Link>
        </div>
      </nav>

      {/* Hero: pixel art construction site */}
      <HeroScene>
        <div className="mx-auto max-w-6xl px-5 pt-28 sm:pt-32">
          <div className="px-box bg-card/95 p-6 sm:w-[56%] sm:p-8">
            <Tag tone="light" className="rise">
              <span className="bob-blink inline-block h-2 w-2 bg-accent" />
              ai factory for the ceo
            </Tag>
            <h1 className="rise mt-5 text-[46px] leading-[0.92] sm:text-[60px] lg:text-[76px]">BOB builds your company.</h1>
            <p className="rise mt-5 max-w-[44ch] text-[17px] leading-relaxed sm:text-[19px]">
              Your AI engineer. He digs through your company and tells you what to do. You decide. He builds, tests and ships. Then he does it again.
            </p>
            <div className="rise mt-7 flex flex-wrap items-center gap-3">
              <Cta />
              <a href="#boucle" className="px-btn bg-card px-5 py-3 text-[17px] lowercase">
                see the loop
              </a>
            </div>
          </div>
        </div>
      </HeroScene>

      <Loop />

      {/* Demo video */}
      <section id="demo" className="mx-auto max-w-6xl px-5 pt-20 sm:pt-24">
        <SectionHead tag="the demo" title="Bob in action, in 78 seconds." sub="A real recording of the live site: connect, diagnose, build, test, ship." />
        <div className="px-box overflow-hidden bg-fg p-0">
          <video src="/demo.mp4" controls playsInline preload="metadata" poster="/demo-poster.jpg" className="block aspect-[16/10] w-full bg-fg" />
        </div>
      </section>

      {/* The bottleneck */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <SectionHead
          tag="the problem"
          title="The bottleneck is people."
          sub="Transforming a company with AI takes forward deployed engineers today. Rare, expensive, and gone in a few months. BOB does their job, and he stays."
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal className="px-box p-6 sm:p-8">
            <Tag tone="dark">before</Tag>
            <div className="my-6 flex items-end gap-1 opacity-50 grayscale">
              <Brick color={RED} studs={2} scale={4} />
              <span className="mb-1 rotate-12">
                <Brick color={YEL} studs={1} scale={4} />
              </span>
            </div>
            <ul className="space-y-2 text-[17px]">
              <li>Rare engineers you wait months for.</li>
              <li>Toy agents that break on their own.</li>
              <li>Nobody left to maintain it once they are gone.</li>
            </ul>
          </Reveal>
          <Reveal className="px-box p-6 sm:p-8" delay={120}>
            <Tag tone="green">with bob</Tag>
            <div className="my-6 flex flex-col-reverse items-start">
              <Brick color={BLU} studs={4} scale={4} />
              <span className="-mb-2 ml-6 block">
                <Brick color={YEL} studs={3} scale={4} />
              </span>
              <span className="-mb-2 block">
                <Brick color={GRN} studs={2} scale={4} />
              </span>
            </div>
            <ul className="space-y-2 text-[17px]">
              <li>A builder plugged into the whole company.</li>
              <li>Real software, built on bricks that are already tested.</li>
              <li>Tested, shipped to production, maintained by BOB.</li>
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Method in 5 steps */}
      <section id="methode" className="border-y-2 border-fg bg-card">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <SectionHead tag="the method" title="Five steps. One at a time." />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 110} className="flex flex-col">
                <div className="hidden flex-col-reverse items-start pl-2 lg:flex">
                  {Array.from({ length: i + 1 }, (_, k) => (
                    <span key={k} className="block" style={{ marginBottom: k ? -8 : 0, marginLeft: k % 2 ? 12 : 0 }}>
                      <Brick color={s.c} studs={2} scale={4} />
                    </span>
                  ))}
                </div>
                <div className="px-box h-full p-5" style={{ background: "#f3f1e4" }}>
                  <span className="font-pixel text-[14px] text-muted">{s.n}</span>
                  <h3 className="mt-1 text-[28px] leading-none">{s.t}</h3>
                  <p className="mt-3 text-[15px] leading-snug text-muted">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Connected tools */}
      <section id="outils" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <SectionHead tag="step 1 · connect" title="He plugs into everything." sub="Your tools are already talking. BOB listens to all of them at once." />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {TOOLS.map((t, i) => (
            <Reveal key={t.d} delay={i * 50}>
              <div className="px-box bob-lift flex flex-col items-center gap-3 px-2 py-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={LOGO(t.d)} alt={t.n} width={36} height={36} className="h-9 w-9 object-contain" loading="lazy" />
                <span className="text-center text-[13px] lowercase">{t.n}</span>
                <span className="flex items-center gap-1 font-pixel text-[11px] lowercase text-accent">
                  <span className="bob-blink inline-block h-1.5 w-1.5 bg-accent" style={{ animationDelay: `${i * 0.08}s` }} />
                  connected
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Brevane case study */}
      <section id="cas" className="border-y-2 border-fg" style={{ background: "#1e2433", color: "#f3f1e4" }}>
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <Reveal className="mb-12 max-w-3xl">
            <Tag tone="yellow">step 2 · understand</Tag>
            <h2 className="mt-4 text-[40px] leading-[0.95] sm:text-[64px]">Brévane Froid &amp; Cuisine, through BOB&apos;s eyes.</h2>
            <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed opacity-75 sm:text-[19px]">
              A 150-person company. Commercial refrigeration repair in Paris and Lyon. In court-supervised safeguard proceedings.
            </p>
          </Reveal>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { v: <Counter to={310000} />, l: "rows read across 10 sources" },
              { v: <Counter to={54000} />, l: "service calls analyzed" },
              { v: <Counter to={2665} />, l: "service calls in Lyon never invoiced" },
              { v: <Counter to={3.47} decimals={2} prefix="€" suffix="M" />, l: "in receivables" },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 90}>
                <div className="px-box h-full p-4 text-fg sm:p-5">
                  <div className="font-pixel text-[30px] leading-none sm:text-[44px]">{s.v}</div>
                  <p className="mt-2 text-[14px] lowercase leading-snug text-muted">{s.l}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Reveal>
              <div className="px-box h-full space-y-4 p-5 text-fg sm:p-6">
                <h3 className="text-[24px] leading-tight">Breakdowns fixed on the first visit</h3>
                <PixelBar value={90} max={100} color="#9aa1ad" label="what the dispatcher thinks" note="90%" />
                <PixelBar value={66} max={100} color={RED} label="reality" note="66%" />
                <p className="text-[15px] leading-snug">
                  <span className="font-pixel text-[20px] text-[#d94a3d]">79%</span> of unresolved breakdowns end in &ldquo;part to order&rdquo;.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="px-box h-full space-y-4 p-5 text-fg sm:p-6">
                <h3 className="text-[24px] leading-tight">Days to get paid</h3>
                <PixelBar value={50} max={80} color="#9aa1ad" label="what the CFO thinks" note="50 days" />
                <PixelBar value={75} max={80} color={RED} label="reality" note="75 days" />
                <p className="text-[15px] leading-snug">Nobody was lying. The numbers were scattered across 10 sources.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Brick library */}
      <section id="briques" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <SectionHead
          tag="the library"
          title="Bricks, already tested."
          sub="Our job: design solid, maintainable, customizable bricks. BOB's job: assemble them for your company."
        />
        <div className="mb-6 flex flex-wrap gap-2">
          {FAMILIES.map((f) => (
            <span key={f.k} className="px-box inline-flex items-center gap-2 px-2.5 py-1 font-pixel text-[13px] lowercase">
              <span className="inline-block h-3 w-3" style={{ background: f.c }} />
              {f.k}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {BRICKS.map((b, i) => (
            <Reveal key={b.n} delay={(i % 4) * 70}>
              <div className="px-box bob-lift flex h-full flex-col gap-3 p-4">
                <Brick color={b.c} studs={2} scale={4} />
                <h3 className="text-[19px] leading-tight">{b.n}</h3>
                <p className="text-[14px] leading-snug text-muted">{b.d}</p>
              </div>
            </Reveal>
          ))}
          <Reveal delay={210}>
            <div className="flex h-full flex-col justify-center gap-2 border-2 border-dashed border-fg/40 p-4 text-[14px] text-muted">
              <span className="font-pixel text-[19px] text-fg">+ your brick</span>
              BOB can also create a new one, or train a model.
            </div>
          </Reveal>
        </div>
      </section>

      {/* Assembly */}
      <section className="border-y-2 border-fg bg-card">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <SectionHead
            tag="steps 4 and 5 · build, run"
            title="One brick alone does nothing."
            sub="Put together, they become software. Here are the three systems BOB built for Brévane."
          />
          <BrickAssembler />
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-24 sm:py-28">
        <SectionHead tag="pricing" title="Free to start. Under €10k to build." sub="We sell what a team of forward deployed engineers would deliver, at a price any CEO can sign alone." />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="px-box p-7">
            <p className="font-pixel text-[14px] lowercase text-muted">1 · diagnosis</p>
            <p className="mt-3 text-[44px] font-bold tracking-tight">Free</p>
            <p className="text-[15px] text-muted">in 48 hours</p>
            <p className="mt-5 text-[15px] leading-relaxed">Bob connects to your tools and shows you the thesis, the blind spots and every leak, in euros, with sources. You see the money before you pay anything.</p>
          </div>
          <div className="px-box bg-[#fff8e1] p-7">
            <p className="font-pixel text-[14px] lowercase text-muted">2 · build</p>
            <p className="mt-3 text-[44px] font-bold tracking-tight">€9,900</p>
            <p className="text-[15px] text-muted">one-off · your first 3 systems in 30 days</p>
            <p className="mt-5 text-[15px] leading-relaxed">Bob builds, tests on your history and ships your first systems. Under €10k: no board, no court approval needed.</p>
          </div>
          <div className="px-box p-7">
            <p className="font-pixel text-[14px] lowercase text-muted">3 · subscription</p>
            <p className="mt-3 text-[44px] font-bold tracking-tight">€1,490<span className="text-[18px] font-medium text-muted"> / month</span></p>
            <p className="text-[15px] text-muted">Bob keeps the loop running</p>
            <p className="mt-5 text-[15px] leading-relaxed">Monitoring, maintenance, a new diagnosis every month and new systems as the company changes. Cancel anytime.</p>
          </div>
        </div>
        <p className="mt-6 text-[15px] text-muted">A single forward deployed engineer costs €150k to €200k a year. Bob costs less than €28k in year one.</p>
      </section>

      {/* Final call to action */}
      <section className="relative overflow-hidden">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-24 sm:py-32 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-2xl">
            <h2 className="text-[44px] leading-[0.92] sm:text-[80px]">Your company deserves its builder.</h2>
            <p className="mt-5 text-[17px] text-muted sm:text-[19px]">Plug in your tools. BOB handles the rest.</p>
            <Cta className="mt-8" />
          </Reveal>
          <Reveal delay={150} className="flex items-end gap-4">
            <Bob scale={7} />
            <div className="flex flex-col-reverse items-start">
              {[RED, YEL, BLU, GRN, RED].map((c, i) => (
                <span key={i} className="block" style={{ marginBottom: i ? -8 : 0, marginLeft: i % 2 ? 12 : 0 }}>
                  <Brick color={c} studs={2} scale={4} />
                </span>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="bob-grass h-[56px]" />
      </section>

      <footer className="bg-fg px-5 py-6 text-bg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-[13px] lowercase">
          <span className="font-pixel text-[18px]">bob</span>
          <span className="opacity-70">the ai factory that builds your company, brick by brick.</span>
        </div>
      </footer>
    </main>
  );
}
