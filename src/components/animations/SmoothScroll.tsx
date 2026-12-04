"use client";
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Lenis smooth scroll, driven by its own rAF loop (it no longer needs GSAP/ScrollTrigger, which nothing else used).
 * Loaded on demand after hydration so it stays off the critical path. Disabled with reduced motion.
 */
export function SmoothScroll() {
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    if (reduce) return;
    let cancelled = false, destroy: (() => void) | undefined;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ duration: 1.1, anchors: { offset: -72 }, autoRaf: true });
      destroy = () => lenis.destroy();
    });
    return () => { cancelled = true; destroy?.(); };
  }, [reduce]);
  return null;
}
