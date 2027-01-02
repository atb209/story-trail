/* Small steps (ages 3 and 4) and My name: checks that need no browser. Run: node tests/small.test.js */
"use strict";
const path = require("path"), root = path.join(__dirname, "..");
globalThis.window = globalThis;
["curriculum.js", "passages.js", "engine.js", "letterart.js", "subjects.js", "sub-themes.js", "sub-math.js", "sub-mathshow.js", "sub-spelling.js", "sub-science.js", "sub-history.js", "sub-bible-verses.js", "sub-bible.js", "sub-stem.js", "sub-build.js", "sub-meet.js", "sub-small.js"].forEach(function (f) { require(path.join(root, f)); });
const SUB = globalThis.RR.subjects, SM = SUB.sm, E = globalThis.RR.engine, DAY = 86400000, T0 = new Date(2027, 0, 4, 10).getTime();
let pass = 0, fail = 0; const seen = {};
function ok(c, n) { if (c) pass++; else { fail++; if (!seen[n]) { seen[n] = 1; console.log("FAIL " + n); } } }
const kid = function (name, age) { const r = E.newReader({ name: name, age: age }); r.placed = true; return r; };
const text = function (s) { return (Array.isArray(s) ? s : [s]).map(function (x) { return typeof x === "string" ? x : x.text || ""; }).join(" "); };
const sentences = function (t) { return t.split(/[.!?]+/).map(function (x) { return x.trim(); }).filter(Boolean); };
const words = function (t) { return t.split(/\s+/).filter(Boolean).length; };
const picOK = function (s) {
  if (/^=[a-z]$/.test(s) || /^#[A-Z][a-z]+$/.test(s)) return true;
  if (s[0] === "~") return /^~[a-z]:[^:]+:[a-z]/.test(s) && s.split(":")[2][0] === s[1];
  const p = s.split("|")[0].split(":"); return /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(p[0]) && (!p[1] || SM.MOVES.indexOf(p[1]) >= 0);
};
function step(s, tag) {
  if (s.t === "show") {
    ok(s.frames.length >= 2 && s.frames.length <= 7, tag + ": 2 to 7 pictures in a show (" + s.frames.length + ")");
    s.frames.forEach(function (f) {
      ok(f.items.length >= 1 && f.items.length <= 4 && f.items.every(picOK), tag + ": every line has its picture: " + JSON.stringify(f.items));
      sentences(text(f.say)).forEach(function (x) { ok(words(x) <= 9, tag + ": short sentence: " + x); });
      ok(words(text(f.say)) <= 14, tag + ": little said at once: " + text(f.say));
    });
  } else if (s.t === "pick") {
    ok(s.c.length === 2 && s.c.every(picOK) && s.c[0] !== s.c[1] && s.names[0] && s.names[1] && s.names[0] !== s.names[1], tag + ": two different pictures: " + s.c);
    sentences(s.q).concat(sentences(s.why)).forEach(function (x) { ok(words(x) <= 10, tag + ": short question or reason: " + x); });
    ok(!s.vis || s.vis.every(picOK), tag + ": the thing asked about is shown"); ok(!!s.why && !!s.key, tag + ": has a reason and a key");
  } else if (s.t === "touch") s.items.forEach(function (x) { ok(picOK(x[0]) && SM.MOVES.indexOf(x[1]) >= 0 && words(x[2]) <= 9, tag + ": touch " + x); });
  else if (s.t === "do") ok(s.steps.length >= 1 && s.steps.length <= 4 && !!s.say, tag + ": something to do together");
  else if (s.t === "trace") ok(!!globalThis.RR.art.caps[s.l] || !!globalThis.RR.art.letters[s.l], tag + ": strokes for " + s.l);
  else ok(["stack", "nameshow", "namebuild", "act"].indexOf(s.t) >= 0, tag + ": known step " + s.t);
}
function play(id, r, now, p, rng) {
  const def = SUB.by[id], plan = def.plan(r, now, SUB.rng(now % 99991 + 3)), res = plan.steps.map(function (s) { return s.key ? { ok: rng() < p, key: s.key } : { ok: null }; });
  plan.steps.forEach(function (s, i) { step(s, id + " " + plan.title + " step " + i); });
  return { plan: plan, out: SUB.record(r, id, plan, res, 200000, 4, now) };
}

/* Who gets them */
ok(SUB.small({ age: 3 }) && SUB.small({ age: 4 }) && !SUB.small({ age: 5 }) && !SUB.small({ age: 9 }), "ages 3 and 4 get small steps");
ok(!SUB.small({ age: 3, small: false }) && SUB.small({ age: 5, small: true }), "a grown-up can choose otherwise");
[5, 9].forEach(function (age) { SUB.list.forEach(function (d) { const p = d.plan(kid("Test", age), T0, SUB.rng(5)); ok(!p.small && p.steps.every(function (s) { return ["pick", "touch", "stack"].indexOf(s.t) < 0 && (s.t !== "show" || s.math); }), "age " + age + " " + d.id + ": the regular lessons, unchanged"); }); });

/* Every lesson, every subject, months of them */
["science", "stem", "history", "bible"].forEach(function (id) {
  const L = SM.sets[id]; ok(new Set(L.map(function (l) { return l.id; })).size === L.length, id + ": ids differ");
  L.forEach(function (l) { ok(l.show.length >= 3 && l.picks.length >= 2 && l.together && l.t && l.p, id + " " + l.t + ": shows three or more things, asks at least twice, ends together"); });
});
["spelling", "science", "stem", "history", "bible", "pre"].forEach(function (id) {
  [0.95, 0.5].forEach(function (p) {
    const r = kid("Zoe", 3), rng = SUB.rng(11), got = {};
    for (let d = 0; d < 60; d++) { const x = play(id, r, T0 + d * DAY, p, rng); got[x.plan.title] = 1; ok(x.plan.steps.some(function (s) { return s.t === "do"; }), id + ": ends with something to do together"); ok(!/undefined|NaN/.test(JSON.stringify(x.plan) + JSON.stringify(SUB.by[id].status(r))), id + ": nothing undefined"); }
    if (id !== "pre") ok(Object.keys(got).length === SM.list(id, r).length, id + ": 60 lessons reach every lesson (" + Object.keys(got).length + " of " + SM.list(id, r).length + ")");
    else ok(Object.keys(got).length === 3, "reading takes turns: rhymes, songs, first sounds");
  });
});
/* Hard lessons come back, twice at most */
{ const r = kid("Zoe", 3); let n = 0; const first = SM.next("science", r).lesson.id; for (let d = 0; d < 6; d++) { if (SM.next("science", r).lesson.id === first) n++; play("science", r, T0 + d * DAY, 0, SUB.rng(3)); } ok(n === 3, "a lesson that was all wrong is given three times, then the child moves on (" + n + ")"); }

/* Letters: a child's own come first, each is shown, foils never sound the same */
{ const r = kid("Mabel", 3), o = SM.letterOrder(r); ok(o.slice(0, 5).join("") === "mabel" && new Set(o).size === 26, "letters start with the child's own: " + o.join(""));
  o.forEach(function (l) { for (let k = 0; k < 12; k++) { const L = SM.list("spelling", r).filter(function (x) { return x.id === "L" + l; })[0].make(SUB.rng(k * 77 + 1)); const pics = L.show.map(function (f) { return f.slice(1); });
    ok(pics[0][0] === "=" + l, l + ": the letter itself is shown first"); ok(pics.filter(function (p) { return p.length === 1 && p[0][0] === "~"; }).length === 3, l + ": three examples, each with its first letter picked out");
    L.picks.slice(1).forEach(function (p) { ok(p.vis[0] === "=" + l && p.c[0][1] === l && p.c[1][1] !== l, l + ": asked with the letter on screen"); ok(!(l === "c" && /~[ks]/.test(p.c[1])) && !(l === "g" && /~j/.test(p.c[1])), l + ": no foil with the same sound"); }); } });
  Object.keys(SM.LET).forEach(function (l) { SM.LET[l].slice(0, 3).forEach(function (w) { ok(w.split(" ").slice(1).join(" ")[0] === l, "word starts with its letter: " + w); }); }); }
/* Rhymes are rhymes only with their own pair */
{ const end = { cat: 1, hat: 1, dog: 2, frog: 2, star: 3, car: 3, bee: 4, tree: 4, fox: 5, box: 5, moon: 6, spoon: 6, mouse: 7, house: 7, snake: 8, cake: 8, king: 9, ring: 9, goat: 10, boat: 10, bed: 11, red: 11, bear: 12, pear: 12 }, r = kid("Zoe", 3);
  for (let k = 0; k < 90; k += 3) { SUB.state(r, "pre").k = k; SUB.by.pre.plan(r, T0, SUB.rng(k + 1)).steps.filter(function (s) { return s.t === "pick"; }).forEach(function (s) { const a = s.vis[0].split("::")[1], y = s.names[0].toLowerCase(), n = s.names[1].toLowerCase(); ok(end[a] && end[a] === end[y] && end[a] !== end[n], "rhyme: " + a + " / " + y + " not " + n); }); } }
/* First sounds by ear: the wrong one never starts the same */
{ const r = kid("Zoe", 3); for (let k = 2; k < 120; k += 3) { SUB.state(r, "pre").k = k; SUB.by.pre.plan(r, T0, SUB.rng(k + 1)).steps.filter(function (s) { return s.t === "pick"; }).forEach(function (s) { const a = s.vis[0].split("::")[1][0]; ok(s.names[0][0].toLowerCase() === a && s.names[1][0].toLowerCase() !== a, "same start: " + s.vis[0] + " / " + s.names); }); } }

/* My name */
["Hana", "Jo", "Christopher", "Anna-Lee", "Zoë", "D'Andre", "mary ann"].forEach(function (n) {
  const r = kid(n, 3), name = SM.nameOf(r); ok(/^[A-Z][a-z]+$/.test(name), "name to spell: " + n + " -> " + name);
  for (let lv = 1; lv <= 5; lv++) for (let k = 0; k < 6; k++) { const st = { lv: lv, n: k, w: k }; SM.namePlan(r, st, SUB.rng(k * 31 + lv)).forEach(function (s, i) { step(s, "name " + name + " step " + lv + "." + i); if (s.t === "namebuild") { ok(lv === 1 ? s.ghosts.every(Boolean) : lv === 2 ? s.ghosts[0] && s.ghosts.some(function (g) { return !g; }) || name.length < 2 : !s.ghosts, "help fades: step " + lv); ok((s.extra || []).length === (lv === 4 ? 2 : 0) && (s.extra || []).every(function (c) { return name.toLowerCase().indexOf(c) < 0; }), "extra letters only at step 4, none from the name"); } }); }
});
{ const r = kid("Hana", 3), rng = SUB.rng(1), lv = []; for (let d = 0; d < 10; d++) { lv.push(SUB.state(r, "myname").lv); play("myname", r, T0 + d * DAY, 1, rng); } ok(lv.join("") === "1122334455", "two easy days move on a step: " + lv.join("")); 
  const q = kid("Hana", 3); for (let d = 0; d < 8; d++) play("myname", q, T0 + d * DAY, 0, rng); ok(SUB.state(q, "myname").lv === 1, "a child who finds it hard stays where they are"); 
  const w = kid("Hana", 3), seenL = {}; SUB.state(w, "myname").lv = 5; for (let d = 0; d < 4; d++) play("myname", w, T0 + d * DAY, 1, rng).plan.steps.forEach(function (s) { if (s.t === "trace") seenL[s.l] = 1; }); ok(Object.keys(seenL).sort().join("") === "Han" + "" || Object.keys(seenL).length === 3, "writing covers every letter of the name: " + Object.keys(seenL).join("")); }
Object.keys(globalThis.RR.art.caps).forEach(function (c) { ok(/^[A-Z]$/.test(c) && globalThis.RR.art.caps[c].every(function (p) { const n = p.match(/-?\d+(\.\d+)?/g).map(Number); return n.every(function (v) { return v >= 0 && v <= 124; }); }), "capital " + c + " stays on the page"); });
ok(Object.keys(globalThis.RR.art.caps).length === 26, "26 capitals");

/* Math waits at Pre-K */
{ const r = kid("Zoe", 3), M = SUB.by.math, st = SUB.state(r, "math"); M.skills.filter(function (s) { return s.g === 0; }).forEach(function (s) { st.sk[s.id] = { n: 3, pass: 2, m: T0, b: 5, d: T0 + 90 * DAY, last: 1 }; });
  for (let d = 0; d < 20; d++) { const p = M.plan(r, T0 + d * DAY, SUB.rng(d + 1)); ok(p.steps.length > 3 && p.steps.every(function (s) { return !s.sid || M.skills.filter(function (k) { return k.id === s.sid; })[0].g === 0; }), "age 3 with all of Pre-K done stays with Pre-K math"); SUB.record(r, "math", p, p.steps.map(function (s) { return s.sid ? { ok: true, key: s.key } : {}; }), 1000, 1, T0 + d * DAY); }
  ok(/mixed/.test(M.status(r, T0).title), "and the page says so"); r.age = 5; ok(M.plan(r, T0, SUB.rng(1)).title === "Counting to 20", "at five, kindergarten math opens"); }
/* Growing up: at five the regular lessons take over, with what was kept */
{ const r = kid("Zoe", 4), rng = SUB.rng(4); for (let d = 0; d < 5; d++) play("spelling", r, T0 + d * DAY, 1, rng); ok(r.letters.z && r.letters.z[1] >= 1, "letters learned here are known on the reading side"); const stars = r.stars; r.age = 5; const p = SUB.by.spelling.plan(r, T0, SUB.rng(2)); ok(!p.small && p.steps.length > 3 && r.stars === stars && SUB.state(r, "spelling").n === 5, "at five the regular lessons start; stars and history stay"); }
/* Math moves on (every age) */
{ const M = SUB.by.math;
  /* A five-year-old's real saved math on Dec 30, 2026: three lessons in the log, none on the skill. */
  const r = kid("Jay", 5); r.subj = { math: { n: 3, stars: 14, rev: {}, from: 8, v: 2, sk: { k_count20: { n: 0, pass: 0, last: null, m: 0, b: 0, d: 0 } }, log: [[5, 7], [4, 6], [5, 6]].map(function (x, i) { return { d: T0 - (3 - i) * DAY, ok: x[0], of: x[1], t: "Counting to 20" }; }) } };
  ok(M.current(r).id === "k_order", "his three lessons are given back, and math goes on to: " + M.current(r).name);
  ok(M.plan(r, T0, SUB.rng(3)).steps.some(function (s) { return s.review && s.sid === "k_count20"; }), "counting to 20 comes back in the warm-up");
  const run = function (p, seed, days) { const q = kid("Jay", 5), rng = SUB.rng(seed), row = []; for (let d = 0; d < days; d++) { const now = T0 + d * DAY, pl = M.plan(q, now, SUB.rng(seed * 97 + d)), res = []; for (let i = 0; i < pl.steps.length; i++) { const s = pl.steps[i]; if (s.t === "branch") { pl.steps.splice.apply(pl.steps, [i + 1, 0].concat(s.go({ results: res, acts: pl.steps }) || [])); res[i] = {}; continue; } res[i] = s.sid ? { ok: rng() < p, key: s.key } : {}; } row.push(pl.skill || "tested"); SUB.record(q, "math", pl, res, 1, 1, now); } return row; };
  [0.1, 0.35, 0.6, 0.7, 0.8, 0.95].forEach(function (p) { for (let k = 0; k < 40; k++) { const row = run(p, k * 7 + 1, 30); let most = 1, n = 1; for (let i = 1; i < row.length; i++) { n = row[i] === row[i - 1] && row[i] !== "tested" ? n + 1 : 1; most = Math.max(most, n); } ok(most <= 3, "right " + p + ": never more than three lessons in a row on one skill (" + most + ")"); } });
  const s0 = JSON.stringify(SUB.state(r, "math").sk); M.setLevel(r, M.levelOf(r)); ok(JSON.stringify(SUB.state(r, "math").sk) === s0, "saving the same level keeps every skill's progress");
  M.setLevel(r, "0"); ok(M.current(r).g === 0, "choosing another level still works"); }
/* ---------- Version 28: math is shown, done together, then done alone ---------- */
{ const M = SUB.by.math, H = SUB.mathShow, txt = function (f) { return typeof f.say === "string" ? f.say : f.say.map(function (y) { return y.text || y; }).join(" "); };
  M.skills.filter(function (s) { return s.g <= 2; }).forEach(function (sk) {
    ok(H.has(sk.id) && H.by[sk.id].idea().length >= 3, sk.id + ": the idea is explained in at least three pictures");
    for (let i = 0; i < 120; i++) { const p = sk.gen(SUB.rng(i * 7919 + 5)), f = H.by[sk.id].work(p), g = H.start(sk.id, p), all = f.concat(H.by[sk.id].idea());
      ok(g.length >= 1 && f.length - g.length >= 1 && f.length >= 3, sk.id + ": worked in steps, and the answer comes last");
      ok(all.every(function (x) { return x.vis && !/undefined|NaN|null|\[object/.test(txt(x) + (x.expr || "")) && !/\d/.test(txt(x)) && Math.max.apply(null, txt(x).split(/[.!?]/).map(words)) <= 20; }), sk.id + ": every line has a picture and can be said");
      if (typeof p.ans === "number") { ok(f.some(function (x) { return x.a && new RegExp("(^|[^a-z-])" + SUB.words(p.ans) + "([^a-z-]|$)", "i").test(txt(x)); }), sk.id + ": the answer is said: " + p.q + " " + p.ans);
        ok(!g.some(function (x) { return x.expr && x.expr.indexOf("= " + p.ans) >= 0 && p.q.indexOf(String(p.ans)) < 0; }), sk.id + ": not given away before the child answers"); } }
  });
  const j = kid("Jay", 5), kinds = function (p) { return p.steps.map(function (s) { return s.t === "show" ? "S" : s.t === "guide" ? "G" : "q"; }).join(""); };
  ok(kinds(M.plan(j, T0, SUB.rng(3))) === "SSGGqqqq", "first day of a skill: idea, one worked, two together, four alone: " + kinds(M.plan(j, T0, SUB.rng(3))));
  SUB.state(j, "math").sk.k_count20 = { n: 1, pass: 1, last: 0.75, m: 0, b: 0, d: 0 }; ok(kinds(M.plan(j, T0, SUB.rng(3))) === "SGqqqqq", "the next day still opens by showing: " + kinds(M.plan(j, T0, SUB.rng(3))));
  SUB.state(j, "math").sk.k_count20.last = 0.5; ok(kinds(M.plan(j, T0, SUB.rng(3))) === "SSGGqqqq", "a day that went badly is taught again in full");
  ok(M.plan(j, T0, SUB.rng(3)).steps.filter(function (s) { return s.prac; }).every(function (s) { return s.work && s.work.frames.length >= 3; }), "every problem done alone can be worked through after a miss");
  ok(kinds(M.plan(kid("Ava", 9), T0, SUB.rng(3))).indexOf("S") < 0, "at nine, math is as it was"); }
ok(SUB.speakable("Count: 1, 2, 3.") === "Count: one, two, three." && SUB.speakable("1,250 + 3") === "one thousand two hundred fifty plus three", "the commas in a count are kept");
Object.keys(RR.bibleVerses.BSB).forEach(function (k) { const v = RR.bibleVerses.BSB[k], p = SUB.phrases(v); ok(p.join(" ") === v && p.every(function (x) { return words(x) <= 6; }), "verse in little bits, word for word: " + k); });
/* Stickers: never one the child has while others are left, and the ones not picked rest for a turn. */
{ const E = RR.engine, r = { stickers: [] }, R = SUB.rng(9); let last = [], again = 0, n = 0;
  for (; n < 80; n++) { const c = E.stickerChoices(r, null, R); if (n < 74) { ok(c.length === 3, "three to choose from"); again += c.filter(function (x) { return last.indexOf(x) >= 0; }).length; } ok(c.length > 0 && new Set(c).size === c.length && c.every(function (x) { return r.stickers.indexOf(x) < 0; }), "no sticker is offered twice once it is in the book"); last = c.slice(1); r.stickers.push(c[0]); }
  ok(again === 0, "what was not picked is not offered again the very next time"); ok(new Set(r.stickers).size === 80, "eighty different stickers before any repeats"); ok(E.stickerChoices(r, null, R).length === 3, "then any will do"); }

/* ---------- Version 29: shown before it is asked; pictures that go with the sentence ---------- */
["stem", "science", "history", "bible"].forEach(function (id) { const D = SUB.by[id].content.lessons; Object.keys(D).forEach(function (band) { D[band].forEach(function (l) {
  const need = SUB.taughtAt(l), plan = { steps: [] }, r = kid("K", band === "little" ? 5 : 9);
  const def = SUB.by[id], was = def.next; def.next = function () { return { lesson: l, again: false, reteach: false }; }; const bw = def.bandOf; def.bandOf = function () { return band; };
  const big = def.plan.toString().length; plan.steps = (def.planBig || def.plan)(r, T0, SUB.rng(2)).steps; def.next = was; def.bandOf = bw;
  let cards = 0; const asked = {};
  plan.steps.forEach(function (s) { if (s.t === "card" && s.see) cards++; if (s.t === "q" && !s.review && s.key && s.key.indexOf(l.id + ":") === 0) { const k = +s.key.split(":")[1]; asked[k] = 1; ok(cards > need[k], id + " " + l.id + ": asked only after the card that teaches it: " + s.q); } });
  ok(cards === l.cards.length && Object.keys(asked).length === l.qs.length, id + " " + l.id + ": every card and every question is still there (" + cards + "/" + l.cards.length + ", " + Object.keys(asked).length + "/" + l.qs.length + ")");
  l.cards.forEach(function (c) { ok(SUB.sentences(c[1]).join(" ") === c[1].replace(/\s+/g, " "), id + " " + l.id + ": a card said a sentence at a time loses nothing"); if (band === "little") ok(c[1].split(/[.!?]/).every(function (x) { return words(x) <= 24; }), id + " " + l.id + ": short sentences"); });
}); }); });
Object.keys(SUB.MEET).forEach(function (id) { Object.keys(SUB.MEET[id]).forEach(function (k) { const l = SUB.by[id].content.lessons.little.filter(function (x) { return x.id === k; })[0]; ok(l && SUB.MEET[id][k].every(function (m) { return l.cards.some(function (c) { return c[1] === m[2]; }); }), id + " " + k + ": what it leans on is shown"); }); });
ok(SUB.picsFor("This is a ruler.").join() === "📏" && !SUB.picsFor("There were no cars.").length && !SUB.picsFor("And God saw it.").length && !SUB.picsFor("Fish have scales.").some(function (x) { return x === "⚖️"; }), "the picture is of what the sentence is about");
ok(SUB.by.spelling.plan(kid("J", 5), T0, SUB.rng(1)).steps.every(function (s) { return !/as in |: [a-z], [a-z]/.test(s.text || ""); }), "no letter names or other words in the first spelling cards");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
