import { kitBacktest, kitPlan, relancesRun, KIT_DEFAULT, RELANCE_DEFAULT, type KitConfig, type RelanceConfig } from "@/lib/systems";

export const maxDuration = 60;

/** Exécute un système construit par Forge avec sa configuration. */
export async function POST(req: Request) {
  const { kind, config } = (await req.json()) as { kind: string; config?: unknown };
  if (kind === "kit_camion_predictif") {
    const cfg = { ...KIT_DEFAULT, ...(config as Partial<KitConfig>) };
    return Response.json({ config: cfg, backtest: kitBacktest(cfg), plan: kitPlan(cfg) });
  }
  if (kind === "relances_factures") {
    const cfg = { ...RELANCE_DEFAULT, ...(config as Partial<RelanceConfig>) };
    return Response.json({ config: cfg, resultat: relancesRun(cfg) });
  }
  return Response.json({ erreur: "Système inconnu" }, { status: 400 });
}
