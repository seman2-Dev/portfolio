import { cn } from "@/lib/utils";

/** Soft section backdrop: faint dot grid plus one blue glow. Decorative only. */
export function DevBackdrop({ side = "right" }: { side?: "left" | "right" }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="bg-dots absolute inset-0 opacity-50" />
      <div className={cn("dev-glow h-[34rem] w-[34rem] bg-accent/10", side === "right" ? "-right-40 top-10" : "-left-40 top-10")} />
    </div>
  );
}

/** Editor-style window: title bar with a file name and an optional right-hand slot. */
export function Window({ title, right, children, className, bodyClassName }: {
  title: string; right?: React.ReactNode; children: React.ReactNode; className?: string; bodyClassName?: string;
}) {
  return (
    <div className={cn("glass overflow-hidden", className)}>
      <div className="flex items-center gap-3 border-b border-line/80 bg-bg/40 px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-line" /><i className="h-2.5 w-2.5 rounded-full bg-line" /><i className="h-2.5 w-2.5 rounded-full bg-line" /></span>
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-mute">{title}</span>
        {right}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

export function Pill({ children, tone = "mute", className }: { children: React.ReactNode; tone?: "mute" | "accent" | "cyan" | "warn"; className?: string }) {
  const t = { mute: "border-line text-mute", accent: "border-accent/40 bg-accent/10 text-accent", cyan: "border-cyan/40 bg-cyan/10 text-cyan", warn: "border-warn/40 bg-warn/10 text-warn" }[tone];
  return <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] leading-5", t, className)}>{children}</span>;
}
