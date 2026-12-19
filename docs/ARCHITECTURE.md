# ARCHITECTURE · how BOB works

![BOB architecture: the loop](ai-architecture.png)

## 1. Data layer: from 20 messy exports to one base

`web/scripts/build_db.py` turns Kaoly's raw exports (`data/`) into `web/data/brevane.db` (SQLite, 55 MB, committed so the app runs anywhere).

What it fixes, because a real FDE would have to:
- **Two incompatible worlds:** Paris (Sellsy, Sage 100, field app, `,` CSVs) and Lyon (EBP, paper sheets re-keyed in Excel, `;` CSVs with a BOM). Both land in the same tables with a `site` column.
- **French formats:** `1 140,00` numbers, `dd/mm/yy` and `dd/mm/yyyy` dates, durations like `0h34`.
- **Identities:** Lyon technicians appear as 3-letter initials; they are mapped to employee IDs when unique, kept as initials otherwise.
- **Quality:** 326 duplicated Paris job IDs removed, negative durations clamped, free-text machines kept apart (`materiel_texte_libre`).
- **Knowledge:** the 13 internal memos and 15 staff interviews are stored in a `documents` table so the AI can read them like any other source.

Tables: `clients`, `equipements`, `contrats`, `interventions`, `semaine_planifiee`, `pieces_utilisees`, `catalogue_pieces`, `stock_magasins`, `stock_camions`, `garanties`, `factures`, `devis`, `appels`, `planning_techniciens`, `mails`, `teams`, `salaries`, `documents`.

## 2. The loop, in code

| Step | Endpoint | Code | Models |
|---|---|---|---|
| Connect | `GET /api/sources` | `src/app/api/sources/route.ts` | none: real row counts per source |
| Discovery | `POST /api/discover` (streamed NDJSON) | `src/lib/factory.ts` → `discover()` | Claude Sonnet 5.5 explores with an `explorer_donnees` SQL tool (several queries per turn, 3 turns) and a `lire_document` tool |
| Propose | same call, second stage | `discover()` synthesis | Claude Sonnet 5.5 with a forced `presenter_plan` tool: thesis, first-principles chain, blind spots, risks, 4 initiatives (each mapped to a system blueprint) |
| Decide | UI: "Approve · bob builds" or Autopilot | `src/app/app/page.tsx` | the CEO |
| Build (systems) | `POST /api/forge` | `src/lib/forge.ts` → `buildSystem()` | picks the blueprint's bricks, then Claude Sonnet 5.5 tunes their parameters through a typed `configurer` tool |
| Build (agents) | `POST /api/build` | `factory.ts` → `build()` | Claude writes the agent's own SQL tools (validated by running them), its instructions and its test scenarios |
| Test | inside `forge` / `build` | `kitBacktest`, `relancesRun`, `terrain()`; `lancer_tests` for agents | deterministic replays on history; Claude Haiku 5.5 as judge for agents; failures loop back to Build |
| Production | `/app/systemes/*`, `/terrain`, `POST /api/agent` | system pages and runtime | Claude Haiku 5.5 runs agents; field reports by Claude Sonnet 5.5 |

Every long step streams events (`phase`, `step`, `test`, `system`, `proposals`) so the CEO watches BOB work in real time.

## 3. The bricks

Defined in `src/lib/systems.ts` (`BRICKS`, `BLUEPRINTS`):

| Brick | Family | Used by |
|---|---|---|
| ERP / CRM connectors | data | all systems |
| Demand forecasting | model | predictive van kit |
| Stock optimizer (budget-constrained) | model | predictive van kit |
| History test bench | quality | predictive van kit |
| Priority scoring | model | invoice follow-ups |
| Follow-up engine (levels, tone, drafts) | action | invoice follow-ups |
| Quality judge | quality | invoice follow-ups, agents |
| Voice capture | field | voice field app |
| Field report | action | voice field app |
| Pricing & contracts (2026 rate card, contract tiers, return-visit rules) | rules | voice field app |
| Warranty detector (12/24 months by brand, consumables excluded) | rules | voice field app |
| Conversational agent | AI | agents (e.g. Leo, the technicians' assistant) |

Bricks are deterministic and testable; the AI decides which to use and how to set them. Money is always computed in code, never by the model (receipts, totals, budgets).

## 4. Safety and reliability

- **Read-only data access:** `src/lib/db.ts` opens SQLite read-only and accepts a single `SELECT`/`WITH` statement only.
- **Grounding:** prompts forbid numbers that don't come from the AI's own queries; every proposal carries sources.
- **Human in the loop:** nothing is built without the CEO's approval (or explicit Autopilot).
- **Tests before production:** systems are replayed on history; agents must pass at least 2 of 3 judged scenarios before `deployer` accepts them.
- **Time budget:** discovery is sized to finish in about 100 s, well inside Vercel's 300 s function limit.
- **Browser storage:** versioned keys (`bob.*.v6`), validated on load, with a recovery screen if anything is corrupted.

## 5. Stack

Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · Vercel AI SDK 7 · Anthropic API (Claude Sonnet 5.5, Claude Haiku 5.5) · `node:sqlite` · Web Speech API (French) · Vercel (Fluid compute). Pixel art drawn in code (`src/components/pixel.tsx`).
