import { runCycle, type LoopEvent } from "@/lib/agent";

export const maxDuration = 300;

export async function POST(req: Request) {
  const { known = [] } = (await req.json().catch(() => ({}))) as { known?: string[] };
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: LoopEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      try {
        const result = runCycle(known.slice(0, 30), emit);
        for await (const part of result.fullStream) {
          if (part.type === "text-delta") emit({ t: "text", delta: (part as { text?: string }).text ?? "" });
          else if (part.type === "error") emit({ t: "error", message: String((part as { error?: unknown }).error) });
        }
      } catch (e) {
        emit({ t: "error", message: (e as Error).message });
      }
      emit({ t: "done" });
      controller.close();
    },
  });

  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
