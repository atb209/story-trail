/* Story Trail subjects in a real browser: whole lessons for each subject and age, driven by taps
   and key presses like a child would make (some of them wrong on purpose), with stand-in voice
   and listening. Run: NODE_PATH=/opt/npm-tools/node_modules node tests/subjects.browser.js
   Optional: SHOTS=/tmp/shots saves a picture of each kind of screen. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), FAST = 8, SHOTS = process.env.SHOTS || "";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/json" };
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

/* The automatic pupil, run inside the page. It only acts during a subject lesson. */
function installPupil() {
  if (window.__pupil) return;
  const S = window.RR.platform.S, A = (window.__pupil = { on: false, wrong: 0.2, seen: {}, slips: 0, log: [] });
  let rs = 12345, typed = null, wrongDone = null;
  const rnd = function () { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const stage = function () { return document.getElementById("stage"); };
  const primary = function () { return stage().querySelector("[data-primary]:not([disabled])"); };
  setInterval(function () {
    const run = S.run;
    if (!A.on || !run || !run.subject) return;
    if (!document.getElementById("overlay").hidden) return;
    const st = run.acts[run.i], x = run.expect, key = run.i + ":" + (st ? st.t : "end");
    if (st) A.seen[st.t] = (A.seen[st.t] || 0) + 1;
    const slip = function () { if (wrongDone === key) return false; wrongDone = key; if (rnd() < A.wrong) { A.slips++; return true; } return false; };
    if (!st || run.i >= run.acts.length || !x) { const sp = stage().querySelector(".choices.ready .stickpick"); if (sp) { A.stickers = (A.stickers || 0) + 1; sp.click(); return; } const b = primary(); if (b) b.click(); return; }
    if (x.t === "q") {
      const box = stage().querySelector(".choices"), btns = box ? box.querySelectorAll(".choice") : [];
      if (!box || box.classList.contains("waiting") || box.classList.contains("locked") || box.classList.contains("solved")) { const nx = stage().querySelector(".qextra ~ [data-primary]:not([disabled])"); if (nx) nx.click(); return; }
      if (slip()) { const w = Array.prototype.filter.call(btns, function (b, i) { return i !== run.answerIdx && !b.disabled; })[0]; if (w) return w.click(); }
      const b = btns[run.answerIdx];
      if (b && !b.disabled) b.click();
      return;
    }
    if (x.t === "sprint") { if (x.n() < 8) { const w = slip() ? "0" : x.ans(); (w === "0" && x.ans() !== "0" ? "999" : w).split("").forEach(function (c) { x.press(c); }); } else x.end(); return; }
    if (x.t === "num") {
      const go = primary(), disp = stage().querySelector(".numdisp");
      if (disp && disp.classList.contains("right")) return;
      if (typed !== key + (disp ? disp.textContent : "")) {
        const want = slip() ? String(Math.abs(parseFloat(x.ans)) + 1) : x.ans;
        if (disp && disp.textContent.trim()) return go && go.click();
        const neg = want[0] === "-";
        want.replace("-", "").split("").forEach(function (c) { x.press(c); });
        if (neg) x.press("±");
        typed = key + (disp ? disp.textContent : "");
        return;
      }
      if (go) go.click();
      return;
    }
    if (x.t === "boxes") { if (!stage().querySelector(".sbox:not(.full)")) return; return x.tap(); }
    if (x.t === "type") {
      const disp = stage().querySelector(".spelldisp"), go = primary();
      if (x.cover && !x.cover.disabled && x.cover.isConnected && !stage().querySelector(".study[hidden]")) return x.cover.click();
      if (!disp || disp.hidden || disp.classList.contains("right")) return;
      if (!disp.textContent.trim()) { const want = slip() ? "zz" : x.word; want.split("").forEach(function (c) { x.press(c); }); return; }
      if (go) go.click();
      return;
    }
    if (x.t === "build") { const b = x.next(); if (b && !b.disabled) b.click(); return; }
    if (x.t === "touch") { const b = x.next(); if (b && !b.disabled) b.click(); return; }
    if (x.t === "act") {
      const box = stage().querySelector(".choices");
      if (box && run.answerIdx != null && box.classList.contains("ready")) { const b = box.querySelectorAll(".choice")[run.answerIdx]; if (b && !b.disabled) b.click(); return; }
      const b = primary(); if (b) b.click(); else { const g = Array.prototype.filter.call(stage().querySelectorAll("button:not([disabled])"), function (y) { return !y.hidden && /Next page|The end/.test(y.textContent); })[0]; if (g) g.click(); }
      return;
    }
    if (x.t === "tiles" && x.wrong && slip()) { const w = x.wrong(); if (w) return w.click(); }
    if (x.t === "order" || x.t === "sort" || x.t === "tiles") { const b = x.next(); if (b && !b.disabled) b.click(); return; }
    if (x.t === "verse") { if (x.read && !x.read.disabled && x.read.isConnected) x.read.click(); return; }
    if (x.t === "robot") { const go = primary(); if (go) return go.click(); if (!stage().querySelector(".rchip:not(.empty)")) x.solve(); return; }
  }, 12);
  /* Version 21: nothing in a lesson may need scrolling. The screen is measured the whole time,
     through wrong answers, hints and the words that appear after an answer. */
  A.scrolls = []; A.measured = 0;
  setInterval(function () {
    const run = S.run;
    if (!run || !run.subject) return;
    const st = stage(), over = st.scrollHeight - st.clientHeight;
    A.measured++;
    if (over > 2) {
      const a = run.acts && run.acts[run.i] ? run.acts[run.i].t : "end", key = run.subject + " " + a + ": " + (st.textContent || "").slice(0, 50);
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
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 660 }, permissions: ["microphone"] });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", function (e) { errors.push("pageerror: " + e.message + " " + String(e.stack || "").split("\n").slice(1, 3).join(" ").slice(0, 160)); });
  page.on("console", function (m) { if (m.type() === "error" && !/fonts\.g|ERR_|Failed to load resource|coi-serviceworker|COOP/.test(m.text())) errors.push("console: " + m.text()); });
  await page.route("**/voice-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: VOICE_STUB }); });
  await page.route("**/ears-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: EARS_STUB }); });
  await page.route("**/coi-serviceworker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, function (r) { r.abort(); });
  await page.addInitScript(function (o) {
    const st = window.setTimeout, si = window.setInterval;
    const realNow = Date.now.bind(Date), d0 = realNow(), perf = performance.now.bind(performance), p0 = perf();
    window.__skew = 0;
    Date.now = function () { return d0 + (realNow() - d0) * o.fast + window.__skew; };
    performance.now = function () { return p0 + (perf() - p0) * o.fast; };
    window.setTimeout = function (fn, ms) { const a = Array.prototype.slice.call(arguments, 2); return st.apply(window, [fn, (ms || 0) / o.fast].concat(a)); };
    window.setInterval = function (fn, ms) { const a = Array.prototype.slice.call(arguments, 2); return si.apply(window, [fn, Math.max(4, (ms || 0) / o.fast)].concat(a)); };
  }, { fast: FAST });
  await page.goto(base);
  await page.waitForFunction(function () { return window.RR && window.RR.platform && window.RR.platform.S.capsReady && window.RR.subjects && window.RR.subjects.start; });
  ok(true, "the app starts with the subjects loaded");

  /* Three children, added the way the app adds them. */
  const kids = [["Ava", 9], ["Jay", 5], ["Hana", 3]];
  await page.evaluate(function (kids) {
    const RR = window.RR, P = RR.platform, E = RR.engine;
    kids.forEach(function (k) { const r = E.newReader({ name: k[0], age: k[1], avatar: "🦊" }); r.placed = true; r.eval = { at: Date.now(), skipped: true }; P.S.readers.push(r); P.saveReader(r); });
  }, kids);
  await page.evaluate(installPupil);
  const subjects = await page.evaluate(function () { return window.RR.subjects.list.map(function (d) { return d.id; }); });
  ok(subjects.length >= 2, "subjects registered: " + subjects.join(", "));
  const shot = {};
  async function lesson(name, id, wrong) {
    await page.evaluate(function (o) {
      const RR = window.RR, r = RR.platform.S.readers.filter(function (x) { return x.name === o.name; })[0];
      RR.subjects.choose(r, o.id); RR.app.showReader(r);
      window.__pupil.wrong = o.wrong; window.__pupil.on = true;
    }, { name: name, id: id, wrong: wrong });
    const onBar = await page.evaluate(function (id) { const b = document.querySelector('.subject.on'); return !!b && b.dataset.subject === id && !!document.querySelector(".subhome [data-primary]"); }, id);
    /* Version 20: the page wears the subject's own look (colour, floating things, drawing, banner). */
    const look = await page.evaluate(function (id) {
      const T = window.RR.subjects.themes[id], on = document.querySelector(".subject.on"), go = document.querySelector(".subhome [data-primary]"), art = document.getElementById("art");
      const rgb = function (hex) { return "rgb(" + parseInt(hex.slice(1, 3), 16) + ", " + parseInt(hex.slice(3, 5), 16) + ", " + parseInt(hex.slice(5, 7), 16) + ")"; };
      const g = art.querySelector("svg.ground"), box = g ? g.getBoundingClientRect() : { width: 0, height: 0, bottom: 0 };
      return { body: document.body.dataset.subject || "", tab: !!on && getComputedStyle(on).backgroundColor === rgb(T.color), go: !!go && getComputedStyle(go).backgroundColor === rgb(T.color),
        art: art.dataset.subject === id && box.width >= innerWidth - 1 && box.height > 120 && Math.abs(box.bottom - innerHeight) < 2, props: document.querySelectorAll("#props .prop").length,
        banner: (document.querySelector(".subbanner-name") || {}).textContent || "", tint: document.querySelector('meta[name="theme-color"]').content === T.color, wide: document.documentElement.scrollWidth <= innerWidth,
        oneRow: (function () { const tabs = document.querySelectorAll(".subject"); return tabs.length > 1 && Math.abs(tabs[0].getBoundingClientRect().top - tabs[tabs.length - 1].getBoundingClientRect().top) < 8; })() };
    }, id);
    let lookStays = true;
    if (SHOTS && !shot["home-" + id]) { shot["home-" + id] = 1; await page.screenshot({ path: path.join(SHOTS, "home-" + id + "-" + name + ".png") }); }
    const before = await page.evaluate(function (o) { const r = window.RR.platform.S.readers.filter(function (x) { return x.name === o.name; })[0]; return { n: (r.subj[o.id] || {}).n || 0, stars: r.stars }; }, { name: name, id: id });
    await page.click(".subhome [data-primary]");
    const t0 = Date.now();
    let last = "", stuckAt = Date.now(), steps = 0, why = "";
    for (;;) {
      const s = await page.evaluate(function () {
        const S = window.RR.platform.S, run = S.run, stage = document.getElementById("stage");
        return { run: !!run, i: run ? run.i : -1, n: run ? run.acts.length : 0, t: run && run.acts[run.i] ? run.acts[run.i].t : "", text: stage.textContent.slice(0, 120), err: /Something went wrong/.test(stage.textContent), fin: !!(run && run.finished), look: document.body.dataset.subject || "" };
      });
      if (s.run && s.look !== id) lookStays = false;
      if (s.err) { why = "error screen: " + s.text; break; }
      if (!s.run) break;
      const sig = s.i + "|" + s.t + "|" + s.text.slice(0, 40);
      if (sig !== last) { last = sig; stuckAt = Date.now(); steps = Math.max(steps, s.n); }
      if (SHOTS && s.t && !shot[id + "-" + s.t + "-" + name]) { shot[id + "-" + s.t + "-" + name] = 1; await page.waitForTimeout(120); await page.screenshot({ path: path.join(SHOTS, id + "-" + s.t + "-" + name + ".png") }); }
      if (Date.now() - stuckAt > 25000) { why = "stuck at step " + s.i + " of " + s.n + " (" + s.t + "): " + s.text; break; }
      if (Date.now() - t0 > 240000) { why = "took too long"; break; }
      await page.waitForTimeout(40);
    }
    const after = await page.evaluate(function (o) { const r = window.RR.platform.S.readers.filter(function (x) { return x.name === o.name; })[0], st = r.subj[o.id] || {}; return { n: st.n || 0, stars: r.stars, last: (st.log || [])[(st.log || []).length - 1] || null, saved: JSON.parse(localStorage.getItem("storytrail.web.v1")).readers.filter(function (x) { return x.name === o.name; })[0].subj[o.id].n, bar: !!document.querySelector(".subject.on") }; }, { name: name, id: id });
    const tag = name + " " + id;
    ok(onBar, tag + ": page shows the subject and a start button");
    ok(!why, tag + ": lesson runs to the end" + (why ? " — " + why : ""));
    ok(after.n === before.n + 1 && after.saved === after.n, tag + ": lesson is recorded and saved");
    ok(after.stars >= before.stars && after.last && after.last.of >= 1, tag + ": stars and score kept (" + (after.last ? after.last.ok + " of " + after.last.of : "none") + ", " + (after.stars - before.stars) + " stars, " + steps + " steps)");
    ok(after.bar, tag + ": back on the child's page afterwards");
    ok(look.body === id && look.tab && look.go && look.art && look.props === 6 && look.banner && look.tint && look.wide && look.oneRow, tag + ": the page wears the subject's own look: " + JSON.stringify(look));
    ok(lookStays, tag + ": the look stays on through the whole lesson");
    if (why) { await page.evaluate(function () { if (window.RR.platform.S.run) window.RR.lessons.stop(); }); await page.waitForTimeout(400); }
  }
  for (const k of kids) {
    for (const id of subjects) {
      await lesson(k[0], id, 0);
      await page.evaluate(function () { window.__skew += 86400000; });
      await lesson(k[0], id, 0.35);
      await page.evaluate(function () { window.__skew += 86400000; });
    }
  }
  /* Version 27: the reading page of a three-year-old, and My name, played through. */
  for (const w of [["Hana", "pre", 0], ["Hana", "pre", 0.4], ["Hana", "pre", 0], ["Hana", "myname", 0], ["Hana", "myname", 0.6], ["Hana", "myname", 0], ["Hana", "myname", 0], ["Jay", "myname", 0]]) {
    const n0 = await page.evaluate(function (o) { const RR = window.RR, r = RR.platform.S.readers.filter(function (x) { return x.name === o[0]; })[0]; RR.subjects.choose(r, "reading"); RR.app.showReader(r); window.__pupil.wrong = o[2]; window.__pupil.on = true; const n = RR.subjects.state(r, o[1]).n;
      const b = o[1] === "pre" ? document.querySelector(".subhome [data-primary]") : document.getElementById("nameGo"); if (b) b.click(); return b ? n : -1; }, w);
    let why = n0 < 0 ? "no button" : "", t0 = Date.now(), last = "", at = Date.now();
    while (!why) {
      const s = await page.evaluate(function () { const S = window.RR.platform.S, run = S.run, g = document.getElementById("stage"); return { run: !!run, i: run ? run.i : -1, t: run && run.acts[run.i] ? run.acts[run.i].t : "", text: g.textContent.slice(0, 100), err: /Something went wrong/.test(g.textContent) }; });
      if (s.err) why = "error screen"; if (!s.run) break;
      if (SHOTS && s.t && !shot[w[1] + "-" + s.t]) { shot[w[1] + "-" + s.t] = 1; await page.waitForTimeout(150); await page.screenshot({ path: path.join(SHOTS, w[1] + "-" + s.t + ".png") }); }
      const sig = s.i + s.t + s.text; if (sig !== last) { last = sig; at = Date.now(); }
      if (Date.now() - at > 25000 || Date.now() - t0 > 200000) why = "stuck at " + s.t + ": " + s.text;
      await page.waitForTimeout(40);
    }
    const n1 = await page.evaluate(function (o) { const RR = window.RR, r = RR.platform.S.readers.filter(function (x) { return x.name === o[0]; })[0], st = RR.subjects.state(r, o[1]); return { n: st.n, lv: st.lv, home: !!document.querySelector(".subject.on"), saved: JSON.parse(localStorage.getItem("storytrail.web.v1")).readers.filter(function (x) { return x.name === o[0]; })[0].subj[o[1]].n }; }, w);
    ok(!why && n1.n === n0 + 1 && n1.saved === n1.n && n1.home, w[0] + " " + w[1] + ": runs to the end and is saved " + (why || JSON.stringify(n1)));
    if (why) { await page.evaluate(function () { if (window.RR.platform.S.run) window.RR.lessons.stop(); }); await page.waitForTimeout(400); }
    await page.evaluate(function () { window.__skew += 86400000; });
  }
  const seen = await page.evaluate(function () { return window.__pupil.seen; });
  ok(["show", "pick", "touch", "stack", "trace", "nameshow", "namebuild", "act"].every(function (t) { return seen[t] > 0; }), "every kind of small step was met");
  ok(["card", "q", "num", "spell"].every(function (t) { return seen[t] > 0; }), "kinds of step met: " + Object.keys(seen).join(", "));
  const slips = await page.evaluate(function () { return window.__pupil.slips; });
  ok(slips > 5, "wrong answers were tried on purpose: " + slips);
  /* Version 23: a sticker to pick after every subject lesson, as after a reading session. */
  const stk = await page.evaluate(function () { const S = window.RR.platform.S; return { picked: window.__pupil.stickers || 0, have: S.readers.map(function (r) { return (r.stickers || []).length; }) }; });
  ok(stk.picked >= 20 && stk.have.reduce(function (a, n) { return a + n; }, 0) >= stk.picked && stk.have.every(function (n) { return n >= 4; }), "a sticker was picked after every subject lesson (" + stk.picked + " picked; sticker books now hold " + stk.have.join(", ") + ")");

  const scr = await page.evaluate(function () { return { scrolls: window.__pupil.scrolls, measured: window.__pupil.measured }; });
  ok(scr.measured > 2000 && scr.scrolls.length === 0, "no screen in any of these lessons ever needed scrolling (measured " + scr.measured + " times)" + (scr.scrolls.length ? ": " + JSON.stringify(scr.scrolls.slice(0, 5)) : ""));

  /* Version 21: "Read it to me" starts, pauses and carries on, and never stacks voices; Back goes
     to the step before and hands back the stars earned there. */
  const v21 = await page.evaluate(async function () {
    const RR = window.RR, P = RR.platform, S = P.S, V = P.Voice, r = S.readers[0];
    const wait = function (ms) { return new Promise(function (res) { setTimeout(res, ms * 8); }); };
    const until = async function (fn, ms) { const t0 = performance.now(); while (performance.now() - t0 < ms * 8) { const v = fn(); if (v) return v; await wait(15); } return null; };
    window.__pupil.on = false;
    /* Pip's own voice (the stand-in for it) is loaded for this part, as on a computer that has been set up. */
    if (!V.ready()) { P.downloadModels(true); await until(function () { return V.ready(); }, 8000); }
    RR.subjects.choose(r, "science"); RR.app.showReader(r);
    document.querySelector(".subhome [data-primary]").click();
    /* walk forward to a card an older child reads for herself */
    let hear = null;
    for (let k = 0; k < 200 && !hear; k++) {
      hear = document.querySelector("#stage .hearbtn");
      if (hear) break;
      const run = S.run;
      if (!run) break;
      if (run.expect && run.expect.t === "q") { const b = document.querySelectorAll("#stage .choices .choice")[run.answerIdx]; if (b && !b.disabled) b.click(); }
      else { const sp = document.querySelector("#stage .choices.ready .stickpick"); if (sp) sp.click(); else { const b = document.querySelector("#stage [data-primary]:not([disabled])"); if (b) b.click(); } }
      await wait(40);
    }
    if (!hear) return { found: false };
    let stale = 0;
    const play0 = V.play.bind(V);
    V.play = function (clip, my) { stale = Math.max(stale, V.sources.filter(function (s) { return s._my !== my; }).length); const before = V.sources.slice(), p = play0(clip, my); V.sources.forEach(function (s) { if (before.indexOf(s) < 0) s._my = my; }); return p; };
    const label0 = hear.textContent;
    const ctx = P.Sfx.wake(), diag = { ctx: ctx ? ctx.state : "none", ready: V.ready(), mute: !!S.settings.mute, tts: !!S.flags.ttsOff, step: S.run.acts[S.run.i].t, trace: [] };
    hear.click();
    const playing = await until(function () { if (diag.trace.length < 12) diag.trace.push(hear.textContent.slice(0, 3) + V.sources.length); return V.sources.length >= 1 && /Pause/.test(hear.textContent); }, 2500);
    hear.click();
    await wait(30);
    const paused = /Keep reading/.test(hear.textContent) && V.sources.length === 0 && !V.talking();
    hear.click();
    const again = await until(function () { return V.sources.length >= 1 && /Pause/.test(hear.textContent); }, 2500);
    /* the button hammered, the way a child does */
    for (let k = 0; k < 9; k++) { hear.click(); await wait(25); }
    await wait(60);
    const most = V.sources.length;
    if (/Pause/.test(hear.textContent)) hear.click();
    V.play = play0;
    /* Back */
    const run = S.run, i0 = run.i;
    const next = function () { const sp = document.querySelector("#stage .choices.ready .stickpick"); if (sp) return sp.click(); const b = document.querySelector("#stage [data-primary]:not([disabled])"); if (b) b.click(); };
    await until(function () { next(); return S.run && S.run.i > i0 && document.getElementById("subBack") && !document.getElementById("subBack").disabled; }, 6000);
    const i1 = run.i, t0 = performance.now(), text1 = document.getElementById("stage").textContent.slice(0, 40);
    document.getElementById("subBack").click();
    const wentBack = await until(function () { return run.i < i1; }, 1500);
    const took = (performance.now() - t0) / 8, text2 = document.getElementById("stage").textContent.slice(0, 40);
    const n = run.acts.length;
    next(); await wait(200);
    RR.lessons.stop(); await wait(300);
    return { found: true, diag: playing ? null : diag, label0: label0, playing: !!playing, paused: paused, again: !!again, stale: stale, most: most, i0: i0, i1: i1, back: !!wentBack, took: Math.round(took), changed: text1 !== text2, steps: n === run.acts.length };
  });
  ok(v21.found && v21.playing && v21.paused && v21.again, "\"Read it to me\" starts Pip, pauses, and carries on: " + JSON.stringify(v21));
  ok(v21.stale === 0 && v21.most <= 1, "tapping it over and over never stacks Pip's voice (" + v21.stale + " on top of another, " + v21.most + " playing at the end)");
  ok(v21.back && v21.changed && v21.took < 400 && v21.steps, "Back in a subject lesson goes to the step before at once (" + v21.took + " ms)");

  /* Stopping in the middle of a lesson loses nothing and records nothing. */
  const mid = await page.evaluate(async function () {
    const RR = window.RR, S = RR.platform.S, r = S.readers[0], n0 = r.subj.math.n, stars0 = r.stars;
    window.__pupil.on = false;
    RR.subjects.choose(r, "math"); RR.app.showReader(r);
    document.querySelector(".subhome [data-primary]").click();
    await new Promise(function (res) { setTimeout(res, 3000); });
    const running = !!S.run;
    document.getElementById("homeBtn").click();
    await new Promise(function (res) { setTimeout(res, 400); });
    const modal = !document.getElementById("overlay").hidden && /Stop for now/.test(document.getElementById("overlay").textContent);
    Array.prototype.filter.call(document.querySelectorAll("#overlay button"), function (b) { return b.textContent === "Go home"; })[0].click();
    await new Promise(function (res) { setTimeout(res, 1200); });
    return { running: running, modal: modal, run: !!S.run, n: r.subj.math.n === n0, stars: r.stars === stars0, back: !!document.querySelector(".subject.on") };
  });
  ok(mid.running && mid.modal && !mid.run && mid.n && mid.stars && mid.back, "Home in the middle of a lesson asks first, then stops without recording: " + JSON.stringify(mid));

  /* The switcher, hiding a subject, the level picker's list, and the Grown-ups cards. */
  const ui = await page.evaluate(function () {
    const RR = window.RR, P = RR.platform, S = P.S, r = S.readers[1];
    RR.subjects.choose(r, "reading"); RR.app.showReader(r);
    const all = Array.prototype.map.call(document.querySelectorAll(".subject"), function (b) { return b.dataset.subject; });
    const readingOn = document.querySelector(".subject.on").dataset.subject === "reading" && /Start today's reading|quick check|Pick up/.test(document.getElementById("stage").textContent);
    document.querySelector('.subject[data-subject="math"]').click();
    const mathOn = document.querySelector(".subject.on").dataset.subject === "math" && r.subj.cur === "math";
    S.settings.subjectsOff = { math: true }; RR.app.showReader(r);
    const hidden = !document.querySelector('.subject[data-subject="math"]') && document.querySelector(".subject.on").dataset.subject === "reading";
    S.settings.subjectsOff = {}; RR.app.showReader(r);
    const cards = RR.subjects.grownCards(function () {});
    const box = document.createElement("div"); cards.forEach(function (c) { box.appendChild(c); });
    const levels = RR.subjects.list.every(function (d) { const l = d.levels(r); return l.length >= 2 && l.some(function (x) { return x.id === d.levelOf(r); }); });
    return { all: all, readingOn: readingOn, mathOn: mathOn, hidden: hidden, cards: cards.length, rows: box.querySelectorAll("tr").length, toggles: box.querySelectorAll("input[type=checkbox]").length, levels: levels };
  });
  ok(ui.all[0] === "reading" && ui.all.length === subjects.length + 1, "the row at the top lists Reading and every subject: " + ui.all.join(", "));
  ok(ui.readingOn && ui.mathOn, "tapping a subject switches the page and is remembered");
  ok(ui.hidden, "a subject turned off in Grown-ups is hidden from the children");
  ok(ui.cards >= 5 && ui.toggles === subjects.length && ui.rows >= 3 * (subjects.length + 1) && ui.levels, "Grown-ups: Subjects tab has switches, a table for each child, and levels");

  /* Version 27: every sticker and every count stays inside its own album, at any window size. */
  for (const w of [1536, 1366, 1024, 820, 600]) {
    await page.setViewportSize({ width: w, height: 700 });
    const out = await page.evaluate(async function () {
      const RR = window.RR, r = RR.platform.S.readers[1]; RR.subjects.choose(r, "reading"); RR.app.showReader(r);
      const b = Array.prototype.filter.call(document.querySelectorAll("button"), function (x) { return /Show all .* albums/.test(x.textContent); })[0]; if (b) b.click();
      const A = Array.prototype.slice.call(document.querySelectorAll(".album")); let bad = 0;
      A.forEach(function (a) { const o = a.getBoundingClientRect(); a.querySelectorAll(".slot, .name, .name *").forEach(function (s) { const q = s.getBoundingClientRect(); if (q.right > o.right + 0.5 || q.left < o.left - 0.5 || q.bottom > o.bottom + 0.5) bad++; }); A.forEach(function (c) { if (c !== a) { const q = c.getBoundingClientRect(); if (q.left < o.right - 0.5 && q.right > o.left + 0.5 && q.top < o.bottom - 0.5 && q.bottom > o.top + 0.5) bad++; } }); });
      return { n: A.length, bad: bad, wide: document.documentElement.scrollWidth <= innerWidth };
    });
    ok(out.n >= 10 && out.bad === 0 && out.wide, "sticker book fits at " + w + " wide: " + JSON.stringify(out));
  }
  await page.setViewportSize({ width: 1366, height: 660 });

  /* A backup file carries the subjects, and a reload keeps them. */
  const keep = await page.evaluate(function () {
    const RR = window.RR, P = RR.platform, S = P.S, r = S.readers[0], n = r.subj.math.n, text = P.backup();
    const copy = JSON.parse(typeof text === "string" ? text : JSON.stringify(text));
    const inFile = copy.readers.filter(function (x) { return x.id === r.id; })[0];
    const back = RR.engine.migrate(JSON.parse(JSON.stringify(inFile)));
    return { n: n, file: !!inFile && inFile.subj.math.n === n && Object.keys(inFile.subj).length >= 7, migrated: !!back.subj && back.subj.math.n === n && back.subj.spelling.n === r.subj.spelling.n };
  });
  ok(keep.n >= 2 && keep.file && keep.migrated, "a backup file carries every subject's progress: " + JSON.stringify(keep));
  await page.reload();
  await page.waitForFunction(function () { return window.RR && window.RR.platform && window.RR.platform.S.capsReady && window.RR.subjects && window.RR.subjects.start; });
  const after = await page.evaluate(function () { const r = window.RR.platform.S.readers[0]; return { n: r.subj && r.subj.math ? r.subj.math.n : -1, cur: r.subj && r.subj.cur, stars: r.stars }; });
  ok(after.n === keep.n && after.stars > 0, "after the page is reloaded, subject progress and stars are still there: " + JSON.stringify(after));
  /* Version 20: Reading, the home screen and Grown-ups carry no subject's look, and nothing is left behind. */
  const plain = await page.evaluate(function () {
    const RR = window.RR, S = RR.platform.S, r = S.readers[0], art = document.getElementById("art"), out = {};
    const state = function () { return { subject: document.body.dataset.subject || "", scene: document.body.dataset.scene, art: art.childNodes.length, props: document.querySelectorAll("#props .prop").length, tint: document.querySelector('meta[name="theme-color"]').content, btn: (function () { const b = document.querySelector("#stage .btn:not(.quiet):not(.green)"); return b ? getComputedStyle(b).backgroundColor : ""; })() }; };
    RR.subjects.choose(r, "stem"); RR.app.showReader(r); out.stem = state();
    /* The turning gears are separate pictures: each must sit exactly where the ground drawing expects it. */
    out.gears = (function () {
      const g = art.querySelector("svg.ground").getBoundingClientRect(), k = g.width / 1600;
      return Array.prototype.map.call(art.querySelectorAll("svg.gear"), function (e) {
        const b = e.getBoundingClientRect(), cs = getComputedStyle(e), cx = +cs.getPropertyValue("--cx"), cy = +cs.getPropertyValue("--cy");
        return Math.round(Math.max(Math.abs(b.left + b.width / 2 - (g.left + cx * k)), Math.abs(b.top + b.height / 2 - (g.top + cy * k))) * 10) / 10;
      });
    })();
    RR.subjects.choose(r, "bible"); RR.app.showReader(r); out.bible = state();
    RR.subjects.choose(r, "reading"); RR.app.showReader(r); out.reading = state();
    RR.subjects.choose(r, "math"); RR.app.showReader(r); RR.app.showHome(); out.home = state();
    RR.subjects.choose(r, "reading");
    out.tabs = (function () { RR.app.showReader(r); return Array.prototype.map.call(document.querySelectorAll(".subject"), function (b) { return getComputedStyle(b).getPropertyValue("--sub").trim().toLowerCase() === RR.subjects.themes[b.dataset.subject].color; }); })();
    return out;
  });
  ok(plain.stem.subject === "stem" && plain.bible.subject === "bible" && plain.stem.scene === "sub-stem" && plain.bible.scene === "sub-bible" && plain.stem.btn !== plain.bible.btn, "switching subjects swaps the whole look: " + JSON.stringify([plain.stem, plain.bible]));
  ok(plain.reading.subject === "" && plain.reading.art === 0 && plain.reading.tint === "#ff7a1a" && plain.reading.btn === "rgb(255, 122, 26)" && !/^sub-/.test(plain.reading.scene) && plain.reading.props >= 4, "Reading keeps its own look, with nothing left from a subject: " + JSON.stringify(plain.reading));
  ok(plain.home.subject === "" && plain.home.art === 0 && plain.home.scene === "meadow", "the home screen carries no subject's look: " + JSON.stringify(plain.home));
  ok(plain.tabs.length === subjects.length + 1 && plain.tabs.every(Boolean), "every tab wears its own colour");
  ok(plain.gears.length === 2 && plain.gears.every(function (d) { return d < 2; }), "the STEM gears sit where the drawing expects them (off by " + plain.gears.join(" and ") + " px)");
  /* The same on a narrow window, where the strip is wider than the page and centred. */
  await page.setViewportSize({ width: 1000, height: 660 });
  const narrow = await page.evaluate(function () {
    const RR = window.RR, r = RR.platform.S.readers[0], art = document.getElementById("art");
    RR.subjects.choose(r, "stem"); RR.app.showReader(r);
    const g = art.querySelector("svg.ground").getBoundingClientRect(), k = g.width / 1600;
    const d = Array.prototype.map.call(art.querySelectorAll("svg.gear"), function (e) { const b = e.getBoundingClientRect(), cs = getComputedStyle(e); return Math.round(Math.max(Math.abs(b.left + b.width / 2 - (g.left + cs.getPropertyValue("--cx") * k)), Math.abs(b.top + b.height / 2 - (g.top + cs.getPropertyValue("--cy") * k))) * 10) / 10; });
    const out = { d: d, strip: Math.round(g.width), wide: document.documentElement.scrollWidth <= innerWidth };
    RR.subjects.choose(r, "reading"); RR.app.showReader(r);
    return out;
  });
  await page.setViewportSize({ width: 1366, height: 660 });
  ok(narrow.strip === 1280 && narrow.d.every(function (d) { return d < 2; }) && narrow.wide, "on a narrow window the drawing keeps its size and the gears stay in place: " + JSON.stringify(narrow));

  await page.evaluate(installPupil);

  /* Reading still starts and stops as before. */
  const reading = await page.evaluate(async function () {
    const RR = window.RR, S = RR.platform.S, r = S.readers[0];
    RR.subjects.choose(r, "reading"); RR.app.showReader(r);
    const btn = document.querySelector("#stage [data-primary]"); const label = btn ? btn.textContent : "";
    btn.click();
    await new Promise(function (res) { setTimeout(res, 2500); });
    const running = !!S.run && !S.run.subject;
    RR.lessons.stop();
    await new Promise(function (res) { setTimeout(res, 800); });
    return { label: label, running: running, stopped: !S.run };
  });
  ok(/reading/i.test(reading.label) && reading.running && reading.stopped, "reading still starts and stops as before: " + JSON.stringify(reading));

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.slice(0, 4).join(" | ") : ""));
  await browser.close(); server.close();
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.log("FAIL crashed: " + (e && e.stack || e)); process.exit(1); });
