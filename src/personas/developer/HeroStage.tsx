"use client";
import { useEffect, useRef, useState } from "react";
import { TiltCard } from "@/components/ui/TiltCard";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { highlight } from "@/lib/highlight";
import { cn } from "@/lib/utils";
import { heroChips, heroCommands, heroFiles } from "./content";

const tone = { kw: "text-violet", str: "text-cyan", com: "text-mute italic", num: "text-cyan", fn: "text-accent", txt: "text-ink/90" } as const;

/** Renders the first `n` characters of highlighted code, keeping token colours. */
function Typed({ code, n }: { code: string; n: number }) {
  const toks = highlight(code);
  // Running start offset per token, computed without mutation.
  const starts = toks.reduce<number[]>((acc, t, i) => (i === 0 ? [0] : [...acc, acc[i - 1] + toks[i - 1].v.length]), []);
  return (
    <>
      {toks.map((t, i) => {
        const v = t.v.slice(0, Math.max(0, n - starts[i]));
        return v ? <span key={i} className={tone[t.t]}>{v}</span> : null;
      })}
    </>
  );
}

/** Types the code once on mount (instant under reduced motion). Remounted per file via `key`. */
function CodeBody({ code, reduce }: { code: string; reduce: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const iv = setInterval(() => setN((v) => { if (v >= code.length) { clearInterval(iv); return v; } return v + 3; }), 20);
    return () => clearInterval(iv);
  }, [code, reduce]);
  const shown = reduce ? code.length : Math.min(n, code.length);
  const lines = code.split("\n").length;
  return (
    <div className="flex gap-4 px-4 py-4 font-mono text-[12.5px] leading-[1.7]">
      <div aria-hidden className="select-none text-right text-line">{Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}</div>
      {/* Full text (invisible) reserves the final height so typing never shifts the layout. */}
      <div className="grid min-w-0 flex-1 overflow-hidden">
        <pre aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre">{code}</pre>
        <pre aria-hidden className="col-start-1 row-start-1 whitespace-pre"><Typed code={code} n={shown} />{shown < code.length || !reduce ? <span className="dev-caret" /> : null}</pre>
        <pre className="sr-only">{code}</pre>
      </div>
    </div>
  );
}

export function HeroStage() {
  const reduce = usePrefersReducedMotion();
  const [file, setFile] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    stage.current.style.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const last = heroFiles.length - 1;
    const next = e.key === "ArrowRight" ? (file + 1) % heroFiles.length : e.key === "ArrowLeft" ? (file + last) % heroFiles.length : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault(); setFile(next); tabs.current[next]?.focus();
  };

  return (
    <div ref={stage} onPointerMove={onMove} className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <TiltCard max={3} className="relative">
        <div className="glass sheen overflow-hidden">
          {/* title bar + tabs */}
          <div className="flex items-center gap-3 border-b border-line/80 bg-bg/40 pl-4">
            <span aria-hidden className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-line" /><i className="h-2.5 w-2.5 rounded-full bg-line" /><i className="h-2.5 w-2.5 rounded-full bg-line" /></span>
            <div role="tablist" aria-label="Example files from this repository" onKeyDown={onKey} className="flex min-w-0 flex-1 overflow-x-auto">
              {heroFiles.map((f, i) => (
                <button
                  key={f.path} ref={(el) => { tabs.current[i] = el; }} role="tab" id={`hero-tab-${i}`} aria-selected={file === i} aria-controls="hero-panel" tabIndex={file === i ? 0 : -1}
                  onClick={() => setFile(i)}
                  className={cn("min-h-11 shrink-0 border-b-2 px-3 font-mono text-xs transition-colors", file === i ? "border-accent bg-white/[0.03] text-ink" : "border-transparent text-mute hover:text-ink")}
                >{f.name}</button>
              ))}
            </div>
          </div>
          <div id="hero-panel" role="tabpanel" aria-labelledby={`hero-tab-${file}`} tabIndex={0} className="min-h-[15.5rem]">
            <p className="border-b border-line/50 px-4 py-1.5 font-mono text-[11px] text-mute">{heroFiles[file].path}</p>
            <CodeBody key={file} code={heroFiles[file].code} reduce={reduce} />
          </div>
          {/* status bar */}
          <div className="flex items-center justify-between border-t border-line/80 bg-accent/10 px-4 py-1.5 font-mono text-[11px] text-accent">
            <span>TypeScript</span><span className="hidden sm:inline">UTF-8 · LF</span><span>excerpt from this repo</span>
          </div>
        </div>

        {/* terminal strip */}
        <div className="glass mt-3 hidden overflow-hidden sm:block">
          <p className="border-b border-line/60 px-4 py-1.5 font-mono text-[11px] text-mute">{"// scripts defined in package.json · output not shown"}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 px-4 py-3 font-mono text-xs">
            {heroCommands.map((c) => (<li key={c} className="truncate text-ink/90"><span aria-hidden className="mr-2 text-accent">$</span>{c}</li>))}
          </ul>
        </div>
      </TiltCard>

      {/* floating stack chips: from skills data, no proficiency implied */}
      <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2 lg:mt-0 lg:contents">
        {heroChips.map((c, i) => {
          const pos = ["lg:left-[26%] lg:-top-5", "lg:right-8 lg:-top-5", "lg:left-6 lg:-bottom-5", "lg:left-[34%] lg:-bottom-5", "lg:right-[24%] lg:-bottom-5", "lg:right-6 lg:-bottom-5"][i];
          return (
            <li key={c.name} className={cn("dev-chip glass rounded-lg px-3 py-1.5 font-mono text-xs text-ink lg:absolute", pos)} style={{ "--dx": `${(i % 2 ? -1 : 1) * (10 + i * 3)}px`, "--dy": `${8 + (i % 3) * 4}px`, "--fd": `${i * -0.9}s` } as React.CSSProperties}>
              <span aria-hidden className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />{c.name}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
