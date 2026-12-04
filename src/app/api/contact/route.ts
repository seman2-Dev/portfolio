import { NextResponse } from "next/server";
import { validateContact } from "@/lib/validation";

export const runtime = "nodejs";

// Best-effort per-instance rate limit (use a shared store such as Redis in multi-instance production).
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000, MAX = 5, MAX_KEYS = 5000, MAX_BODY = 16 * 1024;

function limited(ip: string) {
  const now = Date.now();
  // The key comes from a client-controllable header, so the table is bounded: expired entries are swept and, if still full, the oldest key is dropped.
  if (hits.size >= MAX_KEYS) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW)) hits.delete(k);
    if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value as string);
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX;
}

/** Same-origin only: a browser form on another site must not be able to post here. Non-browser clients send no Origin and are still rate limited. */
function crossOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host !== (req.headers.get("host") ?? new URL(req.url).host); } catch { return true; }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  if (crossOrigin(req)) return NextResponse.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415 });
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413 });
  // X-Forwarded-For is only trustworthy behind a proxy you control; otherwise it can be spoofed to dodge the limit.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 64) ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    const text = await req.text(); // chunked bodies have no Content-Length, so the size is enforced again after reading
    if (text.length > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413 });
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }

  // Honeypot: bots fill hidden field. Pretend success.
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true });

  const input = { name: String(body.name ?? ""), email: String(body.email ?? ""), message: String(body.message ?? "") };
  const errors = validateContact(input);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Validation failed.", errors }, { status: 422 });

  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO_EMAIL, from = process.env.CONTACT_FROM_EMAIL;
  if (!key || !to || !from) {
    return NextResponse.json(
      { error: "Contact backend is not configured on this deployment. See README → Contact form setup." },
      { status: 501 },
    );
  }

  let res: Response;
  try { res = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to: [to], reply_to: input.email.trim(),
      subject: `Portfolio message from ${input.name.trim().slice(0, 80).replace(/[\r\n]/g, " ")}`,
      html: `<p><strong>${esc(input.name)}</strong> &lt;${esc(input.email)}&gt;</p><p>${esc(input.message).replace(/\n/g, "<br>")}</p>`,
    }),
  }); } catch { return NextResponse.json({ error: "Message could not be delivered." }, { status: 502 }); }
  if (!res.ok) return NextResponse.json({ error: "Message could not be delivered." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
