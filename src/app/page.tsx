import { redirect } from "next/navigation";
import { defaultPersona } from "@/personas/registry";

/**
 * Fallback only. The cookie-aware redirect for "/" lives in next.config.mjs and
 * runs before this page; this covers any host that ignores config redirects.
 */
export default function Home() {
  redirect(`/${defaultPersona}`);
}
