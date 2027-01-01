/* Story Trail: whole sessions in a real browser, with stand-ins for the two models.
   Run: NODE_PATH=<where playwright lives> node tests/browser.test.js
   The voice stand-in returns short tones; the listening is fed by an automatic reader that reads
   what the app expects (with a few slips when asked), taps the right answers, and presses the
   main button. Timers run eight times fast. Nothing about real readers is used. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), FAST = 8;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".json": "application/json" };

const VOICE_STUB = `
let cancelBelow = 0;
function tone(n) { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = 0.3 * Math.sin(i * 0.2); return a; }
self.onmessage = function (e) {
  const m = e.data || {};
  if (m.type === "load") { setTimeout(function () { self.postMessage({ type: "ready", device: "stub" }); }, 20); return; }
  if (m.type === "cancel") { cancelBelow = m.seq; return; }
  if (m.type !== "say") return;
  const text = m.ipa || m.text || "", rate = 24000, lead = /^(Now listen\\. |nˈaʊ lˈɪsən\\. )/.test(text);
  const body = text.replace(/^(Now listen\\. |nˈaʊ lˈɪsən\\. )/, ""), dur = Math.min(0.5, 0.1 + body.length * 0.003);
  let audio;
  if (lead) { const a = tone(Math.round(rate * 0.7)), b = tone(Math.round(rate * dur)); audio = new Float32Array(a.length + Math.round(rate * 0.2) + b.length + 2400); audio.set(a, 0); audio.set(b, a.length + Math.round(rate * 0.2)); }
  else { const b = tone(Math.round(rate * dur)); audio = new Float32Array(b.length + 4800); audio.set(b, 2400); }
  setTimeout(function () { if (!m.keep && m.seq < cancelBelow) return; self.postMessage({ type: "audio", id: m.id, seq: m.seq, audio: audio, rate: rate, ms: 15 }, [audio.buffer]); }, 6);
};`;
const EARS_STUB = `
self.onmessage = function (e) {
  const m = e.data || {};
  if (m.type === "load") { setTimeout(function () { self.postMessage({ type: "ready", rtf: 0.1, threads: 1, isolated: false }); }, 20); return; }
  if (m.type === "run") { self.postMessage({ type: "result", id: m.id, error: "stand-in" }); return; }
  if (m.type === "g2p") self.postMessage({ type: "g2p", id: m.id, ipa: {} });
};`;

/* The automatic reader, run inside the page. */
function installAuto() {
  const P = window.RR.platform, S = P.S, Mic = P.Mic, E = window.RR.engine, V = P.Voice;
  const A = (window.__auto = { on: false, slips: [], steps: 0, fedFor: null, fedAt: 0, readAt: 0, quietSince: 0, log: [], wrongOnce: {} });
  /* (version 29) a word is sounded out with its sounds, never with other words: "K, like key" */
  const pcs = V.pieces; A.likes = []; A.snd = 0;
  V.pieces = function () { const o = pcs.apply(V, arguments); o.forEach(function (p) { if (/(^|[ .!])[A-Z]( [A-Z])*, (like|as in) /.test(p.text || "")) A.likes.push(p.text); if (p.sound) A.snd++; }); return o; };
  const vis = function (n) { return !!n && n.isConnected && !n.hidden && n.getClientRects().length > 0; };
  const click = function (n) { n.click(); A.steps++; A.last = Date.now(); };
  const talking = function () { return Mic.hush || (V.sources && V.sources.length > 0); };
  function feedMic() {
    if (Mic.state !== "listening") return false;
    /* Version 21, a reader whose words are tries: only a voice is listened for. One short burst of
       voice every few seconds, with quiet after it, is a child reading a sentence. */
    if (Mic.mode === "voice") {
      if (talking()) { A.quietSince = 0; A.fedAt = Date.now(); return true; }
      if (A.mute) return true;
      if (Date.now() - A.fedAt > 1500) { A.fedAt = Date.now(); Mic.voiceAt = Date.now(); Mic.emit("voice"); A.voiced = (A.voiced || 0) + 1; }
      return true;
    }
    if (!Mic.words.length) return false;
    if (talking()) { A.quietSince = 0; return true; }
    if (!A.quietSince) { A.quietSince = Date.now(); return true; }
    if (Date.now() - A.quietSince < 120) return true;
    const little = Mic.little();
    if (Mic.mode === "word") {
      const w = Mic.words[0].text, key = Mic.words;
      if (A.fedFor === key && Date.now() - A.fedAt < 3500) return true;
      A.fedFor = key; A.fedAt = Date.now();
      const clean = w.toLowerCase().replace(/[^a-z']/g, "");
      if (little) { Mic.voiceAt = Date.now(); Mic.heardAt = Date.now(); Mic.put(clean, { word: clean, ok: true, effort: true, index: 0 }); Mic.emit("voice"); return true; }
      if ((A.cannot || []).indexOf(clean) >= 0) { Mic.heardAt = Date.now(); Mic.put("zub", { word: clean, ok: false, heard: "zub", diffs: [], index: 0 }); return true; }
      if (A.slips.indexOf(clean) >= 0 && !A.wrongOnce[clean + "#" + (A.round || 0)]) {
        A.wrongOnce[clean + "#" + (A.round || 0)] = 1;
        Mic.heardAt = Date.now(); Mic.put("zub", { word: clean, ok: false, heard: "zub", diffs: [], index: 0 });
        return true;
      }
      Mic.heardAt = Date.now(); Mic.put(w, { word: clean, ok: true, heard: clean, index: 0 });
      return true;
    }
    /* reading: a few words each step, in order, about 110 words a minute on the speech clock */
    if (little) { if (Date.now() - A.fedAt > 400) { A.fedAt = Date.now(); Mic.voiceAt = Date.now() - 400; Mic.emit("voice"); } return true; }
    const key = Mic.words;
    if (A.readFor !== key) { A.readFor = key; A.readK = 0; A.heardK = 0; A.t0 = performance.now(); A.missedRead = {}; A.pagesTurned = 0; }
    /* Version 21, a fluent reader at their own pace: the reader says the words at about 110 a
       minute and turns the pages; the listening (A.lag: how many times slower than the reader it
       runs; A.deaf: it makes out nothing) follows as well as it can, and nobody waits for it. */
    const flow = document.querySelector("#stage .book.flow");
    if (flow) {
      const V2 = P.VAD, said = Math.min(Mic.words.length, Math.floor((performance.now() - A.t0) / 540) + 1);
      if (said > A.readK) { V2.voicedMs = (V2.voicedMs || 0) + (said - A.readK) * 400; Mic.voiceAt = Date.now(); A.readK = said; }
      /* A.halt { at, ms }: a long silent stop at that word. A.chat: talk in the room for so long after the last word. */
      if (A.halt && !A.halted && A.readK >= A.halt.at) { A.halted = true; A.t0 += A.halt.ms; }
      const over = A.readK >= Mic.words.length;
      if (over && !A.overAt) A.overAt = Date.now(); else if (!over) A.overAt = 0;
      if (A.chat && over && Date.now() - A.overAt < A.chat) { Mic.voiceAt = Date.now(); V2.voicedMs = (V2.voicedMs || 0) + 200; return true; }
      const can = A.deaf ? 0 : Math.min(A.readK, Math.floor((performance.now() - A.t0) / (540 * (A.lag || 1))) + 1);
      for (; A.heardK < can; A.heardK++) {
        const w = Mic.words[A.heardK].text, clean = w.toLowerCase().replace(/[^a-z']/g, ""), at = A.t0 + A.heardK * 540;
        Mic.heardAt = Date.now();
        /* A.slipEvery: the listening mis-hears every so-many-th longer word, though it was read right */
        const slip = A.slips.indexOf(clean) >= 0 || (A.slipEvery && clean.length >= 4 && A.heardK % A.slipEvery === 2);
        if (slip) { A.slipped = (A.slipped || 0) + 1; Mic.put("zub", { word: clean, ok: false, heard: "zub", diffs: [], index: A.heardK, at: at }); }
        else Mic.put(w, { word: clean, ok: true, heard: clean, index: A.heardK, at: at });
      }
      /* the last word on this page has been said: turn the page, or finish */
      let lastVis = -1;
      Array.prototype.forEach.call(flow.querySelectorAll(".w"), function (sp, i) { if (!sp.hidden) lastVis = i; });
      if (A.readK > lastVis && !A.noTurn) {
        const b = Array.prototype.filter.call(document.querySelectorAll("#stage .act [data-primary]"), function (x) { return vis(x) && !x.disabled; })[0];
        if (b && Date.now() - (A.turnedAt || 0) > 600) { A.turnedAt = Date.now(); if (/Next page/.test(b.textContent)) A.pagesTurned++; A.sawPaced = (A.sawPaced || 0) + 1; click(b); }
      }
      return true;
    }
    /* each word is "said" 540 ms after the one before (about 110 words a minute) */
    for (; A.readK < Mic.words.length && A.t0 + A.readK * 540 <= performance.now(); A.readK++) {
      const w = Mic.words[A.readK].text, clean = w.toLowerCase().replace(/[^a-z']/g, "");
      const at = A.t0 + A.readK * 540;
      Mic.heardAt = Date.now();
      if (A.slips.indexOf(clean) >= 0 && !A.missedRead[clean]) { A.missedRead[clean] = 1; Mic.put("zub", { word: clean, ok: false, heard: "zub", diffs: [], index: A.readK, at: at }); }
      else Mic.put(w, { word: clean, ok: true, heard: clean, index: A.readK, at: at });
    }
    return true;
  }
  function chainStep(stage) {
    const prompt = stage.querySelector("p.prompt"), text = prompt ? prompt.textContent : "";
    let m = /Change (\w+) to (\w+)\./.exec(text);
    if (m) {
      const a = E.graphemes(m[1]).map(function (g) { return g.g; }), b = E.graphemes(m[2]).map(function (g) { return g.g; });
      let at = -1; for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) at = i;
      const tiles = stage.querySelectorAll(".chaintile");
      if (tiles[at] && tiles[at].dataset.pick === "1") { A.chainTo = m[2]; A.chainAt = at; click(tiles[at]); return true; }
      return true;
    }
    m = /Which letter makes (\w+)\?/.exec(text);
    if (m) {
      const want = E.graphemes(m[1]).map(function (g) { return g.g; })[A.chainAt];
      const b = Array.prototype.filter.call(stage.querySelectorAll(".choices .choice.letter"), function (x) { return x.getAttribute("aria-label") === want && !x.disabled && !x.classList.contains("right"); })[0];
      if (b) click(b);
      return true;
    }
    return false;
  }
  function step() {
    if (!A.on || !S.run) return;                        /* only inside a session or the first check */
    const stage = document.getElementById("stage"), overlay = document.getElementById("overlay");
    if (!overlay.hidden) return;                       /* a dialog: the test deals with it */
    if (feedMic()) return;
    A.quietSince = 0;
    /* the writing pad: one stroke, then Done */
    const ink = stage.querySelector("canvas.padink");
    if (ink) {
      const done = Array.prototype.filter.call(stage.querySelectorAll("button"), function (b) { return b.textContent === "Done" && vis(b); })[0];
      if (done && done.disabled) {
        const rc = ink.getBoundingClientRect(), ev = function (type, x, y) { ink.dispatchEvent(new PointerEvent(type, { clientX: rc.left + rc.width * x, clientY: rc.top + rc.height * y, pointerId: 1, bubbles: true })); };
        ev("pointerdown", 0.4, 0.3); ev("pointermove", 0.5, 0.5); ev("pointermove", 0.6, 0.7); ev("pointerup", 0.6, 0.7); A.steps++;
        return;
      }
    }
    if (stage.querySelector(".chaintrail") && chainStep(stage)) return;
    /* word building */
    const tiles = stage.querySelectorAll(".tiles .tile");
    if (tiles.length) {
      const last = (V.last || []).map(function (l) { return l.text || ""; }).join(" "), m = /Build the word (\w+)\./.exec(last) || /built (\w+)/.exec(last);
      const slots = stage.querySelectorAll(".boxes .box"), pos = stage.querySelectorAll(".boxes .box:not(.empty)").length;
      if (m && pos < slots.length) {
        const parts = E.graphemes(m[1]).map(function (g) { return g.g; });
        const t = Array.prototype.filter.call(tiles, function (x) { return !x.disabled && x.textContent === parts[pos]; })[0];
        if (t) { click(t); return; }
      }
    }
    /* choices */
    const box = Array.prototype.filter.call(stage.querySelectorAll(".choices"), vis)[0];
    if (box && !box.classList.contains("waiting") && !box.classList.contains("locked") && !box.classList.contains("solved")) {
      const btns = Array.prototype.filter.call(box.querySelectorAll("button.choice"), function (b) { return vis(b) && !b.disabled; });
      if (btns.length) {
        const first = btns[0];
        if (first.classList.contains("retellpoint")) {
          btns.forEach(function (b) { if (b.getAttribute("aria-pressed") !== "true") b.click(); });
          const dn = Array.prototype.filter.call(stage.querySelectorAll("[data-primary]"), function (b) { return vis(b) && !b.disabled; })[0];
          if (dn) click(dn);
          return;
        }
        else if (first.classList.contains("wordpick") && first.hasAttribute("data-w")) {
          const said = (V.last || []).map(function (l) { return l.text || ""; }).join(" "), m = /The word is (\w+)\./.exec(said);
          const b = m ? btns.filter(function (x) { return x.getAttribute("data-w") === m[1]; })[0] : null;
          click(b || first); return;
        }
        else if (first.classList.contains("stickpick") || first.classList.contains("wish")) { click(first); return; }
        else if (S.run && S.run.answerIdx != null) {
          const all = box.querySelectorAll("button.choice"), right = all[S.run.answerIdx];
          if (right && !right.classList.contains("right")) {
            if (first.classList.contains("wordpick")) {
              A.wordTaps = (A.wordTaps || 0) + 1;
              const t = right.textContent;
              if ((A.cannotFind || []).indexOf(t) >= 0 && !A.wrongOnce["find:" + t]) { A.wrongOnce["find:" + t] = 1; const w = all[(S.run.answerIdx + 1) % all.length]; if (!w.disabled) { click(w); return; } }
            }
            /* now and then, a wrong pick first */
            if (A.wrongPicks > 0 && all.length > 2 && right.closest(".choices.col")) { A.wrongPicks--; const w = all[(S.run.answerIdx + 1) % all.length]; if (!w.disabled) { click(w); return; } }
            click(right); return;
          }
          return;
        }
      }
    }
    /* story time, when the voice stand-in "reads" too fast to count: turn the pages by hand */
    if (S.run.acts[S.run.i] && S.run.acts[S.run.i].type === "listen") {
      const pg = Array.prototype.filter.call(stage.querySelectorAll("button"), function (b) { return (b.textContent === "Next page" || b.textContent === "The end") && vis(b) && !b.disabled; })[0];
      if (pg) { click(pg); return; }
    }
    /* the main button */
    const prim = Array.prototype.filter.call(stage.querySelectorAll("[data-primary]"), function (b) { return vis(b) && !b.disabled; })[0];
    if (prim) { if (prim.classList.contains("mic")) A.round = (A.round || 0) + 1; click(prim); return; }
  }
  A.timer = setInterval(step, 240);
  /* Version 21: nothing in a lesson may need scrolling. The screen is measured the whole time. */
  A.scrolls = [];
  A.watch = setInterval(function () {
    if (!S.run) return;
    const st = document.getElementById("stage"), over = st.scrollHeight - st.clientHeight;
    A.measured = (A.measured || 0) + 1;
    { const ac = document.querySelector("#stage .act"), t = ac && ac.querySelector(".turn");
      if (ac) { if (!t) A.noTurn = (A.noTurn || 0) + 1; else A[/listen/.test(t.className) ? "turnPip" : "turnYou"] = (A[/listen/.test(t.className) ? "turnPip" : "turnYou"] || 0) + 1; }
      if (ac && /Read this word out loud/.test(ac.textContent)) A.quick = 1;
      const bp = document.querySelector(".book.flow.dense p:not([hidden])"); if (bp) A.print = parseFloat(getComputedStyle(bp).fontSize) / parseFloat(getComputedStyle(document.documentElement).fontSize); }
    if (over > 2) {
      const a = S.run.acts && S.run.acts[S.run.i] ? S.run.acts[S.run.i].type : "?", key = a + ":" + (st.textContent || "").slice(0, 40);
      if (A.scrolls.length < 12 && A.scrolls.every(function (x) { return x.key !== key; })) A.scrolls.push({ key: key, over: over, h: st.clientHeight });
    }
  }, 40);
}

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
  const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true,
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--no-sandbox"] });

  async function open(seed) {
    /* VIEW=1280x600 runs everything in a smaller window (the fit of every reading screen is watched the whole time). */
    const vw = (process.env.VIEW || "1366x700").split("x");
    const ctx = await browser.newContext({ viewport: { width: +vw[0], height: +vw[1] }, permissions: ["microphone"] });
    const page = await ctx.newPage(), errors = [];
    page.on("pageerror", function (e) { errors.push("pageerror: " + e.message); });
    page.on("console", function (m) { if (m.type() === "error" && !/fonts\.g|ERR_|Failed to load resource|coi-serviceworker|COOP/.test(m.text())) errors.push("console: " + m.text()); });
    await page.route("**/voice-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: VOICE_STUB }); });
    await page.route("**/ears-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: EARS_STUB }); });
    await page.route("**/coi-serviceworker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, function (r) { r.abort(); });
    await page.addInitScript(function (o) {
      const st = window.setTimeout, si = window.setInterval;
      /* the page's clocks run fast too, so every wait in the app shrinks by the same amount */
      const realNow = Date.now.bind(Date), d0 = realNow(), perf = performance.now.bind(performance), p0 = perf();
      Date.now = function () { return d0 + (realNow() - d0) * o.fast; };
      performance.now = function () { return p0 + (perf() - p0) * o.fast; };
      window.setTimeout = function (fn, ms) { const a = Array.prototype.slice.call(arguments, 2); return st.apply(window, [fn, (ms || 0) / o.fast].concat(a)); };
      window.setInterval = function (fn, ms) { const a = Array.prototype.slice.call(arguments, 2); return si.apply(window, [fn, Math.max(4, (ms || 0) / o.fast)].concat(a)); };
      if (o.seed) { try { if (!localStorage.getItem("storytrail.web.v1")) localStorage.setItem("storytrail.web.v1", o.seed); } catch (e) { /* none */ } }
    }, { fast: FAST, seed: seed || "" });
    await page.goto(base);
    await page.waitForFunction(function () { return window.RR && window.RR.platform && window.RR.platform.S.capsReady; });
    return { page: page, errors: errors, ctx: ctx };
  }
  const state = function (page) { return page.evaluate(function () { return JSON.parse(localStorage.getItem("storytrail.web.v1") || "null"); }); };
  const auto = async function (page, o) { await page.evaluate(installAuto); await page.evaluate(function (x) { Object.assign(window.__auto, x, { on: true }); }, o || {}); };
  /* Wait until the session (or check) is over: back on the reader's page. */
  async function untilReaderPage(page, ms, onDone) {
    const t0 = Date.now();
    for (;;) {
      const st = await page.evaluate(function () {
        const S = window.RR.platform.S, stage = document.getElementById("stage");
        const done = Array.prototype.filter.call(stage.querySelectorAll("button"), function (b) { return b.textContent === "All done"; })[0];
        return { run: !!S.run, done: !!done, text: stage.textContent.slice(0, 90), act: S.run && S.run.acts[S.run.i] ? S.run.acts[S.run.i].type : null, err: /Something went wrong/.test(stage.textContent) };
      });
      if (st.err) return "error-screen: " + st.text;
      if (st.done && onDone) await onDone();
      if (!st.run) return "";
      if (Date.now() - t0 > ms) return "stuck at [" + st.act + "] " + st.text;
      await new Promise(function (r) { setTimeout(r, 250); });
    }
  }
  const press = function (page, text) { return page.evaluate(function (t) { const b = Array.prototype.filter.call(document.querySelectorAll("button"), function (x) { return x.textContent === t && x.getClientRects().length; })[0]; if (b) b.click(); return !!b; }, text); };

  const ONLY = process.env.ONLY || "";
  /* ---------- A. A brand-new family: set-up, a five-year-old, the first check, two sessions ---------- */
  if (!ONLY || ONLY === "A") {
    const t = await open(), page = t.page;
    ok(await page.locator("text=One-time setup").count() === 1, "A: a new computer sees the one-time setup");
    await press(page, "Set up Pip's voice and listening");
    await page.waitForFunction(function () { const m = window.RR.platform.S.models; return m.voice === "ready" && m.ears === "ready"; });
    ok((await state(page)).settings.setup === true, "A: set-up is remembered");
    await press(page, "Add your first reader");
    await page.fill("#f-name", "Robin"); await page.selectOption("#f-age", "5");
    await press(page, "Add reader");
    ok(await press(page, "Start with a quick check"), "A: a new reader starts with the check");
    /* this five-year-old knows the letter sounds but cannot read words yet */
    await auto(page, { cannot: ["sat", "pin", "hot", "bug", "red"] });
    let why = await untilReaderPage(page, 240000);
    ok(!why, "A: the first check runs to the end " + why);
    await page.evaluate(function () { window.__auto.cannot = []; });
    let st = await state(page), r = st.readers[0];
    ok(r.placed && r.eval && r.eval.letters >= 20, "A: the check found the letters (" + (r.eval && r.eval.letters) + ")");
    ok(r.level === 1, "A: placed at the first letters (stop " + (r.level + 1) + ")");
    const lvl0 = r.level;
    for (let n = 0; n < 2; n++) {
      ok(await press(page, "Start today's reading"), "A: session " + (n + 1) + " starts");
      why = await untilReaderPage(page, 300000);
      ok(!why, "A: session " + (n + 1) + " runs to the end " + why);
      st = await state(page); r = st.readers[0];
      ok(r.sessionCount === n + 1 && r.sessions[0].valid !== false, "A: session " + (n + 1) + " is saved and counts");
    }
    ok(r.stickers.length === 2 && r.stars > 5, "A: stickers and stars earned (" + r.stars + " stars)");
    if (lvl0 === 1) ok(r.unit.intro.length >= 2 || r.level > 1, "A: letters were taught as Letter Friends (" + r.unit.intro.join("") + ")");
    { const sc = await page.evaluate(function () { const a = window.__auto || {}; return { n: a.measured || 0, s: a.scrolls || [] }; }); ok(sc.n > 200 && sc.s.length === 0, "A: no lesson screen needed scrolling (measured " + sc.n + " times) " + JSON.stringify(sc.s.slice(0, 4))); }
    { const L = await t.page.evaluate(function () { const A = window.__auto; return A && A.likes ? { likes: A.likes, snd: A.snd } : null; }); ok(L && !L.likes.length, "A: words are sounded out with sounds, not other words (" + (L ? L.snd + " sounds; " + L.likes.slice(0, 3).join(" | ") : "not seen") + ")"); }
    ok(t.errors.length === 0, "A: no errors on the page " + t.errors.slice(0, 3).join(" | "));
    await t.ctx.close();
  }

  /* ---------- B. Three readers saved by version 17: the update, then a session each ---------- */
  if (!ONLY || ONLY === "B") {
    const E = (function () { globalThis.window = globalThis; ["curriculum.js", "passages.js", "engine.js"].forEach(function (f) { require(path.join(ROOT, f)); }); return globalThis.RR.engine; })();
    const mk = function (name, age, level, o) { const r = E.newReader({ name: name, age: age }); E.setLevel(r, level); r.placed = true; r.v = 2; delete r.ageAt; r.eval = { at: 1, letters: 6, asked: 8 }; return Object.assign(r, o); };
    const big = mk("Ava", 9, 19, { sessionCount: 8, stars: 135, stickers: ["🦋", "🐢"], words: { the: { box: 2, due: 9, miss: 1, last: 7 }, pitcher: { box: 1, due: 9, miss: 2, last: 7 }, it: { box: 2, due: 9, miss: 1, last: 7 } }, pm: { cvc: 5.08, multi: 6.27 }, pmw: { cvc: ["but", "its", "get", "it"] }, mis: { ending: 4.06 }, rules: { cvc: 8 },
      next: { gen: true, id: "gen1", level: 19, title: "Old story", pages: [{ t: "An old story." }], questions: [] }, sessions: [{ d: Date.now() - 20 * 86400000, min: 5, lvl: 19, valid: true, w: 100, r: 93, q: 100, wcpm: 60, title: "Why Leaves Change Color", missed: ["the", "it"] }] });
    big.seen.passages = ["g3a", "g3b", "g3c", "g3d"];
    const mid = mk("Jay", 5, 1, { sessionCount: 3, stars: 39, stickers: ["🦋"], unit: { ptrW: 4, ptrS: 3, passes: 0, low: 1, n: 2, intro: ["s", "a", "t", "p", "i", "n"] }, words: { sat: { box: 1, due: 3, miss: 2, last: 2 } }, rules: { cvc: 2 }, patterns: { cvc: [15, 4] }, pm: { cvc: 6.3 } });
    "satpinmdgockeurhbfljvwxyzq".split("").forEach(function (l) { mid.letters[l] = [3, 3]; });
    ["blend", "first", "rhyme", "syll"].forEach(function (k) { mid.pa[k] = [4, 4, 1]; });
    /* (the regular reading lessons for a three-year-old, which a grown-up can still choose: small steps are played in subjects.browser.js) */
    const wee = mk("Hana", 3, 1, { small: false, sessionCount: 4, stars: 23, stickers: ["🦋"], unit: { ptrW: 3, ptrS: 0, passes: 0, low: 0, n: 2, intro: ["s", "p", "i", "n", "a", "t"] }, pa: { blend: [8, 7, 2], syll: [6, 6, 1], rhyme: [6, 4, 1], first: [4, 2, 0] } });
    "sapintdm".split("").forEach(function (l) { wee.letters[l] = [3, 3]; });
    const seed = JSON.stringify({ readers: [big, mid, wee], deleted: [], settings: { voice: "af_heart", mood: 0.3, gaps: true, strict: "standard", young: true, sayAs: {}, apiKey: "", checks: {}, setup: true, pin: "2468", pace: {} } });
    const t = await open(seed), page = t.page;
    await page.waitForFunction(function () { const m = window.RR.platform.S.models; return m.voice === "ready" && m.ears === "ready"; });
    let st = await state(page);
    ok(st.readers.length === 3 && st.readers.every(function (r) { return r.v === 4; }), "B: three saved readers are brought up to date");
    ok(!!(await page.evaluate(function () { return localStorage.getItem("storytrail.web.v1.before18"); })), "B: the copy from before the update is set aside");
    ok(st.settings.pin === "2468" && st.settings.apiKey === undefined, "B: the PIN is kept; old unused settings are dropped");
    ok(await page.locator(".reader .name").count() === 3, "B: the home screen shows all three");
    const A9 = st.readers[0], J5 = st.readers[1], H3 = st.readers[2];
    ok(A9.stars === 135 && A9.level === 19 && Object.keys(A9.words).length === 0 && A9.next === null, "B: the older reader keeps stars and stop; mis-heard lists are cleared");
    ok(J5.unit.intro.length === 0 && !J5.words.sat && H3.unit.intro.length === 0, "B: the letter stops start again; a five-year-old's mis-heard practice words go (version 21)");

    /* the nine-year-old: a new passage at her own pace; two words the listening gets wrong, which she then finds by tapping */
    await page.evaluate(function () { window.RR.app.showReader(window.RR.platform.S.readers[0]); });
    ok(await page.locator("text=Old story").count() === 0, "B: no leftover story from the old story writer");
    ok(await press(page, "Start today's reading"), "B: the older reader starts");
    await auto(page, { slips: ["muffins", "basket"], wrongPicks: 1 });
    let why = await untilReaderPage(page, 420000);
    ok(!why, "B: the older reader's session runs to the end " + why);
    st = await state(page);
    let r = st.readers[0], s0 = r.sessions[0];
    ok(r.sessionCount === 9 && s0.valid !== false && s0.title === "The Bake Sale Mix-Up", "B: read the next new passage (" + s0.title + ")");
    ok(s0.r === 100 && s0.pc === 1, "B: words the listening got wrong, found by tapping, count as read (" + s0.r + "%)");
    ok(Object.keys(r.words).length === 0, "B: nothing lands on the practice list from slips (" + Object.keys(r.words).join(",") + ")");
    ok(s0.wcpm >= 95 && s0.wcpm <= 125, "B: pace is measured by the clock while she reads (" + s0.wcpm + " words a minute)");
    ok(s0.q != null && s0.q >= 75, "B: questions answered (" + s0.q + "%)");
    ok(r.unit.passes >= 1, "B: a strong reading counts toward the next trail");
    ok((r.books || []).length >= 0 && r.seen.passages.indexOf("g3e") >= 0, "B: the passage is marked as read");

    /* the five-year-old: letters first, taught as Letter Friends */
    await page.evaluate(function () { window.__auto.on = false; window.RR.app.showReader(window.RR.platform.S.readers[1]); });
    const plan5 = await page.evaluate(function () { const P = window.RR.engine.plan(window.RR.platform.S.readers[1], {}); return { total: P.total, minutes: P.minutes, acts: P.acts.map(function (a) { return a.type; }) }; });
    ok(plan5.acts.indexOf("letter") >= 0 && plan5.total <= plan5.minutes * 1.13, "B: age 5 plan fits " + plan5.minutes + " minutes: " + plan5.acts.join(", "));
    ok(await press(page, "Start today's reading"), "B: the five-year-old starts");
    await page.evaluate(function () { Object.assign(window.__auto, { on: true, slips: [], wrongPicks: 0 }); });
    why = await untilReaderPage(page, 300000);
    ok(!why, "B: the five-year-old's session runs to the end " + why);
    st = await state(page); r = st.readers[1];
    ok(r.sessionCount === 4 && r.unit.intro.join("") === "sa", "B: s and a were taught (" + r.unit.intro.join("") + ")");
    for (let n = 0; n < 3; n++) {
      await press(page, "Start today's reading");
      why = await untilReaderPage(page, 300000);
      ok(!why, "B: the five-year-old's next session (" + (n + 2) + ") runs to the end " + why);
    }
    st = await state(page); r = st.readers[1];
    ok(r.unit.intro.length === 6 || r.level > 1, "B: after four sessions all six letters are taught (" + r.unit.intro.join("") + ")");
    ok(r.sessions.slice(0, 4).some(function (x) { return x.tp != null; }) && r.sessions.slice(0, 4).every(function (x) { return x.r == null; }), "B: the five-year-old's words were checked by tapping, and nothing spoken was marked (" + r.sessions.slice(0, 4).map(function (x) { return x.tp; }).join(", ") + ")");
    ok((r.books || []).length >= 1, "B: a little book is on the bookshelf (" + (r.books || []).map(function (b) { return b.title; }).join(", ") + ")");

    /* the three-year-old: tries and taps, nothing judged by ear */
    await page.evaluate(function () { window.__auto.on = false; window.RR.app.showReader(window.RR.platform.S.readers[2]); });
    await page.evaluate(function () { window.__auto.on = true; });
    for (let n = 0; n < 2; n++) {
      ok(await press(page, "Start today's reading"), "B: the three-year-old starts session " + (n + 1));
      why = await untilReaderPage(page, 300000);
      ok(!why, "B: the three-year-old's session " + (n + 1) + " runs to the end " + why);
    }
    st = await state(page); r = st.readers[2];
    ok(r.sessionCount === 6 && r.sessions[0].valid !== false && r.stickers.length === 3, "B: both sessions count and earn stickers");
    ok(r.unit.intro.length === 2, "B: one letter a day at three (" + r.unit.intro.join("") + ")");

    /* Grown-ups: the PIN, then every tab */
    await page.evaluate(function () { window.__auto.on = false; window.RR.app.showHome(); });
    await press(page, "Grown-ups");
    await page.fill("#gate-answer", "2468");
    await page.waitForFunction(function () { return /Grown-ups/.test(document.querySelector("#stage h1") ? document.querySelector("#stage h1").textContent : ""); });
    for (const tab of ["Progress", "Tune Pip", "Letter sounds", "Settings", "About", "Readers"]) {
      await page.evaluate(function (name) { Array.prototype.filter.call(document.querySelectorAll("#stage .tabs .tab"), function (b) { return b.textContent === name; })[0].click(); }, tab);
      ok((await page.locator("#stage .card").count()) >= 1, "B: Grown-ups, " + tab + " opens");
    }
    { const sc = await page.evaluate(function () { const a = window.__auto || {}; return { n: a.measured || 0, s: a.scrolls || [] }; }); ok(sc.n > 200 && sc.s.length === 0, "B: no lesson screen needed scrolling (measured " + sc.n + " times) " + JSON.stringify(sc.s.slice(0, 4))); }
    { const L = await t.page.evaluate(function () { const A = window.__auto; return A && A.likes ? { likes: A.likes, snd: A.snd } : null; }); ok(L && !L.likes.length, "B: words are sounded out with sounds, not other words (" + (L ? L.snd + " sounds; " + L.likes.slice(0, 3).join(" | ") : "not seen") + ")"); }
    ok(t.errors.length === 0, "B: no errors on the page " + t.errors.slice(0, 3).join(" | "));
    await t.ctx.close();
  }

  /* ---------- C. Version 21: a five-year-old Pip cannot hear, a fluent nine-year-old, and the fixes ---------- */
  if (!ONLY || ONLY === "C") {
    const E = (function () { globalThis.window = globalThis; ["curriculum.js", "passages.js", "engine.js"].forEach(function (f) { require(path.join(ROOT, f)); }); return globalThis.RR.engine; })();
    const mk = function (name, age, level, o) { const r = E.newReader({ name: name, age: age }); E.setLevel(r, level); r.placed = true; r.v = 3; r.eval = { at: 1, letters: 6, asked: 8 }; return Object.assign(r, o); };
    /* As saved by version 20: a five-year-old with a practice list the listening made up, and a
       nine-year-old one low reading away from being moved back. */
    const jem = mk("Jem", 5, 1, { sessionCount: 3, stars: 20, stickers: ["🦋"], unit: { ptrW: 1, ptrS: 0, passes: 0, low: 1, n: 1, intro: ["s", "a"] },
      words: { at: { box: 1, due: 3, miss: 3, last: 2 }, pin: { box: 1, due: 3, miss: 2, last: 2 }, sat: { box: 1, due: 3, miss: 2, last: 2 } }, pm: { cvc: 7.3 }, rules: {} });
    "sa".split("").forEach(function (l) { jem.letters[l] = [3, 3]; });
    ["blend", "first", "rhyme", "syll"].forEach(function (k) { jem.pa[k] = [4, 4, 1]; });
    const abby = mk("Abby", 9, 19, { sessionCount: 6, stars: 90, stickers: ["🦋"], unit: { ptrW: 0, ptrS: 0, passes: 1, low: 1, n: 3, intro: [] },
      words: { bowl: { box: 1, due: 6, miss: 2, last: 5 }, added: { box: 1, due: 6, miss: 2, last: 5 } }, mis: { ending: 3 }, pm: { vteam: 4 }, pause: { n: 6, p: 1, low: true, flag: true } });
    const seed = JSON.stringify({ readers: [jem, abby], deleted: [], settings: { voice: "af_heart", gaps: true, strict: "standard", young: true, sayAs: {}, setup: true, pin: "2468", pace: {}, micFilter: true } });
    const t = await open(seed), page = t.page;
    await page.waitForFunction(function () { const m = window.RR.platform.S.models; return m.voice === "ready" && m.ears === "ready"; });
    let st = await state(page), J = st.readers[0], A9 = st.readers[1];
    ok(J.v === 4 && A9.v === 4, "C: saved readers are brought up to version 21's shape");
    ok(!!(await page.evaluate(function () { return localStorage.getItem("storytrail.web.v1.before21"); })), "C: the copy from before the update is set aside");
    ok(Object.keys(J.words).length === 0 && !J.pm.cvc && J.unit.low === 0, "C: the five-year-old's made-up practice list is gone");
    ok(Object.keys(A9.words).length === 0 && A9.unit.low === 0 && A9.unit.passes === 1 && !A9.pause, "C: the fluent reader's mis-heard lists are gone, the pass earned is kept, nobody is on the way back");
    ok(st.settings.micFilter === undefined, "C: the browser's sound clean-up is off unless a grown-up turns it on");
    const modes = await page.evaluate(function () { const E2 = window.RR.engine, R = window.RR.platform.S.readers; return [E2.earMode(R[0]), E2.earMode(R[1])]; });
    ok(modes[0] === "try" && modes[1] === "judge", "C: a five-year-old's words are tries; a nine-year-old's are judged (" + modes.join(", ") + ")");
    const asked = await page.evaluate(async function () {
      let got = null;
      const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = function (c) { got = c; return gum(c); };
      const Mic = window.RR.platform.Mic;
      await Mic.start(); await Mic.stop({ drop: true });
      navigator.mediaDevices.getUserMedia = gum;
      return got && got.audio;
    });
    ok(asked && asked.echoCancellation === false && asked.noiseSuppression === false && asked.autoGainControl === false, "C: the microphone is opened bare (" + JSON.stringify(asked) + ")");

    /* ---- the five-year-old ---- */
    await page.evaluate(function () { window.RR.app.showReader(window.RR.platform.S.readers[0]); });
    const planJ = await page.evaluate(function () { return window.RR.engine.plan(window.RR.platform.S.readers[0], {}).acts.map(function (a) { return a.type; }); });
    ok(planJ.indexOf("wordtap") >= 0 || planJ.indexOf("rule") >= 0, "C: the five-year-old's plan checks words by tapping: " + planJ.join(", "));
    await auto(page, {});
    let why = "";
    for (let n = 0; n < 4; n++) {
      ok(await press(page, "Start today's reading"), "C: the five-year-old starts session " + (n + 1));
      why = await untilReaderPage(page, 330000);
      ok(!why, "C: the five-year-old's session " + (n + 1) + " runs to the end " + why);
      st = await state(page); J = st.readers[0];
      ok(J.sessions[0].valid !== false, "C: session " + (n + 1) + " counts");
    }
    ok(Object.keys(J.words).length === 0, "C: no spoken word of the five-year-old's was ever marked wrong (" + Object.keys(J.words).join(",") + ")");
    ok(J.sessions.some(function (x) { return x.tp != null; }), "C: taps were counted (" + J.sessions.slice(0, 4).map(function (x) { return x.tp; }).join(", ") + ")");
    ok(J.unit.passes >= 1 || J.level > 1, "C: the five-year-old moves along by taps (passes " + J.unit.passes + ", stop " + (J.level + 1) + ")");
    let au = await page.evaluate(function () { const a = window.__auto; return { scrolls: a.scrolls, voiced: a.voiced || 0, taps: a.wordTaps || 0 }; });
    ok(au.voiced >= 3, "C: sentences were read by voice alone, child first (" + au.voiced + " turns)");
    ok(au.taps >= 3, "C: words were found by tapping (" + au.taps + ")");
    ok(au.scrolls.length === 0, "C: nothing in the five-year-old's lessons needed scrolling " + JSON.stringify(au.scrolls));

    /* ---- the nine-year-old, reading at her own pace ---- */
    await page.evaluate(function () { const a = window.__auto; a.on = false; a.scrolls = []; a.wordTaps = 0; a.sawPaced = 0; window.RR.app.showReader(window.RR.platform.S.readers[1]); });
    /* 1. the listening keeps up and hears every word */
    await page.evaluate(function () { Object.assign(window.__auto, { on: true, slips: [], lag: 1, deaf: false, cannotFind: [] }); });
    ok(await press(page, "Start today's reading"), "C: the nine-year-old starts");
    why = await untilReaderPage(page, 420000);
    ok(!why, "C: her session runs to the end " + why);
    st = await state(page); A9 = st.readers[1];
    let s0 = A9.sessions[0];
    ok(s0.pc === 1 && s0.valid !== false, "C: the passage was read at her own pace and counts");
    ok(s0.r === 100 && s0.wcpm >= 95 && s0.wcpm <= 125, "C: every word read, pace from the clock (" + s0.r + "%, " + s0.wcpm + " words a minute)");
    au = await page.evaluate(function () { const a = window.__auto; return { scrolls: a.scrolls, paced: a.sawPaced || 0, taps: a.wordTaps || 0 }; });
    ok(au.paced >= 1, "C: she finished the reading herself, without waiting for the listening (" + au.paced + " presses)");
    /* 2. the listening runs three times slower than she reads, and mis-hears a dozen words she read right */
    await page.evaluate(function () { Object.assign(window.__auto, { slips: [], slipEvery: 5, lag: 3, deaf: false, cannotFind: [], wordTaps: 0 }); });
    const t1 = Date.now();
    ok(await press(page, "Start today's reading"), "C: second session starts");
    why = await untilReaderPage(page, 420000);
    ok(!why, "C: the session with a slow, mistaken listening runs to the end " + why);
    st = await state(page); A9 = st.readers[1]; s0 = A9.sessions[0];
    au = await page.evaluate(function () { const a = window.__auto; return { taps: a.wordTaps || 0 }; });
    ok(au.taps >= 1 && au.taps <= 6, "C: she was asked to find the words Pip was unsure of, six at most (" + au.taps + ")");
    ok(s0.r === 100 && Object.keys(A9.words).length === 0, "C: words she found by tapping count as read; nothing lands on the practice list (" + s0.r + "%, " + Object.keys(A9.words).join(",") + ")");
    ok(s0.wcpm >= 95 && s0.wcpm <= 125, "C: her pace does not depend on how fast the listening is (" + s0.wcpm + ")");
    ok(s0.hr != null && s0.hr < 100, "C: how much the listening made out is on record for the grown-ups (" + s0.hr + "%)");
    /* 3. the listening makes out nothing at all */
    await page.evaluate(function () { Object.assign(window.__auto, { slips: [], slipEvery: 0, lag: 1, deaf: true, wordTaps: 0 }); });
    const before = A9.unit.passes;
    ok(await press(page, "Start today's reading"), "C: third session starts");
    why = await untilReaderPage(page, 420000);
    ok(!why, "C: the session with a listening that hears nothing runs to the end " + why);
    st = await state(page); A9 = st.readers[1]; s0 = A9.sessions[0];
    ok(s0.valid !== false && s0.r == null && s0.wcpm >= 95 && s0.wcpm <= 125, "C: unmarked, not failed: the pace still comes from the clock (" + s0.r + ", " + s0.wcpm + ")");
    ok(A9.unit.passes === before + 1 || A9.level > 19, "C: pace and questions carry the session when the words cannot be marked (passes " + before + " to " + A9.unit.passes + ")");
    /* 3b. version 26: a 15-second stop, and 25 seconds of talk after the last word */
    await page.evaluate(function () { Object.assign(window.__auto, { deaf: false, lag: 1, halt: { at: 40, ms: 15000 }, halted: false, chat: 25000 }); });
    ok(await press(page, "Start today's reading"), "C: a session with a long stop and talk in the room starts");
    why = await untilReaderPage(page, 420000);
    ok(!why, "C: it runs to the end " + why);
    st = await state(page); A9 = st.readers[1]; s0 = A9.sessions[0];
    ok(s0.wcpm >= 88 && s0.wcpm <= 125 && s0.was != null && s0.was < s0.wcpm - 12, "C: the stop and the talk are not reading time (" + s0.wcpm + ", the old clock: " + s0.was + ")");
    await page.evaluate(function () { Object.assign(window.__auto, { halt: null, chat: 0 }); });
    /* 4. two words she really cannot read */
    const hard = await page.evaluate(function () {
      const E2 = window.RR.engine, C2 = window.RR.CURR, r = window.RR.platform.S.readers[1];
      const p = E2.plan(r, {}).acts.filter(function (a) { return a.type === "read"; })[0], ps = C2.passages.filter(function (x) { return x.id === p.passage; })[0];
      const words = ps.text.join(" ").split(/\s+/).map(function (w) { return w.toLowerCase().replace(/[^a-z]/g, ""); }).filter(function (w, i, all) { return w.length >= 6 && all.indexOf(w) === i; });
      return words.filter(function (w) { return E2.lookAlikes(w, 2).length === 2; }).sort(function (a, b) { return b.length - a.length; }).slice(0, 2);
    });
    await page.evaluate(function (x) { Object.assign(window.__auto, { slips: x, lag: 1, deaf: false, cannotFind: x, wordTaps: 0, wrongOnce: {} }); }, hard);
    ok(await press(page, "Start today's reading"), "C: fourth session starts");
    why = await untilReaderPage(page, 420000);
    ok(!why, "C: the session with two real misses runs to the end " + why);
    st = await state(page); A9 = st.readers[1]; s0 = A9.sessions[0];
    ok(hard.length === 2 && s0.r != null && s0.r < 100 && hard.every(function (w) { return (s0.missed || []).indexOf(w) >= 0; }), "C: a word she cannot find is a miss, and is practiced (" + hard.join(", ") + ": " + s0.r + "%, missed " + (s0.missed || []).join(",") + ")");
    { const x = await page.evaluate(function () { const a = window.__auto; return { no: a.noTurn || 0, pip: a.turnPip || 0, you: a.turnYou || 0, quick: a.quick || 0, print: a.print || 0 }; });
      ok(x.no === 0 && x.pip > 5 && x.you > 5, "C: every screen says whose turn it is, and the sign changes (" + JSON.stringify(x) + ")");
      ok(x.quick === 1, "C: going over a word, she reads it first");
      ok(x.print > 1.7, "C: a grade story is in large print (" + x.print.toFixed(2) + ")"); }
    au = await page.evaluate(function () { return window.__auto.scrolls; });
    ok(au.length === 0, "C: nothing in the nine-year-old's lessons needed scrolling " + JSON.stringify(au));

    /* ---- one voice at a time ---- */
    await page.evaluate(function () { window.__auto.on = false; });
    const layers = await page.evaluate(async function () {
      const V = window.RR.platform.Voice, wait = function (ms) { return new Promise(function (r) { requestAnimationFrame(function () { setTimeout(r, ms * 8); }); }); };
      const line = "This is a long sentence for Pip to say out loud, slowly and clearly.";
      /* Each sound that starts is checked: is anything from an earlier request still playing? */
      let stale = 0, plays = 0;
      const play0 = V.play.bind(V);
      V.play = function (clip, my) {
        stale = Math.max(stale, V.sources.filter(function (s) { return s._my !== my; }).length);
        const before = V.sources.slice(), p = play0(clip, my);
        V.sources.forEach(function (s) { if (before.indexOf(s) < 0) { s._my = my; plays++; } });
        return p;
      };
      V.say(line + " One.", { quiet: true });
      for (let k = 0; k < 40 && !V.sources.length; k++) await wait(20);
      const started = V.sources.length;
      for (let k = 0; k < 6; k++) { V.say(line + " Again " + k + ".", { quiet: true }); await wait(70); }
      await wait(300);
      V.stop(); V.play = play0;
      return { started: started, stale: stale, plays: plays, left: V.sources.length };
    });
    ok(layers.started === 1 && layers.plays >= 5 && layers.stale === 0 && layers.left === 0, "C: asking Pip to speak again and again never stacks voices (" + layers.plays + " starts, " + layers.stale + " on top of another)");

    /* ---- Back answers at once, even when the listening is far behind ---- */
    await page.evaluate(function () { window.RR.app.showReader(window.RR.platform.S.readers[1]); });
    await press(page, "Start today's reading");
    await page.evaluate(function () { Object.assign(window.__auto, { on: true, slips: [], lag: 50, deaf: false, cannotFind: [], noTurn: true }); });
    await page.waitForFunction(function () { return !!document.querySelector("#stage .book.flow") && window.RR.platform.Mic.state === "listening"; }, null, { timeout: 120000 });
    const backed = await page.evaluate(async function () {
      const P = window.RR.platform, Ears = P.Ears;
      window.__auto.on = false;
      /* the listening is stuck on a long stretch, with more waiting */
      Ears.running = true; Ears.queue.push({ audio: new Float32Array(16000), mode: "read", gen: P.Mic.gen, at: Date.now(), t0: 0 });
      const b = document.querySelector("#barMid .back"), t0 = performance.now();
      b.click();
      await new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
      const out = { ms: (performance.now() - t0) / 8, mic: P.Mic.state, flow: !!document.querySelector("#stage .book.flow"), text: document.getElementById("stage").textContent.slice(0, 60) };
      Ears.running = false; Ears.queue = [];
      return out;
    });
    ok(backed.mic === "idle" && !backed.flow && backed.ms < 400, "C: Back leaves the reading at once (" + Math.round(backed.ms) + " ms, microphone " + backed.mic + "): " + backed.text);

    /* ---- the browser's own Back button ---- */
    await page.goBack();
    await page.waitForFunction(function () { return !document.getElementById("overlay").hidden; }, null, { timeout: 5000 }).catch(function () {});
    ok(await page.evaluate(function () { return !document.getElementById("overlay").hidden && /Go home/.test(document.getElementById("overlay").textContent) && !!window.RR.platform.S.run; }), "C: the browser's Back button in a lesson asks before stopping");
    await page.goBack();
    ok(await page.evaluate(function () { return document.getElementById("overlay").hidden && !!window.RR.platform.S.run; }), "C: Back again closes the question and the lesson carries on");
    await page.evaluate(function () { window.RR.lessons.stop(); });
    await page.waitForFunction(function () { return !window.RR.platform.S.run; });
    await page.evaluate(function () { window.RR.app.showHome(); });
    await press(page, "Grown-ups");
    await page.fill("#gate-answer", "2468");
    await page.waitForFunction(function () { return /Grown-ups/.test(document.querySelector("#stage h1") ? document.querySelector("#stage h1").textContent : ""); });
    ok(await page.locator("#stage details.hearlog").count() >= 0 && await page.locator("#stage select[id^=g-ear-]").count() === 2, "C: Grown-ups shows how Pip listens to each reader");
    await page.goBack();
    await page.waitForFunction(function () { return !/Grown-ups/.test(document.querySelector("#stage h1") ? document.querySelector("#stage h1").textContent : ""); }, null, { timeout: 5000 }).catch(function () {});
    ok(await page.locator(".reader .name").count() === 2 && /127\.0\.0\.1/.test(page.url()), "C: the browser's Back button in Grown-ups goes to the home screen, and stays in Story Trail");
    ok(t.errors.length === 0, "C: no errors on the page " + t.errors.slice(0, 3).join(" | "));
    await t.ctx.close();
  }

  await browser.close(); server.close();
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.error(e); process.exit(1); });
