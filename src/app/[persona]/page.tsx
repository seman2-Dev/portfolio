import { notFound } from "next/navigation";
import { isPersonaId } from "@/personas/registry";
import { personaViews } from "@/personas/views";

export default async function PersonaPage({ params }: { params: Promise<{ persona: string }> }) {
  const { persona } = await params;
  if (!isPersonaId(persona)) notFound();
  const View = personaViews[persona];
  return <View />;
}
