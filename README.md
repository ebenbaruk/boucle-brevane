# Forge · l'ingénieur IA qui reconstruit Brévane

> Il trouve ce qui coûte. Vous validez. Il construit l'agent.

| | |
|---|---|
| **App en ligne** (sans login) | https://boucle-brevane.vercel.app |
| **Démo** | _lien vidéo à ajouter_ |
| **Équipe** | _nom d'équipe et membres à ajouter_ |
| **Hackathon** | Kaoly Hackathon, Paris, 19 décembre 2026 (énoncé d'origine : [`KAOLY-README.md`](./KAOLY-README.md)) |

## L'idée

Brévane n'a pas besoin d'une app de plus. Elle a besoin de l'ingénieur qu'elle ne peut pas embaucher : quelqu'un qui comprend l'entreprise, trouve où elle perd de l'argent, et construit les outils qui règlent le problème, pour les vraies personnes qui travaillent là.

Forge est ce « forward deployed engineer » virtuel. Il tourne en boucle :

1. **Diagnostic** : il explore les 20 exports de Brévane (Paris et Lyon réunis) et les 15 entretiens, raisonne à partir du compte de résultat, et propose des agents IA chiffrés, avec leurs sources.
2. **Validation** : un humain choisit. Rien ne se construit sans accord.
3. **Build** : Forge écrit lui-même les outils de l'agent (des requêtes SQL sur les vraies données) et ses consignes.
4. **Tests** : l'agent passe des scénarios tirés des vraies données, notés par un juge IA. S'il échoue, Forge corrige et relance.
5. **En poste** : l'agent rejoint l'Équipe IA. On lui parle, à la voix pour les techniciens.

Exemple réel : **Léo, assistant vocal des techniciens**, construit par Forge. Un technicien lui demande sa journée au micro ; Léo lit son planning de la semaine, prévoit les pièces probables pour chaque machine et dit où les prendre (camion ou magasin).

## Comment ça marche

```mermaid
flowchart LR
  subgraph Données["Données Brévane"]
    CSV["20 exports CSV/JSONL<br/>Paris (Sellsy, Sage, app)<br/>Lyon (EBP, papier)"] --> ETL["build_db.py<br/>normalise et réunit"]
    ETL --> DB[("SQLite<br/>brevane.db")]
    DOCS["13 notes + 15 entretiens"] --> DB
  end
  subgraph Forge["Forge (Next.js sur Vercel)"]
    D["Diagnostic<br/>Claude Sonnet 5.5<br/>SQL en lecture seule"] --> P["Propositions<br/>gain, levier, sources"]
    P --> H{"Validation<br/>humaine"}
    H --> B["Build<br/>écrit les outils SQL<br/>et la fiche de l'agent"]
    B --> T["Tests<br/>agent + juge IA<br/>Claude Haiku 5.5"]
    T -- échec --> B
    T -- réussi --> S["Équipe IA"]
  end
  DB --> D
  DB --> B
  S --> C["Console<br/>voix fr-FR (Web Speech)<br/>ou chat"]
  C --> J["Journal des actions"]
```

## Comment nous avons construit avec l'IA

```mermaid
flowchart TD
  A["Claude Code (Claude Opus 5.5)<br/>chef d'orchestre"] --> R1["Sous-agent : lecture des 15 entretiens<br/>et 13 notes, hypothèses à vérifier"]
  A --> R2["Scripts Python : analyse des 20 exports<br/>fuites chiffrées, entretiens contre données"]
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
- Le diagnostic et l'agent Léo affichés au premier chargement viennent de vrais cycles de Forge lancés le 19 décembre 2026 ; « Lancer le diagnostic » en relance un nouveau en direct.
- Les actions des agents (rapport, facture, garantie…) sont enregistrées dans le journal de l'app, pas encore envoyées dans Sage ou EBP.
