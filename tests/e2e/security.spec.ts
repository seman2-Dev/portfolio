import { test, expect, type Page } from "@playwright/test";

// WebGL-disabled projects: this exercises the real fallback path (radar centerpiece), layout, honesty states and a11y hooks.
const watch = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
};
const SECTIONS = ["home", "profile", "skills", "tracks", "labs", "research", "projects", "journey", "contact"];

test.describe("security persona", () => {
  test("renders all sections with no console errors, using the radar fallback", async ({ page }) => {
    const errors = watch(page);
    await page.goto("/security");
    for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toHaveCount(1);
    await expect(page.locator("#home h1")).toContainText("Cybersecurity enthusiast");
    await expect(page.locator("#home canvas")).toHaveCount(0);
    await expect(page.locator("#home .sec-sweep")).toHaveCount(1);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("section numbers follow the nav config and JSON-LD jobTitle is persona-aware", async ({ page }) => {
    await page.goto("/security");
    const nums = await page.evaluate(() => [...document.querySelectorAll("main section[id] h2")].map((h) => (h.parentElement?.querySelector("p.eyebrow span")?.textContent ?? "").trim()));
    expect(nums).toEqual(["01", "02", "03", "04", "05", "06", "07", "08"]);
    const title = async (p: string) => { await page.goto(p); return JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!).jobTitle; };
    expect(await title("/security")).toBe("Cybersecurity Enthusiast");
    expect(await title("/developer")).toBe("Full-Stack Developer");
    await page.goto("/developer");
    expect(await page.locator("#contact .eyebrow span").first().textContent()).toBe("07");
  });

  test("makes no unearned claims: empty ledger, nothing published, no proficiency scores", async ({ page }) => {
    await page.goto("/security");
    const ledger = page.locator("#profile");
    await expect(ledger).toContainText("None claimed");
    await expect(ledger).toContainText("None listed");
    await expect(page.locator("#research")).toContainText("Nothing published yet");
    await expect(page.locator("#research a")).toHaveCount(0);
    expect(await page.locator("#skills").innerText()).not.toMatch(/\d+\s?%/);
    await expect(page.locator("#projects a[href^='http']")).toHaveCount(0); // no repo/live URLs are configured
    await expect(page.locator("#labs")).toContainText(/simulated/i);
  });

  test("below lg the hero copy starts under the visual, never over it", async ({ page }) => {
    const vw = page.viewportSize()!.width;
    test.skip(vw >= 1024, "side-by-side layout from lg");
    await page.goto("/security");
    const m = await page.evaluate(() => {
      const radar = document.querySelector("#home .sec-sweep")!.closest("[aria-hidden]")!.getBoundingClientRect();
      const badge = document.querySelector("#home .rise")!.getBoundingClientRect();
      return { radarBottom: radar.bottom, copyTop: badge.top };
    });
    expect(m.copyTop, `copy top ${m.copyTop} vs visual bottom ${m.radarBottom}`).toBeGreaterThanOrEqual(m.radarBottom);
  });

  test("hero copy keeps AA-level contrast against the backdrop (sampled)", async ({ page }) => {
    await page.goto("/security");
    const ratio = await page.evaluate(() => {
      const lum = (c: string) => { const m = c.match(/[\d.]+/g)!.map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const p = document.querySelector("#home p.max-w-xl")!;
      const fg = lum(getComputedStyle(p).color), bg = lum(getComputedStyle(document.querySelector("[data-persona]")!).backgroundColor);
      const [a, b] = fg > bg ? [fg, bg] : [bg, fg];
      return (a + 0.05) / (b + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  test("reduced motion stops the radar sweep and keeps content complete", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = watch(page);
    await page.goto("/security");
    const anim = await page.evaluate(() => getComputedStyle(document.querySelector(".sec-sweep")!).animationName);
    expect(anim).toBe("none");
    await expect(page.locator("#home h1")).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("hero calls to action reach their sections", async ({ page }) => {
    await page.goto("/security");
    await page.getByRole("link", { name: "Explore My Projects" }).click();
    await expect(page).toHaveURL(/#projects$/);
  });
});
