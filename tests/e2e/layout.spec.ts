import { test, expect } from "@playwright/test";

const PERSONAS = ["developer", "security", "opensource"] as const;

/**
 * `scrollWidth` cannot see content that a section clips for itself (`overflow-x: clip/hidden` on the section or <main>),
 * so a column that grows wider than the screen looks like "no overflow" while text is cut off. This test measures
 * the text, links and controls themselves. Elements inside an inner clipping/scrolling container (code windows, tables)
 * are skipped because that clipping is deliberate; a clip by a direct child of <main> (the section) is NOT skipped.
 */
for (const id of PERSONAS) {
  test(`/${id}: no text, link or control is cut off by the viewport edge`, async ({ page }) => {
    await page.goto(`/${id}`);
    await page.locator("main").waitFor();
    const vw = page.viewportSize()!.width;
    const offenders = await page.evaluate((vw) => {
      const main = document.querySelector("main")!;
      const clips = (el: Element) => /(hidden|clip|auto|scroll)/.test(getComputedStyle(el).overflowX);
      const out: string[] = [];
      for (const el of main.querySelectorAll("h1,h2,h3,h4,p,a,button,li,th,td,label,input,textarea,pre")) {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (cs.visibility === "hidden" || cs.display === "none" || r.width === 0 || r.height === 0) continue;
        if (el.closest(".sr-only,[aria-hidden='true'],[hidden]")) continue;
        let skip = false;
        for (let a = el.parentElement; a && a !== main; a = a.parentElement) {
          if (a.parentElement !== main && clips(a)) { skip = true; break; } // inner container clips on purpose
        }
        if (skip) continue;
        if (r.right > vw + 1 || r.left < -1) out.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}" right=${Math.round(r.right)} left=${Math.round(r.left)}`);
      }
      return out.slice(0, 12);
    }, vw);
    expect(offenders, `viewport ${vw}px:\n${offenders.join("\n")}`).toEqual([]);
  });
}
