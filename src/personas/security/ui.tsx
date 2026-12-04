import { cn } from "@/lib/utils";
import { HudCorners } from "@/components/ui/Hud";

/** HUD panel: bracketed corners, a monospace header strip and an optional right-hand label. */
export function Panel({ label, right, children, className, bodyClassName }: {
  label: string; right?: React.ReactNode; children: React.ReactNode; className?: string; bodyClassName?: string;
}) {
  return (
    <div className={cn("hud glass relative", className)}>
      <HudCorners />
      <div className="flex items-center justify-between gap-3 border-b border-line/70 px-4 py-2.5">
        <span className="mono-label !text-neon">{label}</span>
        {right && <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute">{right}</span>}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

const tones = {
  learning: "border-cyan/45 bg-cyan/10 text-cyan",
  practicing: "border-neon/45 bg-neon/10 text-neon",
  planned: "border-line text-mute",
  published: "border-neon/45 bg-neon/10 text-neon",
  "in-progress": "border-cyan/45 bg-cyan/10 text-cyan",
  completed: "border-neon/45 bg-neon/10 text-neon",
  none: "border-line/70 text-mute/80",
} as const;
export type Tone = keyof typeof tones;

export function Status({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] leading-5", tones[tone], className)}><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span>;
}

/** Soft section backdrop for the Security persona: dots, one emerald and one cyan glow. */
export function SecBackdrop({ tone = "green" }: { tone?: "green" | "cyan" }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="bg-dots absolute inset-0 opacity-50" />
      <div className={cn("aurora", tone)} />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon/35 to-transparent" />
    </div>
  );
}
