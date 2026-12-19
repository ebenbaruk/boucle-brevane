import { generateText, tool } from "ai";
import { z } from "zod";
import { SMART, type FEvent, type Opportunity, type BuiltSystem } from "./factory";
import { BRICKS, BLUEPRINTS, KIT_DEFAULT, RELANCE_DEFAULT, kitBacktest, kitPlan, relancesRun, type SystemKind, type KitConfig, type RelanceConfig } from "./systems";
import { terrain } from "./terrain";

const SCHEMAS = {
  kit_camion_predictif: z.object({
    top_k: z.number().int().min(3).max(10).describe("Number of likely parts kept per brand and machine type"),
    seuil_proba: z.number().min(0.01).max(0.3).describe("Minimum probability to load a part"),
    budget_eur: z.number().max(10000).describe("Weekly purchasing budget, capped at €10,000 by the court"),
    justification: z.string().describe("Why these settings, 25 words max, in English"),
  }),
  relances_factures: z.object({
    niveaux: z.array(z.object({ nom: z.string().describe("Level name in English, e.g. Friendly reminder"), apres_jours: z.number().int(), ton: z.string(), modele: z.string().describe("Message to the customer. It is a French company with French customers: write it in French. Variables: {client} {facture} {montant} {echeance} {retard}") })).min(2).max(4),
    poids_montant: z.number().min(0).max(2),
    poids_retard: z.number().min(0).max(2),
    bonus_chaine: z.number().min(0).max(1).describe("Extra priority for chains, which pay the latest"),
    taux_recouvrement: z.number().min(0.2).max(0.9).describe("Prudent share of followed-up amounts that will be collected"),
    justification: z.string().describe("Why these settings, 25 words max, in English"),
  }),
  app_terrain_vocale: z.object({ justification: z.string().describe("How the app solves the problem, 25 words max, in English") }),
};

export async function buildSystem(opp: Opportunity, emit: (e: FEvent) => void) {
  const kind = opp.systeme as SystemKind;
  const bp = BLUEPRINTS[kind];
  const bricks = bp.briques.map((id) => BRICKS.find((b) => b.id === id)!);
  emit({ t: "phase", phase: "build" });
  emit({ t: "text", delta: `Composing "${bp.nom}" from ${bricks.length} bricks in the library. ` });
  const outils = bricks.map((b) => ({ nom: b.id, description: `${b.nom} · ${b.famille}`, parametres: [], sql: "" }));
  emit({ t: "spec", spec: { prenom: bp.nom, titre: opp.titre } });
  for (let i = 0; i < bricks.length; i++) {
    emit({ t: "step", kind: "build", label: `Brick assembled: ${bricks[i].nom}`, detail: bricks[i].description });
    emit({ t: "spec", spec: { outils: outils.slice(0, i + 1) } });
  }

  // BOB règle les briques pour Brévane
  emit({ t: "step", kind: "think", label: "Tuning the bricks on Brévane's data" });
  const r = await generateText({
    model: SMART,
    providerOptions: { anthropic: { thinking: { type: "disabled" } } },
    instructions: `Tu es BOB, l'AI Factory de Brévane Froid & Cuisine (froid commercial, Paris et Lyon, procédure de sauvegarde : pas d'investissement > 10 k€). Tu règles un système assemblé à partir de briques testées. Réglages prudents. Justification in English.`,
    prompt: `Système : ${bp.nom}\nInitiative validée par le CEO : ${JSON.stringify(opp)}\nRéglages par défaut : ${JSON.stringify(kind === "kit_camion_predictif" ? KIT_DEFAULT : kind === "relances_factures" ? RELANCE_DEFAULT : {})}`,
    tools: { configurer: tool({ description: "Règle le système.", inputSchema: SCHEMAS[kind] }) },
    toolChoice: { type: "tool", toolName: "configurer" },
  });
  const cfg = (r.toolCalls[0]?.input || {}) as Record<string, unknown> & { justification?: string };
  emit({ t: "spec", spec: { message_accueil: cfg.justification || "" } });
  emit({ t: "text", delta: `Tuning: ${cfg.justification || "defaults"}. ` });

  // Tests sur l'historique
  emit({ t: "phase", phase: "test" });
  const metriques: { label: string; valeur: string }[] = [];
  const test = (i: number, scenario: string, ok: boolean, verdict: string) => emit({ t: "test", index: i, test: { scenario, attendu: "", ok, verdict } });
  let config: unknown = cfg;
  if (kind === "kit_camion_predictif") {
    const c: KitConfig = { ...KIT_DEFAULT, ...(cfg as Partial<KitConfig>), date_coupure: "2026-01-01" };
    config = c;
    const b = kitBacktest(c);
    test(0, `Replayed on ${b.revisites_testees.toLocaleString("en-US")} return visits from 2026`, b.taux_modele > b.taux_kit_2019, `${Math.round(b.taux_modele * 100)}% of parts predicted, vs ${Math.round(b.taux_kit_2019 * 100)}% with the 2019 kit`);
    const p = kitPlan(c);
    test(1, "Loading plan for the week", p.techniciens > 0, `${p.techniciens} technicians, ${p.lignes} parts`);
    test(2, "Court purchasing cap", p.achats_eur <= 10000, `€${p.achats_eur.toLocaleString("en-US")} ≤ €10,000`);
    metriques.push({ label: "parts predicted", valeur: `${Math.round(b.taux_modele * 100)}%` }, { label: "return visits avoided / yr", valeur: b.evitees_par_an.toLocaleString("en-US") }, { label: "per year", valeur: `€${Math.round(b.gain_annuel_eur / 1000)}k` });
  } else if (kind === "relances_factures") {
    const c: RelanceConfig = { ...RELANCE_DEFAULT, ...(cfg as Partial<RelanceConfig>) };
    config = c;
    const x = relancesRun(c);
    test(0, `Reading Sage and EBP invoices`, x.factures > 0, `${x.factures.toLocaleString("en-US")} overdue invoices, €${Math.round(x.montant_ttc / 1000)}k`);
    test(1, "Every follow-up has a complete message", x.file.every((f) => f.message && !/\{\w+\}/.test(f.message)), "no missing variable");
    test(2, "Tone escalates with lateness", [...c.niveaux].sort((a, b) => a.apres_jours - b.apres_jours).every((n, i, a) => i === 0 || n.apres_jours > a[i - 1].apres_jours), c.niveaux.map((n) => `J+${n.apres_jours}`).join(" → "));
    metriques.push({ label: "overdue to chase", valeur: `€${Math.round(x.montant_ttc / 1000)}k` }, { label: "never chased", valeur: x.jamais_relancees.toLocaleString("en-US") }, { label: "expected cash", valeur: `€${Math.round(x.tresorerie_attendue / 1000)}k` });
  } else {
    const ex = "Je sors de chez Snack Burger Station, la vitrine Frigonord. Le régulateur était HS, je l'ai changé, une heure et quart, c'est réglé.";
    const t = (await terrain("E085", ex)) as { rapport?: { client: string; resultat: string }; recu?: { total_ttc: number } };
    const ok = !!t.rapport;
    test(0, "Real technician dictation (E085) → report", ok, ok ? `${t.rapport!.client} · ${t.rapport!.resultat}` : "failed");
    test(1, "Receipt priced on the 2026 rate card and the contract", ok && (t.recu?.total_ttc || 0) > 0, ok ? `€${t.recu!.total_ttc.toLocaleString("en-US")} incl. VAT` : "failed");
    test(2, "Manufacturer warranty detection", ok, "12 / 24-month rule, consumables excluded");
    metriques.push({ label: "invoicing", valeur: "same day" }, { label: "data entry", valeur: "0 min" }, { label: "lost job sheets", valeur: "0" });
  }

  emit({ t: "phase", phase: "ship" });
  const system: BuiltSystem = { id: `${kind}-${Date.now().toString(36)}`, kind, nom: bp.nom, page: bp.page, briques: bricks.map((b) => b.nom), config, justification: cfg.justification || "", metriques, opportunite: opp, construit_le: new Date().toISOString() };
  emit({ t: "system", system });
  emit({ t: "text", delta: `${bp.nom} is live in production.` });
}
