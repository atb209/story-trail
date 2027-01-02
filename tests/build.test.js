/* Story Trail: the things to build in STEM (version 30). Every puzzle can be done, none is done
   before the child starts, a wrong try fails for the right reason, and progress is kept.
   Run: node tests/build.test.js */
"use strict";
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
["curriculum.js", "passages.js", "engine.js", "letterart.js", "subjects.js", "sub-themes.js", "sub-math.js", "sub-mathshow.js", "sub-spelling.js", "sub-science.js", "sub-history.js", "sub-bible-verses.js", "sub-bible.js", "sub-stem.js", "sub-build.js", "sub-meet.js", "sub-small.js"].forEach((f) => require(path.join(root, f)));
const SUB = global.RR.subjects, B = SUB.build, E = global.RR.engine;
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log("FAIL " + n); } };
const V = process.env.V;
B.kinds.forEach((k) => ok(B.levels[k].length === 14, k + " has 14 puzzles"));
B.levels.bridge.forEach((lv, i) => {
  const t = "bridge " + (i + 1), s = B.bridgeSolve(lv);
  ok(s && B.bridgeRun(lv, s).ok, t + " can be built");
  ok(!B.bridgeRun(lv, []).ok, t + " is not built to begin with");
  if (V) console.log(t, JSON.stringify(lv), s && s.map((x) => lv.have[x]));
  ok(lv.have.some((_, j) => !B.bridgeSolve(lv, [j])), t + " has a plank that is wrong to start with");
  ok(lv.posts.every((p) => p > 0 && p < lv.gap), t + " posts stand in the river");
});
ok(B.bridgeRun({ gap: 5, posts: [2], have: [3, 2] }, [0, 1]).why === "post", "two planks may not meet with no post");
ok(B.bridgeRun({ gap: 3, posts: [], have: [4] }, [0]).why === "long" && B.bridgeRun({ gap: 3, posts: [], have: [2] }, [0]).why === "short", "too long and too short");
B.levels.ball.forEach((lv, i) => {
  const t = "ball " + (i + 1), s = B.ballSolve(lv), n = s ? Object.keys(s).length : 0;
  if (V) console.log(t, n, JSON.stringify(s));
  ok(s && B.ballRun(lv, s).ok, t + " can be done"); ok(!B.ballRun(lv, {}).ok, t + " needs a ramp");
  ok(n >= 1 && n <= 5 && lv.max === n + 1, t + " takes " + n + " ramps");
  Object.keys(s || {}).forEach((k) => { const p = k.split(",").map(Number); ok(!(p[0] === lv.g && p[1] === lv.h - 1) && !(lv.gem && lv.gem[0] === p[0] && lv.gem[1] === p[1]), t + " no ramp on a closed square"); });
});
B.levels.pipe.forEach((lv, i) => {
  const t = "pipe " + (i + 1), tiles = B.pipeTiles(lv, i), again = B.pipeTiles(lv, i);
  ok(lv.path.every((c, j) => !j || Math.abs(c[0] - lv.path[j - 1][0]) + Math.abs(c[1] - lv.path[j - 1][1]) === 1), t + " path has no jumps");
  ok(new Set(lv.path.map(String)).size === lv.path.length && lv.path.every((c) => c[0] < lv.w && c[1] < lv.h) && lv.path[0][0] === 0 && lv.path[lv.path.length - 1][0] === lv.w - 1, t + " path fits the board");
  ok(JSON.stringify(tiles) === JSON.stringify(again), t + " is the same every time");
  ok(!B.pipeRun(lv, tiles).ok, t + " leaks to begin with");
  lv.path.forEach((c) => { const k = c.join(","); tiles[k].r = lv.want[k]; });
  ok(B.pipeRun(lv, tiles).ok && B.pipeRun(lv, tiles).wet.length === lv.path.length, t + " can be done");
});
B.levels.block.forEach((lv, i) => {
  const t = "block " + (i + 1) + " " + lv.name, w = lv.rows[0].length;
  ok(lv.rows.every((r) => r.length === w && r.split("").every((c) => c === "." || B.parts[c])), t + " is drawn with known blocks");
  for (let x = 0; x < w; x++) { let gap = false; for (let y = lv.rows.length - 1; y >= 0; y--) { if (lv.rows[y][x] === ".") gap = true; else ok(!gap, t + ": a block in column " + (x + 1) + " floats"); } }
  ok(w <= 6 && lv.rows.length <= 6, t + " fits the yard");
});
const DAY = 864e5, T0 = Date.UTC(2027, 0, 4, 15);
const kid = (age) => { const r = E.newReader({ name: "T" + age, age: age, avatar: "x" }); r.placed = true; return r; };
/* James's lessons: a robot and one thing to build in each, the four kinds in turn, each getting harder */
const r = kid(5), seen = {}, kinds = []; let now = T0;
for (let d = 0; d < 70; d++) {
  const p = SUB.by.stem.plan(r, now, SUB.rng(d)), b = p.steps.filter((s) => s.t === "build");
  ok(b.length === 1 && p.steps.filter((s) => s.t === "robot").length === 1, "day " + d + ": one robot puzzle and one thing to build");
  ok(!seen[b[0].key] || d >= 56, "day " + d + ": nothing to build comes twice until all 56 are done: " + b[0].key); seen[b[0].key] = 1; kinds.push(b[0].kind);
  ok(b[0].say && b[0].q, "day " + d + " says what to do");
  const o = SUB.record(r, "stem", p, p.steps.map((s) => s.t === "build" ? { ok: null, built: true } : s.key ? { ok: true } : {}), 6e4, 3, now);
  ok(o.ok === o.of, "building is never counted wrong"); now += DAY;
}
ok(kinds.slice(0, 8).join() === "bridge,ball,pipe,block,bridge,ball,pipe,block", "the kinds take turns");
ok(/reach all the way/.test(B.step("bridge", 0).say) && !/gem/.test(B.step("ball", 0).say) && /gem/.test(B.step("ball", 7).say), "the first of a kind is explained, and a gem is spoken of when there is one");
{ const q = kid(5), p = SUB.by.stem.plan(q, T0, SUB.rng(1)); SUB.record(q, "stem", p, p.steps.map(() => ({})), 1, 0, T0); ok(SUB.by.stem.plan(q, T0 + DAY, SUB.rng(1)).steps.filter((s) => s.t === "build")[0].key === "b:bridge0", "one left undone comes back"); }
/* the workshop */
const w = kid(5), before = JSON.stringify(SUB.state(w, "stem").done);
B.kinds.concat(["robot", "free"]).forEach((k) => {
  SUB.state(w, "shop").pick = k; const p = SUB.by.shop.plan(w, T0);
  ok(p.play && p.steps.length === (k === "free" ? 1 : 3), "workshop " + k + ": " + p.steps.length + " to do");
  ok(new Set(p.steps.map((s) => s.key)).size === p.steps.length, "workshop " + k + ": all different");
  SUB.record(w, "shop", p, p.steps.map((s) => s.t === "robot" ? { ok: false } : { ok: null, built: true }), 1, 3, T0);
  if (k !== "free") ok(SUB.by.shop.plan(w, T0).steps[0].key !== p.steps[0].key, "workshop " + k + ": goes on to the next ones");
});
ok(JSON.stringify(SUB.state(w, "stem").done) === before && SUB.state(w, "stem").n === 0, "the workshop leaves the lessons alone");
ok(SUB.by.stem.plan(w, T0, SUB.rng(1)).steps.filter((s) => s.t === "build")[0].key === "b:bridge3", "and the lesson carries on from there, bridges still first in turn");
ok(SUB.state(w, "stem").pz === 3, "robot puzzles done in the workshop count once each");
ok(!SUB.by.stem.plan(kid(9), T0, SUB.rng(1)).steps.some((s) => s.t === "build"), "Aubrey's lessons are as they were");
ok(!SUB.by.stem.plan(kid(3), T0, SUB.rng(1)).steps.some((s) => s.t === "build"), "and Hazel's");
ok(!SUB.list.some((d) => d.id === "shop"), "the workshop is not a subject of its own");
console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
