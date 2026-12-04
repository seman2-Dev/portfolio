# Forest composition proposal v2 (revised after the spike; NOT implemented)

Status: proposal only. No asset is cleared (official sources unreachable from the build sandbox). Ground is a procedural stand-in. Measurements are submitted-triangle / draw-call counts from `renderer.info` in software WebGL; **no frame time or real-device performance has been measured.**

## Layers (six, unchanged) and how they are built
1. Deep background: sky gradient + fog colour; distant impostor wall.
2. Dense distant forest: **8-view impostor atlas billboards, one instanced draw call** (desktop 170, mobile 70). Source species must be varied (A1 fir, A3, A6/A7) - the spike used one tree only, which will repeat visibly.
3. Mid-ground hero trees: desktop 4 full LOD0 (28.5K tris, instanced) + 12 LOD1 (9.9K); mobile 4 LOD1 only.
4. Winding river: ribbon mesh along `rx(z)`, in-house shader, planar reflection (desktop, 512² target, excludes hero trees via layer mask), faux reflection on mobile, shoreline alpha fade.
5. Foreground: ferns with emissive-mask shader (veins/edges glow, tinted purple/pink, restrained), moss/rocks/roots from the approved list once verified.
6. Atmosphere: FogExp2, low mist sprites, god-ray shafts, fireflies/spores, soft halo sprites at fern positions (reflected by the river).

Camera: low (1.45 m), looking down the river corridor, subtle scroll-linked dolly, desktop pointer parallax; gyro off by default on mobile.

## Measured blockout v2 (initial engineering targets in brackets)
| | Desktop | Mobile |
|---|---|---|
| Triangles, main pass | 377,844 | 96,120 |
| Triangles incl. reflection pass | 517,424 [≤600K] | 96,360 [≤100K, thin headroom] |
| Draw calls incl. reflection | 44 [≤150] | 21 [≤50] |
| Asset transfer | 4.65 MB | 0.74 MB |
| + Basis transcoder (one-off, cacheable) | ~0.59 MB | ~0.59 MB |
Previous blockout: 1.54M tris / 459 calls / 6.2 MB (desktop). Counts are before frustum culling, so conservative.

## Tiers
Desktop: as above. Tablet: not re-measured; plan = mobile LODs with 512 textures, ~6 LOD1, 100 impostors, faux reflection. Mobile: no planar reflection, no point lights, no hero LOD0, 256-px LOD1 textures, 1024x512 atlas. Dynamic step-down on sustained frame-time degradation (to be implemented and tested on real Android devices for 30-60 s, including thermals).

## Fallbacks
One composite AVIF/WebP image is the initial LCP element. It stays for: WebGL unsupported, context loss, asset/KTX2/transcoder errors, reduced motion, Save-Data, slow devices. Extra transparent depth layers may load later.

## Loading sequence
1. Fallback image (LCP). 2. After idle/visible: transcoder + atlas + LOD1 + fern (~1.3 MB mobile / ~5.2 MB desktop). 3. Desktop only: hero LOD0 and reflection once the first frame is stable. 4. Fade from fallback to canvas on first rendered frame.

## Known gaps in v2 (honest)
- Ferns still read dark blue-violet; glow is subtle by design but needs real mask art and per-species variation.
- Ground is flat procedural; real `leaves_forest_ground` / `forest_ground_04` textures, moss, roots, rocks, saplings, deadwood not yet used (not downloaded from official sources).
- Impostors come from one species; lighting on impostors is a fixed tint, not relit.
- Mushrooms (D1) not downloaded or inspected; omitted from the blockout.
- River is somewhat uniformly bright in the foreground; colour needs grading.
