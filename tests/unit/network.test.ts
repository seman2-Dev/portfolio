import test from "node:test"; import assert from "node:assert/strict";
import { myceliumLayout, ringsLayout, NET } from "../../src/personas/opensource/network.ts";
import { riverPath, recencyFactor } from "../../src/personas/opensource/viz.ts";

const skills = [{ name: "A", category: "Frontend" }, { name: "B", category: "Frontend" }, { name: "C", category: "Backend" }, { name: "D", category: "Tools" }] as never;
const journey = [{ title: "s1", description: "", status: "completed", topics: ["A", "B", "Nope"] }, { title: "s2", description: "", status: "learning", topics: ["B", "A", "C"] }, { title: "s3", description: "", status: "planned" }] as never;

test("mycelium: one node per skill plus one hub per category, all inside the view, ids unique", () => {
  const { nodes } = myceliumLayout(skills, journey);
  assert.equal(nodes.length, 4 + 3); assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length);
  for (const n of nodes) assert.ok(n.x >= 0 && n.x <= NET.w && n.y >= 0 && n.y <= NET.h && Number.isFinite(n.x + n.y), n.id);
});
test("mycelium: every edge endpoint exists; co-edges only join skills in the same step, deduplicated; unknown topics ignored", () => {
  const { nodes, edges } = myceliumLayout(skills, journey); const ids = new Set(nodes.map((n) => n.id));
  for (const e of edges) assert.ok(ids.has(e.a) && ids.has(e.b), `${e.a}-${e.b}`);
  const co = edges.filter((e) => e.kind === "co");
  assert.deepEqual(co.map((e) => [e.a, e.b].sort().join("|")).sort(), ["A|B", "A|C", "B|C"]);
});
test("mycelium is deterministic", () => assert.deepEqual(myceliumLayout(skills, journey), myceliumLayout(skills, journey)));
test("rings: one per step, strictly increasing radius, first step innermost", () => {
  const r = ringsLayout(journey); assert.equal(r.length, 3); assert.ok(r[0].r < r[1].r && r[1].r < r[2].r); assert.equal(r[0].title, "s1"); assert.ok(r[2].r <= 230);
  assert.deepEqual(ringsLayout([] as never), []);
});
test("riverPath: finite, closed shape inputs, scales with the maximum, handles 1 and 0 weeks", () => {
  const p = riverPath([0, 5, 10, 5]); assert.equal(p.max, 10); assert.ok(!/NaN|Infinity/.test(p.top + p.bottom)); assert.ok(p.top.startsWith("M")); assert.ok(p.bottom.startsWith("L"));
  assert.ok(!/NaN/.test(riverPath([3]).top)); assert.equal(riverPath([]).max, 1);
});
test("recencyFactor: monotone in age, safe on bad input", () => {
  const now = Date.parse("2026-11-30T00:00:00Z"); const f = (d: string | null) => recencyFactor(d, now);
  assert.ok(f("2026-11-20T00:00:00Z") > f("2026-08-01T00:00:00Z") && f("2026-08-01T00:00:00Z") > f("2026-01-01T00:00:00Z") && f("2026-01-01T00:00:00Z") > f("2020-01-01T00:00:00Z"));
  assert.equal(f(null), 0.45); assert.equal(f("garbage"), 0.45);
});
