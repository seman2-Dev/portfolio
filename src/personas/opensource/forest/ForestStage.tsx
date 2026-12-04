"use client";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { Fireflies } from "./Fireflies";

/**
 * Client enhancement around the server-rendered artwork: pointer parallax (fine pointers only) and a slow scroll drift.
 * Writes two CSS variables; the layers translate by their own depth in CSS. No gyroscope. Reduced motion: nothing moves.
 */
export function ForestStage({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    const el = root.current; if (!el || reduce) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let raf = 0, px = 0, py = 0, tx = 0, ty = 0, live = true;
    const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
    const tick = () => {
      px += (tx - px) * 0.06; py += (ty - py) * 0.06;
      el.style.setProperty("--px", px.toFixed(3)); el.style.setProperty("--py", py.toFixed(3));
      el.style.setProperty("--sy", String(Math.min(1, Math.max(0, window.scrollY / Math.max(1, el.offsetHeight))).toFixed(3)));
      if (live) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; cancelAnimationFrame(raf); if (live) raf = requestAnimationFrame(tick); }); io.observe(el);
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { live = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", onMove); };
  }, [reduce]);
  return (
    <div ref={root} className={className} data-forest-stage>
      {children}
      <Fireflies className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
