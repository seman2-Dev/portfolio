# Performance: what was measured, and what was not

Measured with `node scripts/measure-bundles.mjs` against a production build (`npm run build`), Chromium via Playwright, on 2026-11-30.
Sizes are each response's decoded body gzipped at level 9 by the script (an estimate of transfer size, not a CDN measurement).

## First-load transfer, per persona (gzip KB)

| Persona | JS | CSS | Fonts | HTML | Total | Notes |
|---|---|---|---|---|---|---|
| Developer | 226.4 | 15.2 | 108.4 | 23.5 | 434.4 | no WebGL |
| Security | 226.4 (+243.8 lazy 3D chunk when WebGL exists = 470.2) | 15.2 | 108.4 | 35.4 | 446.4 without / 690.2 with 3D | |
| Open Source | 226.4 | 15.2 | 122.4 | 69.9 | 494.8 | all artwork is inline SVG; zero image requests |

Mobile and desktop viewports downloaded identical bytes (the Open Source artwork is the same SVG at every size).

- Before this work the shared JS was **268.7 KB**. Removing GSAP/ScrollTrigger (nothing but the smooth scroller used them) and lazy-loading Lenis brought it to **226.4 KB** (the commit message for that change says 211.2 KB; that was an earlier run that missed the lazily loaded Lenis chunk).
- **The planned persona-shell budget of about 170 KB gzip JS is NOT met** (226.4 KB). Roughly 110 to 130 KB of that is the React/Next runtime; most of the rest is Framer Motion (used by `Reveal`, the navbar and the scroll bar). Moving to `LazyMotion` was considered; the navbar uses `layoutId`, which needs the larger `domMax` feature set, so the saving was not worth the risk.
- Open Source is the heaviest document because it embeds the SVG forest (about 45 KB more HTML than Developer).

## Rendering cost of the Open Source forest (structure, not speed)

- Server-rendered inline SVG: 6 stacked `<svg>` layers, no SVG filters (the fog bands use a CSS blur), no raster images, no WebGL. A 2D canvas adds 16 (narrow viewport) to 44 fireflies, DPR capped at 1.5.
- Paused when off-screen (IntersectionObserver) or the tab is hidden; static under `prefers-reduced-motion`. Parallax runs only for fine pointers; there is no gyroscope use.
- Animations are CSS transforms/dash offsets only.

## NOT measured (do not infer)

- **No frame rates, no Lighthouse/INP/LCP/CLS figures, no real-device data.** The only WebGL available here is software rendering (SwiftShader), which says nothing about phones or GPUs. Run Lighthouse and a real-device pass on the deployed site.
- The Phase 5 triangle/draw-call numbers (desktop 517K / 44, mobile 96K / 21, software WebGL) describe a **throwaway blockout** that is not part of the production site.
- Tablet tier: unmeasured.
