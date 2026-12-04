// Print per-primitive triangle counts and material info for a glTF/GLB.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const doc = await io.read(process.argv[2]);
let total = 0;
for (const mesh of doc.getRoot().listMeshes())
  for (const p of mesh.listPrimitives()) {
    const idx = p.getIndices();
    const t = (idx ? idx.getCount() : p.getAttribute("POSITION").getCount()) / 3;
    total += t;
    const m = p.getMaterial();
    console.log(`${m?.getName()}\t${Math.round(t)} tris\t${p.getAttribute("POSITION").getCount()} verts\talpha=${m?.getAlphaMode()}`);
  }
console.log("TOTAL tris", Math.round(total));
