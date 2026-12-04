# The production forest (Open Source persona)

## What ships

A fully **in-house** layered illustration. It uses **no Poly Haven, ambientCG or other third-party asset files**, so there is no asset licence to clear for it. Everything is generated from seeded code in `src/personas/opensource/forest/`:

| Piece | File | Notes |
|---|---|---|
| Geometry (firs, trunks, ferns, mushrooms, river) | `forest/geometry.ts` | pure, deterministic, unit-tested (finite, closed, in-bounds) |
| Layered SVG artwork | `forest/ForestArt.tsx` | server-rendered: first paint, no-JS, no-WebGL and reduced-motion experience |
| Fireflies / spores | `forest/Fireflies.tsx` | 2D canvas, pauses off-screen and on hidden tabs |
| Parallax | `forest/ForestStage.tsx` | pointer + slow scroll drift via two CSS variables; off under reduced motion; gyro not used |
| Styling | `globals.css` (Open Source block) | fog drift, river flow, vignette, reduced-motion overrides |

Composition (back to front): sky + stars + moon, far trees, fog, mid trees, turquoise river with flow lines and glowing banks, fog, bank (reeds, ferns, purple/magenta flowers, glowing orange mushrooms), foreground trunks with hanging moss, vignette, fireflies. The brief's layers are covered with in-house means: reflective river (gradient + animated flow lines, not a true planar reflection), luminous edges, layered fog, floating spores, slow parallax.

Mobile: same artwork scaled; the copy sits **under** the artwork below `lg` (never over the scene); fewer particles.

## What was deliberately NOT shipped

The photoscan-based WebGL forest from the Phase 5 spike (KTX2 textures, impostors, instanced trees). Reasons: no asset could be licence-verified from official sources (the build sandbox cannot reach Poly Haven, so `scripts/forest/verify-official.mjs` has **never run against the live API**), and approved rules forbid mirror files in production. The spike tooling (`scripts/forest/*`, `docs/FOREST-*.md`, `docs/forest-asset-manifest.json`) is kept as an optional future path.

## Adding official assets later (if you choose)

1. Run `node scripts/forest/verify-official.mjs --only A1 --out ~/a1-report.json` on a machine that can reach Poly Haven (metadata only; see `docs/FOREST-VERIFIER.md`), review the report, then widen to the other assets.
2. Read each asset's official page by hand and record CC0 in `docs/ASSET-LICENSES.md`. Licence verification is never automated.
3. Download from official hosts only, verify SHA-256, then run the optimisation pipeline in `docs/FOREST-TOOLING.md` and `docs/FOREST-TEXTURE-BENCHMARK.md`.
4. Integrating them would be a new, separately reviewed change; the SVG forest remains the fallback.

## Limits

- It is illustration, not a physically rendered scene: there is no real depth, true reflection or lighting.
- Animation smoothness on real devices is unmeasured (see `docs/PERFORMANCE.md`).
