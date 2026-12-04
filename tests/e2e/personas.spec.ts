import { test, expect, type Page } from "@playwright/test";

const PERSONAS = ["developer", "security", "opensource"] as const;
const COOKIE = "nexora-persona";

/** Collects console errors and uncaught page errors (hydration mismatches surface here). */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  return errors;
}
const link = (page: Page, id: string) => page.locator(`nav[aria-label="Persona"] a[data-persona-link="${id}"]`);
const cookie = async (page: Page) => (await page.context().cookies()).find((c) => c.name === COOKIE)?.value;

test.describe("routing", () => {
  test("/ redirects to the default persona for first-time visitors", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/developer$/);
  });

  test("/ redirects to the remembered persona; unknown cookie values fall back", async ({ page, context, baseURL }) => {
    for (const id of ["security", "opensource"]) {
      await context.addCookies([{ name: COOKIE, value: id, url: baseURL! }]);
      await page.goto("/");
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      // The page records itself after hydration. Wait for that signal before overriding the cookie,
      // otherwise the late write would (correctly) overwrite the value this test just injected.
      await expect(page.locator("html")).toHaveAttribute("data-persona-memory", id);
    }
    await context.addCookies([{ name: COOKIE, value: "bogus", url: baseURL! }]);
    await page.goto("/");
    await expect(page).toHaveURL(/\/developer$/);
  });

  for (const id of PERSONAS) {
    test(`direct URL /${id} renders its persona`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(`/${id}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator(`[data-persona="${id}"]`)).toBeVisible();
      await expect(link(page, id)).toHaveAttribute("aria-current", "page");
      await expect(page.locator("html")).toHaveAttribute("data-persona-memory", id);
      expect(await cookie(page)).toBe(id); // direct visit is remembered too
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }

  test("unknown routes are 404 (including the removed /hero-preview)", async ({ page }) => {
    for (const path of ["/nope", "/hero-preview"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(404);
    }
  });
});

test.describe("switcher", () => {
  test("switches without a full reload, persists, and supports back/forward", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/developer");
    await page.evaluate(() => { (window as unknown as { __kept: number }).__kept = 1; });

    await link(page, "security").click();
    await expect(page).toHaveURL(/\/security$/);
    await expect(page.locator('[data-persona="security"]')).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __kept?: number }).__kept)).toBe(1); // soft navigation
    await expect(page.getByTestId("persona-transition")).toBeHidden();
    await expect.poll(() => cookie(page)).toBe("security");

    await link(page, "opensource").click();
    await expect(page).toHaveURL(/\/opensource$/);
    await expect(page.getByTestId("persona-transition")).toBeHidden();

    await page.goBack();
    await expect(page).toHaveURL(/\/security$/);
    await expect(link(page, "security")).toHaveAttribute("aria-current", "page");
    await page.goBack();
    await expect(page).toHaveURL(/\/developer$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/security$/);

    expect(errors, errors.join("\n")).toEqual([]);

    // The remembered persona survives a reload of "/". Checked after the error assertion:
    // navigating away mid-request makes Chromium report aborted fetches from the page being left.
    await page.goto("/");
    await expect(page).toHaveURL(/\/security$/);
  });

  // One test per directed pair: each is independent, so a failure names the exact transition.
  const PAIRS: [string, string][] = [["developer", "security"], ["security", "opensource"], ["opensource", "developer"], ["developer", "opensource"], ["opensource", "security"], ["security", "developer"]];
  for (const [from, to] of PAIRS) {
    test(`transition ${from} → ${to} completes and clears the overlay`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/${from}`);
      await link(page, to).click();
      await expect(page).toHaveURL(new RegExp(`/${to}$`));
      await expect(page.getByTestId("persona-transition")).toBeHidden();
      await expect(link(page, to)).toHaveAttribute("aria-current", "page");
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }

  // Runs on every project, phones included: hardware keyboards are used with phones and tablets.
  test("is keyboard operable (arrow keys move focus, Enter navigates)", async ({ page }) => {
    await page.goto("/developer");
    await link(page, "developer").focus();
    await page.keyboard.press("ArrowRight");
    await expect(link(page, "security")).toBeFocused();
    await page.keyboard.press("End");
    await expect(link(page, "opensource")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(link(page, "developer")).toBeFocused();
    await page.keyboard.press("ArrowLeft"); // wraps
    await expect(link(page, "opensource")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/opensource$/);
  });

  test("reduced motion: navigates instantly and never shows the overlay", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/developer");
    let overlayShown = false;
    await page.exposeFunction("__overlayShown", () => { overlayShown = true; });
    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="persona-transition"]') as HTMLElement;
      new MutationObserver(() => { if (el.style.display !== "none") (window as unknown as { __overlayShown: () => void }).__overlayShown(); }).observe(el, { attributes: true, attributeFilter: ["style"] });
    });
    await link(page, "security").click();
    await expect(page).toHaveURL(/\/security$/);
    expect(overlayShown).toBe(false);
  });

  test("meets touch-target size and fits the viewport", async ({ page }) => {
    await page.goto("/developer");
    const vw = page.viewportSize()!.width;
    for (const id of PERSONAS) {
      const box = await link(page, id).boundingBox();
      expect(box, id).not.toBeNull();
      expect(box!.height, `${id} height`).toBeGreaterThanOrEqual(36);
      expect(box!.x + box!.width, `${id} right edge`).toBeLessThanOrEqual(vw);
    }
    if (vw < 1024) for (const id of PERSONAS) expect((await link(page, id).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
});

test.describe("layout", () => {
  for (const id of PERSONAS) {
    test(`/${id} has no horizontal overflow`, async ({ page }) => {
      await page.goto(`/${id}`);
      await page.waitForLoadState("networkidle");
      const vw = page.viewportSize()!.width;
      const sw = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
      expect(sw, `scrollWidth ${sw} vs viewport ${vw}`).toBeLessThanOrEqual(vw);
    });
  }
});
