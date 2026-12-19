import { pipe, type FEvent } from "./factory";

type Streamed = { fullStream: AsyncIterable<{ type: string }> };

/** Transforme une exécution d'agent (un flux, ou une fonction qui émet elle-même) en NDJSON pour l'interface. */
export function ndjson(run: (emit: (e: FEvent) => void) => Streamed | Promise<void>) {
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: FEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      try {
        const r = run(emit);
        if (r && "fullStream" in r) await pipe(r, emit);
        else await r;
      } catch (e) {
        emit({ t: "error", message: (e as Error).message });
      }
      emit({ t: "done" });
      controller.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
