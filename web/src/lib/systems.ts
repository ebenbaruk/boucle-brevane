import { q } from "./db";

/* ============================================================
   Bibliothèque de briques (Lego) : chaque brique est un module
   déterministe, testé, que Forge assemble et configure.
   ============================================================ */

export type Brick = { id: string; nom: string; famille: string; description: string };
export const BRICKS: Brick[] = [
  { id: "connecteur", nom: "Connecteurs ERP / CRM", famille: "Données", description: "Sage, EBP, Sellsy, Aircall, mails, Teams, Excel réunis en une base." },
  { id: "prevision", nom: "Prévision de demande", famille: "Modèle", description: "Probabilité de chaque pièce par marque et type de machine, apprise sur l'historique." },
  { id: "optimiseur_stock", nom: "Optimiseur de stock", famille: "Modèle", description: "Choisit quoi charger dans chaque camion sous contrainte de budget." },
  { id: "backtest", nom: "Banc de test historique", famille: "Qualité", description: "Rejoue le système sur le passé et mesure ce qu'il aurait évité." },
  { id: "scoring", nom: "Score de priorité", famille: "Modèle", description: "Classe les cas par montant, retard et risque." },
  { id: "relances", nom: "Moteur de relances", famille: "Action", description: "Niveaux, délais, ton et brouillons de messages." },
  { id: "voix", nom: "Capture vocale", famille: "Terrain", description: "Dictée en français sur téléphone, transcription en direct." },
  { id: "rapport", nom: "Rapport d'intervention", famille: "Action", description: "Transforme la dictée en rapport structuré." },
  { id: "tarification", nom: "Tarification et contrats", famille: "Règles", description: "Applique tarif 2026, contrat, revisite et garantie." },
  { id: "garantie", nom: "Détecteur de garanties", famille: "Règles", description: "Repère les pièces sous garantie fabricant à réclamer." },
  { id: "agent", nom: "Agent conversationnel", famille: "IA", description: "Un employé IA branché sur les données." },
  { id: "juge", nom: "Juge qualité", famille: "Qualité", description: "Vérifie chaque sortie avant la mise en production." },
];

export type SystemKind = "kit_camion_predictif" | "relances_factures" | "app_terrain_vocale";
export const BLUEPRINTS: Record<SystemKind, { nom: string; briques: string[]; page: string }> = {
  kit_camion_predictif: { nom: "Kit camion prédictif", briques: ["connecteur", "prevision", "optimiseur_stock", "backtest"], page: "/app/systemes/kit-camion" },
  relances_factures: { nom: "Relances de factures automatiques", briques: ["connecteur", "scoring", "relances", "juge"], page: "/app/systemes/relances" },
  app_terrain_vocale: { nom: "App terrain vocale", briques: ["voix", "rapport", "tarification", "garantie", "connecteur"], page: "/terrain" },
};

/* ============================================================
   Système 1 : kit camion prédictif
   ============================================================ */
export type KitConfig = { top_k: number; seuil_proba: number; budget_eur: number; date_coupure: string };
export const KIT_DEFAULT: KitConfig = { top_k: 5, seuil_proba: 0.04, budget_eur: 10000, date_coupure: "2026-01-01" };

function ranking(cut: string) {
  // Pour chaque (marque, type de machine) : fréquence de chaque pièce posée avant la date de coupure.
  const rows = q<{ marque: string; type: string; ref: string; n: number; tot: number }>(
    `WITH base AS (
       SELECT e.marque, e.type, p.ref_piece AS ref
       FROM pieces_utilisees p
       JOIN interventions i ON i.intervention_id = p.intervention_id
       JOIN equipements e ON e.equipement_id = i.equipement_id
       WHERE i.date_demande < :cut)
     SELECT marque, type, ref, COUNT(*) AS n, SUM(COUNT(*)) OVER (PARTITION BY marque, type) AS tot
     FROM base GROUP BY marque, type, ref ORDER BY marque, type, n DESC`,
    { cut },
  );
  const m = new Map<string, { ref: string; p: number }[]>();
  for (const r of rows) {
    const k = `${r.marque}|${r.type}`;
    if (!m.has(k)) m.set(k, []);
    m.get(k)!.push({ ref: r.ref, p: r.n / r.tot });
  }
  return m;
}

export function kitBacktest(cfg: KitConfig) {
  const rank = ranking(cfg.date_coupure);
  const kit = new Set(q<{ ref: string }>(`SELECT DISTINCT ref FROM stock_camions WHERE quantite_cible_kit_2019 > 0`).map((r) => r.ref));
  // Revisites après la date de coupure : la pièce posée à la revisite était-elle prévue ?
  const cases = q<{ id: string; marque: string; type: string; ref: string; trajet: number; duree: number }>(
    `SELECT r.intervention_id AS id, e.marque, e.type, p.ref_piece AS ref, COALESCE(r.trajet_min, 40) AS trajet, COALESCE(r.duree_min, 60) AS duree
     FROM interventions r
     JOIN pieces_utilisees p ON p.intervention_id = r.intervention_id
     JOIN equipements e ON e.equipement_id = r.equipement_id
     WHERE r.type = 'revisite' AND r.date_demande >= :cut`,
    { cut: cfg.date_coupure },
  );
  let hit = 0, hitKit = 0, minutes = 0;
  for (const c of cases) {
    const top = (rank.get(`${c.marque}|${c.type}`) || []).slice(0, cfg.top_k).map((x) => x.ref);
    if (top.includes(c.ref)) { hit++; minutes += c.trajet + c.duree; }
    if (kit.has(c.ref)) hitKit++;
  }
  const n = cases.length;
  const months = Math.max(1, (new Date("2026-12-01").getTime() - new Date(cfg.date_coupure).getTime()) / (30.4 * 86400000));
  const evitees_an = Math.round((hit / months) * 12);
  // Valeur : déplacement jamais refacturable (79 €) + temps technicien libéré, valorisé au taux horaire (92 €/h).
  const gain_an = Math.round(((minutes / 60) * 92 + hit * 79) / months * 12);
  return { revisites_testees: n, evitees: hit, taux_modele: n ? hit / n : 0, taux_kit_2019: n ? hitKit / n : 0, evitees_par_an: evitees_an, gain_annuel_eur: gain_an };
}

export function kitPlan(cfg: KitConfig) {
  const rank = ranking("2026-12-01");
  const visits = q<{ planif_id: string; technicien: string; date_prevue: string; client_nom: string; site: string; marque: string; type: string; piece_attendue: string | null }>(
    `SELECT p.planif_id, p.technicien, p.date_prevue, p.client_nom, p.site, e.marque, e.type, p.piece_attendue
     FROM semaine_planifiee p JOIN equipements e ON e.equipement_id = p.equipement_id`,
  );
  const stock = new Map(q<{ technicien: string; ref: string; quantite: number }>(`SELECT technicien, ref, quantite FROM stock_camions`).map((r) => [`${r.technicien}|${r.ref}`, r.quantite]));
  const mag = new Map(q<{ ref: string; stock_paris: number; stock_lyon: number }>(`SELECT ref, stock_paris, stock_lyon FROM stock_magasins`).map((r) => [r.ref, r]));
  const cat = new Map(q<{ ref: string; libelle: string; prix_achat_ht: number }>(`SELECT ref, libelle, prix_achat_ht FROM catalogue_pieces`).map((r) => [r.ref, r]));
  const names = new Map(q<{ matricule: string; nom: string }>(`SELECT matricule, prenom || ' ' || nom AS nom FROM salaries`).map((r) => [r.matricule, r.nom]));

  // Besoin probable par technicien et pièce (somme des probabilités sur ses visites de la semaine)
  const need = new Map<string, { tech: string; ref: string; p: number; site: string; certain: boolean }>();
  for (const v of visits) {
    const preds = (rank.get(`${v.marque}|${v.type}`) || []).slice(0, cfg.top_k).filter((x) => x.p >= cfg.seuil_proba);
    const add = (ref: string, p: number, certain = false) => {
      const k = `${v.technicien}|${ref}`;
      const cur = need.get(k) || { tech: v.technicien, ref, p: 0, site: v.site, certain: false };
      cur.p += p; cur.certain ||= certain;
      need.set(k, cur);
    };
    if (v.piece_attendue) add(v.piece_attendue, 1, true);
    preds.forEach((x) => add(x.ref, x.p));
  }
  type Line = { technicien: string; nom: string; ref: string; libelle: string; proba: number; en_camion: number; a_charger: number; source: string; cout: number; certain: boolean };
  const lines: Line[] = [];
  for (const n of need.values()) {
    const want = n.certain ? 1 : n.p >= 0.5 ? 1 : 0;
    if (!want && n.p < cfg.seuil_proba * 2) continue;
    const have = stock.get(`${n.tech}|${n.ref}`) || 0;
    const toLoad = Math.max(0, Math.max(want, n.p >= cfg.seuil_proba * 2 ? 1 : 0) - have);
    if (!toLoad) continue;
    const m = mag.get(n.ref);
    const atShop = m ? (n.site === "Paris" ? m.stock_paris : m.stock_lyon) : 0;
    const c = cat.get(n.ref);
    lines.push({ technicien: n.tech, nom: names.get(n.tech) || n.tech, ref: n.ref, libelle: c?.libelle || n.ref, proba: Math.min(1, n.p), en_camion: have, a_charger: toLoad, source: atShop > 0 ? `Magasin ${n.site}` : "À commander", cout: atShop > 0 ? 0 : (c?.prix_achat_ht || 0) * toLoad, certain: n.certain });
  }
  lines.sort((a, b) => Number(b.certain) - Number(a.certain) || b.proba - a.proba);
  // Contrainte de budget sur les achats fournisseur
  let spent = 0;
  const kept = lines.filter((l) => { if (l.cout === 0) return true; if (spent + l.cout > cfg.budget_eur) return false; spent += l.cout; return true; });
  const byTech = new Map<string, Line[]>();
  kept.forEach((l) => { if (!byTech.has(l.technicien)) byTech.set(l.technicien, []); byTech.get(l.technicien)!.push(l); });
  return {
    visites: visits.length,
    techniciens: byTech.size,
    lignes: kept.length,
    depuis_magasin: kept.filter((l) => l.cout === 0).length,
    a_commander: kept.filter((l) => l.cout > 0).length,
    achats_eur: Math.round(spent),
    par_technicien: [...byTech.entries()].map(([t, ls]) => ({ technicien: t, nom: ls[0].nom, lignes: ls.slice(0, 8) })).sort((a, b) => b.lignes.length - a.lignes.length),
  };
}

/* ============================================================
   Système 2 : relances de factures automatiques
   ============================================================ */
export type RelanceConfig = {
  niveaux: { nom: string; apres_jours: number; ton: string; modele: string }[];
  poids_montant: number;
  poids_retard: number;
  bonus_chaine: number;
  taux_recouvrement: number;
};
export const RELANCE_DEFAULT: RelanceConfig = {
  niveaux: [
    { nom: "Rappel courtois", apres_jours: 7, ton: "courtois", modele: "Bonjour {client}, sauf erreur de notre part, la facture {facture} de {montant} € (échéance {echeance}) reste à régler. Merci de votre retour. Brévane Froid & Cuisine" },
    { nom: "Relance ferme", apres_jours: 30, ton: "ferme", modele: "Bonjour {client}, la facture {facture} de {montant} € est en retard de {retard} jours. Merci de procéder au règlement sous 8 jours. Brévane Froid & Cuisine" },
    { nom: "Mise en demeure", apres_jours: 60, ton: "formel", modele: "Madame, Monsieur, malgré nos relances, la facture {facture} de {montant} € reste impayée depuis {retard} jours. Sans règlement sous 8 jours, nous engagerons une procédure de recouvrement. Brévane Froid & Cuisine" },
  ],
  poids_montant: 1,
  poids_retard: 1,
  bonus_chaine: 0.2,
  taux_recouvrement: 0.6,
};

export function relancesRun(cfg: RelanceConfig) {
  const rows = q<{ facture_id: string; site: string; client_id: string; nom: string | null; groupe: string | null; montant: number; echeance: string; retard: number; nb_relances: number; email: string | null }>(
    `SELECT f.facture_id, f.site, f.client_id, c.nom, c.groupe, f.montant_ttc AS montant, f.date_echeance AS echeance,
            CAST(julianday('2026-12-01') - julianday(f.date_echeance) AS INTEGER) AS retard, f.nb_relances, c.email
     FROM factures f LEFT JOIN clients c ON c.client_id = f.client_id
     WHERE f.date_reglement IS NULL AND f.date_echeance < '2026-12-01'`,
  );
  const lv = [...cfg.niveaux].sort((a, b) => a.apres_jours - b.apres_jours);
  const maxM = Math.max(...rows.map((r) => r.montant), 1);
  const items = rows
    .map((r) => {
      const niveau = [...lv].reverse().find((l) => r.retard >= l.apres_jours);
      const score = cfg.poids_montant * Math.sqrt(r.montant / maxM) + cfg.poids_retard * Math.min(1, r.retard / 180) + (r.groupe ? cfg.bonus_chaine : 0);
      const msg = niveau
        ? niveau.modele
            .replace(/\{client\}/g, r.nom || r.client_id || "client")
            .replace(/\{facture\}/g, r.facture_id)
            .replace(/\{montant\}/g, r.montant.toLocaleString("fr-FR", { maximumFractionDigits: 2 }))
            .replace(/\{echeance\}/g, r.echeance)
            .replace(/\{retard\}/g, String(r.retard))
        : "";
      return { ...r, niveau: niveau?.nom || "Pas encore", score, message: msg };
    })
    .filter((r) => r.niveau !== "Pas encore")
    .sort((a, b) => b.score - a.score);
  const total = items.reduce((s, r) => s + r.montant, 0);
  const jamais = items.filter((r) => r.nb_relances === 0);
  const parNiveau = lv.map((l) => ({ niveau: l.nom, n: items.filter((i) => i.niveau === l.nom).length, montant: Math.round(items.filter((i) => i.niveau === l.nom).reduce((s, r) => s + r.montant, 0)) }));
  return {
    factures: items.length,
    montant_ttc: Math.round(total),
    jamais_relancees: jamais.length,
    montant_jamais_relance: Math.round(jamais.reduce((s, r) => s + r.montant, 0)),
    tresorerie_attendue: Math.round(total * cfg.taux_recouvrement),
    par_niveau: parNiveau,
    file: items.slice(0, 40).map((r) => ({ facture: r.facture_id, site: r.site, client: r.nom || r.client_id, groupe: r.groupe, montant: r.montant, retard: r.retard, relances: r.nb_relances, niveau: r.niveau, message: r.message, email: r.email })),
  };
}
