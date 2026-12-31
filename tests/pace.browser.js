/* When Pip starts talking, and how long the stops are, in the lessons for ages 3 and 4.
   The whole app and the real voice worker (its queue, its order) run in Chrome; only the voice model
   is a stand-in that takes as long as the family laptop does: 0.7 s and 50 ms a letter to make a
   piece, 62 ms a letter to say it. Nothing has been made ahead of time: the worst case, a lesson
   opened for the first time a few seconds after the app. Run: node tests/pace.browser.js */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = process.env.APP || path.join(__dirname, ".."), REPORT = !!process.env.REPORT;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".mp3": "audio/mpeg" };
const FAKE = `export const env = {};
const RATE = 24000, wait = (ms) => new Promise((r) => setTimeout(r, ms));
function tone(sec) { const a = new Float32Array(Math.round(sec * RATE)); for (let i = 0; i < a.length; i++) a[i] = 0.2 * Math.sin(i * 0.06); return a; }
async function make(t, o) {
  const lead = /^Now listen\\. |^nˈaʊ/.test(t), said = lead ? t.slice(12) : t, sp = (o && o.speed) || 1;
  await wait((700 + 50 * t.length) * __SLOW__);
  const body = tone(Math.max(0.25, said.length * 0.062 * 0.97 / sp));
  if (!lead) return { audio: body, sampling_rate: RATE };
  const l = tone(0.72 / sp), gap = Math.round(0.2 * RATE), out = new Float32Array(l.length + gap + body.length); out.set(l, 0); out.set(body, l.length + gap);
  return { audio: out, sampling_rate: RATE };
}
export class KokoroTTS { static async from_pretrained() { const t = new KokoroTTS(); t.model = async () => ({}); t.tokenizer = (s) => ({ input_ids: s }); return t; } generate(t, o) { return make(t, o); } generate_from_ids(s, o) { return make(s, o); } }
`;
let pass = 0, fail = 0;
function ok(c, n) { if (c) { pass++; console.log("ok   " + n); } else { fail++; console.log("FAIL " + n); } }
(async function () {
  const server = http.createServer(function (q, a) { const u = q.url.split("?")[0], f = path.join(ROOT, u === "/" ? "index.html" : u); if (u === "/vendor/kokoro.web.js") { a.writeHead(200, { "content-type": "text/javascript" }); return a.end(FAKE.replace("__SLOW__", process.env.SLOW || "1")); } if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); } a.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(a); });
  await new Promise(function (r) { server.listen(0, r); });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  for (const w of (process.env.ONLY ? [["math", "Counting to 20", "Jay", 5], ["bible", "Bible verse", "Jay", 5]] : [["science", "Sink or Float"], ["stem", "Stack It Up"], ["spelling", "a letter"], ["pre", "Rhyme time"], ["myname", "My name"], ["math", "Counting to 3"], ["math", "Counting to 20", "Jay", 5], ["bible", "Bible verse", "Jay", 5]])) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 660 } }), page = await ctx.newPage(), errs = [];
    page.on("pageerror", function (e) { errs.push(e.message); });
    await page.route("**/ears-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
    await page.route("**/coi-serviceworker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
    await page.goto("http://127.0.0.1:" + server.address().port + "/"); await page.waitForTimeout(800);
    await page.evaluate(function (w) {
      const id = w[0], RR = window.RR, P = RR.platform, r = RR.engine.newReader({ name: w[2] || "Hana", age: w[3] || 3, avatar: "🦄" }); r.placed = true; P.S.readers.push(r); P.S.settings.setup = true; P.saveReader(r); window.__r = r;
      window.__log = []; const V = P.Voice, play = V.play; V.play = function (c, my) { const e = { t: performance.now(), ms: c ? c.audio.length / c.rate * 1000 : 0 }; window.__log.push(e); return play.call(V, c, my); };
      Object.keys(RR.subjects.STEP).forEach(function (k) { const f = RR.subjects.STEP[k]; RR.subjects.STEP[k] = function (run, st) { window.__log.push({ step: k, t: performance.now() }); return f.call(this, run, st); }; });
      /* (the Bible story is passed over: only the verse at its end is timed) */
      if (id === "bible") { const D = RR.subjects.by.bible, was = D.plan; D.plan = function (a, b, c) { const p = was.call(D, a, b, c); p.steps = p.steps.filter(function (s) { return s.t === "verse"; }); return p; }; }
      V.load();
    }, w);
    await page.waitForFunction(function () { return window.RR.platform.S.models.voice === "ready"; }, null, { timeout: 60000 });
    await page.evaluate(function (id) { const RR = window.RR; if (id !== "pre" && id !== "myname") RR.subjects.choose(window.__r, id); RR.app.showReader(window.__r); }, w[0]);
    await page.waitForTimeout(w[3] ? 45000 : 2500);   /* (ages 5 and up: the page has been open a little while) */
    await page.evaluate(function (id) { window.__log.push({ step: "open", t: performance.now() }); window.RR.subjects.start(window.__r, id); }, w[0]);
    /* a child who presses the big button the moment it wakes up, through the first two talking screens */
    const t0 = Date.now(); let seen = 0;
    while (Date.now() - t0 < 70000) {
      seen = await page.evaluate(function () { const L = window.__log, s = L.filter(function (x) { return x.step && x.step !== "open"; }); const b = document.querySelector("#stage [data-primary]"); if (b && !b.disabled && b.offsetParent) b.click(); return s.length; });
      if (seen >= (w[0] === "bible" ? 1 : 2) && (w[0] !== "bible" || Date.now() - t0 > 60000)) break; await page.waitForTimeout(120);
    }
    const log = await page.evaluate(function () { return window.__log; });
    let cur = null; const parts = [];
    log.forEach(function (e) { if (e.step) { cur = { step: e.step, t: e.t, said: [] }; parts.push(cur); } else if (cur) cur.said.push(e); });
    parts.filter(function (p) { return p.said.length > 1 && (p.step === "open" || p.step === "show" || p.step === "nameshow" || p.step === "verse"); }).forEach(function (p) {
      const first = (p.said[0].t - p.t) / 1000, gaps = p.said.slice(1).map(function (s, i) { return (s.t - p.said[i].t - p.said[i].ms) / 1000; }), most = Math.max.apply(null, gaps), least = Math.min.apply(null, gaps);
      const line = w[1] + ", " + p.step + ": first word after " + first.toFixed(1) + " s; stops " + least.toFixed(1) + " to " + most.toFixed(1) + " s";
      if (REPORT) return console.log("     " + line);
      ok(first <= 3.2, line + " (starts within 3.2 s)"); if (p.step !== "open") ok(least >= (p.step === "verse" ? 0.35 : 0.6) && most <= (p.step === "verse" ? 6.5 : 4), w[1] + ", " + p.step + ": never rushed, never lost");
    });
    if (!REPORT) ok(errs.length === 0, w[1] + ": no page errors " + errs.join(" | "));
    await ctx.close();
  }
  await browser.close(); server.close();
  if (!REPORT) console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
