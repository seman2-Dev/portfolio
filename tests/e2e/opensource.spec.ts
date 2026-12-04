import { expect, test } from "@playwright/test";

const SECTIONS = ["forest", "grove", "river", "ecosystem", "projects", "tools", "rings", "contact"] as const;

test.describe("Open Source persona", () => {
  test("renders every section with a heading, plus the forest artwork", async ({ page }) => {
    await page.goto("/opensource");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("[data-forest-art]")).toBeAttached();
    for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toBeAttached();
    for (const id of SECTIONS.filter((s) => s !== "contact")) await expect(page.locator(`#${id}-title`)).toBeAttached();
  });

  test("with no GitHub profile configured, the data sections are honest labelled empty states", async ({ page }) => {
    await page.goto("/opensource");
    const grove = page.locator("section#grove"), river = page.locator("section#river");
    await expect(grove.getByRole("status")).toContainText("No GitHub profile is connected");
    await expect(river.getByRole("status")).toContainText("No GitHub profile is connected");
    // no invented repositories, trees or contribution numbers
    await expect(grove.locator("svg[role=img]")).toHaveCount(0);
    await expect(river.locator("svg[role=img]")).toHaveCount(0);
    await expect(page.locator("section#ecosystem")).toContainText("Nothing listed yet");
    await expect(page.locator("section#projects")).toContainText("No public repositories are listed yet");
  });

  test("tools network and growth rings expose the same data as accessible text", async ({ page }) => {
    await page.goto("/opensource");
    await expect(page.locator("section#tools svg[role=img]")).toHaveAttribute("aria-label", /Network of \d+ technologies/);
    await expect(page.locator("section#tools dl dt")).not.toHaveCount(0);
    await expect(page.locator("section#rings svg[role=img]")).toHaveAttribute("aria-label", /growth rings/);
    await expect(page.locator("section#rings ol li")).not.toHaveCount(0);
  });

  test("makes no third-party requests and has no horizontal overflow", async ({ page, baseURL }) => {
    const hosts = new Set<string>(); page.on("request", (r) => { const u = new URL(r.url()); if (u.protocol.startsWith("http")) hosts.add(u.host); });
    await page.goto("/opensource", { waitUntil: "networkidle" });
    expect([...hosts]).toEqual([new URL(baseURL!).host]);
    const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(sw).toBeLessThanOrEqual(cw);
  });

  test("nav links scroll to their sections", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1280, "below xl the section links live in the menu; covered by personas.spec");
    await page.goto("/opensource");
    await page.getByRole("link", { name: "Rings", exact: true }).first().click();
    await expect(page).toHaveURL(/#rings$/);
  });

  test("reduced motion: nothing animates and parallax variables are never written", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage();
    await page.goto(`${baseURL}/opensource`); await page.mouse.move(200, 200); await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const el = document.querySelector("[data-forest-stage]") as HTMLElement; const flow = document.querySelector(".forest-art .flow"); return { px: el.style.getPropertyValue("--px"), anim: flow ? getComputedStyle(flow).animationName : "none" }; });
    expect(r.px).toBe(""); expect(r.anim).toBe("none"); await ctx.close();
  });

  test("the artwork is decorative: hidden from assistive tech", async ({ page }) => {
    await page.goto("/opensource");
    await expect(page.locator("[data-forest-art] svg.fl").first()).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator("[data-forest-stage] canvas")).toHaveAttribute("aria-hidden", "true");
  });
});
