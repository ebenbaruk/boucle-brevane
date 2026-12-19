import type { ModelMessage } from "ai";
import { runAgent, type AgentSpec } from "@/lib/factory";
import { ndjson } from "@/lib/stream";

export const maxDuration = 120;

export async function POST(req: Request) {
  const { spec, messages, who } = (await req.json()) as { spec: AgentSpec; messages: ModelMessage[]; who?: string };
  return ndjson((emit) => runAgent(spec, messages.slice(-20), who, emit));
}
