"use client";

import Link from "next/link";
import { Bob, Brick, LOGO } from "@/components/pixel";
import { BrickAssembler } from "@/components/landing-fr/BrickAssembler";
import { Counter, LANDING_CSS, Reveal, Tag } from "@/components/landing-fr/fx";
import { HeroScene } from "@/components/landing-fr/HeroScene";
import { Loop } from "@/components/landing-fr/Loop";

const RED = "#d94a3d", YEL = "#f2b632", BLU = "#3b6fd9", GRN = "#5b8a1e";

const STEPS = [
  { n: "01", t: "Connecter", d: "BOB se branche à tous tes outils et lit tout.", c: BLU },
  { n: "02", t: "Comprendre", d: "Il raisonne en premiers principes et trouve les vrais goulots.", c: YEL },
  { n: "03", t: "Décider", d: "Tu choisis avec lui ce qui compte. Toi, et seulement toi.", c: RED },
  { n: "04", t: "Construire", d: "Il assemble des briques testées en vrais logiciels.", c: GRN },
  { n: "05", t: "Opérer", d: "Il teste sur l'historique, met en production, maintient.", c: BLU },
];

const FAMILIES = [
  { k: "connecter", c: BLU },
  { k: "prévoir", c: YEL },
  { k: "agir", c: RED },
  { k: "contrôler", c: GRN },
];

const BRICKS = [
  { n: "Connecteurs", d: "ERP, CRM, compta, téléphonie, mails.", c: BLU },
  { n: "Prévision de demande", d: "Ce dont tu auras besoin, et quand.", c: YEL },
  { n: "Optimiseur de stock", d: "Le bon stock, au bon endroit.", c: YEL },
  { n: "Détecteur de garanties", d: "Ce qui ne devrait pas être payé par toi.", c: YEL },
  { n: "Moteur de relances", d: "Chaque facture échue, relancée.", c: RED },
  { n: "Capture vocale terrain", d: "Un bouton, la voix du technicien.", c: RED },
  { n: "Rapport d'intervention", d: "Propre, complet, signé.", c: RED },
  { n: "Tarification et contrats", d: "Le bon prix, le bon contrat.", c: RED },
  { n: "Agent conversationnel", d: "Répond, relance, explique.", c: RED },
  { n: "Banc de test historique", d: "Rejoue le passé avant la prod.", c: GRN },
  { n: "Juge qualité", d: "Vérifie chaque sortie.", c: GRN },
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

function Cta({ className = "", children = "lancer la démo" }: { className?: string; children?: string }) {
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
          <Link href="/" className="flex items-center gap-2" aria-label="bob, accueil">
            <span className="block h-[22px] w-[36px] overflow-hidden">
              <Bob scale={2} />
            </span>
            <span className="font-pixel text-[24px] leading-none">bob</span>
          </Link>
          <div className="hidden items-center gap-6 text-[15px] lowercase md:flex">
            <a href="#boucle" className="hover:text-accent">la boucle</a>
            <a href="#methode" className="hover:text-accent">méthode</a>
            <a href="#outils" className="hover:text-accent">outils</a>
            <a href="#cas" className="hover:text-accent">cas réel</a>
            <a href="#briques" className="hover:text-accent">briques</a>
            <a href="#prix" className="hover:text-accent">prix</a>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-box flex font-pixel text-[13px]"><span className="bg-fg px-2 py-1 text-white">FR</span><Link href="/en" className="px-2 py-1 hover:text-accent">EN</Link></span>
            <Link href="/app" className="px-btn bg-accent px-3 py-1.5 text-[15px] lowercase text-white">
              lancer la démo
            </Link>
          </div>
        </div>
      </nav>

      {/* Héros : chantier en pixel art */}
      <HeroScene>
        <div className="mx-auto max-w-6xl px-5 pt-28 sm:pt-32">
          <div className="px-box bg-card/95 p-6 sm:w-[56%] sm:p-8">
            <Tag tone="light" className="rise">
              <span className="bob-blink inline-block h-2 w-2 bg-accent" />
              ai factory pour le ceo
            </Tag>
            <h1 className="rise mt-5 text-[46px] leading-[0.92] sm:text-[60px] lg:text-[76px]">BOB construit ton entreprise.</h1>
            <p className="rise mt-5 max-w-[44ch] text-[17px] leading-relaxed sm:text-[19px]">
              Ton ingénieur IA. Il fouille ta boîte, te propose quoi faire. Tu décides. Il construit, teste et livre. Puis il recommence.
            </p>
            <div className="rise mt-7 flex flex-wrap items-center gap-3">
              <Cta />
              <a href="#boucle" className="px-btn bg-card px-5 py-3 text-[17px] lowercase">
                voir la boucle
              </a>
            </div>
          </div>
        </div>
      </HeroScene>

      <Loop />

      {/* Demo video */}
      <section id="demo" className="mx-auto max-w-6xl px-5 pt-20 sm:pt-24">
        <SectionHead tag="la démo" title="Bob en action, en 78 secondes." sub="Enregistrement réel du site en ligne : connexion, diagnostic, construction, tests, mise en production." />
        <div className="px-box overflow-hidden bg-fg p-0">
          <video src="/demo.mp4" controls playsInline preload="metadata" poster="/demo-poster.jpg" className="block aspect-[16/10] w-full bg-fg" />
        </div>
      </section>

      {/* Le goulot */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <SectionHead
          tag="le problème"
          title="Le goulot, c'est l'humain."
          sub="Transformer une entreprise avec l'IA demande aujourd'hui des forward deployed engineers. Rares, chers, de passage. BOB fait leur travail, et il reste."
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal className="px-box p-6 sm:p-8">
            <Tag tone="dark">avant</Tag>
            <div className="my-6 flex items-end gap-1 opacity-50 grayscale">
              <Brick color={RED} studs={2} scale={4} />
              <span className="mb-1 rotate-12">
                <Brick color={YEL} studs={1} scale={4} />
              </span>
            </div>
            <ul className="space-y-2 text-[17px]">
              <li>Des ingénieurs rares, qu&apos;on attend des mois.</li>
              <li>Des agents gadgets, qui cassent seuls.</li>
              <li>Personne pour maintenir après leur départ.</li>
            </ul>
          </Reveal>
          <Reveal className="px-box p-6 sm:p-8" delay={120}>
            <Tag tone="green">avec bob</Tag>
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
              <li>Un bâtisseur branché à toute l&apos;entreprise.</li>
              <li>De vrais logiciels, sur des briques déjà testées.</li>
              <li>Testés, mis en production, maintenus par BOB.</li>
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Méthode en 5 étapes */}
      <section id="methode" className="border-y-2 border-fg bg-card">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <SectionHead tag="la méthode" title="Cinq étapes. Une marche à la fois." />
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

      {/* Outils connectés */}
      <section id="outils" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <SectionHead tag="étape 1 · connecter" title="Il se branche à tout." sub="Tes outils parlent déjà. BOB les écoute tous en même temps." />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {TOOLS.map((t, i) => (
            <Reveal key={t.d} delay={i * 50}>
              <div className="px-box bob-lift flex flex-col items-center gap-3 px-2 py-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={LOGO(t.d)} alt={t.n} width={36} height={36} className="h-9 w-9 object-contain" loading="lazy" />
                <span className="text-center text-[13px] lowercase">{t.n}</span>
                <span className="flex items-center gap-1 font-pixel text-[11px] lowercase text-accent">
                  <span className="bob-blink inline-block h-1.5 w-1.5 bg-accent" style={{ animationDelay: `${i * 0.08}s` }} />
                  connecté
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Cas Brévane */}
      <section id="cas" className="border-y-2 border-fg" style={{ background: "#1e2433", color: "#f3f1e4" }}>
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <Reveal className="mb-12 max-w-3xl">
            <Tag tone="yellow">étape 2 · comprendre</Tag>
            <h2 className="mt-4 text-[40px] leading-[0.95] sm:text-[64px]">Brévane Froid &amp; Cuisine, vue par BOB.</h2>
            <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed opacity-75 sm:text-[19px]">
              PME de 150 personnes. Réparation de froid commercial, Paris et Lyon. En procédure de sauvegarde.
            </p>
          </Reveal>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { v: <Counter to={310000} />, l: "lignes lues sur 10 sources" },
              { v: <Counter to={54000} />, l: "interventions analysées" },
              { v: <Counter to={2665} />, l: "interventions à Lyon jamais facturées" },
              { v: <Counter to={3.47} decimals={2} suffix=" M€" />, l: "de créances" },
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
                <h3 className="text-[24px] leading-tight">Pannes réglées au premier passage</h3>
                <PixelBar value={90} max={100} color="#9aa1ad" label="ce que croit le planificateur" note="90 %" />
                <PixelBar value={66} max={100} color={RED} label="la réalité" note="66 %" />
                <p className="text-[15px] leading-snug">
                  <span className="font-pixel text-[20px] text-[#d94a3d]">79 %</span> des pannes non réglées finissent en « pièce à commander ».
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="px-box h-full space-y-4 p-5 text-fg sm:p-6">
                <h3 className="text-[24px] leading-tight">Jours pour être payé</h3>
                <PixelBar value={50} max={80} color="#9aa1ad" label="ce que croit la DAF" note="50 j" />
                <PixelBar value={75} max={80} color={RED} label="la réalité" note="75 j" />
                <p className="text-[15px] leading-snug">Personne ne mentait : les chiffres étaient éclatés dans 10 sources.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Bibliothèque de briques */}
      <section id="briques" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <SectionHead
          tag="la bibliothèque"
          title="Des briques déjà testées."
          sub="Notre métier : concevoir des briques solides, maintenables, personnalisables. Celui de BOB : les assembler pour ton entreprise."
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
              <span className="font-pixel text-[19px] text-fg">+ ta brique</span>
              BOB peut aussi en créer une nouvelle, ou entraîner un modèle.
            </div>
          </Reveal>
        </div>
      </section>

      {/* Assemblage */}
      <section className="border-y-2 border-fg bg-card">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <SectionHead
            tag="étapes 4 et 5 · construire, opérer"
            title="Une brique seule ne fait rien."
            sub="Assemblées, elles font un logiciel. Voici les trois systèmes que BOB a construits pour Brévane."
          />
          <BrickAssembler />
        </div>
      </section>

      {/* Prix */}
      <section id="prix" className="mx-auto max-w-6xl px-5 py-24 sm:py-28">
        <SectionHead tag="prix" title="Gratuit pour commencer. Moins de 10 k€ pour construire." sub="On vend ce que livrerait une équipe de forward deployed engineers, à un prix qu'un CEO peut signer seul." />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="px-box p-7">
            <p className="font-pixel text-[14px] lowercase text-muted">1 · diagnostic</p>
            <p className="mt-3 text-[44px] font-bold tracking-tight">Gratuit</p>
            <p className="text-[15px] text-muted">en 48 heures</p>
            <p className="mt-5 text-[15px] leading-relaxed">Bob se branche sur tes outils et te montre la thèse, les angles morts et chaque fuite, en euros, avec les sources. Tu vois l&apos;argent avant de payer quoi que ce soit.</p>
          </div>
          <div className="px-box bg-[#fff8e1] p-7">
            <p className="font-pixel text-[14px] lowercase text-muted">2 · construction</p>
            <p className="mt-3 text-[44px] font-bold tracking-tight">9 900 €</p>
            <p className="text-[15px] text-muted">une fois · tes 3 premiers systèmes en 30 jours</p>
            <p className="mt-5 text-[15px] leading-relaxed">Bob construit, teste sur ton historique et met en production tes premiers systèmes. Moins de 10 k€ : pas besoin de l&apos;accord du conseil ni du tribunal.</p>
          </div>
          <div className="px-box p-7">
            <p className="font-pixel text-[14px] lowercase text-muted">3 · abonnement</p>
            <p className="mt-3 text-[44px] font-bold tracking-tight">1 490 €<span className="text-[18px] font-medium text-muted"> / mois</span></p>
            <p className="text-[15px] text-muted">Bob fait tourner la boucle</p>
            <p className="mt-5 text-[15px] leading-relaxed">Surveillance, maintenance, un nouveau diagnostic chaque mois et de nouveaux systèmes quand l&apos;entreprise change. Sans engagement.</p>
          </div>
        </div>
        <p className="mt-6 text-[15px] text-muted">Un seul forward deployed engineer coûte 150 à 200 k€ par an. Bob coûte moins de 28 k€ la première année.</p>
      </section>

      {/* Appel final */}
      <section className="relative overflow-hidden">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-24 sm:py-32 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-2xl">
            <h2 className="text-[44px] leading-[0.92] sm:text-[80px]">Ton entreprise mérite son bâtisseur.</h2>
            <p className="mt-5 text-[17px] text-muted sm:text-[19px]">Branche tes outils. BOB s&apos;occupe du reste.</p>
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
          <span className="opacity-70">l&apos;ai factory qui bâtit ton entreprise, brique par brique.</span>
        </div>
      </footer>
    </main>
  );
}
