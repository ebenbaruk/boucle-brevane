import { streamText, generateText, tool, isStepCount, type ModelMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { runSql, runSqlParams, schemaText } from "./db";
import { RULES } from "./agent";

const pick = (id: string, gw: string) => (process.env.ANTHROPIC_API_KEY ? anthropic(id) : gw);
export const SMART = pick("claude-sonnet-5-5", "anthropic/claude-sonnet-5.5");
export const FAST = pick("claude-haiku-5-5", "anthropic/claude-haiku-5.5");
export const GENIUS = pick("claude-opus-5-5", "anthropic/claude-opus-5.5");

// ---------- types partagés avec l'interface
export type Opportunity = {
  id: string;
  titre: string;
  probleme: string;
  preuve: string;
  gain_annuel_eur: number;
  calcul: string;
  utilisateur: string;
  levier: string;
  effort_jours: number;
  horizon: string;
  responsable: string;
  systeme?: "kit_camion_predictif" | "relances_factures" | "app_terrain_vocale" | "agent";
  sources: string[];
  solution: { nom_agent: string; role: string; canal: "voix" | "chat"; ce_quil_fait: string[] };
};
export type Diagnostic = {
  these: string;
  raisonnement: { idee: string; chiffre: string }[];
  angles_morts: { qui: string; croyance: string; realite: string }[];
  resultat_actuel_eur: number;
  risques: string[];
  items: Opportunity[];
  at: string;
};
export type BuiltSystem = { id: string; kind: string; nom: string; page: string; briques: string[]; config: unknown; justification: string; metriques: { label: string; valeur: string }[]; opportunite: Opportunity; construit_le: string };
export type ToolDef = { nom: string; description: string; parametres: { nom: string; description: string; exemple: string }[]; sql: string };
export type TestCase = { scenario: string; attendu: string; ok?: boolean; reponse?: string; verdict?: string };
export type AgentSpec = {
  id: string;
  prenom: string;
  titre: string;
  canal: "voix" | "chat";
  utilisateur: string;
  instructions: string;
  message_accueil: string;
  outils: ToolDef[];
  tests: TestCase[];
  opportunite: Opportunity;
  construit_le: string;
};
export type Action = { type: string; titre: string; details: string; montant_eur?: number | null };

export type FEvent =
  | { t: "phase"; phase: "discovery" | "build" | "test" | "ship" }
  | { t: "text"; delta: string }
  | { t: "step"; kind: string; label: string; detail?: string }
  | { t: "proposals"; diag: Diagnostic }
  | { t: "spec"; spec: Partial<AgentSpec> }
  | { t: "test"; index: number; test: TestCase }
  | { t: "shipped"; spec: AgentSpec }
  | { t: "system"; system: BuiltSystem }
  | { t: "action"; action: Action }
  | { t: "error"; message: string }
  | { t: "done" };

const short = (v: unknown) => {
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return s && s.length > 160 ? s.slice(0, 160) + "…" : s;
};
const compact = (rows: Record<string, unknown>[], n = 25) =>
  rows.slice(0, n).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "string" ? short(v) : v])));

function context() {
  return `Entreprise : Brévane Froid & Cuisine, 150 salariés, réparation de froid commercial et cuisines pro, sites de Paris (Gennevilliers) et Lyon (Vénissieux), outils jamais fusionnés, en procédure de sauvegarde.
Aujourd'hui : semaine du 1er au 5 décembre 2026. L'historique couvre déc. 2024 à nov. 2026. La table semaine_planifiee contient les visites de cette semaine.

Base SQLite (Paris et Lyon réunis, colonne site = 'Paris' ou 'Lyon', dates AAAA-MM-JJ) :
${schemaText()}

Précisions :
- interventions.type : depannage, revisite, controle_etancheite, preventive, installation, visite_devis. resultat : resolu, piece_a_commander, non_resolu, devis_a_faire.
- À Lyon, la machine est souvent en texte libre (materiel_texte_libre) ; le technicien est parfois seulement en initiales (tech_initiales_lyon).
- factures.intervention_id = ID d'intervention (Paris) ou N° de bon (Lyon). date_reglement vide = impayée.
- equipements.contrat_id relie une machine à son contrat. Références pièces : FAMILLE-MARQUE-numéro.
- stock_camions : stock de chaque camion (technicien = matricule). stock_magasins : stock_paris, stock_lyon.
- Table documents : notes internes et 15 entretiens de salariés.
${RULES}`;
}

function exploreTools(emit: (e: FEvent) => void, phase: "discovery" | "build", notes?: string[]) {
  return {
    explorer_donnees: tool({
      description: "Exécute une requête SQL SELECT sur la base de Brévane (30 lignes max).",
      inputSchema: z.object({ but: z.string().describe("What you are looking for, one short English sentence"), sql: z.string() }),
      execute: async ({ but, sql }) => {
        emit({ t: "phase", phase });
        emit({ t: "step", kind: "sql", label: but, detail: sql });
        try {
          const r = runSql(sql, 30);
          const out = { colonnes: r.columns, lignes: compact(r.rows), tronque: r.truncated };
          notes?.push(`# ${but}\n${JSON.stringify(out.lignes.slice(0, 15))}`);
          return out;
        } catch (e) {
          return { erreur: (e as Error).message };
        }
      },
    }),
    lire_document: tool({
      description: "Lit une note interne ou un entretien de salarié par son nom.",
      inputSchema: z.object({ nom: z.string() }),
      execute: async ({ nom }) => {
        emit({ t: "step", kind: "doc", label: `Reading: ${nom}` });
        const r = runSql(`SELECT nom, texte FROM documents WHERE nom LIKE '%${nom.replace(/'/g, "''")}%'`, 1);
        if (r.rows[0]) notes?.push(`# Document ${nom}\n${String(r.rows[0].texte).slice(0, 2500)}`);
        return r.rows[0] ?? { erreur: "Introuvable. Noms : " + runSql("SELECT nom FROM documents", 40).rows.map((x) => x.nom).join(", ") };
      },
    }),
  };
}

/** Relaie le flux d'un appel au modèle vers l'interface. */
export async function pipe(result: { fullStream: AsyncIterable<{ type: string }> }, emit: (e: FEvent) => void) {
  for await (const part of result.fullStream) {
    if (part.type === "text-delta") emit({ t: "text", delta: (part as { text?: string }).text ?? "" });
    else if (part.type === "error") emit({ t: "error", message: String((part as { error?: unknown }).error) });
  }
}

// ======================= DISCOVERY =======================
const OppSchema = z.object({
  id: z.string().describe("short lowercase id, e.g. voice-technician"),
  titre: z.string().describe("3 to 6 words, e.g. \"Bill every job\""),
  probleme: z.string().describe("One sentence, 15 words max"),
  preuve: z.string().describe("The key number that proves it, 12 words max"),
  gain_annuel_eur: z.number(),
  calcul: z.string().describe("How the gain is computed, 15 words max"),
  levier: z.enum(["Revenue", "Cash", "Costs", "Capacity"]),
  effort_jours: z.number().describe("Days to put in place"),
  horizon: z.enum(["Week 1", "Month 1", "Quarter 1"]).describe("When to launch it in the 90-day plan"),
  responsable: z.string().describe("The human owner at Brévane, 3 words max, e.g. \"CFO\", \"Lyon dispatcher\""),
  systeme: z.enum(["kit_camion_predictif", "relances_factures", "app_terrain_vocale", "agent"]).describe("Le logiciel à assembler à partir des briques : kit_camion_predictif (modèle de prévision des pièces + optimiseur de stock camion), relances_factures (score de priorité + moteur de relances), app_terrain_vocale (app téléphone : dictée vocale → rapport + reçu facturé le jour même), agent (agent IA conversationnel, pour le reste)"),
  sources: z.array(z.string()).describe("2 to 4 short cited sources, e.g. \"Interview · CEO\", \"invoices (Lyon)\", \"CFO memo Oct 2026\""),
  utilisateur: z.string().describe("Who uses it on Monday morning, 4 words max, e.g. \"Field technicians\""),
  solution: z.object({
    nom_agent: z.string().describe("A French first name only, e.g. \"Leo\""),
    role: z.string().describe("Role in 6 words max, e.g. \"Voice assistant for technicians\""),
    canal: z.enum(["voix", "chat"]).describe("voix if the user is in the field, otherwise chat"),
    ce_quil_fait: z.array(z.string()).describe("3 actions, 8 words max each"),
  }),
});

export async function discover(emit: (e: FEvent) => void, already: string[]) {
  const notes: string[] = [];
  const tools = exploreTools(emit, "discovery", notes);
  // Étape 1 : exploration libre (6 tours, requêtes en parallèle)
  const explore = streamText({
    model: SMART,
    instructions: `Tu es le FDE virtuel (forward deployed engineer) de Brévane : une usine à logiciels autonome. Ton travail : comprendre l'entreprise à partir de ses données, trouver les problèmes qui coûtent le plus, pour ensuite proposer pour chacun un AGENT IA (un nouvel « employé IA ») qui le résout.

${context()}

Agents déjà en poste : ${already.length ? already.join(", ") : "aucun"}.

Raisonne en premiers principes, comme un dirigeant opérationnel : pars du compte de résultat (CA 14,15 M€, résultat net -660 k€, il faut +1 M€/an et de la trésorerie vite). Décompose : où l'entreprise crée de la valeur, où elle la perd (CA non facturé, contrats perdus, travail refait, cash bloqué, temps des équipes), et quels leviers bougent le résultat le plus vite avec le moins d'effort.
Explore vite : tu as 3 tours au maximum, 4 à 6 requêtes en parallèle par tour. À chaque tour, lance plusieurs requêtes SQL en parallèle (et lis 1 ou 2 entretiens si utile). Cherche où l'argent fuit, ce qui fait perdre du temps aux équipes (techniciens, planificateurs, accueil, recouvrement…), et ce que les salariés disent qui est faux.
Style : texte brut, pas de markdown. Entre deux tours, une seule phrase de 12 mots maximum sur ce que tu trouves.
IMPORTANT: write every piece of text you produce in clear, concise English (the company data and documents are in French; translate what you quote).`,
    prompt: "Analyse l'entreprise.",
    tools,
    stopWhen: isStepCount(3),
  });
  await pipe(explore, emit);
  const findings = (await explore.text).trim();

  // Étape 2 : synthèse stratégique (Claude Opus, sortie structurée)
  emit({ t: "step", kind: "think", label: "Writing the thesis and the 90-day plan" });
  const r = await generateText({
    model: SMART,
    providerOptions: { anthropic: { thinking: { type: "disabled" } } },
    instructions: `OUTPUT LANGUAGE: ENGLISH. Every field you write (thesis, reasoning, blind spots, risks, initiatives) must be in English, even though the data is French.

Tu es BOB, l'opérateur IA autonome de Brévane : à la fois le meilleur dirigeant opérationnel et le meilleur forward deployed engineer du monde. Tu raisonnes en premiers principes, jamais par analogie. Tu vas droit à ce qui bouge le résultat.

Méthode :
- Repars de la mécanique économique de base : comment Brévane gagne de l'argent (une intervention réalisée, réglée du premier coup, facturée, encaissée ; des contrats renouvelés) et où chaque maillon casse.
- Chiffre chaque maillon avec les résultats d'exploration. Pas un chiffre qui n'en vienne pas.
- Attention : les visites préventives et les contrôles d'étanchéité des clients sous contrat sont payés par le forfait annuel du contrat ; ne les compte jamais comme « non facturés ». Les revisites ne refacturent pas le déplacement. Sois prudent et vérifiable.
- Trouve les angles morts : ce que les salariés croient (entretiens) et que les données contredisent.
- Décide : 4 initiatives, chacune portée par un vrai logiciel assemblé à partir de briques (modèle prédictif, app terrain, automatisation, ou agent IA) et un responsable humain, classées par impact rapporté à l'effort, séquencées sur 90 jours. Au moins une sert directement les techniciens, avec un agent vocal.
- Contraintes : pas d'embauche ni de licenciement, pas d'investissement > 10 k€, il faut +1 M€/an et de la trésorerie vite.

Écriture : phrases très courtes, denses, sans jargon. IMPORTANT: write every piece of text you produce in clear, concise English (the company data and documents are in French; translate what you quote). Les sources peuvent garder les noms de fichiers. Le résultat net actuel 2026 est de -660 000 € (comptes simplifiés). Agents déjà en poste à ne pas reproposer : ${already.join(", ") || "aucun"}.`,
    prompt: `Résultats de l'exploration :\n${notes.join("\n\n").slice(0, 30000)}\n\nConclusions de l'explorateur :\n${findings}`,
    tools: {
      presenter_plan: tool({
        description: "Present the diagnosis and the plan to the CEO. All text fields in English.",
        inputSchema: z.object({
          these: z.string().describe("In English: the deep truth about the company, one sentence, 20 words max"),
          raisonnement: z.array(z.object({ idee: z.string().describe("One link of the first-principles reasoning, 18 words max"), chiffre: z.string().describe("The number that proves it, 6 words max, e.g. \"66% first-time fix\"") })).min(4).max(6),
          angles_morts: z.array(z.object({ qui: z.string().describe("Role, 3 words"), croyance: z.string().describe("What they believe, short quote translated to English"), realite: z.string().describe("What the data shows, 12 words max") })).min(2).max(4),
          risques: z.array(z.string().describe("12 words max")).min(2).max(3),
          opportunites: z.array(OppSchema).min(3).max(5),
        }),
      }),
    },
    toolChoice: { type: "tool", toolName: "presenter_plan" },
  });
  const call = r.toolCalls.find((c) => c.toolName === "presenter_plan");
  const out = call?.input as (Omit<Diagnostic, "items" | "at" | "resultat_actuel_eur"> & { opportunites?: Opportunity[] }) | undefined;
  if (out?.opportunites?.length) {
    const { opportunites, ...rest } = out;
    emit({ t: "proposals", diag: { ...rest, items: opportunites, resultat_actuel_eur: -660000, at: new Date().toISOString() } });
  } else emit({ t: "error", message: "No plan produced." });
}

// ======================= RUNTIME (agents construits) =======================
function runtimeInstructions(spec: AgentSpec, who?: string) {
  return `${spec.instructions}

Contexte : tu es ${spec.prenom}, ${spec.titre}, employé IA de Brévane Froid & Cuisine. Nous sommes la semaine du 1er au 5 décembre 2026 (aujourd'hui : mardi 1er décembre 2026).
${who ? `Tu parles avec : ${who}.` : ""}
Answer in English unless the person writes to you in French.
${spec.canal === "voix" ? "On te parle à la voix, depuis un téléphone, souvent dans une camionnette. Réponds comme à l'oral : 2 ou 3 phrases courtes, en français simple, sans listes ni symboles, sans markdown." : "Réponds en français simple et court, sans markdown."}
Utilise tes outils pour vérifier dans les données avant de répondre. Quand tu fais quelque chose pour la personne (rapport, facture, demande de garantie, commande, message, planning), enregistre-le avec enregistrer_action. N'invente jamais de chiffre.

Règles utiles :${RULES}`;
}

export function buildTools(spec: Pick<AgentSpec, "outils">, onAction: (a: Action) => void, onStep?: (label: string, detail?: string) => void) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tools: Record<string, any> = {};
  for (const o of spec.outils) {
    const shape = Object.fromEntries(o.parametres.map((p) => [p.nom, z.string().describe(p.description)]));
    tools[o.nom] = tool({
      description: o.description,
      inputSchema: z.object(shape),
      execute: async (args: Record<string, string>) => {
        onStep?.(o.description, JSON.stringify(args));
        try {
          const r = runSqlParams(o.sql, args, 25);
          return { lignes: compact(r.rows, 25) };
        } catch (e) {
          return { erreur: (e as Error).message };
        }
      },
    });
  }
  tools.enregistrer_action = tool({
    description: "Enregistre une action faite pour l'utilisateur dans le journal de Brévane (rapport d'intervention, facture, demande de garantie, commande de pièce, message, planning).",
    inputSchema: z.object({
      type: z.enum(["rapport", "facture", "garantie", "commande_piece", "message", "planning", "autre"]),
      titre: z.string(),
      details: z.string(),
      montant_eur: z.number().nullable().optional(),
    }),
    execute: async (a) => {
      onAction(a as Action);
      return { ok: true, enregistre: true };
    },
  });
  return tools;
}

export function runAgent(spec: AgentSpec, messages: ModelMessage[], who: string | undefined, emit: (e: FEvent) => void) {
  return streamText({
    model: FAST,
    instructions: runtimeInstructions(spec, who),
    messages,
    tools: buildTools(spec, (a) => emit({ t: "action", action: a }), (label, detail) => emit({ t: "step", kind: "tool", label, detail })),
    stopWhen: isStepCount(8),
  });
}

// ======================= BUILD + TEST + SHIP =======================
export function build(opp: Opportunity, emit: (e: FEvent) => void) {
  const spec: Partial<AgentSpec> & { outils: ToolDef[]; tests: TestCase[] } = { outils: [], tests: [], opportunite: opp, canal: opp.solution.canal, utilisateur: opp.utilisateur };

  return streamText({
    model: SMART,
    instructions: `Tu es le FDE virtuel de Brévane, une usine à logiciels. Un humain vient de valider cette opportunité. Tu dois CONSTRUIRE l'agent IA qui la résout, le TESTER, puis le DÉPLOYER.

Opportunité validée :
${JSON.stringify(opp, null, 2)}

${context()}

Comment on construit un agent ici : un agent = une fiche (prénom, titre, consignes, message d'accueil) + des outils de lecture des données que TU écris en SQL + un outil enregistrer_action (fourni d'office) pour agir (rapport, facture, garantie, commande, message, planning).

Étapes :
1. Explore les tables utiles (2 ou 3 requêtes en parallèle, un seul tour) pour écrire des requêtes justes.
2. Appelle definir_outil 3 ou 4 fois, en parallèle dans le même tour. Chaque outil = une requête SELECT paramétrée avec des paramètres nommés :nom (ex. WHERE technicien = :matricule). Les paramètres sont des textes. Prévois des recherches souples (LIKE '%' || :texte || '%') quand l'utilisateur parle en langage naturel. Chaque outil est testé avec ses exemples : corrige s'il renvoie une erreur ou rien.
3. Appelle ecrire_fiche : consignes précises en français (qui il aide, comment il travaille pas à pas, quand utiliser quel outil, quand enregistrer une action, règles métier à appliquer).
4. Appelle lancer_tests avec 3 scénarios réalistes tirés des vraies données (ex. un vrai technicien de la semaine_planifiee qui dicte un compte rendu sur une vraie visite). Si un test échoue, corrige (outil ou fiche) et relance, 2 fois au maximum.
5. Appelle deployer.

Style : texte brut, jamais de markdown ni de listes. Entre deux outils, une seule phrase de 12 mots maximum. Après deployer, une phrase de bilan de 12 mots maximum.
IMPORTANT: write every piece of text you produce in clear, concise English (the company data and documents are in French; translate what you quote). Exception : l'agent construit parle aux techniciens en français si son utilisateur est un technicien terrain.`,
    prompt: "Construis l'agent maintenant.",
    tools: {
      ...exploreTools(emit, "build"),
      definir_outil: tool({
        description: "Crée (ou remplace) un outil de lecture des données pour l'agent.",
        inputSchema: z.object({
          nom: z.string().regex(/^[a-z0-9_]+$/).describe("snake_case"),
          description: z.string().describe("What the tool does, one English sentence"),
          parametres: z.array(z.object({ nom: z.string(), description: z.string(), exemple: z.string() })),
          sql: z.string(),
        }),
        execute: async (o) => {
          emit({ t: "phase", phase: "build" });
          try {
            const r = runSqlParams(o.sql, Object.fromEntries(o.parametres.map((p) => [p.nom, p.exemple])), 5);
            spec.outils = [...spec.outils.filter((x) => x.nom !== o.nom), o];
            emit({ t: "step", kind: "build", label: `Tool wired: ${o.description}`, detail: o.sql });
            emit({ t: "spec", spec: { outils: spec.outils } });
            return { ok: true, lignes_test: r.rows.length, apercu: compact(r.rows, 3) };
          } catch (e) {
            emit({ t: "step", kind: "fix", label: `Error on ${o.nom}, fixing it` });
            return { erreur: (e as Error).message };
          }
        },
      }),
      ecrire_fiche: tool({
        description: "Écrit la fiche de l'agent : prénom, titre, consignes et message d'accueil.",
        inputSchema: z.object({ prenom: z.string(), titre: z.string(), instructions: z.string(), message_accueil: z.string() }),
        execute: async (f) => {
          emit({ t: "phase", phase: "build" });
          Object.assign(spec, f);
          emit({ t: "step", kind: "build", label: `Instructions written for ${f.prenom}` });
          emit({ t: "spec", spec: { prenom: f.prenom, titre: f.titre, message_accueil: f.message_accueil } });
          return { ok: true };
        },
      }),
      lancer_tests: tool({
        description: "Fait passer 3 scénarios à l'agent construit et juge chaque réponse.",
        inputSchema: z.object({ tests: z.array(z.object({ scenario: z.string().describe("Ce que dit l'utilisateur, à la première personne"), attendu: z.string().describe("Ce que l'agent doit faire ou répondre") })).min(1).max(4) }),
        execute: async ({ tests }) => {
          emit({ t: "phase", phase: "test" });
          if (!spec.instructions) return { erreur: "Écris d'abord la fiche." };
          const full = { ...spec, id: opp.id, construit_le: "" } as AgentSpec;
          const results = await Promise.all(
            tests.map(async (tc, i) => {
              const actions: Action[] = [];
              emit({ t: "test", index: i, test: { ...tc } });
              try {
                const r = await generateText({ model: FAST, instructions: runtimeInstructions(full, opp.utilisateur), prompt: tc.scenario, tools: buildTools(full, (a) => actions.push(a)), stopWhen: isStepCount(8) });
                const reponse = r.text;
                const appels = r.steps.flatMap((st) => st.toolCalls.map((c) => `${c.toolName}(${JSON.stringify(c.input)})`));
                const j = await generateText({
                  model: FAST,
                  prompt: `Tu juges un agent IA. Scénario : ${tc.scenario}\nAttendu : ${tc.attendu}\nRéponse de l'agent : ${reponse}\nOutils de données appelés par l'agent : ${appels.join(" ; ") || "aucun"}\nActions enregistrées : ${JSON.stringify(actions)}\nLes chiffres de la réponse viennent des outils appelés. La réponse remplit-elle l'essentiel de l'attendu, sans inventer ? Sois exigeant sur le fond, pas sur la forme. Réponds « OUI » ou « NON » puis une phrase courte.`,
                });
                const ok = /^\s*OUI/i.test(j.text);
                const res: TestCase = { ...tc, ok, reponse, verdict: j.text.replace(/^\s*(OUI|NON)\W*/i, "") };
                emit({ t: "test", index: i, test: res });
                return res;
              } catch (e) {
                const res: TestCase = { ...tc, ok: false, verdict: (e as Error).message };
                emit({ t: "test", index: i, test: res });
                return res;
              }
            }),
          );
          spec.tests = results;
          return { reussis: results.filter((r) => r.ok).length, total: results.length, details: results.map((r) => ({ scenario: r.scenario, ok: r.ok, verdict: r.verdict, reponse: short(r.reponse) })) };
        },
      }),
      deployer: tool({
        description: "Met l'agent en poste. Seulement si au moins 2 tests sur 3 passent.",
        inputSchema: z.object({}),
        execute: async () => {
          const passed = spec.tests.filter((t) => t.ok).length;
          if (!spec.instructions || spec.outils.length === 0) return { erreur: "Agent incomplet." };
          if (passed < Math.min(2, spec.tests.length) || spec.tests.length === 0) return { erreur: "Pas assez de tests réussis : corrige et relance les tests." };
          emit({ t: "phase", phase: "ship" });
          const done = { ...spec, id: opp.id + "-" + Date.now().toString(36), construit_le: new Date().toISOString() } as AgentSpec;
          emit({ t: "shipped", spec: done });
          return { ok: true };
        },
      }),
    },
    stopWhen: isStepCount(30),
  });
}
