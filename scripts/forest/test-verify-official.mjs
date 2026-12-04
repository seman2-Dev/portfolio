// Tests verify-official.mjs against LOCAL MOCK servers only. This is NOT a test of the live Poly Haven API.
// Run: node scripts/forest/test-verify-official.mjs   (needs Node 18+; touches only a temp directory)
import http from "node:http"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import crypto from "node:crypto"; import { spawn } from "node:child_process"; import zlib from "node:zlib";
const md5 = (b) => crypto.createHash("md5").update(b).digest("hex");
const good = Buffer.from("good file contents"), other = Buffer.from("tampered!!");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vo-")); const T = (...p) => path.join(tmp, ...p);
const repo = T("repo"); fs.mkdirSync(T("repo", "docs"), { recursive: true });
const verifier = new URL("./verify-official.mjs", import.meta.url).pathname;
let hitsA = 0, hitsB = 0, base = "", baseB = "", raceHook = null;
const srvB = http.createServer((q, s) => { hitsB++; s.end(good); });                 // an UNAPPROVED host
// Official API records per mock asset (url is filled in with the mock base).
const rec = (p, buf, extra = {}) => ({ url: `${base}${p}`, md5: md5(buf), size: buf.length, ...extra });
const API = {
  good: () => ({ gltf: { "1k": { gltf: rec("/f/good.bin", good) } } }),
  badmd5: () => ({ a: rec("/f/bad.bin", good) }),
  weird: () => ({ a: { url: 5, md5: "nothex" } }),
  redirbad: () => ({ a: rec("/redir/bad.bin", good) }), redirok: () => ({ a: rec("/redir/ok.bin", good) }),
  nosize: () => ({ a: { url: `${base}/f/good.bin`, md5: md5(good) } }),
  sz_zero: () => ({ a: rec("/f/good.bin", good, { size: 0 }) }), sz_neg: () => ({ a: rec("/f/good.bin", good, { size: -5 }) }),
  sz_float: () => ({ a: rec("/f/good.bin", good, { size: 1.5 }) }), sz_str: () => ({ a: rec("/f/good.bin", good, { size: "10" }) }),
  dup: () => ({ a: rec("/f/good.bin", good), b: { ...rec("/f/good.bin", good), md5: md5(other) } }),
  gz: () => ({ a: rec("/f/gz.bin", Buffer.concat(Array(8).fill(good))) }), race: () => ({ a: rec("/race/race.bin", good) }),
  big: () => ({ a: { url: `${base}/f/chunked.bin`, md5: md5(good), size: 5 } }),
};
const srv = http.createServer((q, s) => {
  hitsA++; const j = (o) => { s.setHeader("content-type", "application/json"); s.end(JSON.stringify(o)); };
  const m = q.url.match(/^\/(info|files)\/(\w+)$/);
  if (m) { if (!API[m[2]]) { s.statusCode = 404; return s.end("no"); } return m[1] === "info" ? j({ name: m[2], type: 0 }) : j(API[m[2]]()); }
  if (q.url === "/f/gz.bin") { const z = zlib.gzipSync(Buffer.concat([good, good, good, good, good, good, good, good])); s.setHeader("content-encoding", "gzip"); s.setHeader("content-length", z.length); return s.end(z); }
  if (q.url === "/race/race.bin") { if (raceHook) raceHook(); return s.end(good); }
  if (q.url === "/f/good.bin") return s.end(good);
  if (q.url === "/f/bad.bin") return s.end(other);
  if (q.url === "/f/chunked.bin") { s.write("0123456789"); return setTimeout(() => s.end("abcdefghij"), 20); }
  if (q.url === "/redir/bad.bin") { s.statusCode = 302; s.setHeader("location", `${baseB}/f/good.bin`); return s.end(); }
  if (q.url === "/redir/ok.bin") { s.statusCode = 302; s.setHeader("location", "/f/good.bin"); return s.end(); }
  s.statusCode = 404; s.end("no");
});
await new Promise((r) => srvB.listen(0, "127.0.0.1", r)); await new Promise((r) => srv.listen(0, "127.0.0.1", r));
base = `http://127.0.0.1:${srv.address().port}`; baseB = `http://127.0.0.1:${srvB.address().port}`;

let seq = 0;
const mAsset = (ref, id, buf = good, over = {}) => ({ ref, id, localMirrorFiles: [{ path: `${id}/1k/${id}.bin`, bytes: buf.length, md5: md5(buf), officialUrl: `${base}${over.url ?? (id === "good" || id.startsWith("sz_") || id === "nosize" || id === "dup" ? "/f/good.bin" : id === "badmd5" ? "/f/bad.bin" : id === "redirbad" ? "/redir/bad.bin" : id === "redirok" ? "/redir/ok.bin" : id === "gz" ? "/f/gz.bin" : id === "race" ? "/race/race.bin" : "/f/chunked.bin")}`, ...over.file }] });
function run(argv, assets, { env = {}, out } = {}) {
  const n = ++seq, mpath = T(`m${n}.json`), o = out ?? T(`r${n}.json`); fs.writeFileSync(mpath, JSON.stringify({ assets }));
  return new Promise((res) => {
    let log = ""; const c = spawn("node", [verifier, ...argv, ...(argv.includes("--out") ? [] : ["--out", o])], { env: { ...process.env, VERIFY_API_BASE: base, VERIFY_DL_HOSTS: `127.0.0.1:${srv.address().port}`, VERIFY_MANIFEST: mpath, VERIFY_REPO_ROOT: repo, ...env } });
    c.stdout.on("data", (d) => (log += d)); c.stderr.on("data", (d) => (log += d));
    c.on("close", (code) => res({ status: code, log, report: fs.existsSync(o) ? JSON.parse(fs.readFileSync(o, "utf8")) : null, out: o }));
  });
}
const res = []; const check = (n, c) => { const label = `${String(res.length + 1).padStart(2, "0")} ${n.replace(/^\d+a?\s+/, "")}`; res.push([label, !!c]); console.log(c ? "PASS" : "FAIL", label); };   // numbers are assigned automatically and sequentially
const G = () => mAsset("T1", "good"), M = () => mAsset("T2", "badmd5", other);
const asset = (r, ref) => r.report.assets.find((a) => a.ref === ref);
const exists = (...p) => fs.existsSync(T(...p));
const rd = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return null; } };            // a missing file makes a check FAIL instead of crashing the run
const isLink = (f) => { try { return fs.lstatSync(f).isSymbolicLink(); } catch { return false; } };
const sameAs = (f, buf) => { try { return fs.readFileSync(f).equals(buf); } catch { return false; } };

// ===== the 13 original checks (adapted to the new report fields) =====
let dl = T("dl1"), r = await run([], [G(), M(), { ref: "T3", id: "weird", localMirrorFiles: [] }]);
check("01 metadata-only run exits non-zero when any asset fails", r.status === 1); check("02 no files written in metadata-only mode", !exists("dl1"));
check("03 good asset has valid API metadata and no problems", asset(r, "T1").apiMetadata.status === "valid" && asset(r, "T1").problems.length === 0);
check("04 mirror MD5 differing from official is flagged", asset(r, "T2").problems.some((p) => /mirror MD5 differs/.test(p)));
check("05 malformed /files shape is a failure, not a pass", asset(r, "T3").apiMetadata.status === "invalid" && asset(r, "T3").problems.length > 0);
r = await run(["--download", dl], [G()]); check("06 download without --only/--all is refused (exit 2)", r.status === 2);
r = await run(["--download", dl, "--only", "T1,T2"], [G(), M()]); const d1 = path.join(dl, "good", "good.bin");
check("07 verified file downloaded", fs.existsSync(d1) && fs.readFileSync(d1).equals(good));
check("08 tampered download discarded (no file, no .part)", !exists("dl1", "badmd5", "badmd5.bin") && !exists("dl1", "badmd5", "badmd5.bin.part"));
check("09 local SHA-256 recorded", /^[0-9a-f]{64}$/.test(asset(r, "T1").files[0].sha256.value));
r = await run(["--download", dl, "--only", "T1"], [G()]); check("10 existing verified file not re-downloaded", asset(r, "T1").files[0].download.status === "existing-verified");
fs.writeFileSync(d1, "corrupt"); r = await run(["--download", dl, "--only", "T1"], [G()]); check("11 existing corrupt file refused and untouched without --overwrite", r.status === 1 && fs.readFileSync(d1, "utf8") === "corrupt");
r = await run(["--download", dl, "--only", "T1", "--overwrite"], [G()]); check("12 --overwrite replaces it with a verified file", r.status === 0 && fs.readFileSync(d1).equals(good));
r = await run(["--download", path.join(repo, "x"), "--only", "T1"], [G()]); check("13 download dir inside the repository is refused", r.status === 2 && !fs.existsSync(path.join(repo, "x")));

// ===== redirects =====
let b0 = hitsB; dl = T("dl2"); r = await run(["--download", dl, "--only", "T1"], [mAsset("T1", "redirbad")]);
check("14 redirect to an unapproved host is rejected by default", r.status === 1 && !exists("dl2", "redirbad", "redirbad.bin") && /redirect rejected/.test(JSON.stringify(r.report)) && hitsB === b0);
dl = T("dl3"); r = await run(["--download", dl, "--only", "T1", "--allow-redirects"], [mAsset("T1", "redirbad")]);
check("15 redirect to an unapproved host is rejected even with --allow-redirects, and that host is never contacted", r.status === 1 && !exists("dl3", "redirbad", "redirbad.bin") && /not an approved host/.test(JSON.stringify(r.report)) && hitsB === b0);
dl = T("dl4"); r = await run(["--download", dl, "--only", "T1"], [mAsset("T1", "redirok")]);
check("16 redirect to an approved host is also rejected by default", r.status === 1 && !exists("dl4", "redirok", "redirok.bin"));
dl = T("dl5"); r = await run(["--download", dl, "--only", "T1", "--allow-redirects"], [mAsset("T1", "redirok")]);
check("17 redirect to an approved host is followed with --allow-redirects, validated and recorded", r.status === 0 && asset(r, "T1").files[0].download.redirects === 1 && asset(r, "T1").files[0].download.status === "passed" && fs.readFileSync(path.join(dl, "redirok", "redirok.bin")).equals(good));

// ===== filesystem safety =====
const evil = T("repo", "evil"); fs.mkdirSync(evil); dl = T("dl6"); fs.mkdirSync(dl); fs.symlinkSync(evil, path.join(dl, "good"));
r = await run(["--download", dl, "--only", "T1"], [G()]); check("18 symlinked asset directory pointing into the repository: nothing written", r.status === 1 && fs.readdirSync(evil).length === 0 && /symlink in destination path/.test(JSON.stringify(r.report)));
fs.symlinkSync(evil, T("dlink")); r = await run(["--download", T("dlink"), "--only", "T1"], [G()]);
check("19 --download that is a symlink resolving into the repository is refused", r.status === 2 && fs.readdirSync(evil).length === 0);
dl = T("dl7"); fs.mkdirSync(path.join(dl, "good"), { recursive: true }); const victim = T("victim.txt"); fs.writeFileSync(victim, "keep me"); fs.symlinkSync(victim, path.join(dl, "good", "good.bin"));
r = await run(["--download", dl, "--only", "T1", "--overwrite"], [G()]); check("20 destination that is a symlink is never written through, even with --overwrite", r.status === 1 && fs.readFileSync(victim, "utf8") === "keep me" && fs.lstatSync(path.join(dl, "good", "good.bin")).isSymbolicLink());

// ===== manifest validation (must exit 2 before any network request) =====
let allRejected = true;
for (const p of ["../../evil.bin", "good/1k/../../x.bin", "/etc/passwd", "good\\1k\\x.bin", "good/1k/a b.bin", "good/1k/.hidden", "other/1k/x.bin", "good/1k", "good/1k/a/b/c/d/e/f/g/h.bin"]) {
  const a = G(); a.localMirrorFiles[0].path = p; const x = await run([], [a]); if (x.status !== 2) { allRejected = false; console.log("  not rejected:", p, x.status); }
}
check("21 malicious or malformed manifest paths are rejected (exit 2)", allRejected);
let badIds = true; for (const id of ["Good", "../x", "a b", "", "x".repeat(70), "good/x"]) { const a = G(); a.id = id; a.localMirrorFiles[0].path = "good/1k/good.bin"; const x = await run([], [a]); if (x.status !== 2) { badIds = false; console.log("  id not rejected:", JSON.stringify(id)); } }
const badRef = G(); badRef.ref = "t1"; badIds = badIds && (await run([], [badRef])).status === 2;
const dupRef = await run([], [G(), { ...mAsset("T1", "badmd5", other) }]); badIds = badIds && dupRef.status === 2;
check("22 invalid or duplicate asset ids and references are rejected (exit 2)", badIds);
const dupUrl = mAsset("T2", "dup"); r = await run([], [G(), dupUrl]); check("26 duplicate official URL in the manifest is rejected (exit 2)", r.status === 2 && /duplicates/.test(r.log));
const badBytes = G(); badBytes.localMirrorFiles[0].bytes = -1; check("27a manifest with a non-positive file size is rejected", (await run([], [badBytes])).status === 2);
r = await run(["--only", "T1,T9"], [G()]); check("27 unknown --only reference is rejected (exit 2)", r.status === 2 && /T9/.test(r.log));
r = await run(["--only", "T1,"], [G()]); check("28 empty --only item is rejected (exit 2)", r.status === 2);
r = await run(["--frobnicate"], [G()]); check("30 unknown CLI argument is rejected (exit 2)", r.status === 2);
{ const h = hitsA; await run(["--only", "T9"], [G()]); await run([], [(() => { const a = G(); a.id = "../x"; return a; })()]); check("31 rejection happens before any API request", hitsA === h); }

// ===== API metadata =====
r = await run([], [mAsset("T1", "nosize")]); const ns = asset(r, "T1");
check("32 missing file size is reported as a warning (MD5-only integrity), not hidden", r.status === 0 && ns.files[0].apiRecord.sizeStatus === "missing" && ns.warnings.some((w) => /size not provided/.test(w)));
dl = T("dl8"); r = await run(["--download", dl, "--only", "T1"], [mAsset("T1", "nosize")]);
check("33 download with missing size passes on MD5 and says so", r.status === 0 && /MD5 only/.test(JSON.stringify(r.report)) && exists("dl8", "nosize", "nosize.bin"));
let sizes = true; for (const id of ["sz_zero", "sz_neg", "sz_float", "sz_str"]) { dl = T("dl9" + id); const x = await run(["--download", dl, "--only", "T1"], [mAsset("T1", id)]); if (!(x.status === 1 && asset(x, "T1").apiMetadata.status === "invalid" && !fs.existsSync(path.join(dl, id)))) { sizes = false; console.log("  size case not rejected:", id); } }
check("34 invalid sizes (0, negative, fractional, string) are failures and nothing is downloaded", sizes);
r = await run([], [mAsset("T1", "dup")]); check("35 conflicting duplicate official URL records are detected", r.status === 1 && /conflicting duplicate/.test(JSON.stringify(r.report)));

// ===== report path and temp files =====
const outs = []; const rejectOut = async (n, p, setup) => { setup?.(); const x = await run(["--out", p], [G()]); outs.push([n, x.status === 2]); };
await rejectOut("inside the repository (not the default path)", path.join(repo, "docs", "other.json"));
fs.writeFileSync(T("target.json"), "orig"); fs.symlinkSync(T("target.json"), T("link.json")); await rejectOut("symlink", T("link.json"));
fs.mkdirSync(T("adir.json")); await rejectOut("directory", T("adir.json"));
await rejectOut("not .json", T("report.txt")); await rejectOut("missing parent directory", T("nope", "r.json"));
check("36 unsafe report output paths are refused (" + outs.map((o) => `${o[0]}:${o[1] ? "ok" : "ALLOWED"}`).join(", ") + ")", outs.every((o) => o[1]) && fs.readFileSync(T("target.json"), "utf8") === "orig");
fs.writeFileSync(T("existing.json"), "{}"); r = await run(["--out", T("existing.json")], [G()]); check("37 an existing regular report file is replaced atomically", r.status === 0 && JSON.parse(fs.readFileSync(T("existing.json"), "utf8")).schema === 2);
check("38 no temporary report files are left behind", fs.readdirSync(tmp).every((f) => !f.includes(".tmp-")));

// ===== existing .part files =====
dl = T("dl10"); fs.mkdirSync(path.join(dl, "good"), { recursive: true }); const part = path.join(dl, "good", "good.bin.part"); fs.writeFileSync(part, "stale");
r = await run(["--download", dl, "--only", "T1"], [G()]); check("39 stale .part is refused and left untouched without --overwrite", r.status === 1 && fs.readFileSync(part, "utf8") === "stale" && !exists("dl10", "good", "good.bin"));
r = await run(["--download", dl, "--only", "T1", "--overwrite"], [G()]); check("40 --overwrite replaces a stale regular .part and completes the download", r.status === 0 && fs.readFileSync(path.join(dl, "good", "good.bin")).equals(good) && !fs.existsSync(part));
dl = T("dl11"); fs.mkdirSync(path.join(dl, "good"), { recursive: true }); const v2 = T("victim2.txt"); fs.writeFileSync(v2, "precious"); fs.symlinkSync(v2, path.join(dl, "good", "good.bin.part"));
for (const extra of [[], ["--overwrite"]]) { r = await run(["--download", dl, "--only", "T1", ...extra], [G()]); }
check("41 a .part symlink is never followed or removed, even with --overwrite", r.status === 1 && fs.readFileSync(v2, "utf8") === "precious" && fs.lstatSync(path.join(dl, "good", "good.bin.part")).isSymbolicLink());

// ===== reporting structure, size cap =====
r = await run([], [G()]); const rep = JSON.stringify(r.report), a0 = r.report.assets[0];
check("42 report has no metadataVerified field and keeps five statuses separate", !/metadataVerified/.test(rep) && a0.apiMetadata && a0.officialUrls && a0.downloadIntegrity && a0.sha256 && a0.licenseVerification);
check("43 licence verification is always manual / not-verified and nothing is marked cleared", a0.licenseVerification.status === "not-verified" && a0.licenseVerification.method === "manual" && !/"status": ?"cleared"/.test(rep) && !/cleared": ?true/.test(rep));
check("44 metadata-only run leaves download integrity and SHA-256 as not attempted/calculated", a0.downloadIntegrity.status === "not-attempted" && a0.sha256.status === "not-calculated");
dl = T("dl12"); r = await run(["--download", dl, "--only", "T1"], [mAsset("T1", "big", good)]);
check("45 a body larger than the official size is aborted and discarded", r.status === 1 && /exceeds the official size/.test(JSON.stringify(r.report)) && !exists("dl12", "big", "big.bin") && !exists("dl12", "big", "big.bin.part"));

// ===== shared official files and the real manifest =====
{ const sh = mAsset("T1", "good"); sh.localMirrorFiles.push({ ...sh.localMirrorFiles[0], path: "good/2k/good.bin" }); dl = T("dl13");
  r = await run(["--download", dl, "--only", "T1"], [sh]); const fs0 = asset(r, "T1").files;
  check("46 one official file listed under 1k and 2k is accepted and verified once", r.status === 0 && fs0[0].download.status === "passed" && fs0[1].officialUrl.status === "shared" && fs.readdirSync(path.join(dl, "good")).length === 1);
  const sh2 = mAsset("T1", "good"); sh2.localMirrorFiles.push({ ...sh2.localMirrorFiles[0], path: "good/2k/good.bin", md5: md5(other) }); check("47 the same official URL with different metadata is still rejected (exit 2)", (await run([], [sh2])).status === 2);
  const mkSplit = (id) => { const a = mAsset("T1", id); const b0 = a.localMirrorFiles[0]; a.localMirrorFiles = [{ ...b0, path: `${id}/1k/${id}-part1.bin`, md5: md5(other), bytes: 3 }, { ...b0, path: `${id}/1k/${id}-part2.bin`, md5: md5(Buffer.from("x")), bytes: 4 }]; return a; };
  { dl = T("dl14"); const sr = await run(["--download", dl, "--only", "T1"], [mkSplit("good")]); const sf = asset(sr, "T1").files;
    check("split parts: the OFFICIAL whole file is verified and downloaded (not skipped); mirror part MD5 is not compared", sr.status === 0 && sf[0].officialUrl.status === "matched" && sf[0].download.status === "passed" && sf[0].mirrorMd5Matches === null && sameAs(path.join(dl, "good", "good.bin"), good));
    check("split parts: the other parts are marked shared, no -partN file is created, SHA-256 is calculated for all verified files", sf[1].officialUrl.status === "shared" && (exists("dl14", "good") ? fs.readdirSync(path.join(dl, "good")).join() : "") === "good.bin" && asset(sr, "T1").sha256.status === "calculated-for-all");
    dl = T("dl18"); const sm = await run(["--download", dl, "--only", "T1"], [mkSplit("badmd5")]); const smf = asset(sm, "T1").files[0];
    check("split parts: a tampered official whole file is still caught and discarded (integrity is not skipped)", sm.status === 1 && smf.officialUrl.status === "matched" && smf.download.status === "failed" && !exists("dl18", "badmd5", "badmd5.bin") && !exists("dl18", "badmd5", "badmd5.bin.part"));
    const cross = await run([], [mkSplit("good"), (() => { const a = mkSplit("dup"); a.ref = "T2"; return a; })()]); check("split parts sharing one official URL across DIFFERENT assets are rejected (exit 2)", cross.status === 2 && /duplicates/.test(cross.log));
    const mixed = mAsset("T1", "good"); const m0 = mixed.localMirrorFiles[0]; mixed.localMirrorFiles = [m0, { ...m0, path: "good/1k/good-part1.bin" }]; check("a split part sharing a URL with a non-split file is rejected (exit 2)", (await run([], [mixed])).status === 2); }
  // ===== exclusive-create race, content-encoding, plain http =====
  { // The mock API server creates the .part path WHILE the download request is in flight: after the verifier's lstat check, before its open("wx").
    const victimR = T("victim-race.txt"); fs.writeFileSync(victimR, "untouched"); dl = T("dl15"); const partR = path.join(dl, "race", "race.bin.part");
    raceHook = () => { fs.mkdirSync(path.dirname(partR), { recursive: true }); fs.symlinkSync(victimR, partR); };
    r = await run(["--download", dl, "--only", "T1"], [mAsset("T1", "race")]); raceHook = null;
    check("race: a .part SYMLINK planted during the request is never followed, never removed, and the download fails", r.status === 1 && rd(victimR) === "untouched" && isLink(partR) && !exists("dl15", "race", "race.bin"));
    dl = T("dl16"); const partF = path.join(dl, "race", "race.bin.part");
    raceHook = () => { fs.mkdirSync(path.dirname(partF), { recursive: true }); fs.writeFileSync(partF, "attacker-data"); };
    r = await run(["--download", dl, "--only", "T1", "--overwrite"], [mAsset("T1", "race")]); raceHook = null;
    check("race: a regular .part file planted during the request is not overwritten or deleted by the failed download (even with --overwrite)", r.status === 1 && rd(partF) === "attacker-data" && !exists("dl16", "race", "race.bin")); }
  { dl = T("dl17"); r = await run(["--download", dl, "--only", "T1"], [mAsset("T1", "gz", Buffer.concat(Array(8).fill(good)))]);
    check("a gzip-encoded response (compressed Content-Length != official size) is accepted when the decoded bytes match", r.status === 0 && asset(r, "T1").files[0].download.status === "passed" && exists("dl17", "gz", "gz.bin")); }
  { const httpAsset = mAsset("T1", "good"); httpAsset.localMirrorFiles[0].officialUrl = "http://dl.polyhaven.org/file/ph-assets/x.bin";
    const x = await run([], [httpAsset], { env: { VERIFY_DL_HOSTS: "" } }); const httpsAsset = mAsset("T1", "good"); httpsAsset.localMirrorFiles[0].officialUrl = "https://dl.polyhaven.org/file/ph-assets/x.bin";
    const y = await run([], [httpsAsset], { env: { VERIFY_DL_HOSTS: "" } });
    check("plain http on the official host is rejected at manifest validation when only VERIFY_REPO_ROOT/VERIFY_MANIFEST/VERIFY_API_BASE are set (https control passes validation)", x.status === 2 && /approved host/.test(x.log) && y.status !== 2 && !/approved host/.test(y.log)); }
}
// ===== annotated officialUrl regression (the real A1 manifest once carried "(split into parts)" inside officialUrl) =====
{ const noteAsset = mAsset("T1", "good"); noteAsset.localMirrorFiles[0].officialUrl += " (split into parts)";
  const na = await run([], [noteAsset]); check("an officialUrl with an appended note (whitespace) is rejected at manifest validation (exit 2)", na.status === 2 && /officialUrlNote/.test(na.log));
  const withNote = mAsset("T1", "good"); withNote.localMirrorFiles[0].officialUrlNote = "buffers split"; check("the note in the separate officialUrlNote field is accepted", (await run([], [withNote])).status === 0);
  const badNote = mAsset("T1", "good"); badNote.localMirrorFiles[0].officialUrlNote = 5; check("a non-string officialUrlNote is rejected (exit 2)", (await run([], [badNote])).status === 2);
  const realM = JSON.parse(fs.readFileSync(new URL("../../docs/forest-asset-manifest.json", import.meta.url), "utf8")); const a1 = realM.assets.find((a) => a.ref === "A1");
  check("the real manifest has no officialUrl with whitespace and every note is in officialUrlNote", realM.assets.every((a) => a.localMirrorFiles.every((f) => !/\s/.test(f.officialUrl))) && a1.localMirrorFiles.filter((f) => f.officialUrlNote).length === 14);
  // A mock API built from the REAL A1 manifest entries (the mock /files shape is an assumption): every official URL must match, nothing may be "not-found".
  const recs = {}; for (const f of a1.localMirrorFiles) { const u = f.officialUrl, sp = /-part\d+\./.test(f.path); if (!recs[u] || (!sp && f.md5)) recs[u] = { url: u, md5: f.md5 && !sp ? f.md5 : md5(Buffer.from(u)), size: sp ? 123456789 : f.bytes }; }
  API.fir_tree_01 = () => ({ gltf: Object.fromEntries(Object.values(recs).map((r, k) => [`f${k}`, r])) });
  const ra = await new Promise((res) => { let log = ""; const c = spawn("node", [verifier, "--only", "A1", "--out", T("a1.json")], { env: { ...process.env, VERIFY_API_BASE: base } }); c.stdout.on("data", (d) => (log += d)); c.stderr.on("data", (d) => (log += d)); c.on("close", (code) => res({ code, log })); });
  const rep1 = JSON.parse(fs.readFileSync(T("a1.json"), "utf8")).assets[0]; const stc = {}; for (const f of rep1.files) stc[f.officialUrl.status] = (stc[f.officialUrl.status] ?? 0) + 1;
  check("real A1 manifest vs a mock API built from it: no 'not-found', split and shared entries handled, exit 0", ra.code === 0 && !stc["not-found"] && rep1.officialUrls.status === "all-matched" && rep1.problems.length === 0 && (stc.matched ?? 0) > 0 && (stc.shared ?? 0) > 0); }
{ const rr = await new Promise((res) => { let log = ""; const c = spawn("node", [verifier, "--out", T("real.json")], { env: { ...process.env, VERIFY_API_BASE: base } }); c.stdout.on("data", (d) => (log += d)); c.stderr.on("data", (d) => (log += d)); c.on("close", (code) => res({ code, log })); });
  check("49 the real docs/forest-asset-manifest.json passes validation (API calls hit the local mock only and fail, so exit 1, not 2)", rr.code === 1 && !/Manifest is invalid/.test(rr.log) && /api:unavailable|HTTP 404/.test(rr.log)); }

const failed = res.filter(([, ok]) => !ok).length;
console.log(`\n${res.length - failed}/${res.length} mock-based checks passed (NOT a live-API test)`);
srv.close(); srvB.close(); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(failed ? 1 : 0);
