# DEMO SCRIPT · team Bob

## 60-second judge walkthrough

1. Open **https://boucle-brevane.vercel.app** (French by default, **EN** in the top bar for English). Click Bob on the construction site: he talks.
2. Click **lancer la démo / launch the demo** → **Connect everything**: 10 tools light up with their real row counts.
3. **See the latest diagnosis** (instant) or **Analyze the company** (live, about 2 minutes). Read the thesis, the blind spots, the profit bridge.
4. In the 90-day plan, **Approve · bob builds** on *The right part in the van*. About 15 seconds later: 4 bricks, tuned, 3 tests passed on history, live. **Open the system**: 61% vs 9%.
5. Open **/terrain**, press **Try an example** (or speak French into the mic): report + priced receipt.

## 3-minute stage pitch

**0:00 · The problem.** "Every company wants AI. The people who make it real, forward deployed engineers, are rare, cost €200k a year, and do one project at a time. Brévane, 150 people, losing €660k, under court protection, can't hire a single one."

**0:30 · BOB.** "So we built the FDE as software. BOB plugs into every tool, Sage, EBP, Aircall, the inboxes, even Lyon's paper sheets, and reasons like an operator."

**0:50 · Live: diagnosis.** Show the thesis and blind spots. "The dispatcher thinks they fix 9 out of 10 on the first visit. The data says 66%. The CFO thinks 50 days to get paid. It's 75."

**1:20 · Live: the CEO decides, BOB builds.** Click Approve. "Not a chatbot: real software from tested bricks, tuned for Brévane, and replayed on two years of history before it ships. The van kit predicts 61% of missing parts; the old one, 9%."

**2:00 · The technician.** Show /terrain. "In the van, a technician just talks. The report and the invoice go out the same day."

**2:20 · The loop and the offer.** "Then BOB starts again: discover, build, test, ship, hand in hand with the CEO. Diagnosis free, €9,900 to build, €1,490 a month. Under the €10k any CEO can sign alone."

**2:45 · The vision.** "Every brick we build becomes a tested brick for the next company. That's how one AI factory replaces the engineers millions of SMBs will never hire."

## Likely questions

- **Is anything hardcoded?** No. Every number comes from SQL on the Kaoly data or from the bricks; see `docs/EVIDENCE.md` for queries to reproduce each one. The latest diagnosis is a real earlier run, labelled as such.
- **What does the AI really build?** It selects bricks, sets their parameters (e.g. top-k parts, probability threshold, budget, follow-up levels and tone) and, for agents, writes its own SQL tools, instructions and tests. Money is always computed in code.
- **How do you stop hallucinations?** Grounded tools only, sources on every figure, tests on history, the CEO's approval before any build, at least 2 of 3 judged tests for agents.
- **Why not just hire an FDE?** €150k to €200k a year, months to hire, one project at a time, and Brévane legally can't hire. BOB's first year costs under €28k.
- **What's next?** Write-back into Sage and EBP, live API connectors, more vertical bricks, and a brick library that grows with every deployment.
