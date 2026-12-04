// Offline optimization step 1: per-material mesh simplification (meshopt) of a photoscanned tree.
// Usage: node optimize-tree.mjs <in.gltf> <out.glb> <trunkTris> <branchTris> <leafTris>
import { NodeIO } from "@gltf-transform/core";
import { KHRONOS_EXTENSIONS } from "@gltf-transform/extensions";
import { reorder, prune, dedup } from "@gltf-transform/functions";
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";

const [inp, out, tTrunk, tBranch, tLeaf] = process.argv.slice(2);
const LEAF_KEEP_EVERY = +(process.env.LEAF_KEEP_EVERY ?? 8); // keep 1 leaf in N, whole leaves only
const LEAF_TRIS_EACH = +(process.env.LEAF_TRIS_EACH ?? 4);   // triangles per kept leaf after per-leaf simplify
const LEAF_SCALE = +(process.env.LEAF_SCALE ?? 2.4);          // scale kept leaves about their centroid to restore coverage
const targets = { trunk: +tTrunk, branches: +tBranch, leaves: +tLeaf };
await MeshoptSimplifier.ready; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(inp);

for (const mesh of doc.getRoot().listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const name = prim.getMaterial()?.getName() ?? "";
    const kind = name.endsWith("leaves") ? "leaves" : name.endsWith("branches") ? "branches" : "trunk";
    const idxAcc = prim.getIndices();
    const pos = prim.getAttribute("POSITION");
    const idx = Uint32Array.from(idxAcc.getArray());
    const target = Math.min(idx.length, targets[kind] * 3);
    let res, err = 0;
    if (kind === "leaves") {
      res = cullLeaves(idx, pos, LEAF_KEEP_EVERY, LEAF_TRIS_EACH, LEAF_SCALE);
    } else {
      [res, err] = MeshoptSimplifier.simplify(idx, pos.getArray(), 3, target, 0.05, []);
    }
    console.log(`${kind}: ${idx.length / 3} -> ${res.length / 3} tris (err ${err.toFixed(4)})`);
    idxAcc.setArray(res);
    if (kind === "leaves") {
      const m = prim.getMaterial();
      m.setAlphaMode("MASK"); m.setAlphaCutoff(0.5); // avoids sorting artefacts of BLEND foliage
    }
  }
}
await doc.transform(prune(), dedup(), reorder({ encoder: MeshoptEncoder }));
await io.write(out, doc);

// Split the leaf primitive into connected islands (one per leaf), keep every Nth, simplify each, scale about its centroid.
function cullLeaves(idx, posAcc, keepEvery, trisEach, scale) {
  const P = posAcc.getArray();
  const n = posAcc.getCount();
  const par = new Int32Array(n).map((_, i) => i);
  const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let i = 0; i < idx.length; i += 3) { const a = find(idx[i]); par[find(idx[i + 1])] = a; par[find(idx[i + 2])] = a; }
  const groups = new Map();
  for (let i = 0; i < idx.length; i += 3) { const r = find(idx[i]); (groups.get(r) ?? groups.set(r, []).get(r)).push(i); }
  const out = [];
  let k = 0;
  for (const tris of groups.values()) {
    if (k++ % keepEvery) continue;
    const verts = [...new Set(tris.flatMap((t) => [idx[t], idx[t + 1], idx[t + 2]]))];
    const local = new Map(verts.map((v, i) => [v, i]));
    const lp = new Float32Array(verts.length * 3);
    verts.forEach((v, i) => lp.set(P.subarray(v * 3, v * 3 + 3), i * 3));
    const li = Uint32Array.from(tris.flatMap((t) => [local.get(idx[t]), local.get(idx[t + 1]), local.get(idx[t + 2])]));
    const [simp] = MeshoptSimplifier.simplify(li, lp, 3, trisEach * 3, 1.0, []);
    // centroid of the leaf, then scale its vertices in place (vertices are unique to one leaf)
    const c = [0, 0, 0];
    verts.forEach((v) => { for (let a = 0; a < 3; a++) c[a] += P[v * 3 + a] / verts.length; });
    verts.forEach((v) => { for (let a = 0; a < 3; a++) P[v * 3 + a] = c[a] + (P[v * 3 + a] - c[a]) * scale; });
    for (const l of simp) out.push(verts[l]);
  }
  posAcc.setArray(P);
  return Uint32Array.from(out);
}
