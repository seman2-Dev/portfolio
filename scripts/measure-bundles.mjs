// Measures what each persona route actually downloads on first load (production build required: `npm run build`).
// Sizes are the DECODED body gzipped at level 9 by this script (an estimate of transfer size, not a CDN measurement).
// No timing is reported: software rendering in a sandbox says nothing about real-device performance.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import zlib from "node:zlib";

const PORT = 3190, base = `http://localhost:${PORT}`;
const srv = spawn("npx", ["next", "start", "-p", String(PORT)], { stdio: "ignore" });
const up = async () => { for (let i = 0; i < 60; i++) { try { if ((await fetch(`${base}/developer`)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); } throw new Error("server did not start"); };
const kb = (n) => (n / 1024).toFixed(1);
try {
  await up();
  const browser = await chromium.launch({ args: process.env.WEBGL ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : ["--disable-3d-apis"] });
  const rows = [];
  for (const [label, vp, mobile] of [["desktop", { width: 1440, height: 900 }, false], ["mobile", { width: 390, height: 844 }, true]]) {
    for (const persona of ["developer", "security", "opensource"]) {
      const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile }); const page = await ctx.newPage();
      const by = { js: 0, css: 0, font: 0, img: 0, doc: 0, other: 0 }, n = { js: 0 }; const pend = [];
      page.on("response", (r) => pend.push((async () => { try { const b = await r.body(); const g = zlib.gzipSync(b, { level: 9 }).length; const t = r.request().resourceType(); const k = t === "script" ? "js" : t === "stylesheet" ? "css" : t === "font" ? "font" : t === "image" ? "img" : t === "document" ? "doc" : "other"; by[k] += g; if (k === "js") n.js++; } catch {} })()));
      await page.goto(`${base}/${persona}`, { waitUntil: "networkidle" }); await page.waitForTimeout(800); await Promise.all(pend);
      rows.push({ viewport: label, persona, jsKB: kb(by.js), jsFiles: n.js, cssKB: kb(by.css), fontKB: kb(by.font), imgKB: kb(by.img), docKB: kb(by.doc), totalKB: kb(Object.values(by).reduce((a, b) => a + b, 0)) });
      await ctx.close();
    }
  }
  await browser.close();
  console.log(`mode: ${process.env.WEBGL ? "software WebGL enabled" : "WebGL disabled"}`);
  console.table(rows);
} finally { srv.kill(); }
