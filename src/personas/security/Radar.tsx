/**
 * Static security centerpiece: radar rings, a sweeping beam, a shield and a small network.
 * Decorative and clearly labelled as such. Used as the no-WebGL / reduced-motion hero visual.
 * The sweep and blips are CSS animations that the global reduced-motion rule stops.
 */
const BLIPS = [[132, 70, "0s"], [58, 112, "1.1s"], [150, 138, "2.2s"], [96, 38, "0.6s"], [44, 74, "1.7s"]] as const;

export function Radar({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <div className="relative mx-auto aspect-square h-full max-h-full">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" fill="none">
          <defs>
            <radialGradient id="rdr-fill" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="var(--color-neon)" stopOpacity=".10" /><stop offset="1" stopColor="var(--color-neon)" stopOpacity="0" /></radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill="url(#rdr-fill)" />
          {[96, 72, 48, 24].map((r) => <circle key={r} cx="100" cy="100" r={r} stroke="var(--color-line)" strokeWidth="1" />)}
          <circle cx="100" cy="100" r="96" stroke="var(--color-cyan)" strokeOpacity=".55" strokeWidth="1" strokeDasharray="2 5" />
          <path d="M100 4v192M4 100h192" stroke="var(--color-line)" strokeWidth="1" />
          {Array.from({ length: 36 }, (_, i) => { const a = (i * 10 * Math.PI) / 180, l = i % 3 === 0 ? 6 : 3; return <line key={i} x1={100 + 96 * Math.sin(a)} y1={100 - 96 * Math.cos(a)} x2={100 + (96 - l) * Math.sin(a)} y2={100 - (96 - l) * Math.cos(a)} stroke="var(--color-mute)" strokeOpacity=".7" />; })}
          {/* shield */}
          <path d="M100 52 138 66v30c0 26-16 46-38 56-22-10-38-30-38-56V66z" stroke="var(--color-neon)" strokeWidth="1.6" fill="var(--color-neon)" fillOpacity=".07" />
          <path d="M100 64 128 74v22c0 19-12 33-28 41-16-8-28-22-28-41V74z" stroke="var(--color-cyan)" strokeOpacity=".6" />
          <path d="m88 98 9 9 17-19" stroke="var(--color-neon)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* topology */}
          <path d="M132 70 100 100 58 112M100 100 150 138M100 100 96 38M58 112 44 74" stroke="var(--color-cyan)" strokeOpacity=".4" />
        </svg>
        {/* sweeping beam */}
        <div className="absolute inset-[2%] overflow-hidden rounded-full">
          <div className="sec-sweep absolute inset-0 rounded-full" style={{ background: "conic-gradient(from 0deg, transparent 0 300deg, color-mix(in srgb, var(--color-neon) 38%, transparent) 358deg, var(--color-neon) 360deg)" }} />
        </div>
        {BLIPS.map(([x, y, d]) => (
          <span key={`${x}-${y}`} className="sec-blip absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_10px_2px_color-mix(in_srgb,var(--color-cyan)_60%,transparent)]" style={{ left: `${x / 2}%`, top: `${y / 2}%`, ["--bd" as string]: d }} />
        ))}
      </div>
    </div>
  );
}
