/* Story Trail, version 22: the page with a listening model that speaks the children's model's
   alphabet. Run: NODE_PATH=<where playwright lives> node tests/ears.browser.js
   The listening worker is a stand-in that "hears" exactly the sounds it is handed (their numbers in
   the model's own alphabet are written into the first samples of the sound), so everything after
   the model is the real thing: the alphabet, the strictness numbers, the judging, the transcript.
   Nothing about real readers is used. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".json": "application/json" };

const VOICE_STUB = `self.onmessage = function (e) { const m = e.data || {}; if (m.type === "load") setTimeout(function () { self.postMessage({ type: "ready", device: "stub" }); }, 20); };`;
const earsStub = function (model, V, blank) {
  return `
self.onmessage = function (e) {
  const m = e.data || {};
  if (m.type === "load") {
    self.postMessage({ type: "progress", loaded: 100, total: 200 });
    setTimeout(function () { self.postMessage(Object.assign({ type: "ready", rtf: 0.1, threads: 4, isolated: true }, ${JSON.stringify(model ? { model: model, device: "wasm", tried: [] } : {})})); }, 20);
    return;
  }
  if (m.type === "run") {
    const V = ${V}, Z = ${blank}, ids = [], frames = [Z, Z, Z, Z, Z, Z];
    for (let i = 0; i < m.audio.length; i++) { const v = Math.round(m.audio[i] * 100); if (v < 0) break; ids.push(v); }
    ids.forEach(function (id) { for (let k = 0; k < 4; k++) frames.push(id); frames.push(Z); });
    for (let k = 0; k < 6; k++) frames.push(Z);
    const T = frames.length, lg = new Float32Array(T * V).fill(-12);
    frames.forEach(function (id, t) { lg[t * V + id] = 12; });
    self.postMessage({ type: "result", id: m.id, logits: lg, T: T, V: V, ms: 5, seconds: m.audio.length / 16000 }, [lg.buffer]);
    return;
  }
  if (m.type === "g2p") self.postMessage({ type: "g2p", id: m.id, ipa: {} });
};`;
};
/* Sounds by their numbers. The children's model: plain IPA, a tie bar (52) inside two-part vowels,
   0 for nothing, 1 between words. The model from before: its own numbers, 41 for nothing. */
const KID = { k: 11, ae: 25, t: 19, p: 16, e: 5, tie: 52, ih: 36, dh: 27, uh: 32, r: 39, eh: 34, d: 4, h: 8, n: 14, gap: 1 };

async function main() {
  let pass = 0, fail = 0;
  const ok = function (cond, name) { if (cond) { pass++; console.log("ok   " + name); } else { fail++; console.log("FAIL " + name); } };
  const server = http.createServer(function (req, res) {
    const u = decodeURIComponent(req.url.split("?")[0]), f = path.join(ROOT, u === "/" ? "index.html" : u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(function (r) { server.listen(0, "127.0.0.1", r); });
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required", "--no-sandbox"] });
  async function open(model, V, ctx) {
    ctx = ctx || await browser.newContext({ viewport: { width: 1366, height: 700 } });
    const page = await ctx.newPage(), errors = [];
    page.on("pageerror", function (e) { errors.push("pageerror: " + e.message); });
    await page.route("**/voice-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: VOICE_STUB }); });
    await page.route("**/ears-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: earsStub(model, V, V === 55 ? 0 : 41) }); });
    await page.route("**/coi-serviceworker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, function (r) { r.abort(); });
    await page.goto(base);
    await page.waitForFunction(function () { return window.RR && window.RR.platform && window.RR.platform.S.capsReady; });
    await page.evaluate(function () { window.RR.platform.Ears.load(); });
    await page.waitForFunction(function () { return window.RR.platform.S.models.ears === "ready"; });
    return { page: page, errors: errors, ctx: ctx };
  }
  /* Say these sounds while the page expects these words; what does the page make of it? */
  const hear = function (page, words, mode, ids) {
    return page.evaluate(async function (o) {
      const P = window.RR.platform, Mic = P.Mic;
      Mic.finals = ""; Mic.details = {};
      Mic.expect(o.words, o.mode);
      const a = new Float32Array(8000); o.ids.forEach(function (id, i) { a[i] = id / 100; }); a[o.ids.length] = -1;
      P.Ears.push(a, true, performance.now(), { ms: 500, peak: -20, noise: -50, cut: false });
      await P.Ears.drain();
      return { text: Mic.text(), details: Mic.details };
    }, { words: words, mode: mode, ids: ids });
  };

  /* ----- the children's model ----- */
  let A = await open("kid", 55), page = A.page;
  let st = await page.evaluate(function () {
    const P = window.RR.platform, K = window.EarsCore;
    P.Mic.mode = "word"; const w = P.VAD.cfg(); P.Mic.mode = "read"; const r = P.VAD.cfg();
    return { model: P.S.models.earsModel, device: P.S.models.earsDevice, word: P.Ears.opt("word").tau, bare: P.Ears.opt().tau, read: P.Ears.opt("read").tau, kid: K.STRICT_KID, kidRead: K.STRICT_KID_READ, vw: w, vr: r };
  });
  ok(st.model === "kid" && st.device === "wasm", "the page knows it has the children's model, on the processor (" + st.model + ", " + st.device + ")");
  ok(st.word === st.kid.standard && st.bare === st.kid.standard && st.read === st.kidRead.standard, "one word is held to " + st.kid.standard + ", reading aloud to " + st.kidRead.standard + " (" + st.word + ", " + st.read + ")");
  ok(st.vw.smooth === true && st.vw.tail === 20 && !st.vr.smooth && st.vr.tail === 8, "one word is found by the averaged level and keeps 0.4 s after it; reading aloud is found as before");
  let h = await hear(page, ["cat"], "word", [KID.k, KID.ae, KID.t]);
  ok(h.details.cat && h.details.cat.ok === true && /\bcat\b/.test(h.text), "cat, said right, is heard as cat (" + h.text + ")");
  h = await hear(page, ["cat"], "word", [KID.k, KID.ae, KID.p]);
  ok(h.details.cat && h.details.cat.ok === false && !/\bcat\b/.test(h.text), "cap for cat is caught, and the transcript does not say cat (" + h.text + ")");
  h = await hear(page, ["cake"], "word", [KID.k, KID.e, KID.tie, KID.ih, KID.k]);
  ok(h.details.cake && h.details.cake.ok === true, "cake, with its two-part vowel written the children's model's way, is heard as cake (" + h.text + ")");
  h = await hear(page, ["cake"], "word", [KID.k, KID.ih, KID.k]);
  ok(h.details.cake && h.details.cake.ok === false, "kick for cake is caught (" + h.text + ")");
  h = await hear(page, ["the", "red", "hen"], "read", [KID.dh, KID.uh, KID.gap, KID.r, KID.eh, KID.d, KID.gap, KID.h, KID.eh, KID.n]);
  ok(/\bred hen\b/.test(h.text) && h.details.red && h.details.red.ok && h.details.hen && h.details.hen.ok, "a sentence read aloud comes out word by word (" + h.text + ")");
  h = await hear(page, ["the", "red", "hen"], "read", [KID.dh, KID.uh, KID.gap, KID.r, KID.eh, KID.d, KID.gap, KID.h, KID.ae, KID.t]);
  ok(h.details.red && h.details.red.ok && h.details.hen && h.details.hen.ok === false, "and a word read wrong in it (hat for hen) is caught (" + h.text + ")");
  ok(A.errors.length === 0, "no errors on the page with the children's model (" + A.errors.join("; ") + ")");
  await A.ctx.close();

  /* ----- the model from before, when the children's one cannot be loaded ----- */
  A = await open("grown", 42); page = A.page;
  st = await page.evaluate(function () { const P = window.RR.platform, K = window.EarsCore; return { model: P.S.models.earsModel, word: P.Ears.opt("word").tau, read: P.Ears.opt("read").tau, std: K.STRICT.standard }; });
  ok(st.model === "grown" && st.word === st.std && st.read === st.std, "with the model from before, its own alphabet and numbers are used (" + st.model + ", " + st.word + ")");
  h = await hear(page, ["cat"], "word", [21, 2, 32]);
  ok(h.details.cat && h.details.cat.ok === true, "and cat is still heard as cat (" + h.text + ")");
  await A.ctx.close();
  /* a worker from before version 22 says nothing about which model it is */
  A = await open("", 42); page = A.page;
  st = await page.evaluate(function () { return window.RR.platform.S.models.earsModel; });
  ok(st === "grown", "a worker that does not say which model it has is taken for the one from before");

  /* ----- what was learned about the old model's hearing is gathered afresh, once ----- */
  await page.evaluate(function () {
    const P = window.RR.platform, E = window.RR.engine, S = P.S;
    const a = E.newReader({ name: "One", age: 6 }), b = E.newReader({ name: "Two", age: 9 });
    a.ear = { n: 10, ok: 2, auto: "try" }; b.ear = { mode: "try", n: 9, ok: 9, auto: "judge" };
    S.readers.push(a, b); P.saveReader(a); P.saveReader(b);
    const j = JSON.parse(localStorage.getItem("storytrail.web.v1")); delete j.settings.ears22; localStorage.setItem("storytrail.web.v1", JSON.stringify(j));
  });
  const before = await page.evaluate(function () { const j = JSON.parse(localStorage.getItem("storytrail.web.v1")); return j.readers.map(function (r) { return r.ear; }); });
  ok(before.length === 2 && before[0].auto === "try" && before[1].n === 9, "two readers are saved with what the old model had shown");
  await page.close();
  const B = await open("kid", 55, A.ctx);
  const after = await B.page.evaluate(function () { const S = window.RR.platform.S, j = JSON.parse(localStorage.getItem("storytrail.web.v1")); return { ears: S.readers.map(function (r) { return r.ear || {}; }), names: S.readers.map(function (r) { return r.name; }), flag: S.settings.ears22, saved: j.settings.ears22, savedEars: j.readers.map(function (r) { return r.ear || {}; }) }; });
  ok(after.names.join() === "One,Two" && after.ears[0].auto === undefined && after.ears[0].n === undefined && after.ears[1].auto === undefined, "after the update the old evidence is gone for both");
  ok(after.ears[1].mode === "try", "a grown-up's own choice is kept");
  ok(after.flag === true && after.saved === true && after.savedEars[0].n === undefined, "and it is saved that way, so it happens once");
  await B.page.evaluate(function () { const S = window.RR.platform.S; S.readers[0].ear = { n: 8, ok: 8, auto: "judge" }; window.RR.platform.saveReader(S.readers[0]); });
  await B.page.close();
  const C2 = await open("kid", 55, A.ctx);
  const again = await C2.page.evaluate(function () { return window.RR.platform.S.readers[0].ear; });
  ok(again && again.auto === "judge" && again.n === 8, "what the new model shows afterwards is kept on the next load");
  await A.ctx.close();

  await browser.close(); server.close();
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.error(e); process.exit(1); });
