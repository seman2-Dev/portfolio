import test from "node:test"; import assert from "node:assert/strict";
import { rng, firPath, trunkPath, strandPath, riverOutline, riverFlowLine, bankLine, fernPath, mushroom, stars, riverCenter, riverHalfWidth, riverY, VIEW, VP } from "../../src/personas/opensource/forest/geometry.ts";

const nums = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const finite = (d: string) => nums(d).every(Number.isFinite) && !/NaN|Infinity|undefined/.test(d);

test("rng is deterministic and in [0,1)", () => { const a = rng(5), b = rng(5); for (let i = 0; i < 100; i++) { const x = a(); assert.equal(x, b()); assert.ok(x >= 0 && x < 1); } assert.notEqual(rng(1)(), rng(2)()); });
test("all generated paths are finite, deterministic and closed where expected", () => {
  for (const seed of [1, 2, 3, 99]) {
    const r1 = rng(seed), r2 = rng(seed);
    assert.equal(firPath(400, 700, 380, r1), firPath(400, 700, 380, r2)); assert.ok(finite(firPath(400, 700, 380, rng(seed))));
    assert.ok(firPath(400, 700, 380, rng(seed)).endsWith("Z")); assert.ok(trunkPath(200, 900, 0, 60, rng(seed)).endsWith("Z")); assert.ok(finite(trunkPath(200, 900, 0, 60, rng(seed))));
    assert.ok(finite(strandPath(10, 20, 150, rng(seed)))); assert.ok(finite(fernPath(100, 800, 90, rng(seed))));
  }
  const m = mushroom(100, 800, 40); assert.ok(finite(m.stem) && finite(m.cap) && Number.isFinite(m.glow.r));
  assert.ok(finite(riverOutline()) && riverOutline().endsWith("Z")); assert.ok(finite(riverFlowLine(0.3)) && finite(bankLine(-1, 60)) && finite(bankLine(1, 60)));
});
test("river geometry: starts at the vanishing point, widens monotonically and stays inside the view", () => {
  assert.ok(Math.abs(riverY(0) - VP.y) < 1e-9); assert.ok(Math.abs(riverCenter(0) - VP.x) < 1e-9);
  let prev = 0; for (let i = 0; i <= 20; i++) { const t = i / 20, w = riverHalfWidth(t); assert.ok(w >= prev); prev = w; assert.ok(riverCenter(t) > 0 && riverCenter(t) < VIEW.w); }
  assert.ok(riverY(1) >= VIEW.h);
});
test("stars: requested count, inside the sky", () => { const s = stars(40); assert.equal(s.length, 40); for (const x of s) assert.ok(x.x >= 0 && x.x <= VIEW.w && x.y >= 0 && x.y < VP.y && x.o > 0 && x.o <= 1); });
