# BOB · the AI Factory that builds your company

> **One-line pitch:** Every company that wants AI waits months for forward deployed engineers it can't afford. **BOB is that engineer, as software**: it plugs into every tool, finds where the money leaks, proposes what to build, and once the CEO says yes, it assembles, tests, ships and maintains real software. Then it starts again.

| Field | Details |
|---|---|
| **Team Name** | **Bob** |
| **Builders (2)** | `[Teammate 1 · GitHub/LinkedIn]` · `[Teammate 2 · GitHub/LinkedIn]` |
| **Live App (1-click, no login)** | **[boucle-brevane.vercel.app](https://boucle-brevane.vercel.app)** · CEO workspace: **[/app](https://boucle-brevane.vercel.app/app)** · technician app: **[/terrain](https://boucle-brevane.vercel.app/terrain)** |
| **Demo Link** | **[Demo video (1:18)](docs/demo.mp4)** · screenshots below |
| **AI Agent Orchestration Chart** | [Section 5](#5-how-we-built-it-with-ai-orchestration-chart) · build workflow: [`docs/ai-orchestration.png`](docs/ai-orchestration.png) · product architecture (the loop): [`docs/ai-architecture.pdf`](docs/ai-architecture.pdf) |

> **Judge 1-click access:** no login, no setup. Open the link (French by default, **EN** in the top bar), click **launch the demo**, then **Connect everything**.

**Read more:** [Why BOB: the thesis, market and moat](docs/WHY-BOB.md) · [Evidence: every claim with the SQL to reproduce it](docs/EVIDENCE.md) · [Architecture deep dive](docs/ARCHITECTURE.md) · [Demo script and Q&A](docs/DEMO-SCRIPT.md) · [Architecture poster (PDF)](docs/ai-architecture.pdf)

![BOB landing](docs/screenshots/01-landing.jpg)

---

## 1. The problem, and who BOB is for

**The bottleneck of AI transformation isn't AI. It's people.** Forward deployed engineers are rare, cost €150k to €200k a year each, work on one project at a time, and leave with the knowledge. A 150-person SMB like Brévane will never hire them, and under court-supervised safeguard it isn't even allowed to hire anyone.

**BOB is built for one person: the CEO.** Marion, CEO of Brévane Froid & Cuisine, needs to find about €1M a year before June 2027, with no hiring, no firing, and no capex above €10k. She doesn't need another dashboard. She needs an engineer who already read everything, tells her the truth, and builds the fix.

**What BOB found in Brévane's data** (every number below is reproducible with the SQL in [docs/EVIDENCE.md](docs/EVIDENCE.md)):

| What the team believes | What the data shows |
|---|---|
| Dispatcher: "we fix 9 breakdowns out of 10 on the first visit" | **66%** in Paris, 65% in Lyon: 11,110 return visits for 33,046 breakdowns |
| CFO: "our DSO is around 50 days" | **75 days**: €3.47M of receivables on €16.98M of sales incl. VAT |
| CEO: "I'm sure we bill everything we do" | **2,665** completed, out-of-contract Lyon jobs never billed, paper sheets lost on the way |
| Warranty buyer: "we miss about half of the claims" | **69%**: 155 of 224 eligible parts never claimed |
| Lyon branch director: "half as many return visits as Paris" | The same: **0.34** return visits per breakdown in Lyon, 0.33 in Paris. **79%** of unresolved breakdowns end in "part to order": the van kit dates from 2019 |

**Why current tools fail:** a dashboard shows the leak but fixes nothing. A chatbot answers questions but builds nothing. Consultants write a report and leave. Nobody connects Sage, EBP, Sellsy, Aircall, the inboxes and the paper sheets, and nobody ships the fix.

---

## 2. What we built: the loop

BOB works hand in hand with the CEO, in a loop that never stops:

```text
  Discovery (BOB) → Propose (BOB) → DECIDE (CEO) → Build (BOB) → Test (BOB) → Production (BOB) → ↻
```

![The loop](docs/screenshots/02-the-loop.jpg)

1. **Connect.** BOB plugs into the company's tools as they are: 10 sources, 310,637 rows, Paris and Lyon merged even though their systems never talked to each other.
2. **Discover.** BOB explores the data with SQL, reads the 15 staff interviews and the 13 internal memos, then reasons from first principles like an operator: how the company makes money, where each link breaks, what people believe that the data contradicts.
3. **Propose.** A thesis in one sentence, the reasoning chain with numbers, the blind spots, a profit bridge, a 90-day plan and the risks it watches. Every figure is sourced.
4. **Decide.** The CEO approves what to build. Nothing ships without her yes, unless she turns on **Autopilot**, where BOB builds in order of impact per day of effort.
5. **Build.** BOB doesn't write a chatbot. It **assembles real software from a library of pre-built, tested bricks** (connectors, demand forecasting, stock optimizer, priority scoring, follow-up engine, voice capture, field report, pricing and contracts, warranty detector, history test bench, quality judge, conversational agent) and tunes each brick's parameters for this company.
6. **Test.** Every system is replayed on real history before it ships. If a test fails, BOB fixes and re-runs.
7. **Production.** The system goes live, BOB monitors it, and the loop starts again with what it learned.

**Three systems BOB built for Brévane, live in the demo:**

| System | Bricks | Proven on history |
|---|---|---|
| **Predictive van kit** | ERP connector + demand forecasting + stock optimizer + history test bench | Predicts **61%** of the parts used on return visits, vs **9%** for the 2019 van kit. About **1,900 return visits avoidable per year**. This week's loading plan for 52 technicians stays under the court's **€10k** purchasing cap |
| **Automated invoice follow-ups** | Sage + EBP connectors + priority scoring + follow-up engine + quality judge | **2,158** overdue invoices (**€1.77M**) queued by priority, **895 never chased before**, a draft ready for each level |
| **Voice field app** (`/terrain`) | Voice capture + field report + pricing & contracts + warranty detector | The technician taps one button and talks in French. BOB writes the report and a receipt priced on the 2026 rate card and his contract. Billing the same day instead of 15 days later |

| | |
|---|---|
| ![Thesis](docs/screenshots/04-thesis.jpg) | ![Blind spots](docs/screenshots/05-blind-spots.jpg) |
| ![Profit bridge](docs/screenshots/06-profit-bridge.jpg) | ![Predictive van kit](docs/screenshots/07-predictive-van-kit.jpg) |

---

## 3. Live proof: test it in 60 seconds

Open **[boucle-brevane.vercel.app](https://boucle-brevane.vercel.app)**, click **launch the demo**:

1. **Connect everything.** Watch the 10 sources light up with their real row counts (Sage 100: 31,663 invoices · Aircall: 93,113 calls · Outlook: 37,462 emails…).
2. **Analyze the company** runs a fresh diagnosis live (about 2 minutes: BOB runs ~30 SQL queries, reads interviews, then writes the thesis and the plan). In a hurry? **See the latest diagnosis** shows the result of a real earlier run.
3. In the 90-day plan, click **Approve · bob builds** on *The right part in the van*. In about 15 seconds BOB assembles 4 bricks, tunes them, runs 3 tests on real history and ships. Click **Open the system**.
4. Open **[/terrain](https://boucle-brevane.vercel.app/terrain)** on a phone, pick a technician, tap the mic and speak French (or tap **Try an example**): the report and the priced receipt appear.

![Voice field app](docs/screenshots/08-voice-field-app.jpg)

Nothing is hardcoded: every figure on screen is computed from Brévane's data by the AI or by the bricks, in real time.

---

## 4. Business value and the offer

### For Brévane, now

From **−€660k to about +€420k a year**, without hiring anyone: bill every job (+€350k), the right part in the van (+€490k of technician capacity), contract renewals (+€120k), the voice assistant (+€120k), plus **€700k of cash** freed by collecting overdue invoices. The 150 people stay; BOB removes the work that bleeds money.

### What we charge

We sell what a team of forward deployed engineers would deliver, at a price a CEO can sign alone.

| | Price | What's included |
|---|---|---|
| **Diagnosis** | **Free**, in 48 hours | BOB connects to the tools and delivers the thesis, the blind spots and the leaks, in euros, with sources. The CEO sees the money before paying anything |
| **Build** | **€9,900 one-off** | BOB builds, tests on history and ships the first 3 systems in 30 days. Under €10k: no board or court approval needed (Brévane's safeguard caps any spend above €10k) |
| **Subscription** | **€1,490 / month**, cancel anytime | BOB keeps the loop running: monitoring, maintenance, a new diagnosis every month, new systems as the company changes |

**Year one costs under €28k.** A single forward deployed engineer costs €150k to €200k a year; Brévane's identified gains are about €1.1M a year plus €700k of cash.

### Beyond Brévane

Europe has hundreds of thousands of 50 to 500-person companies running on Sage, EBP, Excel and paper. They all have the same leaks between the field, billing and cash. Every brick BOB builds for one company becomes a tested brick for the next: **the more companies BOB serves, the faster and cheaper each deployment gets**. That is how one AI Factory replaces thousands of engineers that will never be hired.

---

## 5. How we built it with AI (orchestration chart)

![AI orchestration chart](docs/ai-orchestration.svg)

```mermaid
flowchart TD
  H["2 builders<br/>product decisions, pitch, QA"] --> O["Claude Code · Claude Opus 5.5<br/>orchestrator"]
  O --> R1["Sub-agent: read 15 interviews + 13 memos<br/>list of claims to verify"]
  O --> R2["Python on the 20 raw exports<br/>leaks in euros, interviews vs data"]
  R1 --> S["Synthesis: analysis page<br/>+ neutral brief for brainstorming"]
  R2 --> S
  S --> I["Idea: a virtual forward deployed engineer<br/>loop Discovery → Decide → Build → Test → Production"]
  I --> E["ETL: 20 messy French exports → one SQLite base<br/>Paris + Lyon normalised"]
  I --> B["App: Next.js 16 + AI SDK 7<br/>runtime models: Claude Sonnet 5.5 (discovery, tuning, field app)<br/>Claude Haiku 5.5 (agents, test judge)"]
  I --> D["Parallel Opus sub-agents<br/>pixel-art landing · UX · English copy"]
  E --> B
  B --> Q["Verification: real end-to-end runs<br/>browser checks with Claude in Chrome<br/>production tests with curl"]
  D --> Q
  Q -- "bug found: Vercel 300s timeout, stale browser data" --> B
  Q --> V["Deploy: Vercel + GitHub"]
```

**Key AI workflow choices:**
- **Models and roles:** Claude Opus 5.5 orchestrated the build and wrote the design-heavy parts through sub-agents. At runtime, Claude Sonnet 5.5 explores the data and tunes the bricks, Claude Haiku 5.5 runs agents and judges the tests (fast and cheap).
- **Orchestration:** research, data analysis, landing design and translation ran as parallel sub-agents while the main agent built the backend; the human team made every product call.
- **Verification loop:** every claim on screen comes from SQL on the raw files. We checked the AI's numbers against our own Python analysis, replayed each brick on history, and tested every screen in a real browser. Two production bugs (Vercel's 300-second limit, stale browser data) were caught this way and fixed.

---

## 6. Architecture, APIs and credits

![BOB architecture: the loop](docs/ai-architecture.png)

```mermaid
flowchart LR
  subgraph Sources["Company tools"]
    S1["Sage · EBP · Sellsy"] --> DB
    S2["Aircall · Outlook · Teams"] --> DB
    S3["Field app · paper sheets · Excel · docs"] --> DB[("Unified base<br/>Paris + Lyon")]
  end
  DB --> E["Discovery<br/>Claude + SQL"]
  E --> O["Thesis · first principles ·<br/>blind spots · 90-day plan"]
  O --> CEO{"The CEO decides<br/>(or Autopilot)"}
  CEO --> B["Assemble bricks<br/>tuned by the AI"]
  L["Brick library<br/>forecasting · optimizer · follow-ups ·<br/>voice · pricing · test bench"] --> B
  B --> T["Tests on history"]
  T -- fail --> B
  T -- pass --> P["Production"]
  P -. learn and loop .-> E
```

- **Hosting:** Vercel (Next.js 16, Node runtime, Fluid compute). The data lives in a read-only SQLite file (`web/data/brevane.db`) built by `web/scripts/build_db.py` from the raw exports in `data/`.
- **AI:** Anthropic API (Claude Sonnet 5.5, Claude Haiku 5.5) through the Vercel AI SDK 7, with tool calling on SQL.
- **Voice:** browser Web Speech API (French speech recognition), no extra service.
- **Tool logos:** official site icons through Google's favicon service.
- **Open source:** Next.js, React, Tailwind CSS, AI SDK, Zod. Fonts: Pixelify Sans and Space Grotesk (Google Fonts). Pixel art drawn in code for this project.

### Repository map

| Path | What it is |
|---|---|
| `web/` | The app: landing (`/`), CEO workspace (`/app`), systems (`/app/systemes/*`), field app (`/terrain`), API routes (`/api/*`) |
| `web/src/lib/factory.ts` | Discovery, synthesis, agent build and runtime |
| `web/src/lib/systems.ts` | The brick library and the deterministic engines (forecasting, stock optimizer, follow-ups) |
| `web/src/lib/forge.ts` | How BOB assembles, tunes and tests a system |
| `web/src/lib/terrain.ts` | Voice field app: dictation → report → priced receipt |
| `data/` | Kaoly's synthetic Brévane dataset (raw exports, memos, interviews) |
| `kaoly-hackathon/` | The original hackathon brief, docs and templates |
| `AGENTS.md` | Guide for coding agents working on this repo |

### Run locally

```bash
python3 -I web/scripts/build_db.py data web/data/brevane.db   # optional: the database is already committed
cd web && npm install
echo "ANTHROPIC_API_KEY=..." > .env.local
npm run dev
```

## Honesty notes

- All data is synthetic, provided by Kaoly. Never contact anyone in it.
- Every number shown comes from queries on that data. Gains are cautious estimates; the pricing above is our proposal.
- The landing page is in French by default with an English version at `/en`; the CEO workspace and field app are in English.
- **See the latest diagnosis** shows a real earlier BOB run (19 December 2026, translated to English). **Analyze the company** runs a new one live.
- The bricks are deterministic modules written during the hackathon. The AI chooses and tunes them; the tests run on the real data.
- Connection reads the provided exports. Salesforce, SAP, Slack and HubSpot are greyed out because Brévane doesn't use them.
- Actions are recorded in the app's activity log; pushing them into Sage or EBP is the next brick.
