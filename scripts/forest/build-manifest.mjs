// Builds docs/forest-asset-manifest.json from the local download manifests (path, bytes, sha256, md5, source).
// Usage: node build-manifest.mjs <out.json> <m.tsv> [more.tsv ...]
import fs from "node:fs";
const [out, ...tsvs] = process.argv.slice(2);
const approved = {
  A1: "fir_tree_01", A3: "island_tree_02", A6: "fir_sapling", A7: "pine_sapling_small", A8: "dead_tree_trunk_02",
  A9: "root_cluster_01", A10: "pine_roots", A11: "tree_stump_01", A12: "dry_branches_medium_01",
  B1: "fern_02", B2: "periwinkle_plant", B3: "nettle_plant", B4: "shrub_03", B5: "shrub_02", B6: "moss_01",
  B7a: "rock_moss_set_01", B7b: "rock_moss_set_02", B8: "boulder_01", B10: "grass_medium_02",
  C1: "leaves_forest_ground", C2: "forest_ground_04", C3: "clarens_night_01",
};
const files = {};
for (const t of tsvs) for (const line of fs.readFileSync(t, "utf8").split("\n").slice(1)) {
  if (!line) continue; const [path, bytes, sha256, md5, source] = line.split("\t"); const id = path.split("/")[0];
  // The TSV "source" column may carry a human note after the URL, e.g. "https://... (split into parts)". The URL and the note are kept in separate fields.
  const m = /^(\S+)\s+\((.+)\)$/.exec(source ?? "");
  (files[id] ??= []).push({ path, bytes: +bytes, sha256, md5: md5 || null, officialUrl: m ? m[1] : source, ...(m ? { officialUrlNote: m[2] } : {}) });
}
const manifest = Object.entries(approved).map(([ref, id]) => ({
  ref, id, pageUrl: `https://polyhaven.com/a/${id}`, license: "CC0 1.0 (site-wide Poly Haven statement)",
  officialLicensePageChecked: false, officialFilesChecked: false,
  localMirrorFiles: files[id] ?? [], status: files[id] ? "mirror-copy-present-unverified-against-official" : "not-downloaded",
}));
fs.writeFileSync(out, JSON.stringify({ generated: new Date().toISOString(), note: "officialLicensePageChecked/officialFilesChecked are false until verified from the official site", assets: manifest }, null, 2));
console.log(manifest.map(m => `${m.ref} ${m.id} ${m.status} files=${m.localMirrorFiles.length}`).join("\n"));
