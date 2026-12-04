import { VIEW, VP, rng, between, n, firPath, trunkPath, strandPath, fernPath, mushroom, riverOutline, riverFlowLine, bankLine, bankPoint, riverCenter, riverHalfWidth, riverY, stars } from "./geometry";

/**
 * The Open Source hero artwork: a layered, fully in-house SVG diorama (no third-party assets, no raster images).
 * Rendered on the server so it is the first paint and the no-JS / no-WebGL / reduced-motion experience as well.
 * Layers are separate <svg> elements so ForestStage can move them at different depths.
 */
const C = { night: "#050b1a", deep: "#0b2a22", far: "#0a2a35", mid: "#08201f", near: "#04100f", cyan: "#2de2e6", turq: "#19c3b1", purple: "#8e5bff", magenta: "#e24db4", orange: "#ff9a3c" };
const depthOf = (y: number) => Math.min(1, Math.max(0, (y - VP.y) / (VIEW.h + 20 - VP.y)));
/** True when a tree with its base at (x,y) would stand in the water. */
const inRiver = (x: number, y: number, pad: number) => { const t = depthOf(y); return Math.abs(x - riverCenter(t)) < riverHalfWidth(t) + pad; };

function Layer({ d, children, className = "" }: { d: number; children: React.ReactNode; className?: string }) {
  return (
    <svg data-depth={d} className={`fl ${className}`} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMax slice" aria-hidden focusable="false">
      {children}
    </svg>
  );
}

function treesLayer(seed: number, count: number, yMin: number, yMax: number, hMin: number, hMax: number, fill: string, pad: number) {
  const r = rng(seed), out: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const x = between(r, -60, VIEW.w + 60), y = between(r, yMin, yMax), h = between(r, hMin, hMax) * (0.7 + depthOf(y) * 0.9);
    if (inRiver(x, y, pad)) continue;
    out.push(<path key={i} d={firPath(x, y, h, r)} fill={fill} />);
  }
  return out;
}

export function ForestArt() {
  const sk = stars(46);
  const rf = rng(11);
  const ferns: React.ReactNode[] = [], flowers: React.ReactNode[] = [], caps: React.ReactNode[] = [], reeds: React.ReactNode[] = [];
  const rb = rng(23);
  for (let i = 0; i < 14; i++) {
    const side = (i % 2 ? 1 : -1) as -1 | 1, t = between(rb, 0.22, 0.98), p = bankPoint(side, t, between(rb, 25, 150) * (0.4 + t));
    const size = 30 + t * 120;
    ferns.push(<path key={`f${i}`} d={fernPath(p.x, p.y + 6, size, rb)} fill="none" stroke={i % 3 === 0 ? "#1f8f6f" : "#14604f"} strokeWidth={1.2 + t * 3} strokeLinecap="round" />);
    if (i % 2 === 0) for (let k = 0; k < 5; k++) { const fx = p.x + between(rb, -size * 0.5, size * 0.5), fy = p.y - between(rb, size * 0.3, size * 1.0); flowers.push(<circle key={`fl${i}-${k}`} cx={n(fx)} cy={n(fy)} r={n(2 + t * 5 + rb() * 2)} fill={k % 2 ? C.purple : C.magenta} opacity={0.9} />); }
  }
  for (let i = 0; i < 6; i++) {
    const side = (i % 2 ? 1 : -1) as -1 | 1, t = between(rb, 0.5, 0.97), p = bankPoint(side, t, between(rb, 40, 200) * (0.4 + t)), s = 26 + t * 70, m = mushroom(p.x, p.y + 10, s);
    caps.push(
      <g key={`m${i}`}>
        <circle cx={n(m.glow.cx)} cy={n(m.glow.cy)} r={n(m.glow.r * 1.7)} fill="url(#og-orange)" opacity={0.75} />
        <path d={m.stem} fill="#3a2a22" /><path d={m.cap} fill={C.orange} /><path d={m.cap} fill="url(#og-cap)" />
      </g>,
    );
  }
  for (let i = 0; i < 22; i++) {
    const side = (i % 2 ? 1 : -1) as -1 | 1, t = between(rf, 0.3, 1), p = bankPoint(side, t, between(rf, 4, 40) * (0.5 + t)), h = 14 + t * 60;
    reeds.push(<path key={i} d={`M${n(p.x)} ${n(p.y + 4)} Q${n(p.x + between(rf, -10, 10) * (0.4 + t))} ${n(p.y - h * 0.6)} ${n(p.x + between(rf, -16, 16) * (0.4 + t))} ${n(p.y - h)}`} stroke="#0f4a3d" strokeWidth={1 + t * 2.4} fill="none" strokeLinecap="round" />);
  }
  const rn = rng(5);
  const trunks = [
    { cx: 120, w: 150, top: -40 }, { cx: 330, w: 56, top: 120 }, { cx: 1500, w: 160, top: -40 }, { cx: 1290, w: 60, top: 90 },
  ];

  return (
    <div className="forest-art absolute inset-0 overflow-hidden" data-forest-art>
      <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
        <defs>
          <radialGradient id="og-moon"><stop offset="0" stopColor="#d8fbff" stopOpacity="0.95" /><stop offset="0.25" stopColor="#8fe9ee" stopOpacity="0.35" /><stop offset="1" stopColor="#2de2e6" stopOpacity="0" /></radialGradient>
          <radialGradient id="og-orange"><stop offset="0" stopColor="#ffb25c" stopOpacity="0.8" /><stop offset="0.4" stopColor="#ff9a3c" stopOpacity="0.28" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient>
          <linearGradient id="og-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="1" stopColor="#7a2d00" stopOpacity="0.45" /></linearGradient>
          <linearGradient id="og-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7ff3f0" stopOpacity="0.95" /><stop offset="0.25" stopColor="#19c3b1" stopOpacity="0.85" /><stop offset="1" stopColor="#06343a" stopOpacity="0.95" /></linearGradient>
          <linearGradient id="og-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2de2e6" stopOpacity="0.9" /><stop offset="1" stopColor="#2de2e6" stopOpacity="0.2" /></linearGradient>
          <radialGradient id="og-bloom"><stop offset="0" stopColor="#8e5bff" stopOpacity="0.5" /><stop offset="1" stopColor="#8e5bff" stopOpacity="0" /></radialGradient>
        </defs>
      </svg>

      <div className="fl fl-sky" data-depth={0} />
      <Layer d={0}>
        {sk.map((s, i) => <circle key={i} cx={n(s.x)} cy={n(s.y)} r={n(s.r)} fill="#bfefff" opacity={n(s.o)} />)}
        <circle cx={1180} cy={150} r={260} fill="url(#og-moon)" /><circle cx={1180} cy={150} r={34} fill="#e8fdff" opacity={0.92} />
      </Layer>

      <Layer d={1}>{treesLayer(101, 46, VP.y - 6, VP.y + 40, 120, 210, C.far, 30)}</Layer>
      <div className="fl fl-fog fog-a" data-depth={1} />
      <Layer d={2}>{treesLayer(202, 34, VP.y + 30, VP.y + 150, 190, 330, C.deep, 50)}</Layer>
      <div className="fl fl-fog fog-b" data-depth={2} />

      <Layer d={3} className="fl-river">
        <path d={riverOutline()} fill="url(#og-water)" />
        {/* reflections of the moon and the bank glow */}
        <path d={riverOutline()} fill="url(#og-bloom)" opacity={0.18} />
        <g opacity={0.5}>{Array.from({ length: 9 }, (_, i) => <path key={i} className="flow" d={riverFlowLine(-0.85 + i * 0.21)} stroke="#c9fbff" strokeWidth={1 + (i % 3) * 0.6} fill="none" strokeLinecap="round" style={{ animationDelay: `${-i * 0.9}s`, animationDuration: `${5 + (i % 4)}s` }} />)}</g>
        <path d={bankLine(-1, 0)} stroke="url(#og-edge)" strokeWidth={3.5} fill="none" opacity={0.85} />
        <path d={bankLine(1, 0)} stroke="url(#og-edge)" strokeWidth={3.5} fill="none" opacity={0.85} />
        <path d={bankLine(-1, 0)} stroke={C.cyan} strokeWidth={14} fill="none" opacity={0.12} />
        <path d={bankLine(1, 0)} stroke={C.cyan} strokeWidth={14} fill="none" opacity={0.12} />
        <ellipse cx={VP.x} cy={VP.y + 10} rx={110} ry={26} fill="url(#og-moon)" opacity={0.7} />
      </Layer>

      <Layer d={4}>
        {/* banks: dark ground tapering to the horizon, then reeds, ferns, flowers and the mushroom glow */}
        <path d={`M0 ${VIEW.h} L0 ${VP.y + 20} ${bankLine(-1, 0).replace("M", "L")} L${n(riverCenter(1) - riverHalfWidth(1))} ${VIEW.h} Z`} fill={C.mid} opacity={0.92} />
        <path d={`M${VIEW.w} ${VIEW.h} L${VIEW.w} ${VP.y + 20} ${bankLine(1, 0).replace("M", "L")} L${n(riverCenter(1) + riverHalfWidth(1))} ${VIEW.h} Z`} fill={C.mid} opacity={0.92} />
        {reeds}{ferns}{flowers}{caps}
      </Layer>
      <div className="fl fl-fog fog-c" data-depth={4} />

      <Layer d={5}>
        {trunks.map((t, i) => <path key={i} d={trunkPath(t.cx, VIEW.h + 20, t.top, t.w, rn)} fill={C.near} />)}
        {trunks.map((t, i) => <g key={`s${i}`} stroke="#0d3a2f" strokeWidth={2.2} fill="none" opacity={0.85}>{Array.from({ length: 9 }, (_, k) => <path key={k} d={strandPath(t.cx + (k - 4) * t.w * 0.5, 40 + rn() * 90, 130 + rn() * 260, rn)} />)}</g>)}
        {/* soft rim light from the water on the trunks */}
        <path d={trunkPath(trunks[2].cx, VIEW.h + 20, trunks[2].top, trunks[2].w, rng(5))} fill="none" stroke={C.cyan} strokeWidth={2} opacity={0.14} />
        <path d={fernPath(60, VIEW.h + 10, 230, rng(31), 11)} stroke="#0e5a49" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={fernPath(1540, VIEW.h + 10, 250, rng(32), 11)} stroke="#0e5a49" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={420} cy={VIEW.h - 70} r={90} fill="url(#og-bloom)" /><circle cx={1180} cy={VIEW.h - 60} r={90} fill="url(#og-bloom)" />
      </Layer>
      <div className="fl-vignette absolute inset-0" aria-hidden />
      <span className="sr-only">Decorative illustration of a night forest with a glowing turquoise river.</span>
    </div>
  );
}
export { riverY };
