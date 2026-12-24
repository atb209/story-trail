globalThis.window = globalThis;
const root = "/home/claude/story-trail", fs = require("fs");
["curriculum.js", "passages.js", "prons.js", "ears-core.js", "engine.js"].forEach(function (f) { require(root + "/" + f); });
const RR = globalThis.RR, C = RR.CURR, K = globalThis.EarsCore;
Object.keys(C.morePron).forEach(function (w) { if (!K.lookup(w)) K.addPron(w, C.morePron[w]); });
const cases = JSON.parse(fs.readFileSync("cases.json", "utf8")), vocab = JSON.parse(fs.readFileSync("/home/claude/work/kidmodel/src/vocab.json", "utf8"));
const inv = {}; Object.keys(vocab).forEach(function (k) { inv[vocab[k]] = k; });
const index = JSON.parse(fs.readFileSync("logits_kid.json", "utf8")), buf = fs.readFileSync("logits_kid.f32"), all = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4), by = {};
index.forEach(function (e) { by[e.v + "|" + e.ipa] = e; });
const map = K.makeMap(vocab, true), tau = Number(process.argv[2] || 4.5), v = process.argv[3] || "small";
function ipa(e) { let p = -1, s = ""; for (let t = 0; t < e.T; t++) { let b = 0, bv = -1e9; for (let k = 0; k < e.V; k++) { const x = all[e.at + t * e.V + k]; if (x > bv) { bv = x; b = k; } } if (b !== p && b > 0 && inv[b]) s += inv[b] === "|" ? " " : inv[b]; p = b; } return s.trim(); }
const out = [], kinds = {}, whys = {};
cases.forEach(function (c) { c.wrong.forEach(function (w) {
  const e = by[v + "|" + w.ipa]; if (!e) return;
  const S = K.prepare(all.subarray(e.at, e.at + e.T * e.V), e.T, e.V, map), heard = K.greedy(S); if (!heard.length) return;
  const j = K.judge(S, Math.max(0, heard[0].f0 - 3), Math.min(S.T - 1, heard[heard.length - 1].f1 + 3), K.lookup(c.word), heard, { alone: true, tau: tau });
  kinds[w.kind] = kinds[w.kind] || [0, 0]; kinds[w.kind][1]++;
  if (j.ok) { kinds[w.kind][0]++; whys[j.why] = (whys[j.why] || 0) + 1; out.push(c.word + "(" + c.codes + ") said " + w.as + "(" + w.codes + ") heard [" + ipa(e) + "] " + j.heard + " " + j.why + " g" + j.gap.toFixed(1)); }
}); });
console.log(JSON.stringify(kinds), JSON.stringify(whys)); console.log(out.slice(0, 45).join("\n"));
