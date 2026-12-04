import { expect, test } from "@playwright/test";

// Each test uses its own X-Forwarded-For so the per-IP rate limit never couples tests. No RESEND_* env is set in CI, so a valid message gets the honest 501.
const ok = { name: "Test", email: "test@example.com", message: "Hello there, this is a valid message." };
const post = (request: import("@playwright/test").APIRequestContext, ip: string, data: unknown, headers: Record<string, string> = {}) =>
  request.post("/api/contact", { data, headers: { "x-forwarded-for": ip, ...headers } });

test.describe("contact API hardening", () => {
  // API tests are viewport-independent and the rate limiter is shared server state, so they run once (desktop project only).
  test.beforeEach(({}, info) => { test.skip(info.project.name !== "desktop", "viewport-independent; runs once"); });
  test("valid message with no backend configured is an honest 501, never a fake success", async ({ request }) => {
    const r = await post(request, "10.0.0.1", ok); expect(r.status()).toBe(501); expect((await r.json()).ok).toBeUndefined();
  });
  test("validation failures are 422 with field errors", async ({ request }) => {
    const r = await post(request, "10.0.0.2", { name: "", email: "nope", message: "x" }); expect(r.status()).toBe(422); expect((await r.json()).errors).toBeTruthy();
  });
  test("honeypot is silently accepted without sending", async ({ request }) => {
    const r = await post(request, "10.0.0.3", { ...ok, website: "http://spam.example" }); expect(r.status()).toBe(200);
  });
  test("non-JSON and non-object bodies are rejected", async ({ request }) => {
    expect((await request.post("/api/contact", { data: "a=b", headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": "10.0.0.4" } })).status()).toBe(415);
    expect((await request.post("/api/contact", { data: "[1,2]", headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.5" } })).status()).toBe(400);
    expect((await request.post("/api/contact", { data: "{not json", headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.6" } })).status()).toBe(400);
  });
  test("oversized bodies are rejected with 413", async ({ request }) => {
    expect((await post(request, "10.0.0.7", { ...ok, message: "a".repeat(40_000) })).status()).toBe(413);
  });
  test("a cross-origin browser request is refused with 403; same-origin is not", async ({ request, baseURL }) => {
    expect((await post(request, "10.0.0.8", ok, { origin: "https://evil.example" })).status()).toBe(403);
    expect((await post(request, "10.0.0.9", ok, { origin: baseURL! })).status()).toBe(501);
  });
  test("the 6th request from one address in the window is rate limited (429)", async ({ request }) => {
    const codes: number[] = []; for (let i = 0; i < 6; i++) codes.push((await post(request, "10.0.1.1", ok)).status());
    expect(codes.slice(0, 5)).toEqual([501, 501, 501, 501, 501]); expect(codes[5]).toBe(429);
  });
  test("GET is not allowed", async ({ request }) => { expect((await request.get("/api/contact")).status()).toBe(405); });
});
