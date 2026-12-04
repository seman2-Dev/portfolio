# Forest asset licences (Phase 5 spike)

> **The shipped site uses none of the assets below.** The production forest is original, code-generated artwork (see `docs/FOREST-PRODUCTION.md`). This file tracks the *optional* future asset-based scene only.

**Status: NOT yet cleared for production (re-checked 2026-11-29: api.polyhaven.com still unreachable from the build sandbox; no asset is marked cleared).** The sandbox that built this blocks polyhaven.com, api.polyhaven.com, dl.polyhaven.org and ambientcg.com (egress proxy 403), so the required re-check of each asset's original page and the download from official sources could not be done here. Existing local copies came from a GitHub mirror and are **not** to be used as final production assets.

To clear them: on a machine that can reach Poly Haven, run `node scripts/forest/verify-official.mjs` (compares the mirror files' MD5/size with the official API; never run against the live API, so treat its first run as a test; see docs/FOREST-VERIFIER.md) and confirm each page below shows CC0.

Poly Haven states all assets are CC0 (https://polyhaven.com/license). CC0 requires no attribution; credit is optional and planned in the site credits.

| Ref | Asset ID | Official page | Licence | Licence verification state | File state |
|---|---|---|---|---|---|
| A1 | `fir_tree_01` | https://polyhaven.com/a/fir_tree_01 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| A3 | `island_tree_02` | https://polyhaven.com/a/island_tree_02 | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | mirror-copy-present-unverified-against-official |
| A6 | `fir_sapling` | https://polyhaven.com/a/fir_sapling | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | mirror-copy-present-unverified-against-official |
| A7 | `pine_sapling_small` | https://polyhaven.com/a/pine_sapling_small | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | mirror-copy-present-unverified-against-official |
| A8 | `dead_tree_trunk_02` | https://polyhaven.com/a/dead_tree_trunk_02 | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | mirror-copy-present-unverified-against-official |
| A9 | `root_cluster_01` | https://polyhaven.com/a/root_cluster_01 | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | mirror-copy-present-unverified-against-official |
| A10 | `pine_roots` | https://polyhaven.com/a/pine_roots | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| A11 | `tree_stump_01` | https://polyhaven.com/a/tree_stump_01 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| A12 | `dry_branches_medium_01` | https://polyhaven.com/a/dry_branches_medium_01 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B1 | `fern_02` | https://polyhaven.com/a/fern_02 | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | mirror-copy-present-unverified-against-official |
| B2 | `periwinkle_plant` | https://polyhaven.com/a/periwinkle_plant | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B3 | `nettle_plant` | https://polyhaven.com/a/nettle_plant | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B4 | `shrub_03` | https://polyhaven.com/a/shrub_03 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B5 | `shrub_02` | https://polyhaven.com/a/shrub_02 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B6 | `moss_01` | https://polyhaven.com/a/moss_01 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B7a | `rock_moss_set_01` | https://polyhaven.com/a/rock_moss_set_01 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B7b | `rock_moss_set_02` | https://polyhaven.com/a/rock_moss_set_02 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B8 | `boulder_01` | https://polyhaven.com/a/boulder_01 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| B10 | `grass_medium_02` | https://polyhaven.com/a/grass_medium_02 | CC0 1.0 | NOT individually read; relies on site-wide Poly Haven CC0 statement | mirror-copy-present-unverified-against-official |
| C1 | `leaves_forest_ground` | https://polyhaven.com/a/leaves_forest_ground | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | not-downloaded |
| C2 | `forest_ground_04` | https://polyhaven.com/a/forest_ground_04 | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | not-downloaded |
| C3 | `clarens_night_01` | https://polyhaven.com/a/clarens_night_01 | CC0 1.0 | official page read in Phase 5 research (CC0 shown) | not-downloaded |

Not yet decided/obtained: D1 AssetQuest Low Poly Mushroom Kit (OpenGameArt, CC0 per its page; conditional approval, package not yet downloaded or inspected).
Build tool licences: KTX-Software toktx is Apache-2.0 (see FOREST-TOOLING.md); glTF-Transform is MIT.

## Verification procedure (when official sources are reachable)
1. `node scripts/forest/verify-official.mjs --download <dir> --only <refs>` (details and safety rules: docs/FOREST-VERIFIER.md): checks each official file's MD5/size via the API, downloads from the official URL, records local SHA-256 in `docs/forest-official-verification.json`. Its statuses never include licence verification.
2. A human reads each asset page and https://polyhaven.com/license (the API has no licence field), then updates the table above per asset. Only then may an asset be marked cleared.
3. Mirror files are never used as production assets.
