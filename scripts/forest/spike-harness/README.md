Throwaway Playwright + three.js harness used for the Phase 5 spike (not part of the site, not shipped, not an implementation).
Serve a folder that contains symlinks `three` -> node_modules/three and `spike` -> the folder with the .glb/.ktx2 outputs
(`python3 -m http.server 8767`), then run e.g. `node shot4.js desktop 1600 900 out.png`. Paths inside the scripts are sandbox-specific.
Ground albedo here is a procedural STAND-IN; no unverified asset is production-ready.
