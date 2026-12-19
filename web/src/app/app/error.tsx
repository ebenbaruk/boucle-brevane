"use client";

import { Bob } from "@/components/pixel";

/** Écran de secours : si la démo plante dans le navigateur, on propose de la réinitialiser. */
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
      <h1 className="text-[32px]">Oups, bob a fait tomber une brique.</h1>
      <p className="max-w-md text-muted">La démo a gardé d&apos;anciennes données dans ce navigateur. Un clic et on repart proprement.</p>
      <button onClick={hardReset} className="px-btn bg-accent px-6 py-3 text-white">réinitialiser la démo</button>
    </main>
  );
}
