# BOB · the AI Factory that builds your company

> The bottleneck of AI transformation isn't AI. It's people: forward deployed engineers are rare and expensive. BOB replaces them, and works hand in hand with the CEO.

| | |
|---|---|
| **Live app** (no login) | https://boucle-brevane.vercel.app (landing) · https://boucle-brevane.vercel.app/app (CEO workspace) · https://boucle-brevane.vercel.app/terrain (field app) |
| **Demo** | _video link to add_ |
| **Team** | _team name and members to add_ |
| **Hackathon** | Kaoly Hackathon, Paris, 19 December 2026 (original brief: [`KAOLY-README.md`](./KAOLY-README.md)) |

## The idea

BOB is software for the CEO, and only the CEO. It plugs into every tool the company uses, understands the business from first principles, proposes what to build, and lets the CEO decide. Then it **assembles real software from a library of pre-built, tested bricks**: predictive models, automations, field apps, agents. It tests them on history, ships them, and maintains them. Then the loop starts again.

**The loop:** Discovery (BOB) → Propose (BOB) → **Decide (CEO)** → Build (BOB) → Test (BOB) → Production (BOB) → repeat.

Shown on Brévane Froid & Cuisine (Kaoly's synthetic dataset, a 150-person French refrigeration company in court-supervised safeguard):

1. **Connect**: 10 sources (Sage, EBP, Sellsy, Aircall, Outlook, Teams, field app, paper job sheets, Excel, documents), 310,000 rows, Paris and Lyon merged.
2. **Understand**: SQL exploration by Claude Sonnet 5.5, then a structured synthesis: thesis, first-principles reasoning with numbers, blind spots (what staff believe vs what the data shows), profit bridge, 90-day plan, risks. Every figure is sourced.
3. **Decide**: the CEO approves an initiative (or turns on Autopilot).
4. **Build**: BOB picks the bricks and tunes them for the company (parameters written by the AI).
5. **Operate**: tests on real history, then production.

Three real systems:

| System | Bricks | Result, tested on history |
|---|---|---|
| **Predictive van kit** | Connectors, demand forecasting, stock optimizer, history test bench | Predicts **61%** of the parts used on return visits, vs **9%** for the 2019 van kit; about 1,900 return visits avoidable per year; purchases under the court's €10k cap |
| **Automated invoice follow-ups** | Sage + EBP connectors, priority scoring, follow-up engine, quality judge | 2,158 overdue invoices (€1.77M) queued, 895 never chased before, a draft per level |
| **Voice field app** (`/terrain`) | Voice capture, field report, pricing & contracts, warranty detector | The technician speaks French; BOB writes the report and a receipt priced on the 2026 rate card and the contract, billable the same day |

## How it works

```mermaid
flowchart LR
  subgraph Sources["Company tools"]
    S1["Sage · EBP · Sellsy"] --> DB
    S2["Aircall · Outlook · Teams"] --> DB
    S3["Field app · paper sheets · Excel · docs"] --> DB[("Unified base<br/>Paris + Lyon")]
  end
  DB --> E["Discovery<br/>Claude Sonnet 5.5 + SQL"]
  E --> O["Thesis, first principles,<br/>blind spots, 90-day plan"]
  O --> CEO{"The CEO decides<br/>(or Autopilot)"}
  CEO --> B["Assemble bricks<br/>tuned by the AI"]
  subgraph Bricks["Brick library"]
    L1["Forecasting"]
    L2["Optimizer"]
    L3["Follow-ups"]
    L4["Voice + report"]
    L5["Pricing"]
    L6["Test bench"]
  end
  Bricks --> B
  B --> T["Tests on history"]
  T -- fail --> B
  T -- pass --> P["Production<br/>van kit · follow-ups · field app"]
  P -. learn and loop .-> E
```

## How we built it with AI

```mermaid
flowchart TD
  A["Claude Code (Claude Opus 5.5)<br/>orchestrator"] --> R1["Sub-agent: read the 15 interviews<br/>and 13 memos, claims to verify"]
  A --> R2["Python scripts: analysis of the 20 exports<br/>quantified leaks, interviews vs data"]
  A --> D1["Opus design and UX sub-agents:<br/>pixel-art landing, English copy"]
  D1 --> V
  R1 --> S["Synthesis: analysis page<br/>+ neutral brief for brainstorming"]
  R2 --> S
  S --> I["Idea: a virtual forward deployed engineer"]
  I --> C1["Code: Next.js 16 + AI SDK 7<br/>Claude Sonnet 5.5, Opus 5.5, Haiku 5.5"]
  C1 --> Q["Local tests: real cycles<br/>diagnosis, build, tests, field app"]
  Q --> V["Vercel deployment<br/>browser verification"]
  V --> C1
```

## Run locally

```bash
python3 -I web/scripts/build_db.py data web/data/brevane.db   # database already in the repo
cd web && npm install
echo "ANTHROPIC_API_KEY=..." > .env.local
npm run dev
```

## Honesty notes

- All data is synthetic (provided by Kaoly).
- Every figure shown comes from queries run by the AI on that data. Gains are cautious estimates.
- The diagnosis shown under "See the latest diagnosis" comes from a real BOB run on 19 December 2026 (translated to English); "Analyze the company" runs a fresh one live (about 2 minutes).
- Bricks are deterministic modules written during the hackathon (`web/src/lib/systems.ts`); the AI picks and tunes them, then tests run on the real data.
- Tool connection reads the provided exports; Salesforce, SAP, Slack and HubSpot tiles are greyed out because Brévane doesn't use them.
- Actions taken by agents are recorded in the app's activity log, not yet pushed into Sage or EBP.
