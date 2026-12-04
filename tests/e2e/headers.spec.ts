import { expect, test } from "@playwright/test";

test.describe("security headers", () => {
  for (const path of ["/developer", "/security", "/opensource"]) {
    test(`${path} sends the baseline headers and a report-only CSP`, async ({ request }) => {
      const r = await request.get(path); const h = r.headers();
      expect(h["x-content-type-options"]).toBe("nosniff"); expect(h["x-frame-options"]).toBe("DENY");
      expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(h["permissions-policy"]).toContain("camera=()"); expect(h["permissions-policy"]).toContain("gyroscope=()");
      expect(h["cross-origin-opener-policy"]).toBe("same-origin"); expect(h["strict-transport-security"]).toMatch(/max-age=\d+/);
      expect(h["x-powered-by"]).toBeUndefined();
      const csp = h["content-security-policy-report-only"]; expect(csp).toContain("frame-ancestors 'none'"); expect(csp).toContain("object-src 'none'"); expect(csp).toContain("connect-src 'self'");
      expect(h["content-security-policy"]).toBeUndefined(); // report-only by design
    });
  }
  test("the report-only CSP produces no violations on any persona page", async ({ page }) => {
    const v: string[] = []; page.on("console", (m) => { if (/Content Security Policy|violates the following/i.test(m.text())) v.push(m.text().slice(0, 200)); });
    for (const p of ["/developer", "/security", "/opensource"]) { await page.goto(p, { waitUntil: "networkidle" }); }
    expect(v).toEqual([]);
  });
});
