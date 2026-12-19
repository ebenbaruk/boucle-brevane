import { generateText, tool, isStepCount } from "ai";
import { z } from "zod";
import { q } from "./db";
import { SMART } from "./factory";

const WARRANTY: Record<string, number> = { Polarys: 24, "Glacéo": 24, Vulcane: 24, Frigonord: 12, Thermaline: 12, Inoxa: 12, Kalda: 12 };
const CONSO = ["FLUID", "FILTR", "JOINT", "SONDE", "THERM", "CONTA", "CONDO"];
const TARIF = { Paris: { dep: 79, h: 92 }, Lyon: { dep: 69, h: 86 } } as const;
const TODAY = "2026-12-01";

export type Rapport = {
  planif_id: string | null; client: string; equipement_id: string | null; diagnostic: string; travaux: string;
  pieces: { ref: string; quantite: number }[]; duree_min: number; resultat: "resolu" | "piece_a_commander" | "non_resolu"; suite: string;
};

export function techVisits(matricule: string) {
  return q<Record<string, string | null>>(
    `SELECT p.planif_id, p.date_prevue, p.creneau, p.site, p.client_id, p.client_nom, p.equipement_id, p.type, p.priorite, p.statut, p.piece_attendue,
            e.type AS machine, e.marque, e.modele, e.date_mise_en_service, e.contrat_id, c.formule, c.statut AS statut_contrat
     FROM semaine_planifiee p LEFT JOIN equipements e ON e.equipement_id = p.equipement_id LEFT JOIN contrats c ON c.contrat_id = e.contrat_id
     WHERE p.technicien = :m ORDER BY p.date_prevue, p.creneau`,
    { m: matricule },
  );
}

/** Reçu calculé de façon déterministe : tarif 2026, contrat, revisite, garantie fabricant. */
export function receipt(r: Rapport) {
  const v = r.planif_id ? q<Record<string, string | null>>(
    `SELECT p.site, p.type, p.client_nom, e.marque, e.date_mise_en_service, c.formule, c.statut AS sc
     FROM semaine_planifiee p LEFT JOIN equipements e ON e.equipement_id = p.equipement_id LEFT JOIN contrats c ON c.contrat_id = e.contrat_id
     WHERE p.planif_id = :id`, { id: r.planif_id })[0] : undefined;
  const site = (v?.site as "Paris" | "Lyon") || "Paris";
  const formule = v?.sc === "actif" ? (v?.formule as string) : null;
  const revisite = v?.type === "revisite";
  const t = TARIF[site];
  const lignes: { libelle: string; montant: number; note?: string }[] = [];
  lignes.push({ libelle: "Call-out fee", montant: formule || revisite ? 0 : t.dep, note: formule ? `included in ${formule} contract` : revisite ? "return visit, not rebilled" : undefined });
  const heures = Math.max(1, Math.ceil((r.duree_min || 60) / 30) / 2);
  const moIncluse = formule === "Confort" || formule === "Premium" || (revisite && !!formule);
  lignes.push({ libelle: `Labor ${heures} h`, montant: moIncluse ? 0 : heures * t.h, note: moIncluse ? `included in ${formule} contract` : undefined });
  const garanties: { ref: string; marque: string; avoir: number }[] = [];
  for (const p of r.pieces) {
    const c = q<{ libelle: string; prix_vente_ht: number; prix_achat_ht: number; famille: string }>(`SELECT libelle, prix_vente_ht, prix_achat_ht, famille FROM catalogue_pieces WHERE ref = :r`, { r: p.ref })[0];
    if (!c) continue;
    const incl = formule === "Premium";
    lignes.push({ libelle: `${c.libelle.trim()} × ${p.quantite}`, montant: incl ? 0 : c.prix_vente_ht * p.quantite, note: incl ? "included in Premium contract" : undefined });
    const mois = v?.marque ? WARRANTY[v.marque as string] : undefined;
    if (mois && v?.date_mise_en_service && !CONSO.includes(c.famille) && !p.ref.includes("-UNI-")) {
      const age = (new Date(TODAY).getTime() - new Date(v.date_mise_en_service as string).getTime()) / (30.4 * 86400000);
      if (age <= mois) garanties.push({ ref: p.ref, marque: v.marque as string, avoir: Math.round((c.prix_achat_ht * p.quantite + 65) * 100) / 100 });
    }
  }
  const ht = lignes.reduce((s, l) => s + l.montant, 0);
  return { client: v?.client_nom || r.client, site, contrat: formule, revisite, lignes, total_ht: Math.round(ht * 100) / 100, tva: Math.round(ht * 20) / 100, total_ttc: Math.round(ht * 120) / 100, garanties };
}

export async function terrain(matricule: string, transcript: string) {
  const visits = techVisits(matricule);
  let rapport: Rapport | null = null;
  const r = await generateText({
    model: SMART,
    instructions: `Tu transformes la dictée vocale d'un technicien frigoriste (français parlé, approximatif) en rapport d'intervention. Nous sommes le ${TODAY}.
Ses visites de la semaine : ${JSON.stringify(visits)}
Identifie la visite concernée (client, machine). Si la dictée cite une pièce, cherche-la avec chercher_piece (la marque est celle de la machine). Le technicien ne donne jamais la référence exacte : prends la pièce attendue de la visite si elle correspond, sinon la référence la plus souvent posée (posee_n_fois) et note « référence à confirmer » dans suite.
Tu appelles TOUJOURS rediger_rapport, tu ne poses jamais de question. N'invente rien d'autre : ce qui n'est pas dit reste vide.
Écris le rapport (client excepté) en anglais clair et concis, et la note « référence à confirmer » devient « part reference to confirm ».`,
    prompt: transcript,
    tools: {
      chercher_piece: tool({
        description: "Cherche une pièce au catalogue par mots du libellé et marque.",
        inputSchema: z.object({ mots: z.string().describe("ex. régulateur, compresseur, ventilateur"), marque: z.string().optional() }),
        execute: async ({ mots, marque }) =>
          q(`SELECT c.ref, c.libelle, c.famille, c.marque, c.prix_vente_ht, (SELECT COUNT(*) FROM pieces_utilisees u WHERE u.ref_piece = c.ref) AS posee_n_fois
               FROM catalogue_pieces c WHERE lower(c.libelle) LIKE '%' || lower(:m) || '%' AND (:b IS NULL OR c.marque = :b) ORDER BY posee_n_fois DESC LIMIT 12`, { m: mots.split(" ")[0], b: marque || null }),
      }),
      rediger_rapport: tool({
        description: "Enregistre le rapport d'intervention structuré.",
        inputSchema: z.object({
          planif_id: z.string().nullable(), client: z.string(), equipement_id: z.string().nullable(),
          diagnostic: z.string().describe("Une phrase"), travaux: z.string().describe("Une phrase"),
          pieces: z.array(z.object({ ref: z.string(), quantite: z.number() })),
          duree_min: z.number(), resultat: z.enum(["resolu", "piece_a_commander", "non_resolu"]), suite: z.string().describe("Prochaine étape, une phrase"),
        }),
        execute: async (x) => { rapport = x as Rapport; return { ok: true }; },
      }),
    },
    stopWhen: isStepCount(6),
  });
  if (!rapport) return { erreur: "I didn't catch that. Say the customer, the machine and what you did." };
  return { rapport, recu: receipt(rapport) };
}
