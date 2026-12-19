import { q } from "@/lib/db";

/** Nombre de lignes chargées par source (les exports réels de Brévane). */
export async function GET() {
  const n = (t: string, w = "1=1") => (q<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t} WHERE ${w}`)[0]?.n || 0);
  return Response.json({
    sellsy: n("clients", "site='Paris'") + n("devis"),
    sage: n("factures", "site='Paris'"),
    ebp: n("clients", "site='Lyon'") + n("factures", "site='Lyon'"),
    terrain: n("interventions", "site='Paris'") + n("semaine_planifiee"),
    papier: n("interventions", "site='Lyon'"),
    aircall: n("appels"),
    outlook: n("mails"),
    teams: n("teams"),
    excel: n("equipements") + n("planning_techniciens") + n("stock_camions") + n("contrats"),
    docs: n("documents"),
  });
}
