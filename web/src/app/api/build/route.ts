import { build, type Opportunity } from "@/lib/factory";
import { ndjson } from "@/lib/stream";

export const maxDuration = 300;

export async function POST(req: Request) {
  const { opportunity } = (await req.json()) as { opportunity: Opportunity };
  return ndjson((emit) => build(opportunity, emit));
}
