"use client";

export function Avatar({ name, small }: { name: string; small?: boolean }) {
  const hue = [...(name || "?")].reduce((h, c) => h + c.charCodeAt(0), 0) % 360;
  return <div className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${small ? "h-8 w-8 text-[13px]" : "h-12 w-12 text-[18px]"}`} style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 58%), hsl(${(hue + 40) % 360} 70% 45%))` }}>{(name || "?")[0]}</div>;
}
