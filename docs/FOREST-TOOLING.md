# Forest asset tooling (build-time only)

| Item | Value |
|---|---|
| `toktx` | KTX-Software **v4.4.0**, Linux x86_64 (Khronos, Apache-2.0) |
| Source | https://github.com/KhronosGroup/KTX-Software/releases (v4.4.0 `KTX-Software-4.4.0-Linux-x86_64.tar.bz2`) |
| SHA-256 of the archive used | `942f7dd615a9330f54544dc4857a44a91c85d461376b11ec43065c8f49b1e048` (computed locally; compare with the release page before relying on it) |
| Install method | Extracted to `~/nexora-tools/ktx/` **outside the repo**; put `…/bin` on `PATH`. Not in `package.json`, not shipped. |
| `@gltf-transform/cli` | ^4.5.1 (devDependency, approved) – drives ETC1S / UASTC / meshopt |
| Runtime additions | none. `KTX2Loader`, `MeshoptDecoder` and the Basis transcoder ship inside `three`. |

Pipeline (`scripts/forest/`): `optimize-tree.mjs` (per-material simplification) → `compress.sh` (ETC1S colour + ORM, UASTC normals, meshopt, mipmaps).
