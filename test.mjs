// Logic tests for Rain Ledger — extracts the pure-logic block from index.html.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert';

const html = readFileSync(new URL('./game/index.html', import.meta.url), 'utf8');

// 1. Both inline scripts must parse.
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.equal(scripts.length, 2, 'expected 2 inline scripts');
for (const s of scripts) new vm.Script(s); // syntax check, throws on error
console.log('✓ syntax: both inline scripts parse');

// 2. Evaluate pure logic block.
const logic = html.split('/*__LOGIC_START__*/')[1].split('/*__LOGIC_END__*/')[0];
const ctx = {};
vm.createContext(ctx);
vm.runInContext(logic + '\n;this.out={LEVELS,hitDiff,diffPos,scoreFor,TOTAL_DIFFS,TOTAL_ITEMS,HINT_COST,TIME_COST,WRONG_TIME};', ctx);
const { LEVELS, hitDiff, diffPos, scoreFor, TOTAL_DIFFS, TOTAL_ITEMS } = ctx.out;

// 3. Content counts (winner-bar numbers).
assert.equal(LEVELS.length, 3);
assert.deepEqual(LEVELS.map(l => l.diffs.length), [7, 9, 11]);
assert.equal(TOTAL_DIFFS, 27);
assert.ok(TOTAL_ITEMS >= 90, `objects=${TOTAL_ITEMS}`);
console.log(`✓ content: 3 scenes, diffs 7+9+11=${TOTAL_DIFFS}, ${TOTAL_ITEMS} drawn objects`);

// 4. Every diff is well-formed, named, valued, in-bounds, references a real item.
const kinds = new Set();
for (const lv of LEVELS) {
  const ids = new Set(lv.items.map(i => i.id));
  assert.equal(ids.size, lv.items.length, 'duplicate item id in ' + lv.name);
  for (const d of lv.diffs) {
    kinds.add(d.kind);
    assert.ok(d.name.length > 12 && d.name === d.name.toUpperCase(), 'named find: ' + d.name);
    assert.ok(d.value >= 180 && d.value <= 320, 'value range ' + d.name);
    if (d.kind === 'extra') assert.ok(d.at && !ids.has(d.at.id));
    else assert.ok(ids.has(d.item), `diff references missing item ${d.item}`);
    const p = diffPos(lv, d);
    assert.ok(p && p.x >= 0 && p.x <= 560 && p.y >= 0 && p.y <= 420, 'in bounds ' + d.name);
  }
  // diff centres must not overlap each other's hit circles ambiguously
  const pts = lv.diffs.map(d => diffPos(lv, d));
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
    assert.ok(dist > 44, `${lv.name}: diffs ${i}/${j} too close (${dist.toFixed(0)}px)`);
  }
}
assert.deepEqual([...kinds].sort(), ['color', 'extra', 'missing', 'move', 'resize', 'text']);
console.log('✓ diffs: 6 kinds (color/extra/missing/move/resize/text), all named+valued, centres >44px apart');

// 5. Hit-testing: clicking each diff centre finds exactly it; far corner misses;
//    already-found diffs are not re-found.
for (const lv of LEVELS) {
  const found = new Set();
  lv.diffs.forEach((d, idx) => {
    const p = diffPos(lv, d);
    assert.equal(hitDiff(lv, found, p.x, p.y), idx, `hit ${d.name}`);
    found.add(idx);
    assert.notEqual(hitDiff(lv, found, p.x, p.y), idx, 'no double-count ' + d.name);
  });
  assert.equal(hitDiff(lv, new Set(), 4, 416), null, 'empty corner misses');
}
console.log('✓ hit-test: every diff centre hits, no double-count, empty corner misses');

// 6. Scoring / costs: streak bonus, night multiplier, hint & time costs visible.
const d0 = LEVELS[0].diffs[0];
assert.equal(scoreFor(d0, 0, false), d0.value);
assert.equal(scoreFor(d0, 4, false), d0.value + 100);
assert.equal(scoreFor(d0, 0, true), Math.round(d0.value * 1.5));
assert.equal(ctx.out.HINT_COST, 150);
assert.equal(ctx.out.TIME_COST, 200);
assert.equal(ctx.out.WRONG_TIME, 5);
console.log('✓ scoring: streak +25/step, night ×1.5, hint −150, buy-time −200, wrong −5s');

// 7. Self-contained: no external resources.
assert.ok(!/https?:\/\//.test(html), 'no external URLs');
assert.ok(!/<img|<link|@import|url\(/.test(html), 'no external assets');
console.log('✓ static: single file, zero external requests');

console.log('\nALL TESTS PASSED');
