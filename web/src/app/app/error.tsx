"use client";

import { Bob } from "@/components/pixel";

/** Fallback screen: if the demo crashes in the browser, offer to reset it. */
export default function DemoError({ reset }: { error: Error; reset: () => void }) {
  function hardReset() {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith("bob.") || k.startsWith("forge.")).forEach((k) => localStorage.removeItem(k));
    } catch {}
    reset();
    window.location.href = "/app";
  }
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Bob scale={6} />
      <h1 className="text-[32px]">Oops, bob dropped a brick.</h1>
      <p className="max-w-md text-muted">The demo kept old data in this browser. One click and you start fresh.</p>
      <button onClick={hardReset} className="px-btn bg-accent px-6 py-3 text-white">reset the demo</button>
    </main>
  );
}
