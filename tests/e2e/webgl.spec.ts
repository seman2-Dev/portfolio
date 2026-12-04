import { test, expect, type Page } from "@playwright/test";

// Runs only in the serial *-webgl projects (software WebGL via SwiftShader). Frame rates here say nothing about real GPUs.
const watch = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
};

test("security hero mounts a WebGL canvas without errors", async ({ page }) => {
  const errors = watch(page);
  await page.goto("/security");
  await expect(page.locator("#home canvas")).toBeVisible({ timeout: 30_000 });
  expect(errors, errors.join("\n")).toEqual([]);
});

test("with the WebGL canvas mounted there is no horizontal overflow", async ({ page }) => {
  await page.goto("/security");
  await expect(page.locator("#home canvas")).toBeVisible({ timeout: 30_000 });
  const vw = page.viewportSize()!.width;
  const m = await page.evaluate(() => ({
    sw: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    canvasRight: Math.ceil(document.querySelector("#home canvas")!.getBoundingClientRect().right),
  }));
  expect(m.sw, `scrollWidth ${m.sw} vs viewport ${vw}`).toBeLessThanOrEqual(vw);
  expect(m.canvasRight, "canvas stays inside the viewport").toBeLessThanOrEqual(vw);
});

test("transition away from the WebGL scene pauses it and completes", async ({ page }) => {
  await page.goto("/security");
  await expect(page.locator("#home canvas")).toBeVisible({ timeout: 30_000 });
  await page.locator('a[data-persona-link="opensource"]').click({ timeout: 30_000 });
  await expect(page).toHaveURL(/\/opensource$/, { timeout: 40_000 });
  await expect(page.getByTestId("persona-transition")).toBeHidden({ timeout: 20_000 });
});

test("once the scene paints, the static radar is removed; below lg the canvas stays above the copy", async ({ page }) => {
  await page.goto("/security");
  await expect(page.locator("#home canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#home .sec-sweep")).toHaveCount(0, { timeout: 30_000 });
  const vw = page.viewportSize()!.width;
  if (vw < 1024) {
    const m = await page.evaluate(() => ({ canvasBottom: document.querySelector("#home canvas")!.getBoundingClientRect().bottom, copyTop: document.querySelector("#home .rise")!.getBoundingClientRect().top }));
    expect(m.copyTop, `copy ${m.copyTop} vs canvas ${m.canvasBottom}`).toBeGreaterThanOrEqual(m.canvasBottom);
  }
});
