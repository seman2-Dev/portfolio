"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { sceneBus } from "./sceneBus";
import { TRANSITION_END_EVENT, TRANSITION_EVENT } from "@/components/persona/PersonaTransition";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

function webglSupported() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

/** If WebGL throws at runtime the page keeps working with the static backdrop. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() {}
  render() { return this.state.failed ? null : this.props.children; }
}

/** Static CSS backdrop — always rendered underneath; it is the fallback for no-WebGL / reduced-motion. */
function StaticBackdrop({ fallback }: { fallback?: ReactNode }) {
  return (
    <div aria-hidden className="absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_38%,rgb(0_217_255/0.16),transparent_50%),radial-gradient(ellipse_at_72%_55%,rgb(57_255_136/0.16),transparent_45%),radial-gradient(ellipse_at_50%_105%,rgb(155_92_255/0.18),transparent_60%)]" />
      <div className="bg-grid absolute inset-0" />
      {fallback}
    </div>
  );
}

/**
 * `fallback` is the static centerpiece shown when WebGL is unavailable, reduced motion is on, or the scene has not loaded yet.
 * Below `lg` the visual sits in the top part of the hero and the copy starts underneath it, so text never overlaps the scene.
 */
export function HeroBackground({ fallback }: { fallback?: ReactNode } = {}) {
  const reduce = usePrefersReducedMotion();
  const mobile = useMediaQuery("(max-width: 1023px)");
  const wrap = useRef<HTMLDivElement>(null);
  const canvasBox = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false); // the scene has painted its first frame
  const [visible, setVisible] = useState(true);
  const [covered, setCovered] = useState(false);

  // Pause rendering while a persona transition overlay covers the page.
  useEffect(() => {
    const on = () => setCovered(true), off = () => setCovered(false);
    window.addEventListener(TRANSITION_EVENT, on);
    window.addEventListener(TRANSITION_END_EVENT, off);
    return () => { window.removeEventListener(TRANSITION_EVENT, on); window.removeEventListener(TRANSITION_END_EVENT, off); };
  }, []);

  // Defer heavy 3D until the browser is idle; skip if WebGL is unavailable.
  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    const start = () => { if (!cancelled && webglSupported()) setEnabled(true); };
    const hasIdle = "requestIdleCallback" in window;
    const id = hasIdle ? window.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 400);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, [reduce]);

  // Stop rendering when the hero is off-screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pointer + scroll feed the scene (mutated outside React: no re-renders).
  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      sceneBus.hasPointer = true;
      sceneBus.px = (e.clientX / window.innerWidth) * 2 - 1;
      sceneBus.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onScroll = () => {
      const h = wrap.current?.offsetHeight || window.innerHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / h));
      sceneBus.scroll = p;
      if (canvasBox.current) canvasBox.current.style.opacity = String(1 - p * 0.85);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      sceneBus.hasPointer = false;
      sceneBus.scroll = 0;
    };
  }, [enabled]);

  return (
    <div ref={wrap} className="absolute inset-0 overflow-hidden">
      <StaticBackdrop fallback={ready && !reduce ? null : fallback} />
      {enabled && !reduce && (
        <div ref={canvasBox} className="absolute inset-x-0 top-32 h-[38svh] lg:inset-0 lg:top-0 lg:h-auto">
          <SceneBoundary>
            <HeroScene onReady={() => setReady(true)} mobile={mobile} animate={!reduce} active={visible && !covered} />
          </SceneBoundary>
        </div>
      )}
      {/* readability scrims: the scene never competes with the text. Side scrim only where copy and scene share the row (lg+). */}
      <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-bg/95 via-bg/75 via-[40%] to-transparent to-[66%] lg:block" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-bg/55 via-transparent via-[22%] to-transparent" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg via-bg/0 via-[28%] to-transparent" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg from-[30%] to-transparent to-[60%] lg:hidden" />
    </div>
  );
}
