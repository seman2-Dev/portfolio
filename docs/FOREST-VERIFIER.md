# Forest asset verifier (`scripts/forest/verify-official.mjs`)

Checks the approved forest assets against Poly Haven's **official** API and optionally downloads and hashes the official files. **It has never been run against the live API** (the build sandbox cannot reach it); its logic is covered only by local mock-server tests (`scripts/forest/test-verify-official.mjs`, 59 checks, numbered automatically and sequentially). Expect the first live run to be a test of the script itself.

## Usage
```
node scripts/forest/verify-official.mjs                                  # metadata only, no downloads
node scripts/forest/verify-official.mjs --download DIR --only A3,B1      # download selected assets
node scripts/forest/verify-official.mjs --download DIR --all             # about 1.4 GB
flags: --overwrite  --allow-redirects  --out FILE
```
Exit codes: `0` no problems, `1` at least one verification problem, `2` usage / manifest / path-safety error (raised before any network request) **or a failure to write the report**.

## What is verified (five separate statuses, never merged)
Per asset the report keeps these apart; none implies another:
1. **API metadata** (`apiMetadata`): `/info/<id>` has a string `name`; every object in `/files/<id>` that carries `url` or `md5` has an approved-host https `url`, a 32-hex `md5`, and, if present, a **positive integer** `size`. A record whose `url` is not https on an approved host is a failure for that asset (fail-closed, not ignored). Malformed records, an empty response, and **conflicting duplicate official records** (same URL, different MD5/size) are failures. An identical duplicate is a warning. A **missing size is a warning** (integrity is then MD5-only and the report says so); an **invalid size** (0, negative, fractional, string) is a failure.
2. **Official URL validation** (`officialUrls`): each manifest file must match an official API record by **exact URL**, and the URL must be https on `dl.polyhaven.org` with no credentials.
3. **Download integrity** (`downloadIntegrity`, only with `--download`): final MD5 and size equal the official values. A mismatch discards the file.
4. **SHA-256** (`sha256`): calculated locally for downloaded or already-present verified files and recorded. It is a local fingerprint, not an official checksum (the API provides MD5).
5. **Licence** (`licenseVerification`): always `not-verified`, method `manual`. The API has no licence field. A person must read each asset page and https://polyhaven.com/license and update `docs/ASSET-LICENSES.md`. The report has no field that means "asset verified" or "cleared".

## What is NOT verified
Licence and attribution terms; that the mirror-only split parts (`*-partN.*`) are byte-identical to pieces of the official file (their own MD5s are never compared: no official per-part value exists; the **official whole file is verified instead**, see below); anything for C1–C3 (ground textures, HDRI), which have no reference files in the manifest yet (their official records are listed, nothing is compared or downloaded); that the API response shape matches this script's assumptions; model contents or visual quality.

## Manifest validation (before any request)
`docs/forest-asset-manifest.json` must be an object with a non-empty `assets` array. Each asset needs a unique `ref` (`A1`, `B7a` style) and unique `id` (`[a-z0-9_]`, up to 64). Each file path must be `<id>/<resolution>/<file…>` made only of safe segments (`[A-Za-z0-9][A-Za-z0-9._-]*`: no `..`, no leading dot, no absolute paths, backslashes, NUL, spaces or more than 8 levels), `bytes` must be a positive integer, hashes must be valid hex, `officialUrl` must be a **bare** approved https URL (whitespace or control characters are rejected: human notes such as "split into parts" go in the optional `officialUrlNote` string field, at most 200 characters),  and official URLs must be unique, with two narrow exceptions, both **only within the same asset and at the same destination**: (a) two **non-split** entries with identical MD5 and size (one `.bin` shared by the 1k and 2k glTF); (b) two or more **split parts** (`x-part1.ext`, `x-part2.ext`, …) which all map to the single whole file `x.ext`. Anything else is a manifest error (exit 2): the same URL in two different assets, a split part sharing a URL with a non-split file, or identical URLs with different MD5/size. Two files may not map to the same destination with different official URLs.

**Split files.** A manifest entry named `x-partN.ext` is a mirror-only piece (the mirror host split a large file). The official site serves one whole file, so the first part acts as the representative: the **official whole-file record is checked against the API and, with `--download`, downloaded and verified (MD5 and size) to `x.ext`** (no `-partN` name is ever created). The other parts are marked `shared`; the part MD5s are not compared. Each official URL is therefore verified exactly once, and a shared entry never weakens verification, because validation only lets an entry share a URL when it provably describes the same official file. SHA-256 is "calculated-for-all" when every verified (`matched`) official file was hashed. `--only` must name existing refs; unknown or empty items are rejected. Unknown CLI arguments are rejected. All of this exits `2` with nothing fetched.

## Redirect policy
Redirects are **rejected** (HTTP 3xx is an error), for the API and for downloads. `--allow-redirects` permits up to 3 redirects on **file downloads only**, and **every hop** is validated (https, approved host, no credentials) **before** it is requested, so an unapproved host is never contacted; the final response URL is checked too and the final URL and hop count are recorded. Redirects on API calls are always rejected.

## Filesystem safety
- `--download DIR` is resolved with symlinks followed and must lie **outside the repository** (compared by real path); a symlinked `DIR` that resolves into the repo is refused.
- Every destination is built from validated segments under the real download directory. Each existing component is `lstat`-checked: a symlink or non-directory anywhere in the path aborts that file. Directories are created only after validation.
- A destination that is a symlink or not a regular file is never written, even with `--overwrite`.
- Downloads are written to `<dest>.part` created **exclusively** (`wx`, which also refuses a symlink) and renamed only after MD5/size pass; failed or aborted files delete only their own `.part`. A body larger than the official size aborts the download; without an official size a hard 2 GiB cap applies (not covered by a test). `Content-Length` is compared with the official size only when the response has no `Content-Encoding` (a gzip/br response legitimately has a smaller encoded length; the decoded byte count and MD5 are still checked). A failed download deletes `.part` **only if this run created it** (confirmed on the stream's exclusive open); a file planted by someone else is left in place.
- Repository containment is checked twice: lexically on real paths **and** by inode ancestry (the repo root's device/inode is compared with every existing ancestor of the target), so a case-insensitive filesystem, bind mount or alias path cannot make the repo look like a different directory. Inode ancestry has not been tested on a case-insensitive filesystem or on Windows (Windows is not a supported platform for this script).
- **What the exclusive create (`wx`) protects against.** Between the script's `lstat` check that `<dest>.part` does not exist and the actual `open` there is the whole awaited network request (up to 15 minutes). Another local process could create `<dest>.part` as a symlink (to be written through) or a regular file (to be clobbered or deleted by our cleanup) in that window. `wx` makes `open` fail atomically with `EEXIST` for either, and the `created` flag stops the cleanup from deleting a file we did not create. This **is** covered by two deterministic tests: the mock server plants the symlink / regular file during the request, before it responds; mutation checks confirm the tests fail if `wx` becomes `w` or the `created` check is removed.
- Residual risk: the other checks (`lstat` of directories, rename) are still check-then-use, so a local attacker who can modify `DIR` while the script runs and swaps a directory for a symlink after the check could still redirect the rename/open. Use a private directory. Empty directories can be left behind after a failed download.

## Existing-file behaviour
| Situation | Result |
|---|---|
| Destination exists, MD5/size match | left alone, reported `existing-verified`, SHA-256 recorded |
| Destination exists, fails verification | untouched, reported as failure; replaced only with `--overwrite` |
| Destination is a symlink / not a regular file | untouched, failure, even with `--overwrite` |
| Stale `<dest>.part` exists | refused, untouched; with `--overwrite` a regular stale file is removed and the download proceeds |
| `.part` is a symlink / not a regular file | never followed or removed, failure, even with `--overwrite` |

## Report generation
One JSON report (schema 2). Default path: `docs/forest-official-verification.json`. `--out` is allowed only if the real parent directory exists, the name ends in `.json`, the target is not a symlink or directory, and it is **outside the repository** (inside it only the default path is allowed). It is written to a uniquely named temp file next to the target (exclusive create) and atomically renamed; the temp file is removed on failure. An existing regular report file is replaced. The report is written with a single `writeFileSync`, so a partial write is an error (exit 2) and the temp file is removed. The script writes nothing else, and never `ASSET-LICENSES.md`.

## Other limits
- Each download request has a 15-minute timeout; API requests 30 seconds. No retries are performed.
- The JSON walker is recursive with no depth limit; a pathologically deep response would throw and is reported as a failure for that asset.
- Not covered by a test: the 2 GiB cap, the single-`writeFileSync` report write, `--all`, and any behaviour on Windows.

## Live API limitations
The real `/info` and `/files` formats are assumed, not observed: records are found by walking the JSON for objects with `url`/`md5`. If the live shape differs, the script should fail with explicit problems rather than pass; send the output so the parser can be fixed. Poly Haven's `md5` values and URL layout are taken on trust from the API itself. Rate limits, authentication and CDN behaviour are untested.
