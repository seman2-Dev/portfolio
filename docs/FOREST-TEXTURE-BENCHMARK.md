# Forest texture & mesh benchmark (spike, 2026-11-29)

Subject: `island_tree_02` (A3) hero tree, 28,466 triangles after simplification. **Source files are mirror copies, NOT cleared for production** (see ASSET-LICENSES.md). Numbers are file sizes from the build pipeline; no frame times were measured (sandbox has software WebGL only).

## Hero tree variants (same geometry, meshopt-compressed)
| Variant | File | Min GPU texture memory* | Visual verdict (close-ups rendered) |
|---|---|---|---|
| KTX2: ETC1S colour/ORM 1024, UASTC normals 1024 | 4.77 MB | 8.4 MB | Reference. Crispest bark relief |
| **KTX2: colour/ORM 1024, UASTC normals 512** | **2.25 MB** | **5.2 MB** | Bark relief slightly softer; no visible artefacts at expected viewing distance. **Recommended hero** |
| KTX2: everything 512 | 1.65 MB | 2.1 MB | Colour visibly softer in close-ups. Good for tablet/mobile |
| KTX2: ETC1S normals 1024 | 2.04 MB | 6.3 MB | Blocky banding on leaf/bark normals. Rejected |
| WebP q80, 1024 | 1.35 MB | ~50 MB | Small download but decodes to RGBA8 + mips |
| AVIF q60, 1024 | 1.18 MB | ~50 MB | As WebP |
*Lower bound with mips; actual GPU format depends on the device (BC7/ASTC/ETC2).

Per-texture KTX2 breakdown (1024 reference): UASTC normals 1.27 / 0.93 / 1.24 MB (trunk/leaves/branches); ETC1S colour 198 / 70 / 204 KB; ETC1S roughness-ORM 173 / 134 / 148 KB. 512 normals: 325 / 276 / 323 KB. All KTX2 files carry 11 mip levels (verified with `scripts/forest/mips.mjs`).

**Recommendation:** KTX2 with 512² UASTC normals for the hero tree (-53% transfer, -38% GPU memory vs 1024, small visual cost). WebP/AVIF win on download size but cost ~6-10x GPU memory, which is the binding constraint on mobile, so they are used only for the static fallback image (and are a candidate for impostor atlases where sizes are equal). Not compared: perceptual metrics (SSIM) - judged by eye only.

## Other assets
| Asset | Triangles | Size |
|---|---|---|
| Tree LOD1 (desktop mid / mobile near) 512 textures | 9,855 | 1.40 MB |
| Tree LOD1 256 textures (mobile) | 9,855 | 0.49 MB |
| Fern B1 `fern_02`, desktop (1024 KTX2) | 6.2K | 0.97 MB |
| Fern mobile (512 colour / 256 normals) | 6.2K | 0.20 MB |
| 8-view impostor atlas 2048x1024, ETC1S+alpha KTX2 | 2 per tree | 149 KB (WebP 151, AVIF 115) |
| 8-view impostor atlas 1024x512, ETC1S+alpha KTX2 | 2 per tree | 62 KB (WebP 102, AVIF 62) |
Atlas GPU memory: ETC1S transcodes to a ~1 byte/px format (~2.8 MB for 2048x1024 with mips) vs 11 MB as RGBA8 from WebP/AVIF.

## Browser loading requirements (KTX2)
- `KTX2Loader` + Basis transcoder (`basis_transcoder.js` 57.5 KB + `.wasm` 527 KB, shipped inside `three`, no new dependency; self-host under `/public`, enable brotli). `detectSupport(renderer)` picks BC7 / ASTC / ETC2 / S3TC / PVRTC or falls back to uncompressed RGBA.
- `MeshoptDecoder` (also in `three/addons`) for `EXT_meshopt_compression`.
- If KTX2/transcoder/WebAssembly fails to load: catch, switch to the static composite AVIF/WebP fallback (same path as WebGL-unsupported / context loss / reduced motion / Save-Data).
- Build tooling (offline only): `toktx` 4.4.0 outside the repo (`~/nexora-tools/ktx/`), `@gltf-transform/cli`, `scripts/forest/{optimize-tree.mjs,resize-slots.mjs,compress.sh}`. No other system tools were installed in this phase.
