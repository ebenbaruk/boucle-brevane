import { buildSystem } from "@/lib/forge";
import type { Opportunity } from "@/lib/factory";
import { ndjson } from "@/lib/stream";

export const maxDuration = 120;

export async function POST(req: Request) {
  const { opportunity } = (await req.json()) as { opportunity: Opportunity };
  return ndjson((emit) => buildSystem(opportunity, emit));
}
