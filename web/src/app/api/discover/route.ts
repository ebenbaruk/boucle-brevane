import { discover } from "@/lib/factory";
import { ndjson } from "@/lib/stream";

export const maxDuration = 300;

export async function POST(req: Request) {
  const { already = [] } = (await req.json().catch(() => ({}))) as { already?: string[] };
  return ndjson((emit) => discover(emit, already.slice(0, 20)));
}
