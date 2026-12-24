/* Calibration cases: words said right, and said as a near neighbour (one sound different). */
globalThis.window = globalThis;
const root = "/home/claude/story-trail", fs = require("fs");
["curriculum.js", "passages.js", "prons.js", "ears-core.js", "engine.js"].forEach(function (f) { require(root + "/" + f); });
const RR = globalThis.RR, C = RR.CURR, K = globalThis.EarsCore;
Object.keys(C.morePron).forEach(function (w) { if (!K.lookup(w)) K.addPron(w, C.morePron[w]); });
const words = RR.PRON_RAW.split(";").map(function (e) { return e.split(":")[0]; }).filter(function (w) { return /^[a-z]+$/.test(w) && w.length > 1; });
const bad = /^(shit|fuck|fucking|god)$/;
const info = {};
words.forEach(function (w) { const p = K.lookup(w); if (p && p.length && !bad.test(w)) info[w] = p; });
const list = Object.keys(info);
function dist1(a, b) {                      /* exactly one sound swapped, added or dropped */
  if (a === b) return null;
  if (a.length === b.length) { let d = -1; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (d >= 0) return null; d = i; } return { kind: K.isVowel(a[d]) && K.isVowel(b[d]) ? "vowel" : "cons", at: d }; }
  const s = a.length < b.length ? a : b, l = a.length < b.length ? b : a;
  if (l.length - s.length !== 1) return null;
  let i = 0; while (i < s.length && s[i] === l[i]) i++;
  return s.slice(i) === l.slice(i + 1) ? { kind: a.length < b.length ? "added" : "dropped", at: i } : null;
}
let seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
const cand = list.slice(0, 1700).filter(function (w) { const n = info[w][0].ph.length; return n >= 2 && n <= 9; });
for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = cand[i]; cand[i] = cand[j]; cand[j] = t; }
const cases = [], want = Number(process.argv[2] || 150);
for (const w of cand) {
  if (cases.length >= want) break;
  const P = info[w], ph = P[0].ph, near = [];
  for (const o of list) {
    if (o === w) continue;
    const q = info[o][0].ph, d = dist1(ph, q);
    if (!d) continue;
    /* a real difference for every way of saying the target, by the app's own measure */
    let least = Infinity, young = Infinity;
    P.forEach(function (p) { least = Math.min(least, K.compare(p, q, {}).cost); young = Math.min(young, K.compare(p, q, { young: true }).cost); });
    if (least < 0.45) continue;
    near.push({ as: o, kind: d.kind, cost: least, soft: young < 0.45 });
  }
  if (!near.length) continue;
  const pick = [];
  ["vowel", "cons", "dropped", "added"].forEach(function (k) { const c = near.filter(function (n) { return n.kind === k; }); if (c.length && pick.length < 2) pick.push(c[Math.floor(rnd() * c.length)]); });
  cases.push({ word: w, codes: ph, ipa: K.wordVoice(K.voicePron(w, P[0])), wrong: pick.map(function (n) { return { as: n.as, kind: n.kind, soft: n.soft, codes: info[n.as][0].ph, ipa: K.wordVoice(K.voicePron(n.as, info[n.as][0])) }; }) });
}
fs.writeFileSync("cases.json", JSON.stringify(cases, null, 1));
const kinds = {}; cases.forEach(function (c) { c.wrong.forEach(function (x) { kinds[x.kind] = (kinds[x.kind] || 0) + 1; }); });
console.log(cases.length, "words;", JSON.stringify(kinds), "; lengths", JSON.stringify(cases.reduce(function (a, c) { a[c.codes.length] = (a[c.codes.length] || 0) + 1; return a; }, {})));
console.log(cases.slice(0, 8).map(function (c) { return c.word + " [" + c.ipa + "] vs " + c.wrong.map(function (x) { return x.as + " [" + x.ipa + "] " + x.kind; }).join(", "); }).join("\n"));
