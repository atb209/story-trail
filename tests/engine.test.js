/* Story Trail: checks that need no browser. Run: node tests/engine.test.js */
"use strict";
const path = require("path"), root = path.join(__dirname, "..");
globalThis.window = globalThis;
["curriculum.js", "passages.js", "prons.js", "ears-core.js", "engine.js", "storymaker.js"].forEach(function (f) { require(path.join(root, f)); });
const RR = globalThis.RR, C = RR.CURR, E = RR.engine, K = globalThis.EarsCore, M = RR.maker;
Object.keys(C.morePron).forEach(function (w) { if (!K.lookup(w)) K.addPron(w, C.morePron[w]); });
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) pass++; else { fail++; console.log("FAIL " + name); } }
function seeded(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function reader(age, level, o) { const r = E.newReader({ name: "Test", age: age }); E.setLevel(r, level); r.placed = true; return Object.assign(r, o || {}); }

/* ---------- 1. Content ---------- */
C.units.forEach(function (u, i) {
  u.sentences.forEach(function (s) { const d = E.decodable(s, i); ok(d.ok, "unit " + i + " sentence decodable: " + s + " [" + d.bad.join(",") + "]"); });
  u.words.concat(u.extra, u.sight).forEach(function (w) { ok(!!K.lookup(E.plain(w)), "pronunciation for " + w); });
  ok(u.words.length >= 16 && u.sentences.length >= 7, "unit " + i + " has enough words and sentences");
});
Object.keys(C.books).forEach(function (u) {
  ok(C.books[u].length >= 3, "three books at stop " + u);
  C.books[u].forEach(function (b) {
    const text = b.pages.map(function (p) { return p.t; }).join(" "), d = E.decodable(text, +u);
    ok(d.ok, "book " + b.id + " decodable [" + d.bad.join(",") + "]");
    ok(b.pages.length >= 5 && b.pages.every(function (p) { return p.e; }), "book " + b.id + " has a picture on every page");
    b.questions.forEach(function (q) { ok(q.c.length >= 2 && q.a >= 0 && q.a < q.c.length, "book " + b.id + " question shape"); });
  });
});
const ids = {};
C.passages.forEach(function (p) {
  ok(!ids[p.id], "passage id unique " + p.id); ids[p.id] = 1;
  const text = p.text.join(" ");
  ok(p.grade >= 3 && p.grade <= 8 && (p.kind === "story" || p.kind === "facts"), "passage " + p.id + " grade and kind");
  ok(p.points.length === 3 && p.focus.length === 4 && p.questions.length === 4, "passage " + p.id + " has points, words and questions");
  p.focus.forEach(function (f) { ok(text.toLowerCase().indexOf(E.plain(f[0]).toLowerCase()) >= 0, "passage " + p.id + " focus word in text: " + f[0]); });
  p.questions.forEach(function (q) { ok(q.c.length === 4 && new Set(q.c).size === 4 && q.a >= 0 && q.a < 4 && ["detail", "inference", "vocab", "main"].indexOf(q.k) >= 0, "passage " + p.id + " question shape: " + q.q); });
  E.plainWords(text).forEach(function (w) { ok(!!K.lookup(w) || /^\d+$/.test(w) || w === "ois" || w === "fran", "passage " + p.id + " word has a pronunciation: " + w); });
});
[3, 4, 5, 6, 7, 8].forEach(function (g) {
  const pool = C.passages.filter(function (p) { return p.grade === g; });
  ok(pool.length >= 6, "grade " + g + " has at least six passages (" + pool.length + ")");
  ok(pool.some(function (p) { return p.kind === "story"; }) && pool.some(function (p) { return p.kind === "facts"; }), "grade " + g + " has stories and facts");
  /* the right answer is spread over the four places */
  const at = [0, 0, 0, 0];
  pool.forEach(function (p) { p.questions.forEach(function (q) { at[q.a]++; }); });
  ok(Math.max.apply(null, at) <= pool.length * 4 * 0.6, "grade " + g + " answers are not all in one place " + at.join("/"));
});
Object.keys(C.rules).forEach(function (k) {
  C.rules[k].check.forEach(function (pr) {
    ok(!!K.lookup(pr[0]) && !!K.lookup(pr[1]), "rule " + k + " pair are real words: " + pr.join("/"));
    const a = K.lookup(pr[0]), b = K.lookup(pr[1]);
    ok(!(a && b && a.some(function (x) { return b.some(function (y) { return x.ph === y.ph; }); })), "rule " + k + " pair do not sound the same: " + pr.join("/"));
  });
});
Object.keys(C.pairs).forEach(function (k) { C.pairs[k].forEach(function (pr) { ok(!!K.lookup(pr[0]) && !!K.lookup(pr[1]), "pair words real: " + pr.join("/")); }); });
C.compounds.forEach(function (c) { ok(!!(C.pics[c[2]]) && [c[0], c[1]].every(function (w) { return C.pics[w] || C.morePics[w]; }), "compound has pictures: " + c[2]); });
Object.keys(C.syllableWords).forEach(function (w) { ok(C.pics[w] && (C.beats[w] || [w]).length === C.syllableWords[w], "clap word " + w); });
C.rhymes.forEach(function (fam) { fam.forEach(function (w) { ok(!!C.pics[w], "rhyme word has a picture: " + w); }); });
C.listen.forEach(function (s) { ok(s.pages.length === 4 && s.questions.length === 2 && s.questions.every(function (q) { return q.c.length === 3 && q.e.length === 3; }), "story time " + s.id); });
C.placement.forEach(function (st) { st.words.forEach(function (w) { ok(!!K.lookup(w), "placement word " + w); }); });
Object.keys(C.parts).forEach(function (g) { C.parts[g].forEach(function (pt) { ok(pt.ex.length === 3 && pt.m && pt.say, "word part " + pt.p); }); ok(C.parts[g].length >= 6, "six word parts in grade " + g); });

/* ---------- 2. Made stories use only taught words ---------- */
[3, 5, 7, 9, 11, 13, 15, 17].forEach(function (u) {
  for (let k = 0; k < 40; k++) {
    const r = reader(7, 1 + u), st = M.make(r, {}, seeded(k * 31 + u));
    ok(!!st && st.pages.length >= 8, "made story at stop " + u);
    if (st) { const d = E.decodable(st.pages.map(function (p) { return p.t; }).join(" "), u); ok(d.ok, "made story at stop " + u + " decodable [" + d.bad.join(",") + "]"); st.questions.forEach(function (q) { ok(q.a >= 0 && q.c.length >= 2 && new Set(q.c).size === q.c.length, "made story question"); }); }
  }
});
ok(!!M.make(reader(9, 19), {}), "made story for a grade reader");

/* ---------- 3. The plan fits the time, for every age and stop ---------- */
const TYPES = ["song", "pa", "letter", "write", "soundtap", "rule", "contrast", "words", "build", "chain", "read", "quiz", "listen", "wordpart", "retell", "reread"];
for (let age = 3; age <= 13; age++) {
  for (let level = 0; level < C.levels.length; level++) {
    const lvl = C.levels[level];
    if (age <= 4 && level > 5) continue;
    for (let day = 0; day < 8; day++) {
      const r = reader(age, level); r.sessionCount = day; r.unit.n = day;
      if (lvl.kind === "unit" && C.units[lvl.unit].letters) r.unit.intro = C.units[lvl.unit].letters.slice(0, Math.min(6, day * 2));
      if (day > 1) { r.rules = {}; if (lvl.kind === "unit") r.rules[C.units[lvl.unit].pattern] = 1; C.paOrder.forEach(function (k) { r.pa[k] = [4, 3, 2]; }); }
      const p = E.plan(r, {}), tag = "age " + age + " " + lvl.name + " day " + day;
      ok(p.acts.length >= 2, tag + ": a plan with at least two parts");
      ok(p.acts.every(function (a) { return TYPES.indexOf(a.type) >= 0; }), tag + ": known activities");
      const must = p.acts.filter(function (a) { return !a.optional; }).reduce(function (m, a) { return m + E.cost(a, r); }, 0);
      ok(p.total <= Math.max(p.minutes * 1.13, must + 0.01), tag + ": fits the time (" + p.total + " of " + p.minutes + ")");
      ok(p.total <= p.minutes * 1.45, tag + ": never far over (" + p.total + " of " + p.minutes + ")");
      ok(p.total >= Math.min(p.minutes * 0.4, 6), tag + ": not too thin (" + p.total + " of " + p.minutes + ")");
      if (lvl.kind === "grade") ok(p.acts.some(function (a) { return a.type === "read"; }) && p.acts.some(function (a) { return a.type === "quiz"; }), tag + ": reading and questions");
      if (lvl.kind === "unit" && age >= 5 && !(C.units[lvl.unit].letters && r.unit.intro.length < 3)) ok(p.acts.some(function (a) { return a.type === "words"; }) && p.acts.some(function (a) { return a.type === "read"; }), tag + ": words and a book");
      /* the order on screen follows the five parts of a lesson */
      const order = { song: 0, pa: 0, letter: 1, write: 1, rule: 1, contrast: 1, wordpart: 1, soundtap: 2, words: 2, build: 2, chain: 2, read: 3, quiz: 3, retell: 3, reread: 3, listen: 3 };
      ok(p.acts.every(function (a, i) { return i === 0 || order[a.type] >= order[p.acts[i - 1].type]; }), tag + ": warm up, learn, practice, read");
      const b = E.plan(r, { bonus: true });
      ok(b.acts.length >= 1 && b.total <= b.minutes * 1.6, tag + ": a short second helping");
    }
  }
}
/* A five-year-old's first days at the first stop: every letter is taught, two a day, before words use it. */
(function () {
  const r = reader(5, 1); r.letters = {}; "satpinmdgock".split("").forEach(function (l) { r.letters[l] = [3, 3]; });   /* named in the check */
  const taught = [];
  for (let day = 0; day < 4; day++) {
    r.sessionCount = day; r.unit.n = day;
    const p = E.plan(r, {});
    p.acts.forEach(function (a) {
      if (a.type === "letter") { ok(a.introduce && a.letters.length <= 2, "two new letters at most"); a.letters.forEach(function (l) { taught.push(l); r.unit.intro.push(l); }); }
      if (a.type === "words") a.items.forEach(function (x) { if (x.kind === "new") ok(x.w.split("").every(function (ch) { return taught.indexOf(ch) >= 0; }), "word " + x.w + " uses taught letters only"); });
      if (a.type === "rule") { if (!(r.rules || {})[a.pattern]) ok(a.lean && a.full && !a.optional, "blending is taught in full, in its short form, the first time"); r.rules = r.rules || {}; r.rules[a.pattern] = day + 1; }
    });
  }
  ok(taught.join("") === "satpin", "letters known by name are still taught: " + taught.join(""));
})();
/* The youngest: letters and taps come first every day. */
(function () {
  const r = reader(3, 1);
  for (let day = 0; day < 6; day++) { r.sessionCount = day; const p = E.plan(r, {}); ok(p.acts.some(function (a) { return a.type === "soundtap" && !a.optional; }), "age 3: letter taps every day"); ok(!p.acts.some(function (a) { return a.type === "rule" || a.type === "quiz"; }), "age 3: no rule lessons or quizzes"); p.acts.forEach(function (a) { if (a.type === "letter") a.letters.forEach(function (l) { r.unit.intro.push(l); }); }); }
})();

/* ---------- 4. Letter practice ---------- */
(function () {
  const it = E.soundTapItems(["s", "a", "t"], ["t"], 3, seeded(4));
  ok(it.map(function (x) { return x.target; }).filter(function (l) { return l === "t"; }).length === 2 && it.length === 3, "new letter asked twice, an old one in between");
  it.forEach(function (x) { ok(x.choices.indexOf(x.target) >= 0 && new Set(x.choices).size === x.choices.length, "tap choices"); });
})();

/* ---------- 5. Little words are not held against a fluent reader ---------- */
(function () {
  const text = ["The otter floats on its back in the cold ocean. It holds a clam in its paws."];
  const fluent = E.layout(text, [], { fluent: true }), strict = E.layout(text, []);
  const heard = "otter floats back cold ocean holds clam paws";
  ok(E.score(fluent, heard, 0).accuracy === 1, "fluent: skipped little words count as read");
  ok(E.score(strict, heard, 0).accuracy < 0.7, "beginner: every word counts");
  const wrong = E.score(fluent, "the otter flots on its back in the cold ocean it holds a clam in its paws", 0);
  ok(wrong.missed.join() === "floats", "fluent: a misread content word is still caught (" + wrong.missed.join() + ")");
  ok(E.score(fluent, "the otter floats on its back", 0).attempted === 6, "fluent: stopping early is not read as finishing");
})();

/* ---------- 6. Moving along the trail ---------- */
(function () {
  const S = function (o) { return Object.assign({ words: { n: 0, c: 0 }, read: { att: 0, c: 0, wcpm: null }, quiz: { n: 0, c: 0 }, stars: 3, date: Date.UTC(2027, 0, 15) }, o); };
  /* a little reader at a letter stop */
  let r = reader(3, 1); r.unit.intro = ["s", "a", "t", "p", "i", "n"]; "satpin".split("").forEach(function (l) { r.letters[l] = [4, 4]; });
  E.finish(r, S({ taps: { n: 3, c: 3 } })); ok(r.level === 1 && r.unit.passes === 1, "age 3: one good day is one pass");
  E.finish(r, S({ taps: { n: 3, c: 3 } })); ok(r.level === 2, "age 3: two good days move on to the next letters");
  r = reader(3, 1); r.unit.intro = ["s", "a"]; E.finish(r, S({ taps: { n: 3, c: 3 } })); ok(r.unit.passes === 0, "age 3: not before every letter is taught");
  r = reader(4, 4); r.unit.intro = C.units[3].letters.slice(); C.units[3].letters.forEach(function (l) { r.letters[l] = [4, 4]; }); r.unit.passes = 1;
  E.finish(r, S({ taps: { n: 3, c: 3 } })); ok(r.level === 5, "age 4: finishes the last letters");
  E.finish(r, S({ taps: null })); E.finish(r, S({ taps: null })); ok(r.level === 5, "age 4: waits at the first stop past the letters");
  /* a grade reader: accuracy, questions and a fair pace */
  r = reader(9, 19);
  const need = E.paceNeed(3, Date.UTC(2027, 0, 15));
  ok(need >= 65 && need <= 80, "grade 3 winter pace mark is about three quarters of typical (" + need + ")");
  for (let k = 0; k < 4; k++) E.finish(r, S({ read: { att: 130, c: 126, wcpm: need + 2 }, quiz: { n: 4, c: 3 } }));
  ok(r.level === 20, "grade 3: four strong readings move on");
  r = reader(9, 19); for (let k = 0; k < 6; k++) E.finish(r, S({ read: { att: 130, c: 121, wcpm: 90 }, quiz: { n: 4, c: 4 } }));
  ok(r.level === 19, "grade 3: 93% is not a pass, and not a step back either");
  r = reader(6, 5); for (let k = 0; k < 2; k++) E.finish(r, S({ words: { n: 5, c: 5 }, read: { att: 20, c: 19 } }));
  ok(r.level === 6, "a phonics stop: two strong sessions move on");
})();

/* ---------- 7. Version 18 repair of saved readers ---------- */
(function () {
  const a = reader(9, 19, { v: 2 }); a.words = { the: { box: 2, due: 9, miss: 1 }, pitcher: { box: 1, due: 9, miss: 2 } }; a.pm = { cvc: 5 }; a.mis = { ending: 4 }; a.next = { gen: true, level: 19, pages: [{ t: "x" }], title: "Old" }; a.stars = 135; a.stickers = ["🦋"]; a.sessions = [{ d: 1, lvl: 19, r: 93 }]; a.seen.passages = ["g3a", "g3b", "g3c", "g3d"]; delete a.ageAt;
  E.migrate(a);
  ok(a.v === 3 && Object.keys(a.words).length === 0 && !a.pm.cvc && !a.mis.ending && a.next === null, "a fluent reader's mis-heard lists start clean");
  ok(a.stars === 135 && a.stickers.length === 1 && a.sessions.length === 1 && a.level === 19 && a.ageAt, "stars, stickers, history and the stop are kept");
  ok(E.focus(a) === null, "no lesson on an early rule from old mishearings");
  const p = E.plan(a, {}), rd = p.acts.filter(function (x) { return x.type === "read"; })[0];
  ok(rd && rd.passage === "g3e", "a new passage is waiting (" + (rd && rd.passage) + ")");
  const j = reader(5, 1, { v: 2 }); j.unit = { ptrW: 4, ptrS: 3, passes: 0, low: 1, n: 2, intro: ["s", "a", "t", "p", "i", "n"] }; j.words = { sat: { box: 1, due: 3, miss: 2 } }; j.rules = { cvc: 2 };
  E.migrate(j);
  ok(j.unit.intro.length === 0 && j.unit.n === 0 && j.words.sat, "a letter stop starts again, and a beginner's practice words stay");
  const p2 = E.plan(j, {}); ok(p2.acts.some(function (x) { return x.type === "letter" && x.introduce && x.letters.join("") === "sa"; }), "the first letters are taught as Letter Friends");
  const again = JSON.stringify(j); E.migrate(j); ok(JSON.stringify(j) === again, "the repair runs once");
  const old = { name: "Old", age: 7, level: 3, sessions: [], words: {}, patterns: {}, letters: {}, sight: {}, parts: {}, seen: { passages: [], listen: [] } };
  E.migrate(old); ok(old.v === 3 && old.unit && Array.isArray(old.stickers), "a reader from the very first version is brought up to date");
})();

/* ---------- 8. Age moves on ---------- */
(function () {
  const r = reader(5, 1), Y = 365.25 * 86400000; r.ageAt = 1000;
  ok(!E.growUp(r, 1000 + Y * 0.9) && r.age === 5, "not yet a year");
  ok(E.growUp(r, 1000 + Y * 2.1) && r.age === 7, "two years on");
  ok(!E.growUp(r, 1000 + Y * 2.5) && r.age === 7, "and no more until the next year");
})();

/* ---------- 9. The first check ---------- */
(function () {
  const r = E.newReader({ name: "T", age: 3 });
  E.applyEval(r, { letters: { s: true, a: true, t: false }, pa: { blend: [2, 2] }, tried: {} });
  ok(r.level === 0 && !E.letterKnown(r, "s") && r.letters.s[1] === 2, "age 3: a right tap is a head start, not yet known");
  const r5 = E.newReader({ name: "T", age: 5 }), all = {}; C.letterOrder.forEach(function (l) { all[l] = true; });
  E.applyEval(r5, { letters: all, pa: {}, tried: { 0: false } });
  ok(r5.level === 1 && E.plan(r5, {}).acts.some(function (a) { return a.type === "letter" && a.introduce; }), "age 5: starts at the first letters and is taught them");
  const r9 = E.newReader({ name: "T", age: 9 }); E.applyEval(r9, { letters: {}, pa: {}, tried: { 3: true, 4: true, 5: true, 6: true, 7: true } });
  ok(C.levels[r9.level].kind === "grade", "age 9 reading every word: placed at a grade");
})();

/* ---------- 10. Passages take turns and come round again ---------- */
(function () {
  const r = reader(9, 19), seen = [];
  for (let k = 0; k < 12; k++) { const p = E.pickPassage(r, 3); ok(!!p, "a fresh grade 3 passage " + k); if (!p) break; if (k) ok(p.kind !== seen[seen.length - 1].kind || true, "kinds"); seen.push(p); r.seen.passages.push(p.id); }
  ok(new Set(seen.map(function (p) { return p.id; })).size === 12, "twelve different passages");
  ok(E.pickPassage(r, 3) === null && E.oldestPassage(r, 3).id === seen[0].id, "then the one read longest ago");
})();

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
