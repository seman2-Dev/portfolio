// Verify (and optionally download) the approved forest assets against Poly Haven's OFFICIAL API.
// Run it on a machine that can reach api.polyhaven.com and dl.polyhaven.org (the build sandbox cannot).
// Full behaviour, limits and policies: docs/FOREST-VERIFIER.md
//
//   node scripts/forest/verify-official.mjs                          metadata only, NO asset downloads
//   node scripts/forest/verify-official.mjs --download DIR --only A3,B1
//   node scripts/forest/verify-official.mjs --download DIR --all
//   flags: --overwrite         replace an existing destination file / stale .part that fails verification
//          --allow-redirects   follow up to 3 redirects on FILE downloads, every hop validated (default: reject all)
//          --out FILE          report path (see docs: only the default path inside the repo, or a new/regular .json outside it)
//
// Exit codes: 0 no problems | 1 at least one verification problem | 2 usage, manifest or path-safety error (nothing fetched)
// This script NEVER verifies licences and never writes ASSET-LICENSES.md. Licence verification is manual.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
import { Readable } from "node:stream"; import { pipeline } from "node:stream/promises";

// ---------- configuration (test overrides are loudly announced; defaults are the official hosts) ----------
const argv = process.argv.slice(2);
const VALUE_FLAGS = new Set(["--download", "--only", "--out"]), BOOL_FLAGS = new Set(["--all", "--overwrite", "--allow-redirects"]);
const args = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (VALUE_FLAGS.has(a)) { const v = argv[i + 1]; if (v === undefined || v.startsWith("--")) usageDie(`${a} needs a value`); args[a] = v; i++; }
  else if (BOOL_FLAGS.has(a)) args[a] = true;
  else usageDie(`unknown argument: ${a}`);
}
function usageDie(msg) { console.error(`Refusing: ${msg}`); process.exit(2); }
const TEST = !!(process.env.VERIFY_API_BASE || process.env.VERIFY_DL_HOSTS || process.env.VERIFY_MANIFEST || process.env.VERIFY_REPO_ROOT);
if (TEST) console.warn("!! TEST MODE: official-host / manifest / repo-root overrides are active");
const API = process.env.VERIFY_API_BASE ?? "https://api.polyhaven.com";
const DL_HOSTS = process.env.VERIFY_DL_HOSTS ? process.env.VERIFY_DL_HOSTS.split(",") : ["dl.polyhaven.org"];
const here = new URL("../../", import.meta.url).pathname;
const repoRoot = realResolve(process.env.VERIFY_REPO_ROOT ?? here);
const manifestPath = process.env.VERIFY_MANIFEST ?? path.join(repoRoot, "docs/forest-asset-manifest.json");
const defaultOut = path.join(repoRoot, "docs/forest-official-verification.json");

// ---------- generic helpers ----------
const HEX32 = /^[0-9a-f]{32}$/i, HEX64 = /^[0-9a-f]{64}$/i;
const SEG = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;        // one safe path segment: no "..", no leading dot, no separators
const ID = /^[a-z0-9][a-z0-9_]{0,63}$/, REF = /^[A-Z][0-9]{1,2}[a-z]?$/;
const isPosInt = (n) => Number.isSafeInteger(n) && n > 0;
function isInside(base, target) { const r = path.relative(base, target); return r === "" || (!r.startsWith("..") && !path.isAbsolute(r)); }
// realpath that also works when the tail does not exist yet: resolve the longest existing ancestor, append the rest.
function realResolve(p) {
  let cur = path.resolve(p); const rest = [];
  for (;;) { try { return path.join(fs.realpathSync(cur), ...rest.reverse()); } catch { const up = path.dirname(cur); if (up === cur) return path.resolve(p); rest.push(path.basename(cur)); cur = up; } }
}
function safeSegments(rel) {                              // rel: "a/b/c.jpg" -> validated segments, or throws
  if (typeof rel !== "string" || rel.length === 0 || rel.length > 512) throw new Error("path is empty or too long");
  if (rel.includes("\\") || rel.includes("\0") || rel.startsWith("/") || /^[A-Za-z]:/.test(rel)) throw new Error("absolute path, backslash or NUL in path");
  const segs = rel.split("/"); if (segs.length > 8) throw new Error("path too deep");
  for (const s of segs) if (!SEG.test(s)) throw new Error(`unsafe path segment "${s}"`);
  return segs;
}
// https + approved host + no credentials. Plain http is accepted ONLY when VERIFY_DL_HOSTS explicitly replaces the host list (mock tests).
function urlAllowed(u) {
  try { const x = new URL(u); if (x.username || x.password) return false; if (!(x.protocol === "https:" || (process.env.VERIFY_DL_HOSTS && x.protocol === "http:"))) return false; return DL_HOSTS.includes(x.host); } catch { return false; }
}
// Inode-based containment: true when `p` (or its nearest existing ancestor) is the repository or lies under it.
// Independent of path spelling, symlinks and (on Linux/macOS) letter case. Not reviewed on Windows.
function insideRepo(p) {
  const rs = fs.statSync(repoRoot); let cur = path.resolve(p);
  for (;;) {
    try { const s = fs.statSync(cur); if (s.ino === rs.ino && s.dev === rs.dev) return true; } catch { /* nonexistent component: keep climbing */ }
    const up = path.dirname(cur); if (up === cur) return false; cur = up;
  }
}
function apiUrlAllowed(u) { try { const x = new URL(u), b = new URL(API); return x.protocol === b.protocol && x.host === b.host && !x.username && !x.password; } catch { return false; } }
const MAX_UNSIZED = 2 * 1024 ** 3;   // hard cap when the API gives no size
const UA = { "User-Agent": "nexora-asset-verify" };

// ---------- network: redirects are rejected unless explicitly allowed; every hop and the final URL are validated ----------
async function request(url, { allow, ok, timeout }) {
  let cur = url, hops = 0;
  for (;;) {
    if (!ok(cur)) throw new Error(`refusing URL (not an approved host/protocol): ${cur}`);
    const r = await fetch(cur, { redirect: "manual", headers: UA, signal: AbortSignal.timeout(timeout) });
    if (r.status >= 300 && r.status < 400) {
      await r.body?.cancel?.();
      if (!allow) throw new Error(`redirect rejected (HTTP ${r.status} from ${cur}); redirects are refused unless --allow-redirects`);
      const loc = r.headers.get("location"); if (!loc) throw new Error(`redirect without Location from ${cur}`);
      if (++hops > 3) throw new Error("too many redirects");
      cur = new URL(loc, cur).href; continue;
    }
    if (r.url && r.url !== cur && !ok(r.url)) { await r.body?.cancel?.(); throw new Error(`final response URL not approved: ${r.url}`); }
    return { r, finalUrl: cur, hops };
  }
}
async function getJson(url) {
  const { r } = await request(url, { allow: false, ok: apiUrlAllowed, timeout: 30000 });
  if (!r.ok) throw new Error(`${url} -> HTTP ${r.status}`);
  const t = await r.text(); if (t.length > 5_000_000) throw new Error(`${url} response too large`);
  try { return JSON.parse(t); } catch { throw new Error(`${url} did not return JSON`); }
}

// Destination segments for a mirror path: "<id>/<res>/x-part2.bin" maps to the official whole file "x.bin".
const isSplit = (p) => /-part\d+\./.test(p);
function wholeRel(segs) { const r = segs.slice(); if (isSplit(r[r.length - 1])) r[r.length - 1] = r[r.length - 1].replace(/-part\d+(\.[^.]+)$/, "$1"); return r; }

// ---------- manifest validation (before anything touches the network) ----------
function validateManifest(m) {
  const errs = [];
  if (!m || typeof m !== "object" || !Array.isArray(m.assets) || m.assets.length === 0) return ["manifest must be an object with a non-empty assets array"];
  const refs = new Set(), ids = new Set(), urls = new Map(), dests = new Map();
  m.assets.forEach((a, i) => {
    const at = `assets[${i}]`;
    if (!a || typeof a !== "object") { errs.push(`${at} is not an object`); return; }
    if (typeof a.ref !== "string" || !REF.test(a.ref)) errs.push(`${at}.ref invalid: ${JSON.stringify(a.ref)}`); else if (refs.has(a.ref)) errs.push(`${at}.ref duplicate: ${a.ref}`); else refs.add(a.ref);
    if (typeof a.id !== "string" || !ID.test(a.id)) errs.push(`${at}.id invalid: ${JSON.stringify(a.id)}`); else if (ids.has(a.id)) errs.push(`${at}.id duplicate: ${a.id}`); else ids.add(a.id);
    if (!Array.isArray(a.localMirrorFiles)) { errs.push(`${at}.localMirrorFiles must be an array`); return; }
    a.localMirrorFiles.forEach((f, j) => {
      const ft = `${at}.localMirrorFiles[${j}]`;
      if (!f || typeof f !== "object") { errs.push(`${ft} is not an object`); return; }
      let dest = null; const split = typeof f.path === "string" && isSplit(f.path);
      try { const s = safeSegments(f.path); if (s[0] !== a.id) errs.push(`${ft}.path must start with the asset id "${a.id}"`); if (s.length < 3) errs.push(`${ft}.path needs <id>/<resolution>/<file>`); else dest = `${a.id}/${wholeRel(s.slice(2)).join("/")}`; } catch (e) { errs.push(`${ft}.path rejected: ${e.message}`); }
      if (!isPosInt(f.bytes)) errs.push(`${ft}.bytes must be a positive integer`);
      if (f.md5 != null && !HEX32.test(f.md5)) errs.push(`${ft}.md5 must be 32 hex chars`);
      if (f.sha256 != null && !HEX64.test(f.sha256)) errs.push(`${ft}.sha256 must be 64 hex chars`);
      // officialUrl must be a bare URL. Human notes (e.g. "(split into parts)") belong in the separate officialUrlNote field, never appended to the URL.
      if (typeof f.officialUrl === "string" && /[\s\u0000-\u001f\u007f]/.test(f.officialUrl)) { errs.push(`${ft}.officialUrl contains whitespace or control characters; put notes in officialUrlNote`); return; }
      if (f.officialUrlNote !== undefined && (typeof f.officialUrlNote !== "string" || f.officialUrlNote.length > 200 || /[\u0000-\u001f\u007f]/.test(f.officialUrlNote))) errs.push(`${ft}.officialUrlNote must be a string of at most 200 characters without control characters`);
      if (!urlAllowed(f.officialUrl)) { errs.push(`${ft}.officialUrl is not an https URL on an approved host`); return; }
      const prev = urls.get(f.officialUrl);                      // one official file may appear under several resolutions or as split parts
      // A shared official URL is accepted only within ONE asset, at the SAME destination, and either (a) as parts of one split file,
      // or (b) as the identical file (same MD5 and size) listed under several resolutions. Anything else is a conflict.
      if (prev) { const ok = dest && prev.dest === dest && prev.asset === i && ((split && prev.split) || (!split && !prev.split && prev.md5 === (f.md5 ?? null) && prev.bytes === f.bytes)); if (!ok) errs.push(`${ft}.officialUrl duplicates ${prev.ft} but is not the same file at the same destination`); }
      else urls.set(f.officialUrl, { ft, dest, md5: f.md5 ?? null, bytes: f.bytes, split, asset: i });
      if (dest) { const du = dests.get(dest); if (du && du !== f.officialUrl) errs.push(`${ft}.path maps to destination ${dest} already used by a different official URL`); dests.set(dest, f.officialUrl); }
    });
  });
  return errs;
}

// ---------- filesystem safety ----------
// Walk from a trusted real base, one segment at a time; refuse symlinks / non-directories; create missing directories.
function ensureDirSafe(base, segs) {
  let cur = base;
  for (const s of segs) {
    cur = path.join(cur, s); let st = null; try { st = fs.lstatSync(cur); } catch { /* missing */ }
    if (!st) fs.mkdirSync(cur, { mode: 0o755 });
    else if (st.isSymbolicLink()) throw new Error(`symlink in destination path: ${cur}`);
    else if (!st.isDirectory()) throw new Error(`not a directory: ${cur}`);
  }
  return cur;
}
function lstatOrNull(p) { try { return fs.lstatSync(p); } catch { return null; } }
function hashFile(p) { return new Promise((res, rej) => { const s = crypto.createHash("sha256"), m = crypto.createHash("md5"); fs.createReadStream(p).on("data", (c) => { s.update(c); m.update(c); }).on("end", () => res({ sha256: s.digest("hex"), md5: m.digest("hex") })).on("error", rej); }); }

// ---------- CLI validation (all before any network access) ----------
const manifest = (() => { try { return JSON.parse(fs.readFileSync(manifestPath, "utf8")); } catch (e) { usageDie(`cannot read manifest: ${e.message}`); } })();
const manifestErrors = validateManifest(manifest);
if (manifestErrors.length) { console.error("Manifest is invalid, nothing was fetched:\n - " + manifestErrors.join("\n - ")); process.exit(2); }
let only = null;
if (args["--only"] !== undefined) {
  const list = args["--only"].split(","); const known = new Set(manifest.assets.map((a) => a.ref));
  const unknown = list.filter((x) => !known.has(x));
  if (list.some((x) => x === "") || unknown.length) usageDie(`--only has unknown or empty references: ${unknown.map((x) => JSON.stringify(x)).join(", ") || "(empty item)"}`);
  only = new Set(list);
}
let dlBase = null;
if (args["--download"] !== undefined) {
  if (!only && !args["--all"]) usageDie("--download needs --only A3,B1,... or --all (about 1.4 GB for everything mirrored)");
  const resolved = realResolve(args["--download"]);
  if (isInside(repoRoot, resolved) || insideRepo(resolved)) usageDie(`--download must resolve outside the repository (resolved to ${resolved})`);
  fs.mkdirSync(resolved, { recursive: true }); dlBase = fs.realpathSync(resolved);
  if (isInside(repoRoot, dlBase) || insideRepo(dlBase)) usageDie("--download resolved inside the repository after creation");
}
const outPath = (() => {
  const given = args["--out"] ? path.resolve(args["--out"]) : defaultOut;
  const parent = realResolve(path.dirname(given)); const target = path.join(parent, path.basename(given));
  const st = lstatOrNull(target);
  if (st && (st.isSymbolicLink() || !st.isFile())) usageDie(`--out target is a symlink or not a regular file: ${target}`);
  if (!fs.existsSync(parent) || !fs.statSync(parent).isDirectory()) usageDie(`--out parent directory does not exist: ${parent}`);
  if ((isInside(repoRoot, target) || insideRepo(parent)) && target !== defaultOut) usageDie("inside the repository only the default report path is allowed");
  if (!/\.json$/i.test(target)) usageDie("--out must end with .json");
  return target;
})();

// ---------- per-file work ----------
const mkFile = (f) => ({ path: f.path, officialUrl: { status: "not-checked" }, apiRecord: { status: "not-checked" }, mirrorMd5Matches: null, download: { status: "not-attempted" }, sha256: { status: "not-calculated", value: null } });

async function download(a, f, rec, official, problems) {
  const segs = wholeRel(safeSegments(f.path).slice(2)), destDir = ensureDirSafe(dlBase, [a.id, ...segs.slice(0, -1)]);
  const dest = path.join(destDir, segs[segs.length - 1]), part = dest + ".part";
  const dst = lstatOrNull(dest);
  if (dst) {
    if (dst.isSymbolicLink() || !dst.isFile()) { rec.download = { status: "failed", reason: "destination exists and is a symlink or not a regular file; untouched" }; problems.push(`unsafe existing destination: ${dest}`); return; }
    const have = await hashFile(dest);
    if (have.md5 === official.md5 && (official.size === undefined || dst.size === official.size)) { rec.download = { status: "existing-verified", reason: "already present, MD5/size match the official record; not re-downloaded" }; rec.sha256 = { status: "calculated", value: have.sha256 }; return; }
    if (!args["--overwrite"]) { rec.download = { status: "existing-failed-untouched", reason: "existing file fails verification; left untouched (use --overwrite)" }; problems.push(`existing file fails verification: ${dest}`); return; }
  }
  const pst = lstatOrNull(part);
  if (pst) {
    if (!args["--overwrite"]) { rec.download = { status: "failed", reason: "stale .part file exists; left untouched (use --overwrite)" }; problems.push(`stale .part file exists: ${part}`); return; }
    if (pst.isSymbolicLink() || !pst.isFile()) { rec.download = { status: "failed", reason: ".part exists and is a symlink or not a regular file; untouched" }; problems.push(`unsafe .part: ${part}`); return; }
    fs.rmSync(part);
  }
  let out = null, created = false;               // `created` is true only after OUR exclusive open succeeded: we never delete a file we did not create
  try {
    const { r, finalUrl, hops } = await request(official.url, { allow: !!args["--allow-redirects"], ok: urlAllowed, timeout: 900000 });
    if (!r.ok) throw new Error(`${official.url} -> HTTP ${r.status}`);
    // Content-Length describes the ENCODED body; only compare it with the official size when no content-encoding (gzip/br) applies.
    const declared = Number(r.headers.get("content-length")), encoded = (r.headers.get("content-encoding") ?? "identity").toLowerCase() !== "identity";
    if (official.size !== undefined && !encoded && r.headers.has("content-length") && Number.isFinite(declared) && declared !== official.size) throw new Error(`Content-Length ${declared} differs from official size ${official.size}`);
    const cap = official.size ?? MAX_UNSIZED;
    const sha = crypto.createHash("sha256"), md5 = crypto.createHash("md5"); let bytes = 0;
    async function* tap(src) { for await (const c of src) { bytes += c.length; if (bytes > cap) throw new Error(official.size !== undefined ? "download exceeds the official size; aborted" : "download exceeds the size cap for files without an official size; aborted"); sha.update(c); md5.update(c); yield c; } }
    out = fs.createWriteStream(part, { flags: "wx", mode: 0o644 });   // exclusive create: never overwrites or follows a pre-existing file/symlink
    await new Promise((ok, no) => { out.once("open", () => { created = true; ok(); }); out.once("error", no); });   // wait for the exclusive open: EEXIST (planted file/symlink) fails here with created=false
    await pipeline(Readable.fromWeb(r.body), tap, out);
    const got = { bytes, sha256: sha.digest("hex"), md5: md5.digest("hex") };
    const md5Ok = got.md5 === official.md5, sizeOk = official.size === undefined ? null : got.bytes === official.size;
    rec.download = { status: md5Ok && sizeOk !== false ? "passed" : "failed", finalUrl, redirects: hops, bytes: got.bytes, md5Ok, sizeOk, ...(official.size === undefined ? { note: "official size not provided: integrity rests on MD5 only" } : {}) };
    rec.sha256 = { status: "calculated", value: got.sha256 };
    if (md5Ok && sizeOk !== false) fs.renameSync(part, dest); else { fs.rmSync(part, { force: true }); problems.push(`downloaded file failed MD5/size check, discarded: ${f.path}`); }
  } catch (e) {
    out?.destroy(); if (created && lstatOrNull(part)?.isFile()) fs.rmSync(part, { force: true });
    rec.download = { status: "failed", reason: String(e.message ?? e) }; problems.push(`download failed for ${f.path}: ${e.message ?? e}`);
  }
}

// ---------- main ----------
function collectRecords(node, good = [], bad = []) {
  if (node && typeof node === "object") {
    if ("url" in node || "md5" in node) {
      const urlOk = typeof node.url === "string" && urlAllowed(node.url), md5Ok = typeof node.md5 === "string" && HEX32.test(node.md5);
      const sizeStatus = node.size === undefined ? "missing" : isPosInt(node.size) ? "valid" : "invalid";
      (urlOk && md5Ok && sizeStatus !== "invalid" ? good : bad).push({ node, urlOk, md5Ok, sizeStatus });
    }
    for (const v of Object.values(node)) collectRecords(v, good, bad);
  }
  return { good, bad };
}
const assetsOut = [];
for (const a of manifest.assets) {
  if (only && !only.has(a.ref)) continue;
  const row = { ref: a.ref, id: a.id, apiMetadata: { status: "valid", problems: [], warnings: [] }, files: [], licenseVerification: { status: "not-verified", method: "manual", note: "Read the asset page and https://polyhaven.com/license; this script never verifies licences." }, problems: [], warnings: [] };
  const apiProblem = (m) => { row.apiMetadata.status = "invalid"; row.apiMetadata.problems.push(m); row.problems.push(m); };
  const files = a.localMirrorFiles.map(mkFile), seenUrl = new Map();
  let records = [];
  try {
    const info = await getJson(`${API}/info/${a.id}`);
    if (!info || typeof info !== "object" || typeof info.name !== "string") apiProblem("/info response has no string name");
    else row.apiMetadata.official = { name: info.name, authors: info.authors ?? null, type: info.type ?? null };
    const { good, bad } = collectRecords(await getJson(`${API}/files/${a.id}`));
    for (const b of bad) apiProblem(`malformed file record in /files: url ${b.urlOk ? "ok" : "bad/unapproved"}, md5 ${b.md5Ok ? "ok" : "bad/missing"}, size ${b.sizeStatus}`);
    if (!good.length && !bad.length) apiProblem("/files returned no file records");
    const byUrl = new Map();
    for (const g of good) {                                    // duplicate official URL records
      const prev = byUrl.get(g.node.url);
      if (!prev) { byUrl.set(g.node.url, g); continue; }
      if (prev.node.md5.toLowerCase() !== g.node.md5.toLowerCase() || prev.node.size !== g.node.size) apiProblem(`conflicting duplicate official records for ${g.node.url}`);
      else row.apiMetadata.warnings.push(`identical duplicate official record collapsed: ${g.node.url}`);
    }
    records = byUrl;
  } catch (e) { row.apiMetadata.status = "unavailable"; row.apiMetadata.problems.push(String(e.message ?? e)); row.problems.push(String(e.message ?? e)); }
  if (a.localMirrorFiles.length === 0) row.warnings.push("no mirror reference files for this asset: nothing to compare and nothing downloadable yet");
  for (let i = 0; i < a.localMirrorFiles.length; i++) {
    const f = a.localMirrorFiles[i], rec = files[i];
    // One official URL is verified ONCE. Later entries with the same URL are the identical file under another resolution, or further
    // mirror-only parts of the same split file; the manifest validator already proved they match (same asset, destination, MD5/size).
    if (seenUrl.has(f.officialUrl)) { rec.officialUrl = { status: "shared", url: f.officialUrl }; rec.note = `same official file as ${seenUrl.get(f.officialUrl)}; verified once`; continue; }
    seenUrl.set(f.officialUrl, f.path);
    const split = isSplit(f.path);
    const hit = records instanceof Map ? records.get(f.officialUrl) : undefined;
    if (!hit) { rec.officialUrl = { status: "not-found", url: f.officialUrl }; if (row.apiMetadata.status !== "unavailable") row.problems.push(`no valid official record with URL ${f.officialUrl}`); continue; }
    const official = { url: hit.node.url, md5: hit.node.md5.toLowerCase(), size: hit.sizeStatus === "valid" ? hit.node.size : undefined };
    rec.officialUrl = { status: "matched", url: official.url };
    rec.apiRecord = { status: "valid", md5: official.md5, size: official.size ?? null, sizeStatus: hit.sizeStatus };
    if (hit.sizeStatus === "missing") row.warnings.push(`official size not provided for ${f.path}; MD5-only integrity`);
    // A mirror split part's MD5 covers only that part, so it cannot be compared with the official whole-file MD5; the official whole file is verified instead.
    rec.mirrorMd5Matches = split || f.md5 == null ? null : f.md5.toLowerCase() === official.md5;
    if (split) rec.note = "mirror-only split part: the OFFICIAL whole file (destination without -partN) is verified instead; no mirror comparison";
    if (rec.mirrorMd5Matches === false) row.problems.push(`mirror MD5 differs from official: ${f.path}`);
    if (dlBase) { try { await download(a, f, rec, official, row.problems); } catch (e) { rec.download = { status: "failed", reason: String(e.message ?? e) }; row.problems.push(`unsafe or failed destination for ${f.path}: ${e.message ?? e}`); } }
  }
  const dl = files.filter((x) => x.download.status !== "not-attempted");
  row.files = files;
  row.officialUrls = { status: files.some((x) => x.officialUrl.status === "not-found") ? "incomplete" : files.some((x) => x.officialUrl.status === "matched") ? "all-matched" : "none-checked" };
  row.downloadIntegrity = { status: !dlBase ? "not-attempted" : dl.length === 0 ? "nothing-to-download" : dl.every((x) => x.download.status === "passed" || x.download.status === "existing-verified") ? "passed" : "failed-or-incomplete" };
  const calc = files.filter((x) => x.sha256.status === "calculated").length, expected = files.filter((x) => x.officialUrl.status === "matched").length;
  row.sha256 = { status: calc === 0 ? "not-calculated" : calc === expected ? "calculated-for-all" : "partial", files: calc, of: expected };
  assetsOut.push(row);
  console.log(`${row.problems.length ? "FAIL" : "OK  "} ${a.ref} ${a.id} | api:${row.apiMetadata.status} urls:${row.officialUrls.status} download:${row.downloadIntegrity.status} sha256:${row.sha256.status} license:NOT-VERIFIED(manual)${row.problems.length ? " | " + row.problems.slice(0, 2).join("; ") : ""}`);
}

// ---------- report: unique temp file next to the target, exclusive create, atomic rename, cleaned up on failure ----------
const tmp = `${outPath}.tmp-${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
try {
  const fd = fs.openSync(tmp, "wx", 0o644);
  fs.writeFileSync(fd, JSON.stringify({ schema: 2, at: new Date().toISOString(), downloaded: !!dlBase, allowRedirects: !!args["--allow-redirects"], testMode: TEST, notice: "Per-asset statuses are separate. Nothing here is a licence verification and nothing is marked cleared; licences are checked manually.", assets: assetsOut }, null, 2));
  fs.closeSync(fd); fs.renameSync(tmp, outPath);
} catch (e) { fs.rmSync(tmp, { force: true }); console.error(`Could not write report: ${e.message}`); process.exit(2); }
console.log(`Report: ${outPath}\nLicences are NOT verified by this script: read each asset page and https://polyhaven.com/license.`);
process.exit(assetsOut.some((r) => r.problems.length) ? 1 : 0);
