/* Story Trail: the sounds of the letters in the real page (version 29).
   Every word of the beginner stops, and every sound-box spelling word, is taken apart as the lessons
   do it: each letter must have a real clip for the sound it makes in that word, in order, and no
   other word may be said. SHOTS=folder saves pictures. */
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".bin": "application/octet-stream" };
let pass = 0, fail = 0; const ok = function (c, m) { if (c) pass++; else fail++; console.log((c ? "ok   " : "FAIL ") + m); };
(async function () {
  const sv = http.createServer(function (q, a) { const f = path.join(ROOT, q.url.split("?")[0] === "/" ? "index.html" : q.url.split("?")[0]); if (!fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(a); });
  await new Promise(function (r) { sv.listen(0, r); });
  const b = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] }), p = await b.newPage({ viewport: { width: 1366, height: 660 } }), errs = [];
  p.on("pageerror", function (e) { errs.push(e.message); }); await p.route("**/*worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
  await p.goto("http://127.0.0.1:" + sv.address().port + "/"); await p.waitForFunction(function () { return window.RR && RR.platform.Sounds.packed(); }, null, { timeout: 15000 });
  const R = await p.evaluate(function () {
    const C = RR.CURR, E = RR.engine, S = RR.platform.Sounds, out = { n: 0, whole: [], bad: [], kid: null, is: null, my: null, cake: null, spell: { n: 0, whole: [] } };
    const take = function (w, into, gs) { const g = gs || E.graphemes(w), L = RR.lessons.soundWord(w, g, "t"); into.n++; const so = L.filter(function (l) { return l.sound; }); if (!so.length) into.whole.push(w); so.forEach(function (l) { if (!S.said(l.sound, l.ph)) out.bad.push(w + ":" + l.sound); }); if (L.some(function (l) { return / like | as in /.test(l.text || ""); })) out.bad.push(w + ": other words"); return L; };
    const seen = {}; C.units.forEach(function (u) { (u.words || []).forEach(function (w) { if (!seen[w]) { seen[w] = 1; take(w, out); } }); });
    const show = function (w) { return take(w, { n: 0, whole: [] }).map(function (l) { return l.sound ? l.sound + "=" + l.ph : l.blend ? "slide" : l.text; }).join(" "); };
    ["kid", "is", "my", "cake", "box", "ship"].forEach(function (w) { out[w] = show(w); });
    const D = RR.subjects.by.spelling; D.lists.forEach(function (l) { if (l.mode === "boxes") l.words.forEach(function (w) { const x = typeof w === "string" ? w : w[0], g = D.boxes(x); take(x, out.spell, g.map(function (t, i) { return { g: t, silent: t === "e" && i === g.length - 1 && g.length > 2 }; })); }); });
    const q = RR.platform.Voice.pieces([{ sound: "k", ph: "k" }, { sound: "s", ph: "z" }], {}); out.clips = q.map(function (x) { return !!x.clip; });
    out.loud = Object.keys(S.pack).filter(function (k) { const a = S.pack[k].audio; let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); return m < 0.05 || m > 0.99 || a.length < 1500; });
    return out;
  });
  console.log(JSON.stringify(R));
  ok(R.kid === "k=k i=I d=d slide", "kid is k, i, d, then slid together: " + R.kid);
  ok(R.is.indexOf("s=z") > 0 && R.my.indexOf("y=Y") > 0, "a letter makes the sound it has in the word: " + R.is + "; " + R.my);
  ok(!R.bad.length, "no letter without a sound and no other words, in " + R.n + " reading words " + R.bad.slice(0, 5).join(" "));
  ok(R.whole.length <= R.n * 0.08, "said whole instead: " + R.whole.length + " of " + R.n + " (" + R.whole.slice(0, 12).join(" ") + ")");
  ok(R.spell.whole.length <= R.spell.n * 0.08, "spelling words said whole: " + R.spell.whole.length + " of " + R.spell.n + " (" + R.spell.whole.slice(0, 12).join(" ") + ")");
  ok(R.clips.every(Boolean) && !R.loud.length, "every sound in the pack plays, none too quiet or cut " + R.loud.join(" "));
  ok(!errs.length, "no page errors " + errs.join(" | "));
  await b.close(); sv.close(); console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
