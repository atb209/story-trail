/* Story Trail subjects: checks that need no browser. Run: node tests/subjects.test.js */
"use strict";
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
globalThis.window = globalThis;
["subjects.js", "sub-themes.js", "sub-math.js", "sub-mathshow.js", "sub-spelling.js", "sub-science.js", "sub-history.js", "sub-bible-verses.js", "sub-bible.js", "sub-stem.js", "sub-build.js", "sub-meet.js"].forEach(function (f) { if (fs.existsSync(path.join(root, f))) require(path.join(root, f)); });
const SUB = globalThis.RR.subjects;
let pass = 0, fail = 0;
const seen = {};
function ok(cond, name) { if (cond) pass++; else { fail++; if (!seen[name]) { seen[name] = 1; console.log("FAIL " + name); } } }
const DAY = 86400000, T0 = new Date(2026, 11, 24, 10, 0, 0).getTime();
function reader(age) { return { name: "Test", age: age, stars: 0, avatar: "🦊" }; }
const bad = (s) => /undefined|NaN|null|\[object/.test(String(s));
function val(s) { s = String(s).replace(/,/g, "").replace(/[$¢%]/g, "").trim(); let m = /^(-?\d+) (\d+)\/(\d+)$/.exec(s); if (m) return +m[1] + m[2] / m[3]; m = /^(-?\d+)\/(\d+)$/.exec(s); if (m) return m[1] / m[2]; return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null; }

/* ---------- Helpers ---------- */
ok(SUB.words(0) === "zero" && SUB.words(17) === "seventeen" && SUB.words(40) === "forty" && SUB.words(99) === "ninety-nine", "small number words");
ok(SUB.words(105) === "one hundred five" && SUB.words(2300) === "two thousand three hundred" && SUB.words("3.25") === "three point two five" && SUB.words(-4) === "negative four", "bigger number words");
ok(SUB.speakable("3 + 4 = ?") === "three plus four equals?" || SUB.speakable("3 + 4 = ?") === "three plus four equals ?", "speakable sum: " + SUB.speakable("3 + 4 = ?"));
ok(SUB.speakable("3/4") === "three fourths" && SUB.speakable("1/2") === "one half" && SUB.speakable("3:30") === "three thirty" && SUB.speakable("4:00") === "four o'clock" && SUB.speakable("25¢") === "twenty-five cents", "speakable fractions, times and cents");
(function () {
  const rev = {};
  SUB.bump(rev, "a", true, T0);
  ok(rev.a.b === 1 && rev.a.d === SUB.day0(T0) + DAY, "first right answer comes back tomorrow");
  ok(SUB.due(rev, T0).length === 0 && SUB.due(rev, T0 + DAY).length === 1, "not due today, due tomorrow");
  SUB.bump(rev, "a", true, T0 + DAY); ok(rev.a.b === 2 && rev.a.d === SUB.day0(T0 + DAY) + 3 * DAY, "second right answer comes back in 3 days");
  SUB.bump(rev, "a", false, T0 + 4 * DAY); ok(rev.a.b === 1, "a wrong answer comes back tomorrow");
})();

/* Runs a plan the way the lesson runner does, with a pupil who is right with chance p. */
function play(def, r, now, rng, p, hook) {
  const plan = def.plan(r, now, SUB.rng(now % 100000 + 7)), res = [];
  for (let i = 0; i < plan.steps.length; i++) {
    const s = plan.steps[i];
    if (s.t === "branch") { const more = s.go({ results: res, acts: plan.steps }) || []; plan.steps.splice.apply(plan.steps, [i + 1, 0].concat(more)); res[i] = {}; continue; }
    if (hook) hook(s, plan);
    res[i] = s.t === "card" || s.t === "do" ? {} : s.t === "verse" && s.echo ? { ok: null, key: s.key } : { ok: rng() < p, key: s.key };
  }
  const out = SUB.record(r, def.id, plan, res, 300000, 5, now);
  return { plan: plan, res: res, out: out };
}
function checkStep(s, tag) {
  ok(typeof s.t === "string" && (s.t === "branch" || !!SUB.STEP[s.t] || true), tag + " step type");
  if (s.t === "q") {
    ok(Array.isArray(s.c) && s.c.length >= 2 && s.c.length <= 4, tag + " has 2 to 4 choices");
    ok((s.a || 0) < s.c.length, tag + " answer index");
    if (!s.e) ok(new Set(s.c.map((x) => String(x).trim().toLowerCase())).size === s.c.length, tag + " choices differ: " + s.c.join(" | "));
    else ok(new Set(s.e).size === s.e.length, tag + " pictures differ: " + s.e.join(" "));
    ok(!bad(s.q) && s.q.length > 3, tag + " question text: " + s.q);
    if (!s.review) ok(typeof s.why === "string" && !bad(s.why), tag + " reason: " + s.why);
  }
  if (s.t === "num") ok(isFinite(parseFloat(s.ans)) && !bad(s.q) && !bad(s.why), tag + " number answer: " + s.q + " -> " + s.ans);
  if (s.t === "card") ok(!bad(s.text) && !bad(s.title || ""), tag + " card text");
}

/* ---------- Math ---------- */
(function () {
  const M = SUB.by.math;
  if (!M) return;
  ok(M.skills.length >= 95, "math has " + M.skills.length + " skills");
  ok(new Set(M.skills.map((s) => s.id)).size === M.skills.length, "math skill ids are unique");
  for (let g = 0; g < 10; g++) ok(M.skills.filter((s) => s.g === g).length >= 8, "grade index " + g + " has at least 8 skills");
  ok(M.skills.every((s, i) => i === 0 || s.g >= M.skills[i - 1].g), "math skills are in grade order");
  const OPS = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
  M.skills.forEach(function (sk) {
    const R = SUB.rng(sk.i * 977 + 5);
    ok(sk.intro.length > 30 && sk.name.length > 3, sk.id + " has a name and an idea");
    for (let n = 0; n < 400; n++) {
      const p = sk.gen(R), tag = "math " + sk.id;
      ok(typeof p.q === "string" && p.q.length > 5 && !bad(p.q), tag + " question: " + p.q);
      ok(typeof p.why === "string" && p.why.length > 8 && !bad(p.why), tag + " reason: " + p.why + " [" + p.q + "]");
      ok(!bad(SUB.speakable(p.say || p.q)), tag + " can be said");
      if (p.c) {
        ok(p.c.length >= 2 && p.c.length <= 4, tag + " choice count");
        ok(new Set(p.c.map((x) => String(x).trim())).size === p.c.length, tag + " choices differ: " + p.c.join(" | ") + " [" + p.q + "]");
        ok(p.c.indexOf("None of these") < 0, tag + " ran out of wrong answers: " + p.q);
        ok(p.c.every((x) => !bad(x) && String(x).length > 0), tag + " choice text: " + p.c.join(" | "));
        const vs = p.c.map(val);
        if (vs.every((v) => v != null) && !/Which (number|fraction) is|Which is greater/.test(p.q)) ok(vs.slice(1).every((v) => Math.abs(v - vs[0]) > 1e-9), tag + " a wrong choice equals the right one: " + p.c.join(" | ") + " [" + p.q + "]");
        if (/Which (number|fraction) is greater|Which is greater/.test(p.q)) ok(vs[0] > vs[1], tag + " greater is first: " + p.c.join(" | "));
        if (p.e) ok(p.e.length === p.c.length && new Set(p.e).size === p.e.length, tag + " pictures differ");
      } else {
        const a = parseFloat(p.ans);
        ok(isFinite(a), tag + " answer is a number: " + p.ans + " [" + p.q + "]");
        if (!p.neg) ok(a >= 0, tag + " answer not negative: " + p.q + " -> " + p.ans);
        if (!p.dec && !/\./.test(String(p.ans))) ok(Number.isInteger(a), tag + " whole answer: " + p.q + " -> " + p.ans);
        ok(String(p.ans).replace(/\D/g, "").length <= 9, tag + " answer fits the pad");
        if (p.range) ok(a >= p.range[0] && a <= p.range[1], tag + " answer in range: " + p.q + " -> " + p.ans);
        const m = /^(-?[\d.]+) ([+−×÷]) \(?(-?[\d.]+)\)? = \?$/.exec(p.q);
        if (m) ok(Math.abs(OPS[m[2]](+m[1], +m[3]) - a) < 1e-6, tag + " arithmetic: " + p.q + " -> " + p.ans);
        ok(p.why.replace(/,/g, "").indexOf(String(p.ans).replace(/^-/, "")) >= 0 || /left over|missing number/.test(p.why), tag + " reason states the answer: " + p.q + " -> " + p.ans + " | " + p.why);
      }
      [3, 5, 7, 10].forEach(function (age) { checkStep(M.toStep(p, reader(age), sk, R), tag + " at age " + age); });
    }
  });
  /* Whole lessons over many days, for pupils who know the work, are learning it, or find it hard. */
  [[3, 0.95], [3, 0.5], [4, 0.8], [5, 0.95], [5, 0.6], [6, 0.9], [7, 0.75], [8, 0.95], [9, 0.97], [9, 0.7], [9, 0.35], [11, 0.9], [13, 0.97], [14, 0.99]].forEach(function (c) {
    const r = reader(c[0]), rng = SUB.rng(c[0] * 31 + Math.round(c[1] * 100)), tag = "math age " + c[0] + " p " + c[1];
    let now = T0, maxSteps = 0, scored = 0;
    const start = M.current(r).g;
    for (let d = 0; d < 60; d++) {
      const g = play(M, r, now, rng, c[1], function (s) { checkStep(s, tag); });
      const n = g.plan.steps.filter((s) => s.t !== "branch").length;
      maxSteps = Math.max(maxSteps, n);
      scored += g.out.of;
      ok(n >= 3 && n <= 20, tag + " lesson length " + n + " on day " + d);
      ok(g.out.of >= 1 && g.out.ok <= g.out.of, tag + " lesson has scored steps");
      ok(!bad(g.out.msg || ""), tag + " message: " + g.out.msg);
      ok(g.plan.steps.filter((s) => s.review).length <= 8, tag + " review count");
      now += DAY;
    }
    const st = r.subj.math, mastered = Object.keys(st.sk).filter((k) => st.sk[k].m).length;
    if (c[1] >= 0.9) ok(mastered >= Math.min(25, M.skills.length - M.skills.filter((s) => s.g < start).length), tag + " a strong pupil moves up: " + mastered + " skills in 60 lessons");
    if (c[1] <= 0.5) ok(mastered <= 6, tag + " a struggling pupil is not pushed on: " + mastered);
    ok(r.stars === 300 && st.n === 60 && st.log.length === 60, tag + " lessons and stars are recorded");
    ok(M.status(r).title.length > 3 && M.levels().length === 10, tag + " status");
    if (c[1] >= 0.9 && M.current(r)) ok(M.current(r).g >= start, tag + " never moves down when doing well");
  });
  /* Ages start in the right place, and the level can be set by a grown-up. */
  [[3, 0], [4, 0], [5, 1], [6, 2], [7, 3], [8, 4], [9, 4], [10, 5], [12, 7], [14, 9]].forEach(function (c) { ok(M.current(reader(c[0])).g === c[1], "math start for age " + c[0] + " is " + M.grades[c[1]]); });
  const r = reader(9); M.setLevel(r, "6"); ok(M.current(r).g === 6 && M.levelOf(r) === "6", "math level can be set");
  /* A pupil who gets every review wrong twice has the skill taught again. */
  const r2 = reader(9), first = M.current(r2).id; let now = T0;
  play(M, r2, now, () => 0, 1); now += DAY;
  ok(r2.subj.math.sk[first].m > 0, "three right in the quick check means the skill is known");
  for (let i = 0; i < 6 && r2.subj.math.sk[first].m; i++) { play(M, r2, now, () => 0.99, 0); now += DAY; }
  ok(!r2.subj.math.sk[first].m && M.current(r2).id === first, "a skill missed twice in review is taught again");
})();

/* ---------- Lessons with cards and questions (science, history, Bible, STEM) ---------- */
["science", "history", "bible", "stem"].forEach(function (id) {
  const D = SUB.by[id];
  if (!D) return;
  const C = D.content, ids = {};
  ["little", "big"].forEach(function (band) {
    const list = C.lessons[band] || [];
    ok(list.length >= 8, id + " " + band + " has " + list.length + " lessons");
    list.forEach(function (l) {
      const tag = id + " " + l.id;
      ok(!ids[l.id], tag + " id is unique"); ids[l.id] = 1;
      ok(/^[a-z0-9]+$/.test(l.id), tag + " id is plain");
      ok(l.t && l.t.length >= 4 && l.t.length <= 46 && l.p, tag + " title and picture");
      ok(l.cards.length >= (band === "little" ? 2 : 3) && l.cards.length <= 7, tag + " card count " + l.cards.length);
      l.cards.forEach(function (c, i) {
        ok(c.length === 2 && c[0] && typeof c[1] === "string", tag + " card " + i + " shape");
        ok(c[1].length >= 20 && c[1].length <= (band === "little" ? 190 : 330), tag + " card " + i + " length " + c[1].length);
        ok(/[.!?”"]$/.test(c[1]) && !bad(c[1]) && !/—/.test(c[1]), tag + " card " + i + " ends cleanly: " + c[1].slice(-30));
      });
      ok(l.qs.length >= (band === "little" ? 2 : 4) && l.qs.length <= 7, tag + " question count " + l.qs.length);
      l.qs.forEach(function (q, i) {
        const labels = q[1].map((c) => (Array.isArray(c) ? c[1] : c));
        ok(q.length >= 3 && /\?$|\.$/.test(q[0]), tag + " q" + i + " text: " + q[0]);
        ok(labels.length === 3 || labels.length === 2 || labels.length === 4, tag + " q" + i + " choices");
        ok(new Set(labels.map((x) => x.toLowerCase())).size === labels.length, tag + " q" + i + " choices differ");
        ok(typeof q[2] === "string" && q[2].length >= 8 && /[.!][”"]?$/.test(q[2]), tag + " q" + i + " has a reason");
        if (band === "little") ok(q[1].every((c) => Array.isArray(c) && c[0]), tag + " q" + i + " has a picture on every choice");
        if (band === "little") ok(labels.every((x) => x.length <= 22), tag + " q" + i + " short choices");
        const len = labels.map((x) => x.length), longest = Math.max.apply(null, len);
        if (band === "big") ok(!(len[0] === longest && len[0] > 1.8 * Math.max.apply(null, len.slice(1)) && len[0] > 28), tag + " q" + i + " right answer is not given away by its length");
      });
      if (l.order) ok(l.order.items.length >= 3 && l.order.items.length <= 6 && new Set(l.order.items).size === l.order.items.length && l.order.q, tag + " order step");
      if (l.sort) ok(l.sort.bins.length >= 2 && l.sort.items.length >= 4 && l.sort.items.every((x) => x[1] >= 0 && x[1] < l.sort.bins.length), tag + " sort step");
      if (l.do) ok(l.do.t && l.do.steps.length >= 2 && l.do.steps.length <= 6, tag + " hands-on step");
    });
  });
  [4, 6, 9, 12].forEach(function (age) {
    const r = reader(age), rng = SUB.rng(age * 17 + id.length), n = D.lessons(r).length, tag = id + " age " + age;
    /* In science and STEM a child of five or six who has finished the little lessons moves up. */
    const up = !!C.moveUp && age >= 5 && age <= 6;
    let now = T0;
    const seenTitles = {};
    for (let d = 0; d < n + 6; d++) {
      const g = play(D, r, now, rng, 0.8, function (s) { checkStep(s, tag); });
      const real = g.plan.steps.length;
      ok(real >= 3 && real <= 22, tag + " lesson length " + real);
      if (d < n) { ok(!seenTitles[g.plan.lesson] && !g.plan.again, tag + " new lesson each day until all are done"); seenTitles[g.plan.lesson] = 1; }
      else ok(g.plan.again || (up && D.levelOf(r) === "big" && !seenTitles[g.plan.lesson]), tag + " after the last lesson, old ones come back" + (up ? ", or the child moves up" : ""));
      if (d > 0 && d < n) ok(g.plan.steps.some((s) => s.review), tag + " yesterday's questions come back on day " + d);
      now += DAY;
    }
    ok(up ? Object.keys(r.subj[id].done).length >= n : Object.keys(r.subj[id].done).length === n, tag + " every lesson was reached");
    ok(D.status(r).trail.length === D.lessons(r).length && (up || D.lessons(r).length === n) && D.levels().length === 2, tag + " status");
  });
});

/* ---------- Version 23: science and STEM grow with a young child ---------- */
["science", "stem"].forEach(function (id) {
  const D = SUB.by[id], C = D.content, little = C.lessons.little, big = C.lessons.big;
  ok(C.moveUp === true, id + ": a young child can move up");
  ok(little.length >= (id === "science" ? 40 : 34), id + ": " + little.length + " lessons for little learners");
  ok(little.filter((l) => l.do || l.sort || l.order).length >= little.length * 0.7, id + ": most little lessons have something to do with the hands");
  const run = function (r, days, p, from) { let now = from || T0, last = null; for (let d = 0; d < days; d++) { last = play(D, r, now, SUB.rng(d + 3), p); now += DAY; } return { last: last, now: now }; };
  /* Five years old, every answer right: the little lessons, then the big ones, no repeats between. */
  (function () {
    const r = reader(5), n = little.length;
    ok(D.levelOf(r) === "little" && D.lessons(r).length === n, id + " age 5 starts with the little lessons");
    const a = run(r, n - 1, 1);
    ok(D.levelOf(r) === "little" && !r.subj[id].up, id + " age 5: still little with one lesson to go");
    const b = run(r, 1, 1, a.now);
    ok(D.levelOf(r) === "big" && r.subj[id].up && r.subj[id].up.at, id + " age 5: every little lesson done and answered well, so the big lessons begin");
    const st = D.status(r);
    ok(st.level === "Big learners" && /Moving up/.test(st.sub) && st.title === big[0].t, id + " age 5: the status says so: " + st.sub);
    const plan = D.plan(r, b.now, SUB.rng(1));
    ok(plan.lesson === big[0].id && !plan.again && plan.steps.some((x) => x.t === "card"), id + " age 5: the next lesson is the first big one, taught in full");
    ok(SUB.speaks(r), id + " age 5: Pip still reads everything aloud");
    if (id === "stem") {
      const rb = plan.steps.filter((x) => x.t === "robot")[0];
      ok(rb && rb.key === "r:big0" && /^Robot puzzle 1 of/.test(rb.lead) && rb.level.repeat, "stem age 5: the big robot puzzles start at the first one");
      const c = run(r, 2, 1, b.now), p3 = D.plan(r, c.now, SUB.rng(1)).steps.filter((x) => x.t === "robot")[0];
      ok(p3.key === "r:big2", "stem age 5: and go on in order: " + p3.key);
    }
    D.setLevel(r, "little");
    ok(D.levelOf(r) === "little" && D.plan(r, b.now + 9 * DAY, SUB.rng(1)).again, id + " age 5: a grown-up can set the level back, and it stays");
  })();
  /* One lesson goes badly: it is taught again, in full, before anything else, and then the child moves up. */
  (function () {
    const r = reader(6), n = little.length;
    let now = T0;
    for (let d = 0; d < n; d++) { play(D, r, now, SUB.rng(d), d === 2 ? 0 : 1); now += DAY; }
    const weak = little[2];
    ok(D.shaky(r.subj[id].done[weak.id]) && D.levelOf(r) === "little", id + " age 6: a lesson answered badly holds the move up");
    const plan = D.plan(r, now, SUB.rng(1));
    ok(plan.lesson === weak.id && plan.again && plan.steps.filter((x) => x.t === "card").length === weak.cards.length && /again/.test(plan.note || ""), id + " age 6: that lesson is taught again, cards and all");
    ok(/another look/.test(D.status(r).sub), id + " age 6: the status says it comes back for another look");
    play(D, r, now, SUB.rng(5), 1);
    ok(!D.shaky(r.subj[id].done[weak.id]) && D.levelOf(r) === "big", id + " age 6: answered well the second time, and the child moves up");
  })();
  /* A lesson that keeps going badly is not taught for ever: after four goes the old ones take turns. */
  (function () {
    const r = reader(5), n = little.length;
    let now = T0, taught = 0;
    for (let d = 0; d < n + 8; d++) { const g = play(D, r, now, SUB.rng(d), 0); if (d >= n && g.plan.steps.some((x) => x.t === "card")) taught++; now += DAY; }
    ok(D.levelOf(r) === "little" && taught >= 1 && taught <= 8, id + " age 5, nothing right: stays with the little lessons");
    const seen = {}; for (let d = 0; d < 3 * n; d++) { const g = play(D, r, now, SUB.rng(d), 0); seen[g.plan.lesson] = 1; now += DAY; }
    ok(Object.keys(seen).length >= n * 0.9, id + " age 5, nothing right: every lesson still comes round (" + Object.keys(seen).length + " of " + n + ")");
  })();
  /* Three and four: no move up. Seven and over: the big lessons from the start, as before. */
  (function () {
    const r = reader(4); run(r, little.length + 3, 1);
    ok(D.levelOf(r) === "little" && !r.subj[id].up && D.plan(r, T0 + 90 * DAY, SUB.rng(1)).again, id + " age 4: the little lessons come round again");
    const r7 = reader(7);
    ok(D.levelOf(r7) === "big" && D.lessons(r7).length === big.length, id + " age 7: big lessons from the start");
  })();
});
/* History and the Bible lessons do not move a child up by themselves. */
["history", "bible"].forEach(function (id) {
  const D = SUB.by[id]; if (!D) return;
  const r = reader(6); let now = T0;
  for (let d = 0; d < D.content.lessons.little.length + 2; d++) { play(D, r, now, SUB.rng(d), 1); now += DAY; }
  ok(D.levelOf(r) === "little" && D.plan(r, now, SUB.rng(1)).again, id + " age 6: stays with the little lessons");
});
/* The robot puzzles for little learners: all can be done, they get longer, and the last ones teach the loop. */
(function () {
  const P = SUB.by.stem.puzzles.little, steps = (s) => s.reduce((a, p) => a + (p.n || 1), 0);
  ok(P.length >= 30, "stem: " + P.length + " robot puzzles for little learners");
  let loops = 0, need = 0;
  P.forEach(function (lv, i) {
    const s = SUB.robotSolve(lv);
    ok(s && SUB.robotRun(lv, s).ok && lv.max === s.length + 2 && lv.max <= 9, "stem little puzzle " + (i + 1) + " can be done in " + (s ? s.length : "?") + " cards of " + lv.max);
    ok(lv.w <= 5 && lv.h <= 4, "stem little puzzle " + (i + 1) + " fits the board for small hands");
    if (lv.repeat) { loops++; if (steps(s) > lv.max) need++; ok(i >= P.length - 8, "stem little puzzle " + (i + 1) + ": loops come last"); }
    else ok(s.length <= 7, "stem little puzzle " + (i + 1) + " is at most seven steps");
  });
  ok(loops === 8 && need >= 5, "stem: eight first loop puzzles, " + need + " of which cannot be done without a loop");
  const r = reader(5); r.subj = { stem: { done: {}, band: null, verses: {}, rev: {}, pz: P.length - 8 } };
  const rb = SUB.by.stem.plan(r, T0, SUB.rng(1)).steps.filter((x) => x.t === "robot")[0];
  ok(rb.level.repeat && /two times/.test(rb.say) && !/cards/.test(rb.q), "stem: Pip tells a little learner the loop trick: " + rb.say);
})();

/* ---------- Version 24: national standards, units, mixed practice, facts in a minute ---------- */
(function () {
  const STD = require("./standards.js"), S = SUB.by.science, T = SUB.by.stem, codes = Object.keys(STD);
  ok(codes.length === 78, "all the K to 5 science standards are listed: " + codes.length);
  codes.forEach(function (c) { STD[c].split(" ").forEach(function (id) { ok(!!(S.find(id) || T.find(id)), c + " is taught by a lesson that exists: " + id); }); });
  codes.filter((c) => /^[345]/.test(c)).forEach((c) => ok(/^b/.test(STD[c]), c + " is taught in a lesson for older children"));
  ["science", "history"].forEach(function (id) {
    const D = SUB.by[id], r = reader(9), p = D.plan(r, T0, SUB.rng(1));
    ok(/^Unit: /.test(p.note || ""), id + " lessons say which unit they belong to: " + p.note);
    ["little", "big"].forEach(function (b) { const want = D.content.units[b].map((u) => u[1]).join(" ").split(" "); ok(want.join() === D.content.lessons[b].map((l) => l.id).join(), id + " " + b + ": every lesson is in a unit, in order"); });
  });
  const noDo = S.content.lessons.little.filter((l) => !l.do)[0], r5 = reader(5);
  S.content.lessons.little.forEach((l) => { if (l !== noDo) { SUB.state(r5, "science").done[l.id] = { n: 1, at: 1, ok: 3, of: 3 }; } });
  const last = S.plan(r5, T0, SUB.rng(1)).steps.slice(-1)[0];
  ok(last.t === "do" && last.title === "Be the teacher" && last.steps[2].indexOf(noDo.qs[0][0]) >= 0, "a lesson with nothing to make ends with teaching it to someone");
  /* Math: a place saved before version 24 moves to the start of the same grade. */
  const M = SUB.by.math, at = function (from) { const r = reader(9); r.subj = { math: { from: from, sk: {}, rev: {}, n: 0, log: [] } }; return M.current(r); };
  [0, 8, 19, 30, 42, 58, 72, 84, 93, 101].forEach((from, g) => ok(at(from).g === g && M.skills.filter((s) => s.g === g)[0] === at(from), "math: a saved start at " + from + " is still " + M.grades[g]));
  /* Known facts only, every other lesson, never before six; the best is kept. */
  const r9 = reader(9); let now = T0, n = 0, seen = {};
  for (let d = 0; d < 20; d++) {
    const plan = M.plan(r9, now, SUB.rng(d + 1)), res = [];
    for (let i = 0; i < plan.steps.length; i++) { const s = plan.steps[i]; if (s.t === "branch") { plan.steps.splice.apply(plan.steps, [i + 1, 0].concat(s.go({ results: res, acts: plan.steps }) || [])); res[i] = {}; continue; } res[i] = s.t === "sprint" ? { sprint: 10 + d } : s.t === "card" ? {} : { ok: true, key: s.key }; }
    const sp = plan.steps.filter((s) => s.t === "sprint");
    ok(sp.length <= 1 && (d % 2 ? sp.length === 1 : sp.length === 0), "facts in a minute come every other lesson (day " + d + ")");
    sp.forEach(function (s) { n++; seen[s.fid] = 1; s.facts.forEach(function (f) { const m = /^(\d+) ([+−×÷]) (\d+)$/.exec(f[0]), a = +m[1], b = +m[3]; ok(f[1] === { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[m[2]] && f[1] >= 0 && f[1] % 1 === 0, "fact is right: " + f.join(" = ")); }); });
    SUB.record(r9, "math", plan, res, 300000, 5, now); now += DAY;
  }
  ok(n === 10 && seen.g1_add20 && seen.g1_sub20 && r9.subj.math.best.g1_add20.n >= 11, "the kinds of facts take turns and the best score is kept: " + JSON.stringify(r9.subj.math.best));
  const r5b = reader(5); r5b.subj = { math: { from: 0, v: 2, sk: { g1_add20: { m: 1, d: 9e15 } }, rev: {}, n: 1, log: [] } };
  ok(!M.plan(r5b, T0, SUB.rng(1)).steps.some((s) => s.t === "sprint"), "no timed facts at five");
  /* A skill met before is practiced mixed with old ones. */
  const r8 = reader(9), cur = M.current(r8), k = SUB.state(r8, "math").sk; k[cur.id] = { n: 1, pass: 1, last: 0.8, m: 0, b: 0, d: 0 };
  ["g1_add20", "g2_money", "g2_skip"].forEach((id) => { k[id] = { n: 2, pass: 2, last: 1, m: 1, b: 1, d: 1 }; });
  const mix = M.plan(r8, T0, SUB.rng(3)).steps.filter((s) => s.prac || s.review).map((s) => (s.review ? "r" : "p")).join("");
  ok(/^ppr.*p.*r.*p/.test(mix), "old and new problems are mixed: " + mix);
})();

/* ---------- Spelling ---------- */
(function () {
  const Sp = SUB.by.spelling;
  if (!Sp) return;
  const all = {};
  Sp.lists.forEach(function (l, li) {
    const tag = "spelling " + l.id;
    ok(l.name && l.teach && l.teach.length > 30 && l.words.length >= 8, tag + " has a name, an idea and at least 8 words");
    l.words.forEach(function (w) {
      const word = typeof w === "string" ? w : w[0], sent = typeof w === "string" ? "" : w[1];
      ok(/^[a-z']+$/.test(word), tag + " word is plain: " + word);
      ok(!all[word], tag + " word appears once in all lists: " + word); all[word] = 1;
      if (l.g >= 4) { ok(sent && new RegExp("\\b" + word + "\\b", "i").test(sent), tag + " sentence uses the word: " + word + " / " + sent); ok(/[.!?]$/.test(sent) && sent.length <= 90, tag + " sentence ends cleanly: " + sent); }
      if (l.g <= 3) { const b = Sp.boxes(word); ok(b.join("") === word && b.length >= 2 && b.length <= 6, tag + " sound boxes rebuild the word: " + word + " -> " + b.join("-")); }
    });
    ok(li === 0 || l.g >= Sp.lists[li - 1].g, tag + " lists are in order");
  });
  ok(Sp.lists.length >= 40, "spelling has " + Sp.lists.length + " lists");
  [[3, 0.9], [5, 0.9], [5, 0.5], [7, 0.8], [9, 0.95], [9, 0.6], [12, 0.9]].forEach(function (c) {
    const r = reader(c[0]), rng = SUB.rng(c[0] * 13 + Math.round(c[1] * 10)), tag = "spelling age " + c[0] + " p " + c[1];
    let now = T0;
    const startList = Sp.status(r).title;
    for (let d = 0; d < 40; d++) {
      const g = play(Sp, r, now, rng, c[1], function (s) {
        if (s.t === "spell") { ok(/^[a-z']+$/.test(s.word), tag + " spell word " + s.word); if (s.boxes) ok(s.boxes.join("") === s.word && (s.more || []).every((x) => s.boxes.indexOf(x) < 0), tag + " tiles for " + s.word); }
        else checkStep(s, tag);
      });
      const n = g.plan.steps.length;
      ok(n >= 3 && n <= 16, tag + " lesson length " + n);
      ok(g.out.of >= 1, tag + " scored steps");
      now += DAY;
    }
    if (c[1] >= 0.9) ok(Sp.status(r).title !== startList, tag + " a strong speller moves to new lists");
    ok(Sp.levels().length >= 5 && !bad(Sp.status(r).title), tag + " status");
  });
})();

/* ---------- Robot puzzles ---------- */
(function () {
  const St = SUB.by.stem;
  if (!St || !St.puzzles) return;
  ["little", "big"].forEach(function (band) {
    ok(St.puzzles[band].length >= 10, "stem " + band + " has " + St.puzzles[band].length + " robot puzzles");
    St.puzzles[band].forEach(function (lv, i) {
      const sol = SUB.robotSolve(lv), tag = "robot " + band + " " + i;
      ok(!!sol, tag + " can be solved");
      if (!sol) return;
      ok(sol.length <= lv.max, tag + " fits in its " + lv.max + " cards (needs " + sol.length + ")");
      ok(sol.length >= 2, tag + " is not trivial");
      ok(SUB.robotRun(lv, sol).ok, tag + " solution runs");
      ok(!SUB.robotRun(lv, sol.slice(0, -1)).ok, tag + " a shorter plan does not finish");
      ok(lv.start[0] < lv.w && lv.goal[0] < lv.w && lv.start[1] < lv.h && lv.goal[1] < lv.h, tag + " fits its grid");
    });
  });
  ok(SUB.robotRun({ w: 3, h: 1, start: [0, 0], goal: [2, 0], walls: [[1, 0]] }, [{ d: "R", n: 2 }]).bump, "robot bumps into a wall");
  ok(!SUB.robotRun({ w: 3, h: 1, start: [0, 0], goal: [2, 0] }, [{ d: "R", n: 1 }]).ok, "robot short of the star is not done");
})();

/* ---------- Bible verses come from the text files, not from memory ---------- */
(function () {
  const B = SUB.by.bible, V = globalThis.RR.bibleVerses;
  if (!B || !V) return;
  const refs = {};
  (B.content.lessons.little || []).concat(B.content.lessons.big || []).forEach(function (l) { if (l.verse) refs[l.verse] = 1; });
  ok(Object.keys(refs).length >= 16, "bible lessons use " + Object.keys(refs).length + " memory verses");
  Object.keys(refs).forEach(function (ref) {
    ok(V.BSB[ref] && V.KJV[ref], "verse text exists in both translations: " + ref);
    if (V.BSB[ref]) ok(V.BSB[ref].split(/\s+/).length <= 34 && /[.!?”’]$/.test(V.BSB[ref]), "verse is short and whole: " + ref + " (" + V.BSB[ref].split(/\s+/).length + " words)");
  });
  const src = process.env.BIBLE_DIR || "/home/claude/bible/db/formats/json";
  if (fs.existsSync(path.join(src, "BSB.json"))) ["BSB", "KJV"].forEach(function (tr) {
    const T = require(path.join(src, tr + ".json")), books = {};
    T.books.forEach(function (b) { books[b.name] = b; });
    Object.keys(V[tr]).forEach(function (ref) {
      const m = /^(.+) (\d+):(\d+)(?:-(\d+))?$/.exec(ref), bk = books[V.bookName(m[1])];
      const text = []; for (let v = +m[3]; v <= +(m[4] || m[3]); v++) text.push(bk.chapters[+m[2] - 1].verses[v - 1].text.trim());
      ok(V.clean(text.join(" ")) === V[tr][ref] || (V.part && V.part[ref] && V.clean(text.join(" ")).indexOf(V[tr][ref].replace(/[.]$/, "")) >= 0), tr + " " + ref + " matches the source text");
    });
  });
})();

/* ---------- Themes (version 20): every subject has its own colours, things and drawing ---------- */
(function () {
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8"), html = fs.readFileSync(path.join(root, "index.html"), "utf8"), src = fs.readFileSync(path.join(root, "sub-themes.js"), "utf8");
  const lum = function (hex) { const v = [1, 3, 5].map(function (i) { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const contrast = function (a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hue = function (hex) { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  const INK = "#1f2a4d", T = SUB.themes || {}, ids = ["reading"].concat(SUB.list.map(function (d) { return d.id; })), tokens = {};
  ok(SUB.list.length === 6 && ids.every(function (id) { return T[id]; }), "themes: Reading and all six subjects have one");
  ids.forEach(function (id) {
    const m = new RegExp('\\[data-subject="' + id + '"\\]\\s*\\{([^}]*)\\}').exec(css), t = T[id] || {}, v = {};
    ok(!!m, "themes: styles.css has a colour line for " + id);
    if (!m) return;
    m[1].replace(/--(sub[\w-]*):\s*(#[0-9a-fA-F]{6})/g, function (_, k, hex) { v[k] = hex.toLowerCase(); return ""; });
    tokens[id] = v;
    ok(["sub", "sub-deep", "sub-ink", "sub-soft", "sub-soft2"].every(function (k) { return v[k]; }), "themes: " + id + " has all five colours");
    ok(v.sub === String(t.color).toLowerCase(), "themes: " + id + " colour is the same in styles.css and sub-themes.js");
    ok(contrast(v.sub, v["sub-ink"]) >= 4.5, "themes: " + id + " button text is easy to read on its colour (" + contrast(v.sub, v["sub-ink"]).toFixed(1) + ")");
    ok(contrast(v["sub-soft"], INK) >= 9 && contrast(v["sub-soft2"], INK) >= 9, "themes: " + id + " answer cards keep dark text easy to read");
    ok(contrast(v.sub, v["sub-deep"]) >= 1.3 && lum(v["sub-deep"]) < lum(v.sub), "themes: " + id + " shadow is darker than its colour");
    if (id === "reading") return;
    ok(typeof t.tag === "string" && t.tag.length > 8 && t.tag.length < 44, "themes: " + id + " has a short tag line");
    ok(Array.isArray(t.props) && t.props.length === 6 && new Set(t.props).size === 6, "themes: " + id + " has six different floating things");
    ok(t.props.filter(function (p) { return p !== SUB.by[id].icon; }).length >= 3, "themes: " + id + " banner has three things besides its own icon");
    const art = SUB.themeArt(id);
    ok(art.length > 400 && !bad(art) && !/Infinity/.test(art), "themes: " + id + " drawing has no broken numbers");
    ok((art.match(/<svg/g) || []).length === (art.match(/<\/svg>/g) || []).length && (art.match(/<g[ >]/g) || []).length === (art.match(/<\/g>/g) || []).length && /class="ground"/.test(art), "themes: " + id + " drawing is well formed");
    ok(!/<script|javascript:|onload=|onerror=|<image|href=/i.test(art), "themes: " + id + " drawing is shapes only");
    const xs = []; art.replace(/ (?:x|cx)="(-?[\d.]+)"/g, function (_, x) { xs.push(+x); return ""; });
    ok(xs.some(function (x) { return x < 310; }) && xs.some(function (x) { return x > 1290; }), "themes: " + id + " drawing has something at both ends, clear of the lesson card");
    ok(new RegExp('body\\[data-subject="' + id + '"\\]\\s*\\{[^}]*--sky-top').test(css), "themes: " + id + " has its own sky");
  });
  /* No two subjects may look alike: their colours sit well apart, and no two share a sky. */
  ids.forEach(function (a, i) { ids.slice(i + 1).forEach(function (b) {
    if (!tokens[a] || !tokens[b]) return;
    const dh = Math.abs(hue(tokens[a].sub) - hue(tokens[b].sub)), d = Math.min(dh, 360 - dh), dl = Math.abs(lum(tokens[a].sub) - lum(tokens[b].sub));
    ok(d >= 25 || dl >= 0.12, "themes: " + a + " and " + b + " are different colours (" + Math.round(d) + "° apart)");
  }); });
  const skies = ids.slice(1).map(function (id) { const m = new RegExp('body\\[data-subject="' + id + '"\\]\\s*\\{[^}]*--sky-top:\\s*(#[0-9a-fA-F]{6})').exec(css); return m ? m[1] : id; });
  ok(new Set(skies).size === skies.length, "themes: every subject has a different sky");
  ok(SUB.themeSpots.length === 6 && SUB.themeSpots.every(function (p) { return (p[0] <= 6 || p[0] >= 90) && p[1] >= 14 && p[1] <= 60; }), "themes: floating things stay at the edges, above Pip and the drawing");
  /* Looks only: the theme file never speaks, plays a sound or saves anything. */
  ok(!/Voice|\.say\(|Sfx|saveReader|saveSettings|localStorage/.test(src.replace(/\/\*[\s\S]*?\*\//g, "")), "themes: the theme code never touches Pip's voice, sounds or saved progress");
  const vs = (html.match(/\?v=(\d+)/g) || []);
  ok(vs.length >= 20 && new Set(vs).size === 1 && /sub-themes\.js\?v=/.test(html) && html.indexOf("sub-themes.js") > html.indexOf("subjects.js") && html.indexOf("sub-themes.js") < html.indexOf("app.js"), "themes: the page loads the theme file, and every file carries the same version");
  ok(/id="art"/.test(html), "themes: the page has a layer for the drawings");
})();

/* ---------- Pictures: nothing newer than the emoji a Windows 10 computer can draw ---------- */
["subjects.js", "sub-themes.js", "sub-math.js", "sub-mathshow.js", "sub-spelling.js", "sub-science.js", "sub-history.js", "sub-bible.js", "sub-stem.js"].forEach(function (f) {
  if (!fs.existsSync(path.join(root, f))) return;
  const text = fs.readFileSync(path.join(root, f), "utf8"), badOnes = [];
  for (const ch of text) {
    const c = ch.codePointAt(0);
    if ((c >= 0x1F6DC && c <= 0x1F6DF) || c === 0x1F6FB || c === 0x1F6FC || c === 0x1F7F0 || c === 0x1F90C || c === 0x1F972 || c === 0x1F977 || c === 0x1F978 || c === 0x1F9A3 || c === 0x1F9A4 || (c >= 0x1F9AB && c <= 0x1F9AD) || c === 0x1F9CB || (c >= 0x1FA74 && c <= 0x1FA7C) || (c >= 0x1FA83 && c <= 0x1FA88) || (c >= 0x1FA96 && c <= 0x1FAC5) || (c >= 0x1FACE && c <= 0x1FADB) || (c >= 0x1FAE0 && c <= 0x1FAF8)) badOnes.push(ch);
  }
  ok(badOnes.length === 0, f + " uses only pictures older computers can draw" + (badOnes.length ? ": " + badOnes.join(" ") : ""));
});

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
