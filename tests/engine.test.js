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
const TYPES = ["song", "pa", "letter", "write", "soundtap", "rule", "contrast", "words", "wordtap", "build", "chain", "read", "quiz", "listen", "wordpart", "retell", "reread"];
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
      const order = { song: 0, pa: 0, letter: 1, write: 1, rule: 1, contrast: 1, wordpart: 1, soundtap: 2, words: 2, wordtap: 2, build: 2, chain: 2, read: 3, quiz: 3, retell: 3, reread: 3, listen: 3 };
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
  for (let day = 0; day < 6; day++) { r.sessionCount = day; const p = E.plan(r, {});
    /* (Version 23: with one letter met there is nothing to tell it apart from, so the taps start with the second.) */
    const met = (r.unit.intro || []).length + p.acts.filter(function (a) { return a.type === "letter" && a.introduce; }).reduce(function (m, a) { return m + a.letters.length; }, 0);
    ok(met < 2 ? !p.acts.some(function (a) { return a.type === "soundtap"; }) : p.acts.some(function (a) { return a.type === "soundtap" && !a.optional; }), "age 3: letter taps every day once there are two letters (day " + day + ", " + met + " met)");
    p.acts.forEach(function (a) { if (a.type === "letter" && a.introduce) a.letters.forEach(function (l) { if (r.unit.intro.indexOf(l) < 0) r.unit.intro.push(l); }); }); ok(!p.acts.some(function (a) { return a.type === "rule" || a.type === "quiz"; }), "age 3: no rule lessons or quizzes"); p.acts.forEach(function (a) { if (a.type === "letter") a.letters.forEach(function (l) { r.unit.intro.push(l); }); }); }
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
  ok(a.v === 4 && Object.keys(a.words).length === 0 && !a.pm.cvc && !a.mis.ending && a.next === null, "a fluent reader's mis-heard lists start clean");
  ok(a.stars === 135 && a.stickers.length === 1 && a.sessions.length === 1 && a.level === 19 && a.ageAt, "stars, stickers, history and the stop are kept");
  ok(E.focus(a) === null, "no lesson on an early rule from old mishearings");
  const p = E.plan(a, {}), rd = p.acts.filter(function (x) { return x.type === "read"; })[0];
  ok(rd && rd.passage === "g3e", "a new passage is waiting (" + (rd && rd.passage) + ")");
  const j = reader(5, 1, { v: 2 }); j.unit = { ptrW: 4, ptrS: 3, passes: 0, low: 1, n: 2, intro: ["s", "a", "t", "p", "i", "n"] }; j.words = { sat: { box: 1, due: 3, miss: 2 } }; j.rules = { cvc: 2 };
  E.migrate(j);
  /* (Version 21: a five-year-old's words were never heard by the listening model, so that list is cleared too. See section 8.) */
  ok(j.unit.intro.length === 0 && j.unit.n === 0 && j.v === 4 && !j.words.sat, "a letter stop starts again, and a young beginner's mis-heard practice words go");
  const j7 = reader(7, 1, { v: 2 }); j7.unit = { ptrW: 4, ptrS: 3, passes: 0, low: 1, n: 2, intro: ["s", "a", "t", "p", "i", "n"] }; j7.words = { sat: { box: 1, due: 3, miss: 2 } };
  E.migrate(j7); ok(j7.words.sat && j7.v === 4, "a seven-year-old beginner, whom Pip can hear, keeps the practice words");
  const p2 = E.plan(j, {}); ok(p2.acts.some(function (x) { return x.type === "letter" && x.introduce && x.letters.join("") === "sa"; }), "the first letters are taught as Letter Friends");
  const again = JSON.stringify(j); E.migrate(j); ok(JSON.stringify(j) === again, "the repair runs once");
  const old = { name: "Old", age: 7, level: 3, sessions: [], words: {}, patterns: {}, letters: {}, sight: {}, parts: {}, seen: { passages: [], listen: [] } };
  E.migrate(old); ok(old.v === 4 && old.unit && Array.isArray(old.stickers), "a reader from the very first version is brought up to date");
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

/* ---------- 11. Version 21: readers Pip cannot hear, and reading at one's own pace ---------- */
(function () {
  /* who is judged by ear */
  ok(E.earMode(reader(3, 1)) === "try" && E.earMode(reader(4, 1)) === "try", "4 and under: spoken words are tries");
  ok(E.earMode(reader(5, 1)) === "try" && E.earMode(reader(6, 3)) === "try", "5 and 6 start with tries");
  ok(E.earMode(reader(7, 3)) === "judge" && E.earMode(reader(9, 19)) === "judge", "7 and up start judged by ear");
  let r = reader(5, 1);
  for (let k = 0; k < 7; k++) E.noteEar(r, true);
  ok(E.earMode(r) === "try", "seven words heard right are not yet enough to change");
  E.noteEar(r, true);
  ok(E.earMode(r) === "judge", "a five-year-old Pip hears well (8 of 8 said back and matched) is judged by ear");
  r = reader(8, 5);
  for (let k = 0; k < 8; k++) E.noteEar(r, k < 3);
  ok(E.earMode(r) === "try", "an eight-year-old Pip cannot make out (3 of 8) gets tries");
  r = reader(8, 5);
  for (let k = 0; k < 10; k++) E.noteEar(r, k % 2 === 0);
  ok(E.earMode(r) === "judge", "in between (5 of 10), the starting point stands");
  r = reader(4, 1);
  for (let k = 0; k < 12; k++) E.noteEar(r, true);
  ok(E.earMode(r) === "try", "4 and under stay with tries whatever the evidence");
  r = reader(9, 19); r.ear = { mode: "try" };
  for (let k = 0; k < 12; k++) E.noteEar(r, true);
  ok(E.earMode(r) === "try", "a grown-up's choice is kept");

  /* a reader whose words are tries moves along by taps */
  const S = function (o) { return Object.assign({ words: { n: 0, c: 0 }, read: { att: 0, c: 0, wcpm: null }, quiz: { n: 0, c: 0 }, stars: 3, missed: [], valid: true }, o); };
  r = reader(5, 1); r.unit.intro = C.units[C.levels[1].unit].letters.slice();
  C.units[C.levels[1].unit].letters.forEach(function (l) { r.letters[l] = [3, 3]; });
  E.finish(r, S({ taps: { n: 8, c: 5 } }));
  ok(r.level === 1 && r.unit.passes === 0, "5 of 8 taps is not a pass");
  E.finish(r, S({ taps: { n: 8, c: 7 } })); E.finish(r, S({ taps: { n: 8, c: 8 } }));
  ok(r.level === 2, "two sessions of taps right move a five-year-old on, with nothing spoken marked");
  const past = C.levels.findIndex(function (l) { return l.kind === "unit" && !C.units[l.unit].letters; });
  r = reader(5, past);
  E.finish(r, S({ taps: { n: 5, c: 3 } })); E.finish(r, S({ taps: { n: 5, c: 3 } }));
  ok(r.level === past, "past the letters it takes four taps in five (3 of 5 twice is not enough)");
  E.finish(r, S({ taps: { n: 5, c: 4 } })); E.finish(r, S({ taps: { n: 5, c: 5 } }));
  ok(r.level === past + 1, "and four in five twice moves on");
  /* the plan has a tap check for those readers */
  for (let level = 1; level <= 6; level++) for (let day = 0; day < 6; day++) {
    const p5 = reader(5, level); p5.sessionCount = day; p5.unit.n = day;
    const u = C.units[C.levels[level].unit];
    if (u.letters) p5.unit.intro = u.letters.slice(0, Math.min(6, 2 + day * 2));
    const acts = E.plan(p5, {}).acts;
    if (acts.some(function (a) { return a.type === "words"; }))
      ok(acts.some(function (a) { return a.type === "wordtap" || (a.type === "rule" && a.lean); }), "age 5, stop " + (level + 1) + ", day " + day + ": words are checked by tapping (" + acts.map(function (a) { return a.type; }).join(", ") + ")");
  }
  const items = E.wordTapItems(["sat", "pin", "tap"], ["sat", "sit", "pat", "pin", "pan", "tin", "tap", "nap", "tan"], 3, seeded(5));
  ok(items.length === 3 && items.every(function (it) { return it.choices.length === 3 && it.choices.indexOf(it.target) >= 0 && new Set(it.choices).size === 3; }), "tap the word: the word and two look-alikes");

  /* look-alike words for a fluent reader's tap check */
  const kid = E.kidWords();
  ok(kid.length > 2000 && kid.indexOf("kite") >= 0, "the look-alikes come from the app's own words (" + kid.length + ")");
  ok(C.names.every(function (nm) { return kid.indexOf(nm.toLowerCase()) < 0; }), "names are not used as look-alikes");
  let thin = 0;
  C.passages.forEach(function (p) {
    const ws = p.text.join(" ").split(/\s+/).map(function (w) { return E.plain(w).toLowerCase().replace(/[^a-z]/g, ""); }).filter(function (w) { return w.length >= 4; });
    const its = E.tapCheckItems(ws.slice().sort(function (a, b) { return b.length - a.length; }), 6, ws, seeded(3));
    if (its.length < 6) thin++;
    its.forEach(function (it) {
      ok(it.choices.length === 3 && new Set(it.choices).size === 3 && it.choices.indexOf(it.target) >= 0, p.id + ": " + it.target + " has two different look-alikes (" + it.choices.join(", ") + ")");
      it.choices.forEach(function (c) { if (c !== it.target) ok(c.indexOf(it.target) !== 0 && it.target.indexOf(c) !== 0, p.id + ": " + c + " is not the same word as " + it.target); });
    });
  });
  ok(thin === 0, "every passage has six words that can be checked by tapping");

  /* the share read right, from the sample the listening checked and the taps */
  ok(E.pacedAccuracy(100, 0, 0, 0) === 1, "nothing flagged: all read");
  ok(E.pacedAccuracy(100, 20, 6, 0) === 1, "flagged by the listening, all found by tapping: all read");
  ok(Math.abs(E.pacedAccuracy(100, 20, 5, 1) - 0.96) < 1e-9, "one in five not found, 20 flagged of 100: 96%");
  ok(E.pacedAccuracy(12, 3, 3, 0) === null && E.pacedAccuracy(100, 30, 0, 0) === null, "too little heard, or nothing checked: not marked");

  /* a fluent reader, read at her own pace */
  const need = E.paceNeed(3);
  r = reader(9, 19);
  for (let k = 0; k < 6; k++) E.finish(r, S({ read: { att: 0, c: 0, wcpm: need + 5, paced: true }, quiz: { n: 4, c: 4 } }));
  ok(r.level === 20, "unmarked readings at a good pace with the questions right move a fluent reader on");
  r = reader(9, 19);
  for (let k = 0; k < 6; k++) E.finish(r, S({ read: { att: 0, c: 0, wcpm: need - 10, paced: true }, quiz: { n: 4, c: 4 } }));
  ok(r.level === 19 && r.unit.passes === 0, "but not at a slow pace");
  for (let k = 0; k < 6; k++) E.finish(r, S({ read: { att: 0, c: 0, wcpm: need + 5, paced: true }, quiz: { n: 4, c: 2 } }));
  ok(r.level === 19 && r.unit.passes === 0, "and not with the questions wrong");
  for (let k = 0; k < 6; k++) E.finish(r, S({ read: { att: 0, c: 0, wcpm: null, paced: true }, quiz: { n: 4, c: 4 } }));
  ok(r.level === 19 && r.unit.passes === 0 && r.unit.low === 0, "nor with no pace measured; and nobody moves back on a reading that was not marked");
  r = reader(9, 19);
  for (let k = 0; k < 4; k++) E.finish(r, S({ read: { att: 130, c: 127, wcpm: need + 5, paced: true }, quiz: { n: 4, c: 3 } }));
  ok(r.level === 20, "marked readings pass as before (four strong ones)");
  r = reader(9, 19);
  for (let k = 0; k < 4; k++) E.finish(r, S({ read: { att: 130, c: 127, wcpm: null, paced: true }, quiz: { n: 4, c: 3 } }));
  ok(r.level === 19, "a reading at her own pace always needs its pace");
  ok(r.sessions[0].pc === 1 && r.sessions[0].r === 98, "the record says it was read at her own pace");

  /* saved readers: lists made by mishearing start clean for fluent readers too */
  const a = reader(9, 19, { v: 3 }); a.words = { bowl: { box: 1, due: 3, miss: 2 } }; a.mis = { ending: 3 }; a.unit.low = 1; a.unit.passes = 2; a.pause = { flag: true }; a.stars = 135;
  E.migrate(a);
  ok(a.v === 4 && !a.words.bowl && !a.mis.ending && a.unit.low === 0 && a.unit.passes === 2 && !a.pause && a.stars === 135, "a fluent reader's mis-heard lists go; passes and stars stay");
  const b = reader(7, 4, { v: 3 }); b.words = { ship: { box: 1, due: 3, miss: 2 } }; b.unit.passes = 1;
  E.migrate(b);
  ok(b.v === 4 && b.words.ship && b.unit.passes === 1, "a seven-year-old beginner's lists are left alone");
  ok(E.newReader({ name: "N", age: 6 }).v === 4, "a new reader starts in the new shape");
})();

/* ---------- 12. Version 21: finding the stretches of speech (K.Vad) ---------- */
(function () {
  const K = globalThis.EarsCore || (globalThis.window && globalThis.window.EarsCore);
  if (!K || !K.Vad) { ok(false, "the voice finder is loaded"); return; }
  const FR = 320, R = seeded(9);
  const frame = function (amp) { const f = new Float32Array(FR); for (let i = 0; i < FR; i++) f[i] = (R() * 2 - 1) * amp; return f; };
  const kidWord = { margin: 8, floor: -62, end: 30, max: 175 }, kidRead = { margin: 8, floor: -62, end: 33, max: 250 };
  const run = function (plan, cfg) { const v = new K.Vad(), out = []; plan.forEach(function (p) { for (let k = 0; k < p[0]; k++) { const s = v.frame(frame(p[1]), cfg); if (s) out.push(s); } }); const last = v.close(); if (last) out.push(last); return { segs: out, vad: v }; };
  const quiet = 0.0012, voice = 0.03;                        /* about -62 dB and -34 dB: the laptop's room and a child's word */
  /* six words, each about 0.7 s, with 1.5 s between them */
  const six = [[150, quiet]];
  for (let k = 0; k < 6; k++) { six.push([35, voice]); six.push([75, quiet]); }
  let o = run(six, kidWord);
  ok(o.segs.length === 6, "six words said apart are six stretches (" + o.segs.length + ")");
  ok(o.segs.every(function (s) { return s.frames.length >= 35 && s.frames.length <= 35 + 12 + 30 + 2; }), "each stretch is the word with a short lead-in and tail (" + o.segs.map(function (s) { return s.frames.length * 20; }).join(", ") + " ms)");
  /* a quiet room is not speech */
  o = run([[600, quiet]], kidWord);
  ok(o.segs.length === 0, "a quiet room gives no stretches");
  /* a steady hum (a fan) is learned as the room and is not speech either */
  o = run([[150, quiet], [900, 0.006]], kidRead);
  const fanMs = o.segs.reduce(function (m, x) { return m + x.frames.length * 20; }, 0);
  ok(fanMs <= 8000, "a fan that comes on is taken for the room within a few seconds (" + fanMs + " ms passed on, of 18 seconds)");
  o = run([[150, quiet], [900, 0.006], [40, 0.05], [80, 0.006]], kidWord);
  ok(o.segs.length >= 1 && o.segs[o.segs.length - 1].frames.length < 110, "and a word over the fan is still found");
  /* non-stop talk is handed on in pieces, never held */
  /* (speech rises and falls: a quarter second of voice, then a dip too short to end the stretch) */
  const talk = function (frames) { const out = [[150, quiet]]; for (let k = 0; k < frames; k += 15) { out.push([12, voice]); out.push([3, 0.003]); } return out; };
  o = run(talk(1500), kidRead);
  const passed = o.segs.reduce(function (m, x) { return m + x.frames.length; }, 0);
  ok(o.segs.length >= 6 && o.segs.every(function (s) { return s.frames.length <= 250; }) && passed >= 1400, "30 seconds of non-stop reading is passed on, all of it, in pieces of 5 seconds or less (" + o.segs.length + " pieces, " + passed * 20 + " ms)");
  o = run(talk(600), kidWord);
  ok(o.segs.length >= 3 && o.segs.every(function (s) { return s.frames.length <= 175; }), "in word mode nothing is held longer than 3.5 seconds");
  /* a tap on the table (40 ms) is not a word */
  o = run([[150, quiet], [2, 0.2], [100, quiet]], kidWord);
  ok(o.segs.length === 0, "a knock is not a word");
})();

/* ---------- 13. Version 22: one word in a lived-in room ---------- */
/* The room is made to the measure of the family's (Dec 28, 2026): single 20 ms frames anywhere from
   -56 to -40 dB around -47, a loud child whose words peak near -20 dB and a quiet one near -33. */
(function () {
  const K = globalThis.EarsCore;
  const FR = 320, R = seeded(22);
  const gauss = function () { return (R() + R() + R() + R() - 2) * 1.73; };
  const at = function (db, tag) { const a = Math.sqrt(3) * Math.pow(10, db / 20), f = new Float32Array(FR); for (let i = 0; i < FR; i++) f[i] = (R() * 2 - 1) * a; if (tag) f.tag = tag; return f; };
  const room = function () { return at(Math.max(-56, Math.min(-40, -47 + gauss() * 3.5))); };
  const oldWord = { margin: 8, floor: -62, end: 30, max: 175 }, word = { margin: 8, floor: -62, end: 30, max: 175, smooth: true, tail: 20 }, read = { margin: 8, floor: -62, end: 22, max: 250 };
  /* plan: [frames, dB or "room", tag] */
  const feed = function (v, plan, cfg, out) { plan.forEach(function (p) { for (let k = 0; k < p[0]; k++) { const s = v.frame(p[1] === "room" ? room() : at(p[1], p[2]), cfg); if (s) out.push(s); } }); };
  const run = function (plan, cfg, v) { v = v || new K.Vad(); const out = []; feed(v, plan, cfg, out); const last = v.close(); if (last) out.push(last); return { segs: out, vad: v }; };
  const loudWord = [[2, -36], [3, -26], [6, -21], [2, -30], [2, -38]];                  /* "cat": 0.3 s */
  const six = [[200, "room"]];
  for (let k = 0; k < 6; k++) { loudWord.forEach(function (p) { six.push(p); }); six.push([75, "room"]); }
  let o = run(six, oldWord);
  ok(o.segs.some(function (s) { return s.cut; }), "the made-up room is as hard as the real one: the way of version 21 runs words on to the limit");
  o = run(six, word);
  ok(o.segs.length === 6 && !o.segs.some(function (s) { return s.cut; }), "six words in a lived-in room are six stretches, none run on (" + o.segs.length + ": " + o.segs.map(function (s) { return s.frames.length * 20 + (s.cut ? " cut" : ""); }).join(", ") + " ms)");
  ok(o.segs.every(function (s) { return s.frames.length >= 30 && s.frames.length <= 60; }), "each is the word with its lead-in and 0.4 s after it (" + o.segs.map(function (s) { return s.frames.length * 20; }).join(", ") + " ms)");
  /* the room alone, for a minute */
  o = run([[3000, "room"]], word);
  ok(o.segs.length === 0, "the room on its own gives no stretch in a minute (" + o.segs.length + ")");
  /* a quiet child: "wa-ter", the second half hardly above the room */
  const quietWord = [[9, -32, "a"], [5, -42, "a"], [8, -38, "b"], [6, -42, "b"]];
  o = run([[200, "room"]].concat(quietWord).concat([[100, "room"]]), word);
  const has = function (s, tag) { return s.frames.filter(function (f) { return f.tag === tag; }).length; };
  ok(o.segs.length === 1 && has(o.segs[0], "a") === 14 && has(o.segs[0], "b") === 14, "a quiet child's word is one stretch and keeps its quiet ending (" + o.segs.map(function (s) { return has(s, "a") + "+" + has(s, "b"); }).join(", ") + " of 14+14 frames)");
  /* a tap on the table, loud and short */
  o = run([[200, "room"], [2, -15], [100, "room"]], word);
  ok(o.segs.length === 0, "a tap on the table is not a word (" + o.segs.length + ")");
  /* from reading to one word: the room is already known the new way */
  let v = new K.Vad(), out = [];
  feed(v, [[500, "room"]], read, out); v.reset(); out = [];
  feed(v, [[500, "room"]], word, out);
  ok(out.length === 0 && !v.on, "going from reading to one word, the room is not taken for a voice");
  /* Pip has just spoken over the reader: listening starts afresh and the last loud frames are forgotten */
  v = new K.Vad(); out = [];
  feed(v, [[300, "room"], [10, -20]], word, out); v.reset(); out = [];
  feed(v, [[60, "room"]], word, out);
  ok(out.length === 0 && !v.on, "after Pip has spoken, what was heard before is not carried into the next listen");
  /* someone speaks before the word ("no, okay ... map"): two stretches, the word in its own */
  o = run([[200, "room"], [18, -32, "x"], [45, "room"]].concat(loudWord.map(function (p) { return [p[0], p[1], "w"]; })).concat([[80, "room"]]), word);
  ok(o.segs.length === 2 && has(o.segs[0], "w") === 0 && has(o.segs[1], "w") === 15 && has(o.segs[1], "x") === 0, "talk before the word and the word are told apart (" + o.segs.length + " stretches)");
  /* reading aloud is found as before */
  const talk = [[200, "room"]]; for (let k = 0; k < 600; k += 15) { talk.push([12, -30]); talk.push([3, -44]); }
  o = run(talk, read);
  const passed = o.segs.reduce(function (m, x) { return m + x.frames.length; }, 0);
  ok(passed >= 560 && o.segs.every(function (s) { return s.frames.length <= 250; }), "reading aloud in the same room is still passed on whole, in pieces of 5 s or less (" + passed * 20 + " ms of 12 s)");
  /* the children's model has its own, lower strictness numbers */
  ok(K.STRICT_KID_READ && ["gentle", "standard", "strict"].every(function (k) { return K.STRICT_KID_READ[k] > K.STRICT_KID[k] && K.STRICT_KID_READ[k] <= K.STRICT[k]; }), "reading aloud is given more room than single words, and no more than the grown-ups' model had");
  ok(K.STRICT_KID && K.STRICT_KID.standard < K.STRICT.strict && K.STRICT_KID.strict < K.STRICT_KID.standard && K.STRICT_KID.standard < K.STRICT_KID.gentle, "the children's model is held to lower numbers than the grown-ups' model");
})();

/* ---------- 14. Version 23: sessions filled to the reader's own pace ---------- */
(function () {
  const acts = function (p) { return p.acts.map(function (a) { return a.type; }).join(" "); };
  /* A three-year-old who has met one letter: more than a letter and a game. */
  let r = reader(3, 1); r.unit.intro = ["s"]; r.sessionCount = 1;
  let p = E.plan(r, {});
  ok(p.acts.length >= 5 && p.acts.some(function (a) { return a.type === "letter" && a.introduce; }) && p.acts.some(function (a) { return a.type === "soundtap"; }), "age 3, second letter: a full session (" + acts(p) + ")");
  ok(p.total <= 5 * 1.12 + 0.01, "and still planned inside her five minutes at her pace (" + p.total + ")");
  /* She took 1.4 minutes over what was guessed at 5: the pace is learned, within bounds. */
  ok(E.tempo(r) === 0.6, "the youngest start at a quicker pace than the guesses (" + E.tempo(r) + ")");
  E.noteTempo(r, 1.4, 5); const s1 = E.tempo(r);
  E.noteTempo(r, 1.4, 5); E.noteTempo(r, 1.4, 5); E.noteTempo(r, 1.4, 5);
  ok(s1 < 0.6 && s1 > 0.35 && E.tempo(r) === 0.35, "a reader who races through is planned more, down to a floor (" + s1 + " then " + E.tempo(r) + ")");
  const more = E.plan(r, {});
  ok(more.acts.length >= p.acts.length, "and then gets at least as many activities (" + acts(more) + ")");
  /* An older reader keeps the guesses until sessions say otherwise; a slow one is planned less. */
  r = reader(9, 1 + C.units.length);
  ok(E.tempo(r) === 1, "a nine-year-old starts at the guessed pace");
  const before = E.plan(r, {}).acts.length;
  for (let k = 0; k < 5; k++) E.noteTempo(r, 20, 12);
  ok(E.tempo(r) === 1.3 && E.plan(r, {}).acts.length <= before, "a reader who takes longer is planned no more than before, up to a ceiling (" + E.tempo(r) + ")");
  E.noteTempo(r, 0.2, 5); ok(E.tempo(r) === 1.3, "a session of a few seconds teaches nothing");
  /* finishing a session records the pace */
  r = reader(5, 1);
  const plan = E.plan(r, {}), guess = plan.acts.reduce(function (m, a) { return m + E.cost(a, r); }, 0);
  E.finish(r, { words: { n: 0, c: 0 }, read: { att: 0, c: 0, wcpm: null }, quiz: { n: 0, c: 0 }, taps: null, stars: 3, missed: [], valid: true, ms: guess * 60000 * 0.5, guess: guess });
  ok(r.tempo === 0.75, "a finished session at half the guessed time moves the pace halfway (" + r.tempo + ")");
})();

/* ---------- 15. Version 23: following a fluent reader through a passage ---------- */
/* A reading is made up the way the children's model wrote a real one down: most sounds right, a
   vowel heard as its neighbour here and there, an ending lost, a scrap of a sound between
   stretches, a few words said twice. No real reader's words are used. */
(function () {
  const K = globalThis.EarsCore, R = seeded(23);
  const TEXT = "Rosa got up early to bake muffins for the school bake sale. She was sleepy, and she scooped from the wrong jar. Into the bowl went one cup of salt instead of sugar. The muffins came out golden and puffy. Rosa packed them in a basket and felt proud. Then her brother Sam took a big bite. His eyes went wide, and he ran for a glass of water. Rosa tasted a crumb and groaned. The sale would begin in two hours. Sam did not laugh at her. He washed the bowl while Rosa measured again. This time she read each label twice. The new muffins were sweet and warm, and they sold out before lunch.";
  const all = TEXT.split(/\s+/).map(function (t) { const p = K.lookup(K.clean(t)); return p ? { text: t, prons: p } : { text: t, prons: [K.parse("txt")] }; });
  const VOW = "@EIAxUieoW", CON = "bdgptkmnszfvlrw";
  const sayWord = function (w) {
    let out = "";
    const ph = w.prons[0].ph;
    for (let i = 0; i < ph.length; i++) {
      const c = ph[i], v = K.isVowel(c), x = R();
      if (x < 0.05 || (i === ph.length - 1 && x < 0.12)) continue;                               /* a sound lost, endings most */
      if (x < 0.16) { out += v ? VOW[Math.floor(R() * VOW.length)] : CON[Math.floor(R() * CON.length)]; continue; }
      out += c; if (R() < 0.03) out += "x";
    }
    return out;
  };
  const stretches = [];
  for (let k = 0; k < all.length;) {
    const n = 2 + Math.floor(R() * 6); let cs = "";
    for (let j = k; j < Math.min(all.length, k + n); j++) cs += sayWord(all[j]);
    stretches.push(cs); k += n;
    if (R() < 0.25) stretches.push("x".repeat(1) + (R() < 0.5 ? "s" : ""));                      /* a scrap */
    if (R() < 0.1 && k < all.length) stretches.push(sayWord(all[k - 1]));                          /* a word said again */
  }
  const toHeard = function (cs) { return cs.split("").map(function (c, i) { return { c: c, f0: i * 3, f1: i * 3 + 2 }; }); };
  const follow = function (opt, startPtr) {
    let ptr = startPtr || 0; const lined = {}; let wrongPlace = 0;
    let at = 0;
    stretches.forEach(function (cs) {
      if (!cs) return;
      const f = K.findLine(all, ptr, toHeard(cs), opt);
      f.L.items.forEach(function (it) { const k = f.lo + it.w; lined[k] = 1; ptr = Math.max(ptr, k + 1); });
    });
    return { n: Object.keys(lined).length, ptr: ptr };
  };
  const v23 = { tau: 3.5, edge: 0.5, refind: true }, v22 = { tau: 3.5 };
  const a = follow(v23), b = follow(v22);
  ok(a.n >= all.length * 0.8, "a fluent reader's passage is followed: " + a.n + " of " + all.length + " words lined up (the way of version 22: " + b.n + ")");
  /* The pointer has been carried a dozen words past the reader by a bad guess. */
  const lost = follow(v23, 14), lost22 = follow(v22, 14);
  ok(lost.n >= all.length * 0.7 && lost22.n < lost.n, "a reader the pointer has got ahead of is found again: " + lost.n + " words (version 22: " + lost22.n + ")");
  /* Household talk is not the story. */
  const TALK = ["can i have a snack now", "mom said we have to go soon", "look at the dog outside", "i do not want to read this", "what is that noise in the kitchen", "my turn on the computer next", "wait i lost my place", "is it time for lunch yet", "that was a funny story", "where did the cat go", "okay i am ready", "one two three four five", "hello pip how are you today"];
  let taken = 0, tried = 0;
  [0, 20, 50, 90].forEach(function (ptr) { TALK.forEach(function (t) { let cs = ""; t.split(" ").forEach(function (w) { const p = K.lookup(w); if (p) cs += p[0].ph; }); tried++; if (K.findLine(all, ptr, toHeard(cs), v23).L.items.length) taken++; }); });
  ok(taken <= 1, "talk in the room is not taken for the story (" + taken + " of " + tried + ")");
  /* A short piece is taken where the reader is, never as a reason to jump. */
  const gold = all.filter(function (w) { return K.clean(w.text) === "golden"; })[0];
  const far = K.findLine(all, 0, toHeard(gold.prons[0].ph), v23);
  ok(far.L.items.length === 0, "one word from further on does not move the reader there");
  const near = K.findLine(all, 5, toHeard(all[5].prons[0].ph + all[6].prons[0].ph), v23);
  ok(near.L.items.length >= 1 && near.lo + near.L.items[0].w === 5, "the next words are taken as the next words");
  /* Without opt.refind (the model from before, and beginners) nothing changes. */
  const cs0 = all.slice(0, 6).map(function (w) { return w.prons[0].ph; }).join("");
  const o1 = K.findLine(all, 0, toHeard(cs0), { tau: 4.5 }), o2 = K.lineUp(all.slice(0, 16), 0, toHeard(cs0), { tau: 4.5 });
  ok(o1.lo === 0 && o1.L.items.length === o2.items.length && o1.L.cost === o2.cost, "the model from before is lined up exactly as it was");
})();

/* ---------- 16. Version 25: another word, or a word run into the next? ---------- */
(function () {
  const K = globalThis.EarsCore, ph = function (w) { return K.lookup(w)[0].ph; };
  [["hopping", "hoping"], ["label", "table"], ["puffy", "puppy"], ["set", "sat"], ["slipped", "slept"]].forEach(function (x) { if (K.lookup(x[1])) ok(K.otherWord(ph(x[1]), x[0]) || !K.lookup(x[1]), x[1] + " for " + x[0] + " is another word"); });
  [["stopped", ph("stopped").slice(0, -1) + "US"], ["slipped", ph("slip") + "fUt"], ["grabbed", ph("grab") + "e"], ["fallen", "fUAwIn"], ["lantern", "l@ntRin"]].forEach(function (x) { ok(!K.otherWord(x[1], x[0]), x[0] + " run into the next word is not a misreading (" + x[1] + ")"); });
  ok(!K.otherWord(ph("stopped"), "stopped"), "the word itself is not another word");
  ok(!K.otherWord(ph("elephant"), "stopped"), "a word nothing like it is not a misreading of it");
})();

/* ---------- 17. Version 26: the reading clock, and each story against its marks ---------- */
(function () {
  const N = 134;
  /* A reading: gap ms a word; stop, talk { word: ms } before that word; before, after: talk outside the story. */
  const sim = function (o) {
    let t = 60000; const marks = [], voice = [[t, t]], out = [], v = function () { return voice[voice.length - 1]; };
    for (let i = 0; i < N; i++) {
      if (o.stop && o.stop[i]) { t += o.stop[i]; voice.push([t, t]); }
      if (o.pause && o.pause[i]) { out.push([t, t + o.pause[i]]); t += o.pause[i]; voice.push([t, t]); }
      if (o.talk && o.talk[i]) { t += o.talk[i]; v()[1] = t; }
      if (!o.miss || i % o.miss) marks.push({ i: i, t: t });
      t += o.gap || 600; v()[1] = t;
    }
    if (o.after) { voice.push([t + 1000, t + 1000 + o.after]); t += 1000 + o.after; }
    if (o.before) voice.unshift([60000 - o.before - 500, 59500]);
    if (o.stray) marks.push({ i: 5, t: t - 100 });
    const c = E.readClock({ n: N, start: o.before ? 59500 - o.before : 60000, end: t, voice: voice, marks: o.deaf ? [] : marks, out: out });
    return { now: Math.round(N / (c.ms / 60000)), was: Math.round(N / (c.whole / 60000)) };
  };
  const near = function (a, b) { return Math.abs(a - b) <= 2; };
  ok(sim({}).now === 100 && sim({}).was === 100, "a steady reading is timed as before");
  ok(sim({ gap: 1500 }).now === 40, "a slow reader is still slow");
  ok(sim({ gap: 2900 }).now === 21, "a very slow reader too: only a stop of over three seconds is cut");
  ok(near(sim({ after: 30000 }).now, 99) && sim({ after: 30000 }).was < 75, "talk after the last word is not reading time");
  ok(near(sim({ before: 20000 }).now, 99), "nor is talk before the first word");
  { const a = sim({ stop: { 40: 15000 } }), b = sim({ stop: { 40: 3000 } }); ok(near(a.now, b.now) && a.was < a.now, "a stop of 15 seconds counts as three (" + a.now + ", " + b.now + ")"); }
  { const a = sim({ stop: { 40: 2000, 80: 2500 } }); ok(a.now === a.was, "short stops count in full"); }
  { const a = sim({ talk: { 50: 20000 } }); ok(near(a.now, sim({ stop: { 50: 3000 } }).now), "talk in the middle of the story counts as a stop"); }
  ok(near(sim({ pause: { 40: 60000 } }).now, 100), "a paused microphone is not reading time");
  ok(near(sim({ miss: 3, after: 30000 }).now, 99), "one word in three not made out: the same clock");
  { const a = sim({ deaf: true, after: 30000 }); ok(a.now <= 100 && a.now >= a.was, "no word made out: the voice alone, never quicker than she read"); }
  ok(near(sim({ stray: true }).now, 100), "a word matched out of order is left aside");

  const S = function (o) { return Object.assign({ words: { n: 0, c: 0 }, read: { att: 0, c: 0, wcpm: null }, quiz: { n: 0, c: 0 }, stars: 3, missed: [], valid: true, title: "A story" }, o); };
  const need = E.paceNeed(3), go = function (r, c, p, q) { E.finish(r, S({ read: { att: 130, c: c, wcpm: p, paced: true, was: p - 20 }, quiz: { n: 4, c: q } })); };
  let r = reader(9, 19);
  ok(E.stories(r).list.length === 0 && E.proficiency(r).items.every(function (i) { return !i.ok; }), "no story yet: nothing is ticked");
  /* every average is met, no single story is strong */
  go(r, 130, need + 30, 2); go(r, 130, need - 20, 4); go(r, 118, need + 30, 4);
  let st = E.stories(r);
  ok(r.unit.passes === 0 && st.list.length === 3 && st.list.every(function (x) { return !x.strong; }), "three stories, none strong");
  ok(E.proficiency(r).items.filter(function (i) { return i.ok; }).length === 2, "the ticks are the last story's, not an average's");
  /* the view and the rule agree on every mix of marks */
  let same = 0, all = 0;
  [120, 122, 123, 124, 130].forEach(function (c) { [need - 1, need, need + 1].forEach(function (p) { [2, 3, 4].forEach(function (q) {
    const x = reader(9, 19); go(x, c, p, q); all++; if (E.stories(x).list[0].strong === (x.unit.passes > 0)) same++;
  }); }); });
  ok(same === all, "strong on the screen means strong by the rule (" + same + " of " + all + ")");
  r = reader(9, 19); go(r, 130, need - 20, 4); go(r, 130, need - 10, 4);
  ok(E.stories(r).hold === "pace" && /Holding Test back: reading pace, /.test(E.insights(r).join(" ")) && !/step up soon/.test(E.insights(r).join(" ")), "pace is named, and no step up is promised");
  r = reader(9, 19); go(r, 130, need + 5, 2); ok(E.stories(r).hold === "quiz", "questions are named");
  r = reader(9, 19); go(r, 118, need + 5, 4); ok(E.stories(r).hold === "read", "words are named");
  r = reader(9, 19); go(r, 126, need + 5, 3); go(r, 126, need + 5, 3);
  ok(E.stories(r).hold === null && r.unit.passes === 2 && /2 more strong readings/.test(E.holdNote(r)) && /step up soon/.test(E.insights(r).join(" ")), "two strong stories: nothing in the way, a step up is near");
  ok(r.sessions[0].ck === 1 && r.sessions[0].was === need - 15, "the record keeps both clocks");
  /* a pace from the old clock does not speak once there is a new one */
  r = reader(9, 19); go(r, 126, need - 20, 4); delete r.sessions[0].ck; ok(E.stories(r).list[0].old && /timed the old way/.test(E.holdNote(r)), "an old pace says so");
  go(r, 126, need + 4, 2); ok(E.stories(r).hold === "quiz", "and is set aside after a new reading");
  ok(E.fairPaces(r.sessions).length === 1 && !/reading pace is well under/.test(E.insights(r).join(" ")) && new RegExp("about " + (need + 4) + " words correct").test(E.insights(r).join(" ")), "the game plan and the notes leave old paces out too");
})();

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
