import { cn } from "@/lib/utils";

/** Soft bioluminescent glows behind a section. Purely decorative. */
export function ForestBackdrop({ tone = "cyan" }: { tone?: "cyan" | "violet" | "orange" }) {
  const a = tone === "violet" ? "rgb(142 91 255 / 0.12)" : tone === "orange" ? "rgb(255 154 60 / 0.08)" : "rgb(45 226 230 / 0.10)";
  const b = tone === "violet" ? "rgb(226 77 180 / 0.07)" : "rgb(25 195 177 / 0.08)";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-40 top-10 h-[420px] w-[420px] rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${a}, transparent 68%)` }} />
      <div className="absolute -right-40 bottom-0 h-[460px] w-[460px] rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${b}, transparent 68%)` }} />
    </div>
  );
}

/** A labelled empty state. Used wherever real data is not connected, so nothing is ever invented. */
export function EmptyState({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" className={cn("leaf-panel p-6 sm:p-8", className)}>
      <p className="mono-label mb-2">{"// not connected"}</p>
      <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
      <div className="mt-3 max-w-xl space-y-2 text-sm leading-relaxed text-mute">{children}</div>
    </div>
  );
}

/** Stable language → hue mapping so the same language always has the same colour. */
const HUES = [172, 188, 205, 262, 300, 28, 150, 330] as const;
export function languageHue(lang: string | null): number {
  if (!lang) return 215;
  let h = 0; for (let i = 0; i < lang.length; i++) h = (h * 31 + lang.charCodeAt(i)) >>> 0;
  return HUES[h % HUES.length];
}
