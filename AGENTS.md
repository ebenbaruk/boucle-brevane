# AGENTS.md · working on BOB

BOB is an AI Factory for CEOs: it connects a company's tools, diagnoses the business from first principles, proposes what to build, and after the CEO approves, assembles, tests and ships software from pre-built bricks. The demo company is Brévane Froid & Cuisine (synthetic data from the Kaoly hackathon).

## Layout

- `web/`: the Next.js 16 app (App Router, React 19, Tailwind v4, AI SDK 7). Read `web/AGENTS.md` before touching Next.js APIs: this version differs from older ones, and its docs ship in `web/node_modules/next/dist/docs/`.
  - `src/app/page.tsx` + `src/components/landing/`: landing page (pixel-art style).
  - `src/app/app/`: CEO workspace (connect → diagnosis → plan → build) and system pages under `systemes/`.
  - `src/app/terrain/`: voice field app for technicians (French speech in, English report out).
  - `src/app/api/`: `discover` (diagnosis), `forge` (build a system from bricks), `build` + `agent` (build and run a conversational agent), `terrain`, `systemes`, `sources`, `techniciens`.
  - `src/lib/factory.ts`: diagnosis (exploration + synthesis), agent build and runtime. Every run must stay under Vercel's 300 s limit.
  - `src/lib/systems.ts`: the brick library and the deterministic engines (forecasting, stock optimizer, follow-ups).
  - `src/lib/forge.ts`: assembles, tunes (LLM) and tests (on history) a system.
  - `src/lib/terrain.ts`: dictation → structured report → receipt priced in code (rate card, contract, warranty).
  - `src/lib/rules.ts`: Brévane's business rules from the internal memos.
  - `src/lib/db.ts`: read-only SQLite access (`node:sqlite`), SELECT only.
  - `data/brevane.db`: the unified database, built by `scripts/build_db.py` from `../data/`.
- `data/`: Kaoly's raw exports (French; Paris CSVs use `,`, Lyon CSVs use `;` with a BOM), memos and interviews. Synthetic: never contact anyone in it.
- `kaoly-hackathon/`: the original hackathon brief, docs, templates and agent skills.
- `scripts/check_submission.py`: the hackathon's pre-submission check.
- `docs/`: screenshots and the AI orchestration chart (SVG and PNG).

## Rules

- Every number shown to a user must come from a query or a brick run on the data. No hardcoded results, no fake spinners.
- The database is read-only. Agents' actions go to the in-app activity log.
- User-facing text is in English. The technician speaks French; customer follow-up messages stay in French (French customers).
- Keep the pixel style: cream background, navy text, `.px-box` frames, `.px-btn` buttons, sprites from `src/components/pixel.tsx`. Never use the word LEGO or the Bob the Builder character.
- Models: Claude Sonnet 5.5 for exploration and tuning, Claude Haiku 5.5 for agents and judges, through `ANTHROPIC_API_KEY` (or Vercel AI Gateway when it is absent).
- Browser storage keys start with `bob.` and carry a version (`.v6`): bump the version when you change a stored shape.
- Before shipping: `cd web && npx tsc --noEmit && npx eslint src --quiet`, then check the flow in a browser.

## Commands

```bash
cd web && npm install && npm run dev            # needs ANTHROPIC_API_KEY in web/.env.local
python3 -I web/scripts/build_db.py data web/data/brevane.db
python3 scripts/check_submission.py --url https://boucle-brevane.vercel.app
cd web && vercel deploy --prod
```
