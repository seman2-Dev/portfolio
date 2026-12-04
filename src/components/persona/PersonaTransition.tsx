"use client";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { personas, isPersonaId } from "@/personas/registry";
import type { PersonaId } from "@/personas/types";
import { setPersonaCookie } from "@/lib/persona-cookie";

/**
 * Directed persona transitions. Each recipe covers the screen, the route swaps
 * underneath, then the cover is lifted. Reduced motion skips the overlay entirely.
 *
 *  developer → security   digital scan (line sweeps down, grid snaps to HUD)
 *  security  → developer  the same scan, mirrored (sweeps up)
 *  security  → opensource HUD dissolves into drifting organic particles
 *  developer → opensource the same dissolve
 *  opensource → developer particles collapse into a structured lattice
 *  opensource → security  the same collapse, in HUD colours
 */
/** Window events other components can listen to (e.g. to pause WebGL while the overlay covers the page). */
export const TRANSITION_EVENT = "nexora:persona-transition";
export const TRANSITION_END_EVENT = "nexora:persona-transition-end";

type Recipe = "scan-down" | "scan-up" | "dissolve" | "collapse";

function pickRecipe(from: PersonaId, to: PersonaId): Recipe {
  if (to === "security") return from === "opensource" ? "collapse" : "scan-down";
  if (to === "developer") return from === "opensource" ? "collapse" : "scan-up";
  return "dissolve";
}

type Ctx = { switchTo: (id: PersonaId) => void; current: PersonaId | null };
const PersonaSwitchContext = createContext<Ctx>({ switchTo: () => {}, current: null });
export const usePersonaSwitch = () => useContext(PersonaSwitchContext);

const EASE = "cubic-bezier(0.7, 0, 0.3, 1)";
const COVER_MS = 380;
const REVEAL_MS = 420;
const GRID_BG = (c: string) =>
  `linear-gradient(${c}14 1px, transparent 1px), linear-gradient(90deg, ${c}14 1px, transparent 1px)`;

type Particle = { x: number; y: number; hx: number; hy: number; sx: number; sy: number; vx: number; vy: number; ph: number; s: number };

function wait(ms: number) { return new Promise<void>((r) => setTimeout(r, ms)); }
function frames(n: number) { return new Promise<void>((r) => { const t = () => (n-- <= 0 ? r() : requestAnimationFrame(t)); t(); }); }
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function PersonaTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const seg = pathname.split("/")[1];
  const current = isPersonaId(seg) ? seg : null;

  const root = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const busy = useRef(false);
  const pathRef = useRef(pathname);
  const waiter = useRef<{ path: string; done: () => void } | null>(null);

  useEffect(() => {
    pathRef.current = pathname;
    if (waiter.current && waiter.current.path === pathname) { waiter.current.done(); waiter.current = null; }
  }, [pathname]);

  const waitForPath = useCallback((path: string, timeout = 15000) => new Promise<void>((resolve) => {
    if (pathRef.current === path) return resolve();
    const t = setTimeout(() => { waiter.current = null; resolve(); }, timeout);
    waiter.current = { path, done: () => { clearTimeout(t); resolve(); } };
  }), []);

  const runParticles = useCallback((mode: "dissolve" | "collapse", phase: "cover" | "reveal", ms: number, particles: Particle[], colors: [string, string]) =>
    new Promise<void>((resolve) => {
      const cv = canvas.current; const ctx = cv?.getContext("2d");
      if (!cv || !ctx) return resolve();
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        ctx.clearRect(0, 0, cv.width, cv.height);
        const e = ease(t);
        for (const p of particles) {
          let x: number, y: number, a: number;
          if (mode === "dissolve") {
            // phase cover: lattice points loosen; reveal: they drift away and fade
            const k = phase === "cover" ? e * 0.5 : 0.5 + e * 0.5;
            x = p.hx + Math.sin(p.ph + k * 5) * 26 * k + p.vx * k * 60;
            y = p.hy + p.vy * k * 90;
            a = phase === "cover" ? 0.35 + 0.65 * e : 1 - e;
          } else {
            // phase cover: scattered spores converge to the lattice; reveal: lattice fades out
            const k = phase === "cover" ? e : 1;
            x = p.sx + (p.hx - p.sx) * k;
            y = p.sy + (p.hy - p.sy) * k;
            a = phase === "cover" ? 0.25 + 0.75 * e : 1 - e;
          }
          ctx.globalAlpha = Math.max(0, a);
          ctx.fillStyle = (mode === "dissolve" ? (phase === "cover" ? colors[0] : colors[1]) : (phase === "cover" ? colors[0] : colors[1]));
          ctx.fillRect(x, y, p.s, p.s);
        }
        ctx.globalAlpha = 1;
        if (t < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    }), []);

  const switchTo = useCallback(async (to: PersonaId) => {
    const from = current;
    setPersonaCookie(to);
    const target = personas[to].href;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = { root: root.current, cover: cover.current, line: line.current, canvas: canvas.current };
    if (busy.current || from === to) return;
    if (!from || reduced || !el.root || !el.cover || !el.line || !el.canvas) { router.push(target); return; }

    busy.current = true;
    // Lets heavy scenes pause rendering so the route swap is not starved of main-thread time.
    window.dispatchEvent(new Event(TRANSITION_EVENT));
    const recipe = pickRecipe(from, to);
    const dest = personas[to], src = personas[from];
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    el.canvas.width = Math.round(W * dpr); el.canvas.height = Math.round(H * dpr);
    const ctx2d = el.canvas.getContext("2d"); ctx2d?.setTransform(dpr, 0, 0, dpr, 0, 0);

    const safety = setTimeout(() => finish(), 6000);
    const finish = () => {
      clearTimeout(safety);
      if (el.root) { el.root.style.display = "none"; el.root.style.pointerEvents = "none"; }
      el.cover!.getAnimations().forEach((a) => a.cancel());
      el.line!.getAnimations().forEach((a) => a.cancel());
      el.canvas!.getContext("2d")?.clearRect(0, 0, el.canvas!.width, el.canvas!.height);
      busy.current = false;
      window.dispatchEvent(new Event(TRANSITION_END_EVENT));
    };

    try {
      el.root.style.display = "block"; el.root.style.pointerEvents = "auto";
      const c = el.cover, l = el.line;
      c.style.background = dest.transitionBg;
      c.style.backgroundImage = ""; c.style.opacity = "0"; c.style.clipPath = "none";
      l.style.opacity = "0";

      if (recipe === "scan-down" || recipe === "scan-up") {
        const down = recipe === "scan-down";
        c.style.backgroundImage = GRID_BG(dest.transitionAccent); c.style.backgroundSize = "44px 44px"; c.style.opacity = "1";
        l.style.background = dest.transitionAccent; l.style.boxShadow = `0 0 24px 4px ${dest.transitionAccent}99`; l.style.opacity = "1";
        const from0 = down ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)";
        await Promise.all([
          c.animate({ clipPath: [from0, "inset(0 0 0 0)"] }, { duration: COVER_MS, easing: EASE, fill: "forwards" }).finished,
          l.animate({ top: [down ? "0px" : `${H}px`, down ? `${H}px` : "0px"] }, { duration: COVER_MS, easing: EASE, fill: "forwards" }).finished,
        ]);
        router.push(target); await waitForPath(target); await frames(2);
        // reveal: scan again to lift the cover
        const to1 = down ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)";
        await Promise.all([
          c.animate({ clipPath: ["inset(0 0 0 0)", to1] }, { duration: REVEAL_MS, easing: EASE, fill: "forwards" }).finished,
          l.animate({ top: [down ? "0px" : `${H}px`, down ? `${H}px` : "0px"] }, { duration: REVEAL_MS, easing: EASE, fill: "forwards" }).finished,
        ]);
      } else {
        // Particle lattice shared by both particle recipes.
        const spacing = Math.max(52, Math.sqrt((W * H) / 380));
        const cols = Math.ceil(W / spacing) + 1, rows = Math.ceil(H / spacing) + 1;
        const particles: Particle[] = [];
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const hx = i * spacing, hy = j * spacing;
          particles.push({ hx, hy, x: hx, y: hy, sx: Math.random() * W, sy: Math.random() * H, vx: (Math.random() - 0.5) * 1.2, vy: -(0.3 + Math.random()), ph: Math.random() * 6.28, s: recipe === "dissolve" ? 2 + Math.random() * 2.5 : 2 });
        }
        const col: [string, string] = [src.transitionAccent, dest.transitionAccent];
        const mode = recipe === "dissolve" ? "dissolve" : "collapse";
        const fade = (from: number, to: number, ms: number) => c.animate({ opacity: [from, to] }, { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished;
        await Promise.all([fade(0, 1, COVER_MS), runParticles(mode, "cover", COVER_MS, particles, col)]);
        router.push(target); await waitForPath(target); await frames(2);
        await Promise.all([fade(1, 0, REVEAL_MS), runParticles(mode, "reveal", REVEAL_MS, particles, col)]);
      }
      await wait(30);
    } finally {
      finish();
    }
  }, [current, router, runParticles, waitForPath]);

  return (
    <PersonaSwitchContext.Provider value={{ switchTo, current }}>
      {children}
      <div ref={root} aria-hidden data-testid="persona-transition" className="fixed inset-0 z-[300]" style={{ display: "none", pointerEvents: "none" }}>
        <div ref={cover} className="absolute inset-0" />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
        <div ref={line} className="absolute inset-x-0 h-0.5" style={{ opacity: 0, top: 0 }} />
      </div>
    </PersonaSwitchContext.Provider>
  );
}
