/** Pure visualisation helpers (unit-tested; no React). */
export const RIVER = { w: 1000, h: 220 } as const;

/** Weekly totals -> smooth river area path. */
export function riverPath(totals: number[]): { top: string; bottom: string; max: number } {
  const { w, h } = RIVER, max = Math.max(1, ...totals), n = totals.length;
  const pts = totals.map((t, i) => ({ x: n === 1 ? w / 2 : (i / (n - 1)) * w, a: 8 + (t / max) * (h / 2 - 12) }));
  const top = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${(h / 2 - p.a).toFixed(1)}`).join(" ");
  const bottom = [...pts].reverse().map((p) => `L${p.x.toFixed(1)} ${(h / 2 + p.a).toFixed(1)}`).join(" ");
  return { top, bottom, max };
}

/** Height factor from how recently a repository was pushed (taller = more recent). */
export function recencyFactor(pushedAt: string | null, now = Date.now()): number {
  if (!pushedAt) return 0.45;
  const months = (now - Date.parse(pushedAt)) / 2.63e9;
  return !Number.isFinite(months) ? 0.45 : months < 1 ? 1 : months < 6 ? 0.82 : months < 12 ? 0.66 : 0.5;
}
