// Print KTX2 mip level counts per texture in a GLB. Usage: node mips.mjs file.glb
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import { read } from "ktx-parse";
await MeshoptDecoder.ready;
const d = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder }).read(process.argv[2]);
for (const t of d.getRoot().listTextures()) { const k = read(t.getImage()); console.log(t.getName().slice(-28), k.levels.length, "levels", k.pixelWidth + "x" + k.pixelHeight); }
