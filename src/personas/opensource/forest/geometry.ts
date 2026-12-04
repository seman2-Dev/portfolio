/**
 * Deterministic generators for the in-house forest artwork. No third-party assets: every shape is computed from a seed,
 * so server and client render identical SVG and the output can be unit-tested. All numbers are rounded to 1 decimal.
 */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const n = (v: number) => (Math.round(v * 10) / 10).toString();
export type Rand = () => number;
export const between = (r: Rand, lo: number, hi: number) => lo + (hi - lo) * r();

export const VIEW = { w: 1600, h: 900 } as const;
/** Vanishing point of the river and the horizon line. */
export const VP = { x: 800, y: 470 } as const;

/** Layered fir silhouette: stacked, slightly ragged triangles on a thin trunk. Returns one closed path. */
export function firPath(cx: number, baseY: number, height: number, r: Rand, tiers = 7): string {
  const w = height * between(r, 0.22, 0.3), top = baseY - height, trunk = height * 0.06;
  const pts: string[] = [`M${n(cx - trunk)} ${n(baseY)}`, `L${n(cx - trunk)} ${n(baseY - height * 0.12)}`];
  const right: string[] = [];
  for (let i = 0; i < tiers; i++) {
    const t0 = 0.12 + (0.88 * i) / tiers, t1 = 0.12 + (0.88 * (i + 1)) / tiers;
    const y0 = baseY - height * t0, y1 = baseY - height * t1, half = w * (1 - t0) * between(r, 0.85, 1.1);
    pts.push(`L${n(cx - half)} ${n(y0)}`, `L${n(cx - half * 0.55)} ${n(y0 - (y0 - y1) * 0.2)}`, `L${n(cx - half * 0.3)} ${n(y1 + (y0 - y1) * 0.1)}`);
    right.unshift(`L${n(cx + half * 0.3)} ${n(y1 + (y0 - y1) * 0.1)}`, `L${n(cx + half * 0.55)} ${n(y0 - (y0 - y1) * 0.2)}`, `L${n(cx + half)} ${n(y0)}`);
  }
  pts.push(`L${n(cx)} ${n(top)}`, ...right, `L${n(cx + trunk)} ${n(baseY - height * 0.12)}`, `L${n(cx + trunk)} ${n(baseY)}`, "Z");
  return pts.join(" ");
}

/** Broad ancient-tree trunk with a flared root base and a few branch stubs. */
export function trunkPath(cx: number, baseY: number, topY: number, width: number, r: Rand): string {
  const lean = between(r, -width * 0.25, width * 0.25), h = baseY - topY;
  const L = `M${n(cx - width * 1.35)} ${n(baseY)} C${n(cx - width * 0.7)} ${n(baseY - h * 0.08)} ${n(cx - width * 0.55)} ${n(baseY - h * 0.2)} ${n(cx - width * 0.5 + lean * 0.3)} ${n(baseY - h * 0.4)}`;
  const L2 = `C${n(cx - width * 0.45 + lean * 0.7)} ${n(baseY - h * 0.7)} ${n(cx - width * 0.4 + lean)} ${n(topY + h * 0.1)} ${n(cx - width * 0.35 + lean)} ${n(topY)}`;
  const R = `L${n(cx + width * 0.35 + lean)} ${n(topY)} C${n(cx + width * 0.4 + lean)} ${n(topY + h * 0.1)} ${n(cx + width * 0.45 + lean * 0.7)} ${n(baseY - h * 0.7)} ${n(cx + width * 0.5 + lean * 0.3)} ${n(baseY - h * 0.4)}`;
  const R2 = `C${n(cx + width * 0.55)} ${n(baseY - h * 0.2)} ${n(cx + width * 0.7)} ${n(baseY - h * 0.08)} ${n(cx + width * 1.4)} ${n(baseY)} Z`;
  return `${L} ${L2} ${R} ${R2}`;
}

/** Hanging moss / vine strand from (x,y) downwards. */
export function strandPath(x: number, y: number, len: number, r: Rand): string {
  const sway = between(r, -14, 14);
  return `M${n(x)} ${n(y)} C${n(x + sway)} ${n(y + len * 0.35)} ${n(x - sway)} ${n(y + len * 0.7)} ${n(x + sway * 0.4)} ${n(y + len)}`;
}

/** River centre-line half-width as a function of depth t in [0,1] (0 = horizon, 1 = bottom edge). */
export function riverHalfWidth(t: number): number { return 14 + 560 * t * t; }
/** River centre x at depth t: a gentle S-curve that settles on the vanishing point. */
export function riverCenter(t: number): number { return VP.x + Math.sin(t * Math.PI * 1.6 + 0.4) * 170 * t; }
export function riverY(t: number): number { return VP.y + (VIEW.h + 20 - VP.y) * t; }

export function riverOutline(steps = 28): string {
  const left: string[] = [], right: string[] = [];
  for (let i = 0; i <= steps; i++) { const t = i / steps, c = riverCenter(t), w = riverHalfWidth(t), y = riverY(t); left.push(`${n(c - w)} ${n(y)}`); right.unshift(`${n(c + w)} ${n(y)}`); }
  return `M${left.join(" L")} L${right.join(" L")} Z`;
}
/** A flow line at lateral offset k in [-1,1] across the river. */
export function riverFlowLine(k: number, steps = 24): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) { const t = 0.02 + (0.98 * i) / steps; pts.push(`${n(riverCenter(t) + riverHalfWidth(t) * k)} ${n(riverY(t))}`); }
  return `M${pts.join(" L")}`;
}
/** Bank line (left = -1, right = +1), pushed outwards by `out` px. */
export function bankLine(side: -1 | 1, out: number, steps = 24): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) { const t = i / steps; pts.push(`${n(riverCenter(t) + side * (riverHalfWidth(t) + out * (0.3 + t)))} ${n(riverY(t))}`); }
  return `M${pts.join(" L")}`;
}
/** Point on the river bank at depth t, offset outwards by `out` px. */
export function bankPoint(side: -1 | 1, t: number, out: number) { return { x: riverCenter(t) + side * (riverHalfWidth(t) + out), y: riverY(t) }; }

/** Fern with `n` arching fronds from (x,y). Returns a single path (open strokes). */
export function fernPath(x: number, y: number, size: number, r: Rand, fronds = 9): string {
  const d: string[] = [];
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i / (fronds - 1) - 0.5) * 2.4 + between(r, -0.08, 0.08), len = size * between(r, 0.7, 1.1);
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * 0.8 + len * 0.25, cx = x + Math.cos(a) * len * 0.55, cy = y + Math.sin(a) * len * 0.95 - len * 0.1;
    d.push(`M${n(x)} ${n(y)} Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}`);
  }
  return d.join(" ");
}

/** Mushroom cap + stem geometry (cap is a half-ellipse). */
export function mushroom(x: number, y: number, s: number) {
  return { stem: `M${n(x - s * 0.12)} ${n(y)} L${n(x - s * 0.09)} ${n(y - s * 0.55)} L${n(x + s * 0.09)} ${n(y - s * 0.55)} L${n(x + s * 0.12)} ${n(y)} Z`, cap: `M${n(x - s * 0.5)} ${n(y - s * 0.5)} A${n(s * 0.5)} ${n(s * 0.42)} 0 0 1 ${n(x + s * 0.5)} ${n(y - s * 0.5)} Q${n(x)} ${n(y - s * 0.4)} ${n(x - s * 0.5)} ${n(y - s * 0.5)} Z`, glow: { cx: x, cy: y - s * 0.5, r: s * 1.1 } };
}

export interface Star { x: number; y: number; r: number; o: number }
export function stars(count: number, seed = 7): Star[] {
  const r = rng(seed); return Array.from({ length: count }, () => ({ x: between(r, 0, VIEW.w), y: between(r, 0, VP.y - 40) ** 1 * 0.9, r: between(r, 0.5, 1.5), o: between(r, 0.25, 0.9) }));
}
