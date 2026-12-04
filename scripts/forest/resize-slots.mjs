// Resize textures per material slot (gltf-transform's own `resize` has no slot filter).
// Usage: node resize-slots.mjs in.glb out.glb normal=512 color=1024   (color covers baseColor + metallicRoughness)
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import sharp from "sharp";
const [inp, out, ...opts] = process.argv.slice(2);
const size = Object.fromEntries(opts.map((o) => o.split("=")));
const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(inp);
const done = new Set();
for (const m of doc.getRoot().listMaterials()) {
  const slots = [[m.getNormalTexture(), size.normal], [m.getBaseColorTexture(), size.color], [m.getMetallicRoughnessTexture(), size.color]];
  for (const [t, px] of slots) {
    if (!t || !px || done.has(t)) continue; done.add(t);
    const [w] = t.getSize() ?? [0];
    if (w <= +px) continue;
    const mime = t.getMimeType();
    let p = sharp(Buffer.from(t.getImage())).resize(+px, +px, { kernel: "lanczos3" });
    p = mime === "image/png" ? p.png() : p.jpeg({ quality: 95 });
    t.setImage(new Uint8Array(await p.toBuffer()));
  }
}
await new NodeIO().registerExtensions(ALL_EXTENSIONS).write(out, doc);
