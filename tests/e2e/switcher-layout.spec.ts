import { test, expect, type Page } from "@playwright/test";

// Viewport sweeps are independent of the device profile, so this file runs once (desktop project only).
const WIDTHS = [320, 360, 390, 412, 768, 820, 1024, 1280, 1440];
const IDS = ["developer", "security", "opensource"] as const;
const link = (page: Page, id: string) => page.locator(`nav[aria-label="Persona"] a[data-persona-link="${id}"]`);

test.describe("persona switcher labels are never clipped", () => {
  for (const w of WIDTHS) {
    test(`${w}px wide`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("/developer");
      const list = page.locator('nav[aria-label="Persona"] ul');
      const lr = (await list.boundingBox())!;
      expect(lr.x, "switcher left edge").toBeGreaterThanOrEqual(0);
      expect(lr.x + lr.width, `switcher right edge vs ${w}`).toBeLessThanOrEqual(w);
      for (const id of IDS) {
        const m = await link(page, id).evaluate((a) => {
          const label = a.querySelector("[data-persona-label]") as HTMLElement;
          const range = document.createRange();
          range.selectNodeContents(label);
          const text = range.getBoundingClientRect(), box = a.getBoundingClientRect();
          return { textLeft: text.left, textRight: text.right, boxLeft: box.left, boxRight: box.right, overflow: getComputedStyle(label).textOverflow, hidden: getComputedStyle(a).overflow };
        });
        expect(m.overflow, `${id} text-overflow`).not.toBe("ellipsis");
        expect(m.textLeft, `${id} text starts inside its pill`).toBeGreaterThanOrEqual(m.boxLeft);
        expect(m.textRight, `${id} text ends inside its pill (${m.textRight} > ${m.boxRight})`).toBeLessThanOrEqual(m.boxRight + 0.5);
        await expect(link(page, id).locator("[data-persona-label]")).toBeVisible();
      }
    });
  }
});

test.describe("mobile menu does not cover the persona switcher", () => {
  for (const [w, h] of [[390, 844], [820, 1180], [1100, 800]] as const) {
    test(`${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/developer");
      await page.getByRole("button", { name: "Open menu" }).click();
      const menu = page.locator("#mobile-menu");
      await expect(menu).toBeVisible();
      await expect(menu.getByRole("link").first()).toBeVisible(); // wait for the entry animation
      const sw = (await page.locator('nav[aria-label="Persona"] ul').boundingBox())!;
      const mb = (await menu.boundingBox())!;
      expect(mb.y, "menu starts below the switcher").toBeGreaterThanOrEqual(sw.y + sw.height - 0.5);
      for (const id of IDS) {
        const b = (await link(page, id).boundingBox())!;
        expect(b.height, `${id} touch target while menu is open`).toBeGreaterThanOrEqual(44);
        // The link must be the topmost element at its centre, i.e. not covered by the overlay.
        const top = await link(page, id).evaluate((a) => { const r = a.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!el && a.contains(el); });
        expect(top, `${id} is not covered`).toBe(true);
      }
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
    });
  }
});
