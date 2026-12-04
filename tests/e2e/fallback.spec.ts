import { test, expect } from "@playwright/test";

// Default projects launch Chromium with WebGL disabled, so this verifies the real no-WebGL path.
test("without WebGL the Security hero falls back to the static backdrop and stays usable", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("/security");
  expect(await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2") || !!document.createElement("canvas").getContext("webgl"))).toBe(false);
  await expect(page.locator("#home h1")).toBeVisible();
  await expect(page.locator("#home canvas")).toHaveCount(0);
  await expect(page.locator("#home .bg-grid")).toBeVisible(); // the static CSS backdrop is the fallback
  expect(errors, errors.join("\n")).toEqual([]);
});

test("reduced motion also skips WebGL", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/security");
  await expect(page.locator("#home h1")).toBeVisible();
  await expect(page.locator("#home canvas")).toHaveCount(0);
});
