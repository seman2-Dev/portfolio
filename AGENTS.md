<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Repository notes

Single-package **Next.js 16.4.5 App Router** portfolio; npm (`package-lock.json`); React 19; TypeScript `strict`; Tailwind CSS 4. No monorepo, no CI config, no Prettier. **Node 20+** (repo tested on 22; works on 24). Path alias `@/*` → `src/*`. **All commands run from repo root.**

## Commands (verified)

```bash
npm ci
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
npm run typecheck            # tsc --noEmit
npm run lint                 # eslint . (flat config, eslint-config-next@16; currently passes)
npm test                     # test:unit + forest verifier mock tests (node scripts/forest/test-verify-official.mjs)
npm run test:unit            # node --experimental-strip-types --no-warnings --test tests/unit/*.test.ts
npm run test:e2e             # Playwright; REQUIRES `npm run build` first (production server, port 3100 / E2E_PORT)
npm run make:cv              # regenerate public/cv.pdf (Download CV) from src/data via Playwright Chromium
```

- **Single unit test:** `node --experimental-strip-types --no-warnings --test tests/unit/github.test.ts`. Unit tests use `node:test` + `assert/strict`, import TS sources with explicit `.ts` extensions, no transpiler. Type stripping only: **no `@/` alias resolution at runtime** — tests import sources via relative `.ts` paths; tested modules must not use runtime `@/` imports (type-only `@/types` imports are stripped and fine).
- **Focused e2e:** `npx playwright test --project=desktop tests/e2e/headers.spec.ts` (projects: `desktop`/`tablet`/`mobile`, plus `*-webgl`; `webgl.spec.ts` runs only in `*-webgl`). `npm run test:e2e` = `scripts/e2e.mjs`, which runs `test:e2e:ui` (WebGL disabled; all but `webgl.spec`) then `test:e2e:webgl` (SwiftShader software GL, `--workers=1`, serial). `npm run test:e2e:ui` / `test:e2e:webgl` are the individual halves. **Chromium once:** `npx playwright install chromium`. Playwright `retries: 0`, `forbidOnly` under `CI`, `fullyParallel`. `webServer` starts `npm run start -- -p <port>` with `reuseExistingServer: false` — it will NOT reuse a server you left running. Unit/e2e don't need a dev server you start; e2e starts its own production server.
- **Suggested order:** `npm run typecheck` → `npm run lint` → `npm test` → `npm run build` → `npm run test:e2e`.
- **Bundle measurement:** `npm run build && node scripts/measure-bundles.mjs` (Playwright; `WEBGL=1` for software WebGL; not an npm script). See `docs/PERFORMANCE.md`.
- **Forest asset tooling** (`scripts/forest/`, build-time only, not part of the app): real verifier `node scripts/forest/verify-official.mjs` needs network to `api.polyhaven.com`/`dl.polyhaven.org`, **never verifies licences**, never writes `docs/ASSET-LICENSES.md`, manifest `docs/forest-asset-manifest.json`; `npm test` runs only its **local-mock** test (59 checks). See `docs/FOREST-VERIFIER.md`, `docs/FOREST-TOOLING.md`. Optional asset pipeline needs external `toktx`; `scripts/forest/spike-harness` is a throwaway blockout, ESLint-ignored, not application code. No shipped site asset comes from Poly Haven; forest artwork is original generated SVG (`src/personas/opensource/forest`, deterministic seeded `geometry.ts`, server/client identical, unit-tested).

## Architecture (not obvious from filenames)

- **Three personas at `/developer`, `/security`, `/opensource`**; `/` 307-redirects (never cached permanent) to last-used persona via first-party `nexora-persona` cookie, else `developer`. Single-page persona switching without reload; `PersonaMemory` sets cookie + `document.documentElement.dataset.personaMemory`.
- **`src/personas/ids.json` is the single source of truth** (`ids`, `default`, `cookie`): `PersonaId` type is derived from it; `src/personas/registry.ts` registers configs (`personas`, `personaIds`, `defaultPersona`, `PERSONA_COOKIE`, `isPersonaId`); `src/personas/views.tsx` maps id → **server-component** view; `next.config.mjs` reads the same `ids.json` for `/` redirects; `src/app/page.tsx` is a fallback redirect. Unknown `[persona]` → 404 (`dynamicParams = false`, `generateStaticParams`, `notFound()`); **all pages statically prerendered**; only `/api/contact` is dynamic (`ƒ`, `runtime = "nodejs"`).
- Each persona folder has `config.ts` (serializable `PersonaConfig`, **no components**; `themeColor` keep in sync with persona background in `globals.css`), `View`, `Hero`, `sections`. **Adding a persona:** add id to `ids.json`, create `config.ts` + view, one line in `registry.ts`, one in `views.tsx`. App shell (`Navbar`, `Footer`, `SmoothScroll`, `ScrollProgress`, `CustomCursor`, persona transitions) lives in `src/app/[persona]/layout.tsx`.
- **Contact API** `src/app/api/contact/route.ts` (POST `/api/contact`): same-origin check, JSON only, 16 KB cap, honeypot `website`, per-instance in-memory rate limit (not shared), honest **501** when `RESEND_API_KEY`+`CONTACT_TO_EMAIL`+`CONTACT_FROM_EMAIL` are unset, 502 on upstream failure, 422 shared `validateContact` (`src/lib/validation.ts`, also client-side). Sends via Resend.
- **GitHub** (`src/lib/github.ts`, server-only; never import in client; `GITHUB_TOKEN` server-only): repos forks/archived/private dropped, 8 s timeout, no redirects, defensive parsing, failure → labelled empty state, never invented data; contribution calendar needs token else `needs-token`. Username only from strict `https://github.com/<user>`. `src/lib/github-site.ts` wires it to `src/data/profile.ts`. Unset GitHub link → `unconfigured`.
- **3D only for Security hero** (`src/components/3d`, R3F/Three; `transpilePackages: ["three"]`): `next/dynamic(..., { ssr:false })`, WebGL-support check + reduced-motion gate + **static fallback preserved**; `sceneBus` event bus; `PersonaTransition` events. No WebGL on Developer; no WebGL on Open Source (original inline SVG forest). Security persona **makes no network requests from its demos**.
- **Terminal** (`src/components/terminal`, `src/lib/terminal.ts`) is a **not-a-real-shell mock**, labelled `SimulatedBadge` ("MOCK SHELL"); reads `src/data`. Security demos simulated and labelled. No honesty shortcuts.
- **Content lives in `src/data`, not components:** `profile.ts` (EDIT ME; empty fields hidden; **nothing invented** — no certifications, experience, proficiency %, achievements; `repoUrl` makes a project appear under Open Source; `showIn`; `cvUrl` (default `/cv.pdf`, `undefined` hides; `npm run make:cv` regenerates `public/cv.pdf`) → **Download CV** button in every hero; `NEXT_PUBLIC_SITE_URL` → `siteUrl`, sitemap/robots/OG `metadataBase`, fallback `http://localhost:3000`), `skills.ts`, `projects.ts`, `journey.ts`, `lab.ts`; typed by `src/types`. Every data-backed section has labelled empty/error state. `src/personas/<id>/config.ts` per-persona nav/title/colors. `src/components/ui/SimulatedBadge.tsx`. `CREDITS.md`; fonts self-hosted. `README.md` has content table; `docs/` has `PERFORMANCE`, `SECURITY-AUDIT`, `FOREST-*`, `ASSET-LICENSES`. Known limits in `docs/PERFORMANCE.md` (170 KB gzip JS goal **not met**, ~226 KB; not real-device-measured) and `docs/SECURITY-AUDIT.md` (**CSP report-only**; no external pen-test; live GitHub/Poly Haven untested; per-instance rate limit).

## Environment, styling & TS gotchas

- **Secrets:** `.env`, `.env.local` gitignored; `.gitignore` has `.env*` (tracked `.env.example` is the template); `.env.example` documents `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `GITHUB_TOKEN`. `GITHUB_TOKEN`, `RESEND_API_KEY`, `CONTACT_*` **server-only, never `NEXT_PUBLIC_`**; `NEXT_PUBLIC_*` is inlined into client bundle. Don't print or commit secrets. Contact works only with Resend trio set; GitHub calendar only with `GITHUB_TOKEN`.
- **Tailwind 4:** no `tailwind.config`; `@tailwindcss/postcss` plugin (`postcss.config.mjs`); `@import "tailwindcss"` + `@theme` tokens in `src/app/globals.css`; self-hosted `@fontsource-variable/*` fonts imported there (not `next/font`). `data-persona` attribute on root switches palettes. `CSP` is **report-only** in production (`next.config.mjs`); security headers on all routes.
- **TS:** `strict`, `noEmit`, `moduleResolution: bundler`, `isolatedModules`, `resolveJsonModule`, `allowImportingTsExtensions`, `jsx: react-jsx`, `target ES2022`, `@/*`→`src/*`. **Next 16: `params`/`searchParams` are Promises** (`await params`); async server `generateMetadata`/`generateViewport`; `dynamicParams=false`. `next-env.d.ts` generated; `tsconfig.tsbuildinfo`, `.next`, `.env*`, `test-results`, `playwright-report`, `.vercel` ignored.
- `next.config.mjs` reads `src/personas/ids.json` at config time. `next dev` rewrites only the managed `nextjs-agent-rules` block in `AGENTS.md` (keep markers; add content outside). `eslint` ignores `.next`, `node_modules`, `next-env.d.ts`, `scripts/forest/spike-harness`. `npm run lint` runs `eslint .` including `tests` and `scripts`.
