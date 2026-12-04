// // Generates public/cv.pdf from the REAL, hand-written data in src/data (nothing invented).
// // Requires Playwright Chromium (`npx playwright install chromium` once). Re-run after editing src/data.
// //   node --experimental-strip-types scripts/make-cv.mjs   (or `npm run make:cv`)
// import { chromium } from "playwright";
// import { writeFileSync } from "node:fs";
// import { fileURLToPath } from "node:url";
// import { profile } from "../src/data/profile.ts";
// import { skills } from "../src/data/skills.ts";
// import { journey } from "../src/data/journey.ts";
// import { projects } from "../src/data/projects.ts";

// const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// const skillGroups = new Map();
// for (const s of skills) {
//   const arr = skillGroups.get(s.category) ?? [];
//   arr.push(s);
//   skillGroups.set(s.category, arr);
// }

// const contactBits = [
//   profile.email ? `Email: ${profile.email}` : null,
//   profile.location ? `Location: ${profile.location}` : null,
//   ...profile.socials.filter((s) => s.href).map((s) => `${s.label}: ${s.href}`),
// ].filter(Boolean);

// const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(profile.name)} — CV</title>
// <style>
//   * { box-sizing: border-box; }
//   body { font: 11pt/1.45 -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #111; margin: 0; }
//   @page { margin: 16mm; }
//   h1 { font-size: 22pt; margin: 0 0 2px; }
//   h2 { font-size: 12pt; text-transform: uppercase; letter-spacing: .06em; border-bottom: 1px solid #999; padding-bottom: 3px; margin: 18px 0 8px; }
//   h3 { font-size: 11pt; margin: 10px 0 2px; }
//   .role { font-size: 12pt; color: #333; margin: 0 0 6px; }
//   .muted { color: #555; }
//   .contact { margin: 6px 0 0; padding: 0; list-style: none; }
//   .contact li { margin: 1px 0; }
//   ul { margin: 4px 0 8px; padding-left: 18px; }
//   li { margin: 2px 0; }
//   .item { margin: 0 0 10px; break-inside: avoid; }
//   .row { display: flex; justify-content: space-between; gap: 12px; }
//   .tags { color: #555; }
//   .status { font-size: 9pt; color: #777; }
// </style></head><body>

// <h1>${esc(profile.name)}</h1>
// <p class="role">${esc(profile.roleLine)}</p>
// <ul class="contact">${contactBits.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>

// <h2>Summary</h2>
// <p>${esc(profile.about?.lead ?? "")}</p>
// ${(profile.about?.paragraphs ?? []).map((p) => `<p>${esc(p)}</p>`).join("")}

// ${profile.identities?.length ? `<h2>Profile</h2>${profile.identities.map((i) => `<div class="item"><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p>${i.tags?.length ? `<p class="tags">${esc(i.tags.join(" · "))}</p>` : ""}</div>`).join("")}` : ""}

// ${profile.education?.length ? `<h2>Education</h2>${profile.education.map((e) => `<div class="item"><div class="row"><strong>${esc(e.program)}</strong><span class="muted">${esc(e.period ?? "")}</span></div><div class="muted">${esc(e.institution)}</div></div>`).join("")}` : ""}

// ${skillGroups.size ? `<h2>Skills</h2>${[...skillGroups.entries()].map(([cat, items]) => `<div class="item"><h3>${esc(cat)}</h3><p>${items.map((s) => esc(s.name) + (s.status ? ` <span class="status">(${esc(s.status)})</span>` : "")).join(", ")}</p></div>`).join("")}` : ""}

// ${journey.length ? `<h2>Journey</h2>${journey.map((j) => `<div class="item"><div class="row"><strong>${esc(j.title)}</strong><span class="muted">${esc([j.period, j.status].filter(Boolean).join(" · "))}</span></div>${j.description ? `<p class="muted">${esc(j.description)}</p>` : ""}${j.topics?.length ? `<p class="tags">${esc(j.topics.join(" · "))}</p>` : ""}</div>`).join("")}` : ""}

// ${projects.length ? `<h2>Projects</h2>${projects.map((p) => `<div class="item"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>${p.stack?.length ? `<p class="tags">${esc(p.stack.join(" · "))}</p>` : ""}${(p.liveUrl || p.repoUrl) ? `<p class="muted">${[p.liveUrl ? `Live: ${esc(p.liveUrl)}` : "", p.repoUrl ? `Repo: ${esc(p.repoUrl)}` : ""].filter(Boolean).join(" · ")}</p>` : ""}</div>`).join("")}` : ""}

// </body></html>`;

// const out = fileURLToPath(new URL("../public/cv.pdf", import.meta.url));
// const browser = await chromium.launch();
// try {
//   const page = await browser.newPage();
//   await page.setContent(html, { waitUntil: "load" });
//   const pdf = await page.pdf({ format: "A4", printBackground: true, margin: { top: "16mm", bottom: "16mm", left: "16mm", right: "16mm" } });
//   writeFileSync(out, pdf);
//   console.log(`wrote ${out} (${pdf.length} bytes)`);
// } finally {
//   await browser.close();
// }
