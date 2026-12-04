import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/ui/Footer";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { ScrollProgress } from "@/components/animations/ScrollProgress";
import { CustomCursor } from "@/components/animations/CustomCursor";
import { PersonaMemory } from "@/components/persona/PersonaMemory";
import { isPersonaId, personaIds, personas } from "@/personas/registry";
import { profile } from "@/data/profile";

type Props = { children: React.ReactNode; params: Promise<{ persona: string }> };

// Only registered personas exist. Anything else is a 404, never a dynamic render.
export const dynamicParams = false;
export function generateStaticParams() {
  return personaIds.map((persona) => ({ persona }));
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { persona } = await params;
  if (!isPersonaId(persona)) return {};
  const m = personas[persona].metadata;
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: `/${persona}` },
    openGraph: { title: `${m.title} · ${profile.siteName}`, description: m.description, url: `/${persona}`, siteName: profile.siteName, type: "website" },
    twitter: { card: "summary_large_image", title: `${m.title} · ${profile.siteName}`, description: m.description },
  };
}

export async function generateViewport({ params }: Pick<Props, "params">): Promise<Viewport> {
  const { persona } = await params;
  return { themeColor: isPersonaId(persona) ? personas[persona].themeColor : "#05070d", width: "device-width", initialScale: 1 };
}

export default async function PersonaLayout({ children, params }: Props) {
  const { persona } = await params;
  if (!isPersonaId(persona)) notFound();
  const cfg = personas[persona];
  const jsonLd = { "@context": "https://schema.org", "@type": "Person", name: profile.name, url: `${profile.siteUrl}/${persona}`, jobTitle: cfg.jobTitle ?? profile.roleLine };

  return (
    <div data-persona={persona} className="min-h-svh bg-bg text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>
      <PersonaMemory id={persona} />
      <SmoothScroll />
      <ScrollProgress />
      <CustomCursor />
      <Navbar persona={cfg} />
      <main id="main" className="overflow-x-clip">{children}</main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
