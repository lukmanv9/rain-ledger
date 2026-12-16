// Logic tests for Rain Ledger — extracts the pure-logic block from game/index.html.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("./game/index.html", import.meta.url), "utf8");
let failures = 0;
function check(name, ok) {
  console.log((ok ? "pass " : "FAIL ") + name);
  if (!ok) failures++;
}

/* both inline scripts parse */
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
check("two inline scripts", scripts.length === 2);
for (const [i, src] of scripts.entries()) {
  let ok = true;
  try { new vm.Script(src); } catch { ok = false; }
  check("script " + i + " parses", ok);
}
check("zero external assets", !/https?:\/\//.test(html) && !/<link|<img/.test(html));

/* load the pure logic block */
const logic = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const ctx = {};
vm.createContext(ctx);
vm.runInContext(logic + "\n;this.__api = { SCENES, COSTS, PANEL_W, PANEL_H, itemById, diffCenter, totalDiffs, totalItems, findDiff, scoreFor };", ctx);
const { SCENES, COSTS, PANEL_W, PANEL_H, itemById, diffCenter, totalDiffs, totalItems, findDiff, scoreFor } = ctx.__api;

check("3 scenes", SCENES.length === 3);
check("diffs 7+9+11=27", SCENES.map(s => s.diffs.length).join("+") === "7+9+11" && totalDiffs() === 27);
check("93 objects", totalItems() === 93);
check("timers 90/100/110", SCENES.map(s => s.seconds).join("/") === "90/100/110");

const kinds = new Set();
for (const s of SCENES) {
  const ids = new Set(s.items.map(it => it[0]));
  check(s.name + ": unique item ids", ids.size === s.items.length);
  for (const d of s.diffs) {
    kinds.add(d.kind);
    check(s.name + ": " + d.name + " named+valued", d.name.length > 12 && d.value >= 180 && d.value <= 320);
    check(s.name + ": " + d.name + " references a real item", !!itemById(s, d.item));
    const c = diffCenter(s, d);
    check(s.name + ": " + d.name + " in bounds", c.x >= 20 && c.x <= PANEL_W - 20 && c.y >= 20 && c.y <= PANEL_H - 20);
  }
  /* diff centres far enough apart that one click cannot mean two rewrites */
  for (let i = 0; i < s.diffs.length; i++) {
    for (let j = i + 1; j < s.diffs.length; j++) {
      const a = diffCenter(s, s.diffs[i]), b = diffCenter(s, s.diffs[j]);
      check(s.name + ": centres " + i + "/" + j + " >44px apart", Math.hypot(a.x - b.x, a.y - b.y) > 44);
    }
  }
  /* hit-testing: every diff found at its centre, never double-counted */
  const found = new Set();
  s.diffs.forEach((d, i) => {
    const c = diffCenter(s, d);
    check(s.name + ": hit " + i, findDiff(s, found, c.x, c.y) === i);
    found.add(i);
    check(s.name + ": no double-count " + i, findDiff(s, found, c.x, c.y) === -1);
  });
  check(s.name + ": empty corner misses", findDiff(s, new Set(), 4, PANEL_H - 4) === -1);
}
check("6 diff kinds", ["color", "vanish", "appear", "move", "shrink", "text"].every(k => kinds.has(k)));

/* scoring + priced choices */
const d0 = SCENES[0].diffs[0];
check("base score", scoreFor(d0, 0, false) === d0.value);
check("streak bonus +25 each", scoreFor(d0, 3, false) === d0.value + 75);
check("night multiplier x1.5", scoreFor(d0, 0, true) === Math.round(d0.value * 1.5));
check("costs hint150 buy200 night10s wrong5s/50",
  COSTS.hint === 150 && COSTS.buyTime === 200 && COSTS.buySeconds === 15 &&
  COSTS.nightSeconds === 10 && COSTS.wrongSeconds === 5 && COSTS.wrongPoints === 50);

console.log(failures === 0 ? "\nALL TESTS PASSED" : "\n" + failures + " FAILURES");
process.exit(failures === 0 ? 0 : 1);
