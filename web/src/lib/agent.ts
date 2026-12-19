import { streamText, tool, isStepCount } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { runSql, aggregate, schemaText } from "./db";

// Clé Anthropic directe si présente, sinon Vercel AI Gateway.
export const MODEL = process.env.ANTHROPIC_API_KEY ? anthropic("claude-sonnet-5-5") : "anthropic/claude-sonnet-5.5";

export type Automation = {
  nom: string;
  probleme: string;
  preuve: string;
  destinataire: string;
  sql_detection: string;
  message_modele: string;
  test?: { cas: number; total_eur: number; par_site: Record<string, number>; exemples: Record<string, unknown>[] };
  sql_actuel?: string;
  gain_annuel_eur?: number;
  calcul_gain?: string;
  cas_ouverts?: number;
  messages?: { a: string; texte: string }[];
};

export type LoopEvent =
  | { t: "phase"; phase: "discovery" | "build" | "test" | "ship" }
  | { t: "text"; delta: string }
  | { t: "step"; kind: string; label: string; detail?: string }
  | { t: "shipped"; automation: Automation }
  | { t: "error"; message: string }
  | { t: "done" };

export const RULES = `
Règles de l'entreprise (notes internes) :
- Tarif hors contrat 2026 : déplacement 79 € HT (Paris) / 69 € (Lyon) ; main d'œuvre 92 €/h (Paris) / 86 €/h (Lyon), par demi-heure entamée, 1 h minimum ; contrôle d'étanchéité 145 € (Paris) / 135 € (Lyon).
- Contrats : Essentiel (480 € + 60 €/machine, 1 préventive/an, MO et pièces facturées), Confort (890 € + 110 €/machine, 2 préventives, MO incluse, pièces facturées), Premium (1 450 € + 190 €/machine, 2 préventives, tout inclus). Déplacement toujours inclus sous contrat. Contrôle d'étanchéité inclus dans les 3.
- Revisite : déplacement jamais refacturé ; MO refacturée seulement hors contrat. Client absent hors contrat : paie le déplacement.
- Renouvellement : contrats depuis 2023 = reconduction expresse, le gestionnaire doit envoyer la proposition 1 mois avant la fin, sinon le contrat s'arrête.
- Facturation : un rapport non facturé 6 semaines après l'intervention n'est plus jamais facturé.
- Garanties : Polarys, Glacéo, Vulcane 24 mois ; Frigonord, Thermaline, Inoxa, Kalda 12 mois après mise en service. Demande sous 60 jours, sinon refus. Avoir = prix d'achat + 65 €. Exclus : consommables (familles FLUID, FILTR, JOINT, SONDE, THERM, CONTA, CONDO et références -UNI-).
- F-gas : t CO2 éq = charge_kg × PRG / 1000 (R404A 3922, R134a 1430, R452A 2140, R449A 1397, R290 3, R744 1). ≥ 5 t : contrôle tous les 12 mois ; ≥ 50 t : tous les 6 mois. Inclus sous contrat, sinon vendu au forfait.
- Kit camion défini en 2019 (stock_camions.quantite_cible_kit_2019), jamais révisé.
- Contraintes du tribunal : aucune embauche, aucun licenciement, pas d'investissement > 10 k€. Objectif : ~1 M€/an de mieux et de la trésorerie vite.
`;

function instructions(known: string[]) {
  return `Tu es Boucle, l'ingénieur IA autonome déployé chez Brévane Froid & Cuisine (150 salariés, réparation de froid commercial, sites de Paris et Lyon, en procédure de sauvegarde).
Ta mission : faire gagner de l'argent ou de la trésorerie à l'entreprise, un problème à la fois, sans embaucher. Tu travailles en boucle : DISCOVERY → BUILD → TEST → SHIP.

Nous sommes le 1er décembre 2026 (date de l'export). L'historique couvre déc. 2024 à nov. 2026. La table semaine_planifiee contient la semaine du 1er au 5 décembre 2026.

Base SQLite (Paris et Lyon déjà réunis, colonne site = 'Paris' ou 'Lyon', dates au format AAAA-MM-JJ) :
${schemaText()}

Précisions :
- interventions.type : depannage, revisite, controle_etancheite, preventive, installation, visite_devis. statut : terminee, client_absent, annulee. resultat : resolu, piece_a_commander, non_resolu, devis_a_faire.
- À Lyon, la machine est souvent écrite en texte libre (materiel_texte_libre) et equipement_id est vide ; le technicien est parfois inconnu (tech_initiales_lyon).
- factures.intervention_id contient l'ID d'intervention (Paris) ou le N° de bon (Lyon). date_reglement vide = impayée.
- contrats.statut : actif, échu non renouvelé, résilié. equipements.contrat_id relie une machine à son contrat.
- Références de pièces : FAMILLE-MARQUE-numéro (ex. REGUL-KAL-100).
- Table documents : 13 notes internes et 15 entretiens de salariés (texte français).
${RULES}

Automatismes déjà en production (ne les refais pas, trouve un AUTRE problème) :
${known.length ? known.map((k) => "- " + k).join("\n") : "- aucun pour l'instant"}

Déroulé obligatoire de ce cycle :
1. DISCOVERY : explore avec explorer_donnees (et lire_document si utile) pour trouver UN problème précis qui coûte de l'argent ou bloque de la trésorerie, prouvé par les chiffres. 6 requêtes maximum : va vite, le client regarde en direct.
2. BUILD : appelle construire_automatisme. Le sql_detection renvoie UNE LIGNE PAR CAS à traiter, avec au minimum les colonnes : cas (libellé court), site, destinataire (nom ou matricule de la personne ou du client à prévenir), montant_eur (€ récupérés ou économisés pour ce cas, estimation prudente). Le message_modele est le message en français, court et simple, envoyé au destinataire (un technicien qui lit sur son téléphone, un client, la compta…). Il utilise des {colonnes} du SQL.
3. TEST : appelle tester_automatisme. Il rejoue la détection sur tout l'historique. Si le résultat est vide, absurde ou trop gros, corrige avec construire_automatisme et reteste.
4. SHIP : appelle deployer_automatisme avec un sql_actuel qui renvoie les cas OUVERTS aujourd'hui (au 1er déc. 2026, ou dans la semaine du 1er au 5 déc.), mêmes colonnes, et le gain annuel estimé avec son calcul.

Style : texte brut, jamais de markdown (pas d'astérisques, pas de titres). Entre deux outils, écris une ou deux phrases courtes en français pour dire ce que tu fais ou ce que tu as trouvé. Pas de jargon. Pas de listes. Sois honnête : estimations prudentes, jamais de chiffre inventé, tout vient des requêtes. Après le déploiement, termine par une seule phrase de bilan.`;
}

function short(v: unknown) {
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return s && s.length > 140 ? s.slice(0, 140) + "…" : s;
}
function compact(rows: Record<string, unknown>[], n = 30) {
  return rows.slice(0, n).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "string" ? short(v) : v])));
}
function render(tpl: string, row: Record<string, unknown>) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => {
    const v = row[k];
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(".", ",");
    return v == null ? "" : String(v);
  });
}

export function runCycle(known: string[], emit: (e: LoopEvent) => void) {
  const built = new Map<string, Automation>();
  const phase = (p: "discovery" | "build" | "test" | "ship") => emit({ t: "phase", phase: p });

  const tools = {
    explorer_donnees: tool({
      description: "Exécute une requête SQL SELECT sur la base de Brévane et renvoie au plus 30 lignes.",
      inputSchema: z.object({ but: z.string().describe("Ce que tu cherches, en une phrase française"), sql: z.string() }),
      execute: async ({ but, sql }) => {
        phase("discovery");
        emit({ t: "step", kind: "sql", label: but, detail: sql });
        try {
          const r = runSql(sql, 30);
          return { colonnes: r.columns, lignes: compact(r.rows), tronque: r.truncated };
        } catch (e) {
          return { erreur: (e as Error).message };
        }
      },
    }),
    lire_document: tool({
      description: "Lit une note interne ou un entretien de salarié (table documents) par son nom.",
      inputSchema: z.object({ nom: z.string() }),
      execute: async ({ nom }) => {
        phase("discovery");
        emit({ t: "step", kind: "doc", label: `Lecture : ${nom}` });
        const r = runSql(`SELECT nom, texte FROM documents WHERE nom LIKE '%${nom.replace(/'/g, "''")}%'`, 1);
        return r.rows[0] ?? { erreur: "Introuvable. Noms : " + runSql("SELECT nom FROM documents", 40).rows.map((x) => x.nom).join(", ") };
      },
    }),
    construire_automatisme: tool({
      description: "Construit (ou corrige) un automatisme : la requête qui détecte chaque cas et le message envoyé.",
      inputSchema: z.object({
        nom: z.string().describe("Nom court et clair, ex. « Relance des renouvellements de contrat »"),
        probleme: z.string().describe("Le problème en une phrase simple"),
        preuve: z.string().describe("La preuve chiffrée trouvée en discovery"),
        destinataire: z.string().describe("Qui reçoit le message : technicien, client, compta, commercial…"),
        sql_detection: z.string(),
        message_modele: z.string(),
      }),
      execute: async (a) => {
        phase("build");
        emit({ t: "step", kind: "build", label: `Construit : ${a.nom}`, detail: a.sql_detection });
        try {
          const r = runSql(a.sql_detection, 5);
          const missing = ["cas", "site", "destinataire", "montant_eur"].filter((c) => r.rows[0] && !(c in r.rows[0]));
          built.set(a.nom, { ...a });
          return { ok: missing.length === 0, colonnes: r.columns, colonnes_manquantes: missing, apercu: compact(r.rows, 5) };
        } catch (e) {
          return { erreur: (e as Error).message };
        }
      },
    }),
    tester_automatisme: tool({
      description: "Rejoue la détection sur tout l'historique pour mesurer combien de cas et combien d'euros elle aurait traités.",
      inputSchema: z.object({ nom: z.string() }),
      execute: async ({ nom }) => {
        phase("test");
        const a = built.get(nom);
        if (!a) return { erreur: "Automatisme inconnu : construis-le d'abord." };
        try {
          const agg = aggregate(a.sql_detection, "montant_eur");
          const bySite = runSql(`SELECT site, COUNT(*) AS n FROM (${a.sql_detection}) GROUP BY site`, 10).rows;
          const ex = runSql(a.sql_detection, 3).rows;
          a.test = { cas: agg.n, total_eur: Math.round(agg.total), par_site: Object.fromEntries(bySite.map((r) => [String(r.site), Number(r.n)])), exemples: compact(ex, 3) };
          emit({ t: "step", kind: "test", label: `Test sur 2 ans : ${agg.n.toLocaleString("fr-FR")} cas, ${Math.round(agg.total).toLocaleString("fr-FR")} €` });
          return a.test;
        } catch (e) {
          return { erreur: (e as Error).message };
        }
      },
    }),
    deployer_automatisme: tool({
      description: "Met l'automatisme en production sur les cas ouverts aujourd'hui et génère les messages réels.",
      inputSchema: z.object({
        nom: z.string(),
        sql_actuel: z.string(),
        gain_annuel_eur: z.number().describe("Gain annuel estimé, prudent"),
        calcul_gain: z.string().describe("Comment tu as calculé le gain, en une phrase"),
      }),
      execute: async ({ nom, sql_actuel, gain_annuel_eur, calcul_gain }) => {
        phase("ship");
        const a = built.get(nom);
        if (!a) return { erreur: "Automatisme inconnu." };
        if (!a.test) return { erreur: "Teste-le d'abord avec tester_automatisme." };
        try {
          const agg = aggregate(sql_actuel, "montant_eur");
          const rows = runSql(sql_actuel, 6).rows;
          const messages = rows.map((r) => ({ a: String(r.destinataire ?? a.destinataire), texte: render(a.message_modele, r) }));
          Object.assign(a, { sql_actuel, gain_annuel_eur: Math.round(gain_annuel_eur), calcul_gain, cas_ouverts: agg.n, messages });
          emit({ t: "shipped", automation: a });
          return { ok: true, cas_ouverts: agg.n, messages_envoyes: messages.slice(0, 2) };
        } catch (e) {
          return { erreur: (e as Error).message };
        }
      },
    }),
  };

  return streamText({
    model: MODEL,
    instructions: instructions(known),
    prompt: "Lance un nouveau cycle maintenant.",
    tools,
    stopWhen: isStepCount(30),
  });
}
