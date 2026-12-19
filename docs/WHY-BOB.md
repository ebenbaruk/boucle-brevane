# Why BOB · the thesis

## 1. The bottleneck of AI transformation is people

Every serious AI deployment today follows the same pattern: a forward deployed engineer (FDE) sits with the customer, learns how the business really works, finds the problems worth solving, builds custom software, tests it, ships it and keeps it alive. Palantir built a company on it; AI labs and startups now hire FDEs by the hundred.

It works. It doesn't scale.

- **Rare:** good FDEs combine engineering, data and business judgment. There are not enough of them.
- **Expensive:** €150k to €200k a year each, fully loaded, and a real deployment needs several.
- **Slow:** months to hire, weeks to onboard, one customer at a time.
- **Fragile:** when they leave, the knowledge leaves with them.

So the companies that need AI the most, the millions of 50 to 500-person firms running on Sage, EBP, Excel and paper, never get it. Brévane Froid & Cuisine is one of them: 150 people, €14M revenue, losing €660k a year, under court protection, forbidden from hiring anyone.

## 2. BOB: the FDE, as software

BOB does the FDE's job end to end, in a loop, hand in hand with the CEO:

1. **Discovery:** connects to every tool as it is, reads the data and the people (interviews, memos), reasons from first principles about how the company makes money and where it leaks.
2. **Propose:** a thesis, the blind spots, a profit bridge and a 90-day plan, each figure sourced.
3. **Decide:** the CEO chooses. Nothing ships without a yes (or Autopilot, if the CEO wants it).
4. **Build:** BOB assembles real software from a library of pre-built, tested bricks and tunes it for this company.
5. **Test:** every system is replayed on the company's own history before it ships.
6. **Production:** BOB ships, monitors and maintains, then starts the next Discovery with what it learned.

This is not a chatbot and not a dashboard. A dashboard shows the leak. A chatbot answers a question. BOB ships the fix, proves it on history, and keeps it running.

## 3. Proof that it works (on Kaoly's Brévane data)

Everything below is reproducible, see [EVIDENCE.md](EVIDENCE.md).

- **It finds what people can't see.** The dispatcher believes 9 of 10 breakdowns are fixed on the first visit: it's 66%. The CFO believes customers pay in 50 days: it's 75. The CEO believes everything is billed: 2,665 Lyon jobs never were.
- **It builds systems that measurably work.** The predictive van kit would have had the right part on 61% of return visits, against 9% for the current kit, under the court's €10k purchasing cap.
- **It acts on real cash.** 2,158 overdue invoices worth €1.77M, 895 never chased, queued with drafted follow-ups.
- **It serves the people in the field.** A technician talks; the report and a correctly priced receipt come out the same day, instead of 15 days later on paper.
- **It respects the constraints.** No hiring, no firing, no spend above €10k without approval: every proposal is designed inside them.

## 4. Why now

- **Models can now reason over a business, not just text.** Claude writes and runs its own SQL, reads interviews, and produces structured, sourced plans in about two minutes.
- **Agents can build and test.** Tool use and structured outputs let an AI choose components, set parameters and check results against history, reliably enough to ship.
- **SMBs are out of options.** Margins are squeezed, staff can't be hired, and generic SaaS doesn't fit how they actually work.

## 5. Why BOB wins: the brick flywheel

The hard part of custom software is not writing code, it's knowing what to build and making it reliable. BOB's answer is the **brick library**: connectors, forecasting, stock optimisation, scoring, follow-ups, voice capture, reporting, pricing rules, warranty detection, test benches, quality judges, agents.

- Each brick is built once, tested, and maintained by us.
- BOB composes and tunes bricks per company; it can create a new brick or train a new model when none fits.
- **Every deployment makes the library better.** A brick proven on one refrigeration company is ready for the next distributor, maintenance firm or installer. The more companies BOB serves, the faster, cheaper and more reliable each deployment becomes.

Consultants don't compound. FDE teams don't compound. A brick library does.

## 6. Landscape

| Option | What it gives the CEO | What's missing |
|---|---|---|
| Consultants | A report and recommendations | Nobody builds or maintains the fix |
| Dashboards / BI | Visibility | No action, no software |
| AI chatbots on your data | Answers | No systems, no tests, no production |
| FDE teams (in-house or vendor) | Custom software that works | Cost, hiring time, one project at a time |
| **BOB** | Diagnosis, decision, built and tested software, maintenance, in a loop | |

## 7. The offer

| | Price |
|---|---|
| Diagnosis | **Free**, in 48 hours |
| Build | **€9,900 one-off**: the first 3 systems in 30 days. Under €10k, a CEO can sign alone (and Brévane's court-supervised safeguard needs no approval) |
| Subscription | **€1,490 / month**, cancel anytime: BOB keeps the loop running |

Year one costs under €28k. One FDE costs €150k to €200k a year. For Brévane, BOB identified about €1.1M a year of profit improvement and €700k of cash to collect.

## 8. Risks and how we handle them

| Risk | Mitigation |
|---|---|
| The AI gets a number wrong | Every figure is sourced to a query; systems are tested on history before shipping; the CEO approves each build |
| Bad data (duplicates, free text, missing fields) | The ETL normalises Paris and Lyon, removes duplicates, maps initials to employees; bricks degrade gracefully and flag what they can't match |
| Actions in real systems | Today actions go to an activity log; writes into Sage or EBP will be bricks with explicit approval rules |
| Adoption by field staff | One button, French voice, no training; the technician never sees a dashboard |

## 9. Roadmap

1. Write-back bricks: invoices into EBP and Sage, purchase orders, calendar.
2. Live connectors (APIs instead of exports) for the most common SMB tools.
3. More vertical bricks: route optimisation, F-gas compliance, quote generation, demand forecasting by season and weather.
4. Brick marketplace: every deployment publishes its tested bricks back to the library.
