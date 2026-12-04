import { test, expect, type Page } from "@playwright/test";

// Runs in the WebGL-disabled projects (the Developer persona uses no WebGL by design).
const watch = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
};

test.describe("developer persona", () => {
  test("renders every section with no console errors and no canvas", async ({ page }) => {
    const errors = watch(page);
    await page.goto("/developer");
    for (const id of ["home", "about", "skills", "projects", "workspace", "journey", "github", "contact"]) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    await expect(page.locator("main canvas")).toHaveCount(0); // the only page-level <canvas> is the 2D persona-transition overlay, outside <main>
    await expect(page.locator("#home h1")).toContainText("Full-Stack Developer");
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("GitHub section shows an honest empty state, not invented activity", async ({ page }) => {
    await page.goto("/developer");
    const s = page.locator("section#github");
    await expect(s).toContainText(/not connected/i);
    await expect(s.getByRole("link", { name: /View GitHub profile/ })).toHaveCount(0);
  });

  test("skills layer filter updates rows and aria-pressed", async ({ page }) => {
    await page.goto("/developer");
    const rows = page.getByTestId("skills-rows").locator("tr");
    const all = await rows.count();
    expect(all).toBeGreaterThan(3);
    const group = page.getByRole("group", { name: "Filter technologies by layer" });
    const btn = group.getByRole("button", { name: /^Backend/ });
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    expect(await rows.count()).toBeLessThan(all);
    await group.getByRole("button", { name: /^All/ }).click();
    expect(await rows.count()).toBe(all);
  });

  test("projects master-detail works with mouse and arrow keys", async ({ page }) => {
    await page.goto("/developer");
    const tabs = page.getByRole("tablist", { name: "Projects" }).getByRole("tab");
    const n = await tabs.count();
    expect(n).toBeGreaterThan(1);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    const detail = page.getByTestId("project-detail");
    const first = await detail.textContent();
    await tabs.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(1)).toBeFocused();
    expect(await detail.textContent()).not.toBe(first);
    await page.keyboard.press("End");
    await expect(tabs.nth(n - 1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
  });

  test("journey rows expand and collapse", async ({ page }) => {
    await page.goto("/developer");
    const b = page.getByRole("list", { name: "Learning roadmap" }).getByRole("button").first();
    await expect(b).toHaveAttribute("aria-expanded", "false");
    await b.click();
    await expect(b).toHaveAttribute("aria-expanded", "true");
    await b.press("Enter");
    await expect(b).toHaveAttribute("aria-expanded", "false");
  });

  test("hero code tabs support arrow-key navigation", async ({ page }) => {
    await page.goto("/developer");
    const tabs = page.getByRole("tablist", { name: "Example files from this repository" }).getByRole("tab");
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  });

  test("reduced motion: content is complete and no animation runs", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = watch(page);
    await page.goto("/developer");
    await expect(page.locator("#hero-panel")).toBeVisible();
    const anim = await page.evaluate(() =>
      [...document.querySelectorAll("#home *")].filter((e) => { const c = getComputedStyle(e); return c.animationName !== "none" && parseFloat(c.animationDuration) > 0.01 && c.animationIterationCount === "infinite"; }).length);
    expect(anim).toBe(0);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("nav anchors scroll to their sections", async ({ page }) => {
    await page.goto("/developer");
    const nav = page.getByRole("banner").getByRole("link", { name: /projects/i }).first();
    test.skip(!(await nav.isVisible()), "desktop nav hidden below xl; mobile menu covered in switcher-layout");
    await nav.click();
    await expect(page).toHaveURL(/#projects$/);
  });
});
