# EVIDENCE · every claim, and how to reproduce it

This file is for judges and verification agents. Every number we put forward is listed here with the exact query that reproduces it on our unified database, and the result we get. Nothing in the product is hardcoded: the same tables feed the live app.

**How to reproduce:** the database is committed at `web/data/brevane.db` (SQLite, built from Kaoly's raw exports in `data/` by `web/scripts/build_db.py`). Run any query with:

```bash
sqlite3 web/data/brevane.db "<query>"
# or: python3 -c "import sqlite3;print(sqlite3.connect('web/data/brevane.db').execute('<query>').fetchall())"
```

Reference date of the export: **1 December 2026** (history from December 2024; `semaine_planifiee` holds the live week of 1 to 5 December 2026).

## 1. The data BOB connects

| Claim | Query | Result |
|---|---|---|
| 10 sources, Paris and Lyon unified | `SELECT site, COUNT(*) FROM interventions GROUP BY site` | Lyon 12,942 · Paris 40,951 (326 Paris duplicates removed by the ETL) |
| Rows read at "Connect everything" | `GET https://boucle-brevane.vercel.app/api/sources` | 310,637 rows across Sage, EBP, Sellsy, Aircall, Outlook, Teams, field app, paper sheets, Excel, documents |
| Lyon machines described in free text | `SELECT SUM(materiel_texte_libre IS NOT NULL), COUNT(*) FROM interventions WHERE site='Lyon'` | 5,808 of 12,942 job sheets |

## 2. Blind spots: what staff believe vs what the data shows

| Belief (interview file) | Query | Result |
|---|---|---|
| Dispatcher: "9 breakdowns out of 10 fixed on the first visit" (`data/entretiens/06_planificateur_idf.md`) | `SELECT site, ROUND(100.0*SUM(resultat='resolu')/COUNT(*),1) FROM interventions WHERE type='depannage' GROUP BY site` | **65.9%** Paris · **64.8%** Lyon |
| Lyon branch director: "half as many return visits as Paris" (`15_directeur_agence_lyon.md`) | `SELECT site, ROUND(1.0*SUM(type='revisite')/SUM(type='depannage'),2) FROM interventions GROUP BY site` | **0.34** Lyon vs **0.33** Paris: the same |
| Ops: return visits come from missing parts | `SELECT resultat, COUNT(*) FROM interventions WHERE type='depannage' AND statut='terminee' AND resultat!='resolu' GROUP BY resultat` | 7,779 "part to order" of 9,893 unresolved breakdowns: **79%** |
| CFO: "DSO around 50 days" (`02_daf.md`) | `data/documents/comptes_simplifies_2024-2026.md`: receivables €3,470k vs revenue €14,150k excl. VAT (€16,980k incl. VAT) | 3,470 / 16,980 × 365 ≈ **75 days** |
| CEO: "I'm sure we bill everything we do" (`01_presidente.md`) | `SELECT COUNT(*) FROM interventions i LEFT JOIN equipements e ON e.equipement_id=i.equipement_id LEFT JOIN contrats c ON c.contrat_id=e.contrat_id AND c.statut='actif' WHERE i.site='Lyon' AND i.statut='terminee' AND i.type IN ('depannage','revisite') AND i.date_intervention<'2026-10-20' AND c.contrat_id IS NULL AND NOT EXISTS (SELECT 1 FROM factures f WHERE f.intervention_id=i.intervention_id)` | **2,665** completed, out-of-contract Lyon jobs with no invoice (more than 6 weeks old, so never billable again per the contract terms) |
| Customer service: "we lose 1 call in 3 on Monday 8 to 10 am" (`04_responsable_service_client.md`) | `SELECT ROUND(100.0*SUM(decroche=0)/COUNT(*),1) FROM appels WHERE strftime('%w',date_heure)='1' AND CAST(substr(date_heure,12,2) AS INT) BETWEEN 8 AND 9` | **32.1%**: true (overall: 13,795 missed calls, 14.8%) |
| Warranty buyer: "we miss about half the claims" (`10_acheteuse_garanties.md`) | parts on machines still under manufacturer warranty (12 or 24 months by brand, consumables excluded) vs `garanties` | 155 of 224 eligible parts never claimed: **69%** |
| Contracts lapse | `SELECT COUNT(*), ROUND(SUM(prix_annuel_ht)), GROUP_CONCAT(DISTINCT reconduction) FROM contrats WHERE statut='échu non renouvelé'` | **223** contracts, **€306,260** a year, all "express renewal" (renewal letter never sent) |

## 3. The systems BOB built, tested on history

| System | How to reproduce | Result |
|---|---|---|
| **Predictive van kit** | `POST /api/systemes {"kind":"kit_camion_predictif"}` · code: `web/src/lib/systems.ts` (`kitBacktest`, `kitPlan`). The model learns, for each brand × machine type, which parts were fitted before 1 January 2026, then is replayed on every return visit after that date | Top-5 prediction contains the part actually fitted on **61%** of 2,850 return visits; the 2019 van kit contained it **9%** of the time. About **1,900** return visits avoidable per year. This week's loading plan (190 visits, 52 technicians) keeps supplier purchases under **€10,000** |
| **Automated invoice follow-ups** | `POST /api/systemes {"kind":"relances_factures"}` · equivalent SQL: `SELECT COUNT(*), ROUND(SUM(montant_ttc)), SUM(nb_relances=0) FROM factures WHERE date_reglement IS NULL AND julianday('2026-12-01')-julianday(date_echeance)>=7` | **2,158** overdue invoices, **€1,769,122** incl. VAT, **895** never chased. Each gets a priority score and a message for its level |
| **Voice field app** | `POST /api/terrain {"matricule":"E085","transcript":"Hey Bob, I'm done at Snack Burger Station. The controller on the Frigonord display was dead, I swapped it. Took an hour and fifteen. It's cold again."}` | Report linked to the real planned visit (`PLAN-2026-0147`, machine `EQ-120266`), receipt priced in code from the 2026 rate card: €79 call-out + €138 labour (1.5 h) + part, contract and warranty rules applied |

## 4. The live week (1 to 5 December 2026)

| Claim | Query | Result |
|---|---|---|
| Visits waiting for a part | `SELECT statut, COUNT(*) FROM semaine_planifiee GROUP BY statut` | 43 waiting for a part · 16 in progress · 131 planned |
| Van stock below the 2019 kit | `SELECT SUM(quantite<quantite_cible_kit_2019), COUNT(*) FROM stock_camions` | 1,461 of 2,480 lines below target |

## 5. Notes on the live AI

- The diagnosis ("Analyze the company") is produced live by Claude from SQL it writes itself. Its numbers can differ slightly from this file when it counts differently (for example including cancelled jobs, or a different date window). It must cite a source for every figure, and the prompt forbids numbers that did not come from its own queries.
- "See the latest diagnosis" shows a real earlier run (19 December 2026), translated to English by hand; its wording is the AI's.
- Gains in the profit bridge are cautious estimates computed by the AI from these tables (e.g. unbilled jobs × average invoice). The pricing is our commercial proposal, not a data claim.
