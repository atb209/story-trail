/* Judge every calibration clip the way the app judges one word, with each listening model. */
globalThis.window = globalThis;
const root = "/home/claude/story-trail", fs = require("fs");
["curriculum.js", "passages.js", "prons.js", "ears-core.js", "engine.js"].forEach(function (f) { require(root + "/" + f); });
const RR = globalThis.RR, C = RR.CURR, K = globalThis.EarsCore;
Object.keys(C.morePron).forEach(function (w) { if (!K.lookup(w)) K.addPron(w, C.morePron[w]); });
const cases = JSON.parse(fs.readFileSync("cases.json", "utf8"));
const OLD_VOCAB = JSON.parse(fs.readFileSync("hf/speako-phoneme-recognizer/vocab.json", "utf8"));
const KID_VOCAB = JSON.parse(fs.readFileSync("/home/claude/work/kidmodel/src/vocab.json", "utf8"));
const TAUS = [1.5, 2.5, 3.5, 4.5, 5.5, 7, 8.5, 10, 12, 14];
const young = process.argv.indexOf("young") >= 0, only = (process.argv.find(function (a) { return /^v=/.test(a); }) || "").slice(2);
function load(label, vocab, kid) {
  const index = JSON.parse(fs.readFileSync("logits_" + label + ".json", "utf8")), buf = fs.readFileSync("logits_" + label + ".f32");
  const all = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4), by = {};
  index.forEach(function (e) { by[e.v + "|" + e.ipa] = e; });
  return { label: label, map: K.makeMap(vocab, kid), by: by, all: all, variants: Array.from(new Set(index.map(function (e) { return e.v; }))) };
}
function judge(M, v, ipa, word) {
  const e = M.by[v + "|" + ipa];
  if (!e) return null;
  const S = K.prepare(M.all.subarray(e.at, e.at + e.T * e.V), e.T, e.V, M.map), heard = K.greedy(S);
  if (!heard.length) return { none: true, heard: "", ok: TAUS.map(function () { return false; }), gap: 99 };
  const t0 = Math.max(0, heard[0].f0 - 3), t1 = Math.min(S.T - 1, heard[heard.length - 1].f1 + 3), prons = K.lookup(word);
  const js = TAUS.map(function (tau) { return K.judge(S, t0, t1, prons, heard, { alone: true, tau: tau, young: young }); });
  return { heard: heard.map(function (h) { return h.c; }).join(""), ok: js.map(function (j) { return j.ok; }), gap: js[3].gap, why: js[3].why };
}
const models = [];
if (fs.existsSync("logits_old.json")) models.push(load("old", OLD_VOCAB, false));
if (fs.existsSync("logits_kid.json")) models.push(load("kid", KID_VOCAB, true));
const pct = function (a, b) { return b ? (100 * a / b).toFixed(0).padStart(3) + "%" : "  - "; };
models.forEach(function (M) {
  M.variants.filter(function (v) { return !only || v === only; }).concat(only ? [] : ["ALL"]).forEach(function (v) {
    const vs = v === "ALL" ? M.variants : [v];
    const right = TAUS.map(function () { return 0; }), wrong = TAUS.map(function () { return 0; }), soft = TAUS.map(function () { return 0; });
    let nR = 0, nW = 0, nS = 0, exact = 0, none = 0; const gR = [], gW = [], bad = [];
    vs.forEach(function (vv) {
      cases.forEach(function (c) {
        const r = judge(M, vv, c.ipa, c.word);
        if (r) { nR++; if (r.none) none++; if (r.why === "sounds match") exact++; r.ok.forEach(function (o, t) { if (o) right[t]++; }); gR.push(r.gap); if (!r.ok[3] && bad.length < 400) bad.push(c.word + ":" + r.heard + "(" + (r.gap || 0).toFixed(1) + ")"); }
        c.wrong.forEach(function (w) {
          const q = judge(M, vv, w.ipa, c.word);
          if (!q) return;
          if (w.soft && young) { nS++; q.ok.forEach(function (o, t) { if (o) soft[t]++; }); return; }
          nW++; q.ok.forEach(function (o, t) { if (o) wrong[t]++; }); gW.push(q.gap);
        });
      });
    });
    const med = function (a) { const s = a.slice().sort(function (x, y) { return x - y; }); return s.length ? s[Math.floor(s.length / 2)].toFixed(1) : "-"; };
    console.log("\n" + M.label + " / " + v + (young ? " (young reader rules)" : "") + ": " + nR + " said right, " + nW + " said as a neighbour" + (nS ? ", " + nS + " soft" : "") + "; heard nothing " + none + "; exact " + pct(exact, nR));
    console.log("  tau              " + TAUS.map(function (t) { return String(t).padStart(5); }).join(""));
    console.log("  right accepted   " + right.map(function (n) { return pct(n, nR).padStart(5); }).join(""));
    console.log("  wrong accepted   " + wrong.map(function (n) { return pct(n, nW).padStart(5); }).join(""));
    if (v !== "ALL" && process.argv.indexOf("bad") >= 0) console.log("  right but refused at 4.5: " + bad.slice(0, 40).join(" "));
  });
});
