import { runSql } from "@/lib/db";

/** Les techniciens qui ont des visites cette semaine, pour choisir « qui parle » à un agent vocal. */
export async function GET() {
  const r = runSql(
    `SELECT s.matricule, s.prenom || ' ' || s.nom AS nom, s.site, COUNT(p.planif_id) AS visites
     FROM semaine_planifiee p JOIN salaries s ON s.matricule = p.technicien
     GROUP BY s.matricule ORDER BY visites DESC`,
    80,
  );
  return Response.json(r.rows);
}
