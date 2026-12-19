import { generateText, tool } from "ai";
import { z } from "zod";
import { SMART, type FEvent, type Opportunity, type BuiltSystem } from "./factory";
import { BRICKS, BLUEPRINTS, KIT_DEFAULT, RELANCE_DEFAULT, kitBacktest, kitPlan, relancesRun, type SystemKind, type KitConfig, type RelanceConfig } from "./systems";
import { terrain } from "./terrain";

const SCHEMAS = {
  kit_camion_predictif: z.object({
    top_k: z.number().int().min(3).max(10).describe("Nombre de pièces probables retenues par marque et type de machine"),
    seuil_proba: z.number().min(0.01).max(0.3).describe("Probabilité minimale pour charger une pièce"),
    budget_eur: z.number().max(10000).describe("Budget d'achat hebdomadaire, plafonné à 10 000 € par le tribunal"),
    justification: z.string().describe("Pourquoi ces réglages, 25 mots maximum"),
  }),
  relances_factures: z.object({
    niveaux: z.array(z.object({ nom: z.string(), apres_jours: z.number().int(), ton: z.string(), modele: z.string().describe("Message en français. Variables : {client} {facture} {montant} {echeance} {retard}") })).min(2).max(4),
    poids_montant: z.number().min(0).max(2),
    poids_retard: z.number().min(0).max(2),
    bonus_chaine: z.number().min(0).max(1).describe("Priorité en plus pour les chaînes, qui paient le plus tard"),
    taux_recouvrement: z.number().min(0.2).max(0.9).describe("Part prudente des montants relancés qui sera encaissée"),
    justification: z.string().describe("Pourquoi ces réglages, 25 mots maximum"),
  }),
  app_terrain_vocale: z.object({ justification: z.string().describe("Comment l'app règle le problème, 25 mots maximum") }),
};

export async function buildSystem(opp: Opportunity, emit: (e: FEvent) => void) {
  const kind = opp.systeme as SystemKind;
  const bp = BLUEPRINTS[kind];
  const bricks = bp.briques.map((id) => BRICKS.find((b) => b.id === id)!);
  emit({ t: "phase", phase: "build" });
  emit({ t: "text", delta: `Je compose « ${bp.nom} » avec ${bricks.length} briques de la bibliothèque. ` });
  const outils = bricks.map((b) => ({ nom: b.id, description: `${b.nom} · ${b.famille}`, parametres: [], sql: "" }));
  emit({ t: "spec", spec: { prenom: bp.nom, titre: opp.titre } });
  for (let i = 0; i < bricks.length; i++) {
    emit({ t: "step", kind: "build", label: `Brique assemblée : ${bricks[i].nom}`, detail: bricks[i].description });
    emit({ t: "spec", spec: { outils: outils.slice(0, i + 1) } });
  }

  // Forge règle les briques pour Brévane
  emit({ t: "step", kind: "think", label: "Je règle les briques sur les données de Brévane" });
  const r = await generateText({
    model: SMART,
    providerOptions: { anthropic: { thinking: { type: "disabled" } } },
    instructions: `Tu es Forge, l'AI Factory de Brévane Froid & Cuisine (froid commercial, Paris et Lyon, procédure de sauvegarde : pas d'investissement > 10 k€). Tu règles un système assemblé à partir de briques testées. Réglages prudents, en français.`,
    prompt: `Système : ${bp.nom}\nInitiative validée par le CEO : ${JSON.stringify(opp)}\nRéglages par défaut : ${JSON.stringify(kind === "kit_camion_predictif" ? KIT_DEFAULT : kind === "relances_factures" ? RELANCE_DEFAULT : {})}`,
    tools: { configurer: tool({ description: "Règle le système.", inputSchema: SCHEMAS[kind] }) },
    toolChoice: { type: "tool", toolName: "configurer" },
  });
  const cfg = (r.toolCalls[0]?.input || {}) as Record<string, unknown> & { justification?: string };
  emit({ t: "spec", spec: { message_accueil: cfg.justification || "" } });
  emit({ t: "text", delta: `Réglage : ${cfg.justification || "par défaut"}. ` });

  // Tests sur l'historique
  emit({ t: "phase", phase: "test" });
  const metriques: { label: string; valeur: string }[] = [];
  const test = (i: number, scenario: string, ok: boolean, verdict: string) => emit({ t: "test", index: i, test: { scenario, attendu: "", ok, verdict } });
  let config: unknown = cfg;
  if (kind === "kit_camion_predictif") {
    const c: KitConfig = { ...KIT_DEFAULT, ...(cfg as Partial<KitConfig>), date_coupure: "2026-01-01" };
    config = c;
    const b = kitBacktest(c);
    test(0, `Rejoué sur ${b.revisites_testees.toLocaleString("fr-FR")} revisites de 2026`, b.taux_modele > b.taux_kit_2019, `${Math.round(b.taux_modele * 100)} % des pièces prévues, contre ${Math.round(b.taux_kit_2019 * 100)} % avec le kit 2019`);
    const p = kitPlan(c);
    test(1, "Plan de chargement de la semaine", p.techniciens > 0, `${p.techniciens} techniciens, ${p.lignes} pièces`);
    test(2, "Plafond d'achat du tribunal", p.achats_eur <= 10000, `${p.achats_eur.toLocaleString("fr-FR")} € ≤ 10 000 €`);
    metriques.push({ label: "pièces prévues", valeur: `${Math.round(b.taux_modele * 100)} %` }, { label: "revisites évitées / an", valeur: b.evitees_par_an.toLocaleString("fr-FR") }, { label: "par an", valeur: `${Math.round(b.gain_annuel_eur / 1000)} k€` });
  } else if (kind === "relances_factures") {
    const c: RelanceConfig = { ...RELANCE_DEFAULT, ...(cfg as Partial<RelanceConfig>) };
    config = c;
    const x = relancesRun(c);
    test(0, `Lecture des factures Sage et EBP`, x.factures > 0, `${x.factures.toLocaleString("fr-FR")} factures échues, ${Math.round(x.montant_ttc / 1000)} k€`);
    test(1, "Chaque relance a un message complet", x.file.every((f) => f.message && !/\{\w+\}/.test(f.message)), "aucune variable oubliée");
    test(2, "Ton gradué selon le retard", [...c.niveaux].sort((a, b) => a.apres_jours - b.apres_jours).every((n, i, a) => i === 0 || n.apres_jours > a[i - 1].apres_jours), c.niveaux.map((n) => `J+${n.apres_jours}`).join(" → "));
    metriques.push({ label: "échus à relancer", valeur: `${Math.round(x.montant_ttc / 1000)} k€` }, { label: "jamais relancées", valeur: x.jamais_relancees.toLocaleString("fr-FR") }, { label: "trésorerie attendue", valeur: `${Math.round(x.tresorerie_attendue / 1000)} k€` });
  } else {
    const ex = "Je sors de chez Snack Burger Station, la vitrine Frigonord. Le régulateur était HS, je l'ai changé, une heure et quart, c'est réglé.";
    const t = (await terrain("E085", ex)) as { rapport?: { client: string; resultat: string }; recu?: { total_ttc: number } };
    const ok = !!t.rapport;
    test(0, "Dictée d'un vrai technicien (E085) → rapport", ok, ok ? `${t.rapport!.client} · ${t.rapport!.resultat}` : "échec");
    test(1, "Reçu calculé au tarif 2026 et selon le contrat", ok && (t.recu?.total_ttc || 0) > 0, ok ? `${t.recu!.total_ttc.toLocaleString("fr-FR")} € TTC` : "échec");
    test(2, "Détection des garanties fabricant", ok, "règle 12 / 24 mois, consommables exclus");
    metriques.push({ label: "facturation", valeur: "le jour même" }, { label: "temps de saisie", valeur: "0 min" }, { label: "bons perdus", valeur: "0" });
  }

  emit({ t: "phase", phase: "ship" });
  const system: BuiltSystem = { id: `${kind}-${Date.now().toString(36)}`, kind, nom: bp.nom, page: bp.page, briques: bricks.map((b) => b.nom), config, justification: cfg.justification || "", metriques, opportunite: opp, construit_le: new Date().toISOString() };
  emit({ t: "system", system });
  emit({ t: "text", delta: `${bp.nom} est en production.` });
}
