"use client";
import Link from "next/link";
import { useRef } from "react";
import { Code, ShieldCheck, type LucideIcon } from "lucide-react";
import { personaList } from "@/personas/registry";
import type { PersonaId } from "@/personas/types";
import { usePersonaSwitch } from "./PersonaTransition";
import { setPersonaCookie } from "@/lib/persona-cookie";
import { cn } from "@/lib/utils";

/** Filled-canopy pine: stays recognisable as a tree at 16px, where the outline-only glyph reads as a bell. */
function TreeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12 2.5 7.5 9h2.4L6 14.5h3L5 20h14l-4-5.5h3L14.1 9h2.4z" fill="currentColor" fillOpacity="0.28" />
      <path d="M12 20v2.5" />
    </svg>
  );
}
const ICONS: Partial<Record<PersonaId, LucideIcon | (({ className }: { className?: string }) => React.ReactElement)>> = { developer: Code, security: ShieldCheck, opensource: TreeIcon };

/**
 * Persistent persona switcher. Three real links, so back/forward, direct URLs,
 * middle-click and crawlers all work. A plain left-click is intercepted only to
 * play the directed transition.
 */
export function PersonaSwitcher({ active, className }: { active: PersonaId; className?: string }) {
  const { switchTo } = usePersonaSwitch();
  const list = useRef<HTMLUListElement>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const links = Array.from(list.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    const i = links.findIndex((a) => a === document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = links.length;
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + n) % n;
    links[next].focus();
  };

  return (
    <nav aria-label="Persona" className={className}>
      <ul
        ref={list}
        onKeyDown={onKeyDown}
        className="flex w-full items-stretch gap-0.5 rounded-full border border-line/70 bg-bg/60 p-1 backdrop-blur-md"
      >
        {personaList.map((p) => {
          const on = p.id === active;
          const Icon = ICONS[p.id];
          return (
            <li key={p.id} className="flex-1 lg:flex-none">
              <Link
                href={p.href}
                aria-current={on ? "page" : undefined}
                title={p.descriptor}
                data-persona-link={p.id}
                onClick={(e) => {
                  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  if (on) return;
                  switchTo(p.id);
                }}
                onAuxClick={() => setPersonaCookie(p.id)}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] transition-colors min-[400px]:px-2.5 min-[400px]:text-[10.5px] sm:text-[11px] sm:tracking-[0.08em] lg:min-h-11 lg:px-3.5 xl:min-h-9",
                  on ? "bg-accent/15 text-accent shadow-[inset_0_0_0_1px_var(--color-accent)]" : "text-mute hover:text-ink",
                )}
              >
                {Icon && <Icon className="hidden h-4 w-4 shrink-0 min-[400px]:block" aria-hidden />}
                <span data-persona-label>{p.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
