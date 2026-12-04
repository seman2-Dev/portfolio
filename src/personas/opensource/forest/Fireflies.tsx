"use client";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";

const COLORS = ["45,226,230", "255,154,60", "142,91,255"] as const;
/** Cheap 2D spore/firefly layer. Count scales with the viewport; paused when off-screen or the tab is hidden; static under reduced motion. */
export function Fireflies({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let w = 0, h = 0, raf = 0, visible = true, running = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const make = (count: number) => Array.from({ length: count }, (_, i) => ({ x: Math.random(), y: 0.25 + Math.random() * 0.75, s: 0.6 + Math.random() * 1.8, p: Math.random() * 6.28, v: 0.02 + Math.random() * 0.05, c: COLORS[i % 3] }));
    let pts = make(40);
    const size = () => { const r = cv.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height); cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pts = make(w < 640 ? 16 : 44); };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const q of pts) {
        const x = (q.x + Math.sin(t * 0.00018 * q.v * 60 + q.p) * 0.03) * w, y = (q.y + Math.cos(t * 0.00015 * q.v * 60 + q.p) * 0.025) * h, a = reduce ? 0.55 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.0011 * (0.4 + q.v * 10) + q.p));
        const g = ctx.createRadialGradient(x, y, 0, x, y, q.s * 7); g.addColorStop(0, `rgba(${q.c},${a})`); g.addColorStop(1, `rgba(${q.c},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, q.s * 7, 0, 6.2832); ctx.fill();
      }
    };
    const loop = (t: number) => { if (!running) return; draw(t); raf = requestAnimationFrame(loop); };
    const start = () => { if (running || reduce || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    size(); draw(0);
    const ro = new ResizeObserver(() => { size(); draw(0); }); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); }); io.observe(cv);
    const vis = () => { if (document.hidden) stop(); else start(); }; document.addEventListener("visibilitychange", vis);
    start();
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [reduce]);
  return <canvas ref={ref} aria-hidden className={className} />;
}
