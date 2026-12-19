# BOB · l'AI Factory qui bâtit votre entreprise

> Le goulot de la transformation IA, ce n'est pas l'IA. C'est l'humain : les forward deployed engineers sont rares et chers. BOB les remplace.

| | |
|---|---|
| **App en ligne** (sans login) | https://boucle-brevane.vercel.app (landing) · https://boucle-brevane.vercel.app/app (espace CEO) · https://boucle-brevane.vercel.app/terrain (app technicien) |
| **Démo** | _lien vidéo à ajouter_ |
| **Équipe** | _nom d'équipe et membres à ajouter_ |
| **Hackathon** | Kaoly Hackathon, Paris, 19 décembre 2026 (énoncé d'origine : [`KAOLY-README.md`](./KAOLY-README.md)) |

## L'idée

BOB est un logiciel pour le CEO, et seulement lui. Il se branche sur tous les outils de l'entreprise, la comprend en profondeur, décide avec le dirigeant de ce qui compte, puis **assemble de vrais logiciels** à partir d'une bibliothèque de briques déjà conçues et testées (Lego) : modèles prédictifs, automatisations, apps terrain, agents. Il les teste sur l'historique, les met en production et les maintient.

Démontré sur Brévane Froid & Cuisine (données Kaoly) :

1. **Connecter** : 10 sources (Sage, EBP, Sellsy, Aircall, Outlook, Teams, app terrain, bons papier, Excel, documents), 310 000 lignes, Paris et Lyon réunis.
2. **Comprendre** : exploration SQL par Claude Sonnet 5.5, puis synthèse par Claude Opus 5.5 : thèse, raisonnement en premiers principes chiffré, angles morts (ce que les salariés croient contre ce que montrent les données), pont du résultat, plan à 90 jours, risques. Chaque chiffre est sourcé.
3. **Décider** : le CEO valide une initiative (ou active l'autopilote).
4. **Construire** : BOB choisit les briques, les règle pour l'entreprise (paramètres écrits par l'IA), les teste.
5. **Opérer** : le système passe en production.

Trois systèmes réels :

| Système | Briques | Résultat testé sur l'historique |
|---|---|---|
| **Kit camion prédictif** | Connecteur, prévision de demande, optimiseur de stock, banc de test | Le modèle prévoit **61 %** des pièces posées en revisite, contre **9 %** pour le kit camion de 2019 ; environ 1 900 revisites évitables par an ; achats sous le plafond de 10 k€ du tribunal |
| **Relances de factures automatiques** | Connecteurs Sage + EBP, score de priorité, moteur de relances, juge qualité | 2 158 factures échues (1,77 M€) mises en file, dont 895 jamais relancées, avec un brouillon par niveau |
| **App terrain vocale** (`/terrain`) | Capture vocale, rapport, tarification et contrats, garanties | Le technicien parle ; rapport structuré et reçu calculé au tarif 2026 et selon son contrat, facturable le jour même |

## Comment ça marche

```mermaid
flowchart LR
  subgraph Sources["Outils de l'entreprise"]
    S1["Sage · EBP · Sellsy"] --> DB
    S2["Aircall · Outlook · Teams"] --> DB
    S3["App terrain · bons papier · Excel · documents"] --> DB[("Base unifiée<br/>Paris + Lyon")]
  end
  DB --> E["Exploration<br/>Claude Sonnet 5.5 + SQL"]
  E --> O["Thèse, premiers principes,<br/>angles morts, plan 90 jours<br/>Claude Opus 5.5"]
  O --> CEO{"Le CEO valide<br/>(ou autopilote)"}
  CEO --> B["Assemblage de briques<br/>réglées par l'IA"]
  subgraph Briques["Bibliothèque de briques"]
    L1["Prévision"] 
    L2["Optimiseur"]
    L3["Relances"]
    L4["Voix + rapport"]
    L5["Tarification"]
    L6["Banc de test"]
  end
  Briques --> B
  B --> T["Tests sur l'historique"]
  T -- échec --> B
  T -- réussi --> P["En production<br/>kit camion · relances · app terrain"]
```

## Comment nous avons construit avec l'IA

```mermaid
flowchart TD
  A["Claude Code (Claude Opus 5.5)<br/>chef d'orchestre"] --> R1["Sous-agent : lecture des 15 entretiens<br/>et 13 notes, hypothèses à vérifier"]
  A --> R2["Scripts Python : analyse des 20 exports<br/>fuites chiffrées, entretiens contre données"]
  A --> D1["Sous-agent Opus design et UX :<br/>landing page animée"]
  D1 --> V
  R1 --> S["Synthèse : page d'analyse<br/>+ brief neutre pour le brainstorm"]
  R2 --> S
  S --> I["Idée : un FDE virtuel<br/>(inspiration : les forward deployed engineers)"]
  I --> C1["Code : Next.js 16 + AI SDK 7<br/>agents Claude Sonnet 5.5 et Haiku 5.5"]
  C1 --> Q["Tests en local : vrais cycles<br/>diagnostic, build, tests, console"]
  Q --> V["Déploiement Vercel<br/>vérification dans le navigateur"]
  V --> C1
```

## Lancer en local

```bash
python3 -I web/scripts/build_db.py data web/data/brevane.db   # base déjà fournie dans le repo
cd web && npm install
echo "ANTHROPIC_API_KEY=..." > .env.local
npm run dev
```

## Honnêteté

- Toutes les données sont fictives (fournies par Kaoly).
- Les chiffres affichés viennent de requêtes exécutées par l'IA sur ces données. Les gains sont des estimations prudentes.
- Le diagnostic et l'agent Léo affichés au premier chargement viennent de vrais cycles de BOB lancés le 19 décembre 2026 ; « Analyser l'entreprise » en relance un nouveau en direct.
- Les briques sont des modules déterministes écrits pendant le hackathon (`web/src/lib/systems.ts`) ; l'IA choisit et règle les briques, puis les tests tournent sur les vraies données.
- La connexion des outils lit les exports fournis ; les tuiles Salesforce, SAP, Slack et HubSpot sont grisées car Brévane ne les utilise pas.
- Les actions des agents (rapport, facture, garantie…) sont enregistrées dans le journal de l'app, pas encore envoyées dans Sage ou EBP.
