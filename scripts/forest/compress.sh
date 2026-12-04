#!/bin/bash
# Offline step 2. Usage: compress.sh in.glb out.glb
# Env: MODE=ktx2|webp|avif (default ktx2)  NORMAL_SIZE=<px>  COLOR_SIZE=<px>  ETC1S_Q  UASTC_RDO  NORMAL_CODEC=uastc|etc1s
# ktx2: ETC1S colour + roughness/ORM, UASTC normals, mipmaps, then meshopt.  Requires toktx on PATH (docs/FOREST-TOOLING.md).
set -euo pipefail
IN=$1; OUT=$2; T=$(mktemp -d); G="npx gltf-transform"; MODE=${MODE:-ktx2}
cp "$IN" "$T/s.glb"
if [ -n "${NORMAL_SIZE:-}${COLOR_SIZE:-}" ]; then
  node "$(dirname "$0")/resize-slots.mjs" "$T/s.glb" "$T/r.glb" ${NORMAL_SIZE:+normal=$NORMAL_SIZE} ${COLOR_SIZE:+color=$COLOR_SIZE}; mv "$T/r.glb" "$T/s.glb"
fi
case "$MODE" in
  ktx2)
    $G etc1s "$T/s.glb" "$T/a.glb" --slots "{baseColorTexture,metallicRoughnessTexture}" --quality "${ETC1S_Q:-160}" >/dev/null
    if [ "${NORMAL_CODEC:-uastc}" = etc1s ]; then $G etc1s "$T/a.glb" "$T/b.glb" --slots normalTexture --quality 200 >/dev/null
    else $G uastc "$T/a.glb" "$T/b.glb" --slots normalTexture --level 2 --rdo "${UASTC_RDO:-1}" --zstd 18 >/dev/null; fi ;;
  webp) $G webp "$T/s.glb" "$T/b.glb" --quality "${WEBP_Q:-80}" >/dev/null ;;
  avif) $G avif "$T/s.glb" "$T/b.glb" --quality "${AVIF_Q:-60}" --effort 40 >/dev/null ;;
esac
$G meshopt "$T/b.glb" "$OUT" --level high >/dev/null
rm -rf "$T"
