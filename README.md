# NEXORA: one portfolio, three personas

A Next.js 16 (App Router) portfolio with three complete experiences at `/developer`, `/security` and `/opensource`, switchable without a page reload. `/` opens the persona you used last (a first-party cookie, no personal data), otherwise Developer.

| Persona | Direction | Hero |
|---|---|---|
| **Developer** | digital engineering workspace | editor/terminal stage, no WebGL |
| **Security** | cybersecurity operations centre, educational and simulated | shield/radar (lazy WebGL with a static radar fallback) |
| **Open Source** | enchanted digital forest | original layered SVG forest (no third-party assets) |

Stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Three.js/R3F (Security hero only), Framer Motion, Lenis. Requires **Node 20+** (developed and tested on Node 22).

## Run
```bash
npm ci
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```
Checks: `npm run typecheck`, `npm run lint`, `npm test` (unit + verifier mock tests), and, after a build, `npm run test:e2e` (Playwright, Chromium; needs `npx playwright install chromium` once).

**CV download:** `src/data/profile.ts` `cvUrl` (default `/cv.pdf`) shows a **Download CV** button in every persona hero; `undefined` hides it. `public/cv.pdf` is generated from your real `src/data` (nothing invented) by `npm run make:cv` (Playwright Chromium; re-run after editing content), or point `cvUrl` at any real file in `public/`.

## Put your real information in (nothing is invented)
Until you do, the site shows "Your Name" and honest empty states.

| File | Controls |
|---|---|
| `src/data/profile.ts` | name, taglines, bio, email, CV path, social links (**set the GitHub link to switch on real GitHub data**) |
| `src/data/skills.ts`, `projects.ts`, `journey.ts`, `lab.ts` | skills (honest status only), projects (`repoUrl` makes a project appear under Open Source), roadmap, security tracks/labs |
| `src/personas/<id>/config.ts` | each persona's nav, title and colours |

Copy `.env.example` to `.env.local`:
- `NEXT_PUBLIC_SITE_URL` for sitemap/robots/Open Graph.
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` to enable the contact form. Without them the API returns an honest **501**.
- `GITHUB_TOKEN` (optional, server-only, read-only public data) to enable the contribution calendar. Without it the calendar shows a labelled empty state; repositories still load from the public API.

## Honesty rules enforced in the product
Simulated panels are labelled as simulated; no certifications, experience, proficiency percentages, achievements or community involvement are invented; every data-backed section has a labelled empty/error state; the Security persona makes no network requests from its demos.

## Layout
```
src/app                 root layout, [persona] routes, sitemap, robots, api/contact
src/personas            registry + one folder per persona (config, view, hero, sections)
src/components          shared UI, navigation, switcher + transitions, contact, 3D (Security)
src/lib                 github (server-side), validation, terminal engine
tests/unit, tests/e2e   node:test and Playwright (3 viewports, WebGL on/off)
scripts/forest          optional asset tooling + the official-source verifier (see docs)
docs                    PERFORMANCE, SECURITY-AUDIT, FOREST-PRODUCTION, FOREST-VERIFIER, ASSET-LICENSES, ...
```
A fourth persona: add its id to `src/personas/ids.json`, create its config and view, and add one line each in `registry.ts` and `views.tsx`.

## Status and honest limits
See `docs/PERFORMANCE.md` (no real-device or Lighthouse numbers exist yet; the ~170 KB JS target is **not** met, it is 226 KB gzip), `docs/SECURITY-AUDIT.md` (CSP is report-only; no external pen-test), `docs/FOREST-PRODUCTION.md` (forest is illustration, not a photoreal scene). The optional Poly Haven asset pipeline has never been verified against the live API and no asset is licence-cleared; the shipped site uses none.
Before launch: add real content, run Lighthouse and a real-device pass, add an Open Graph image (`src/app/opengraph-image.png`), and configure the contact backend.
