/* Story Trail: everything there is to build, in the real page (version 30). Every puzzle is put on
   screen at three window sizes and must fit; then each is tested while it is still wrong, must say
   so and let the child go on, and is finished by tapping only what the page lights up. Then the
   workshop on the STEM page. SHOTS=folder saves pictures.
   Run: NODE_PATH=/opt/npm-tools/node_modules node tests/build.browser.js */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), SHOTS = process.env.SHOTS || "", T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".bin": "application/octet-stream" };
let pass = 0, fail = 0; const ok = function (c, m) { if (c) pass++; else { fail++; } if (!c || !/^\./.test(m)) console.log((c ? "ok   " : "FAIL ") + m); };
(async function () {
  const sv = http.createServer(function (q, a) { const u = q.url.split("?")[0], f = path.join(ROOT, u === "/" ? "index.html" : u); if (!fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(a); });
  await new Promise(function (r) { sv.listen(0, "127.0.0.1", r); });
  const b = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const errs = [], open = async function (w, h, fast) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", function (e) { errs.push(e.message); });
    await p.route("**/*worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
    if (fast) await p.addInitScript(function () { const o = window.setTimeout; window.setTimeout = function (f, ms) { return o.apply(window, [f, (ms || 0) / 12].concat([].slice.call(arguments, 2))); }; });
    await p.goto("http://127.0.0.1:" + sv.address().port + "/"); await p.waitForFunction(function () { return window.RR && RR.platform.S.capsReady && RR.subjects.start; });
    await p.evaluate(function () {
      const P = RR.platform; window.__said = []; P.Voice.say = function (t) { window.__said.push(typeof t === "string" ? t : JSON.stringify(t)); return Promise.resolve(); }; P.Voice.prime = function () {};
      const r = window.__r = RR.engine.newReader({ name: "Jay", age: 5, avatar: "🦊" }); r.placed = true; P.S.readers.push(r); P.saveReader(r);
      document.body.dataset.age = "young";
      window.__put = function (kind, n) { const kit = RR.lessons.kit, st = RR.subjects.build.step(kind, n), run = kit.makeRun(r, [st], 5); run.subject = "stem"; run.results = []; run.base = 0; run.rng = RR.subjects.rng(1); run.i = 0; P.S.run = run; window.__run = run; window.__out = null; document.getElementById("stage").classList.add("subrun"); RR.subjects.STEP.build(run, st).then(function (x) { window.__out = x; }, function () {}); };
    });
    return p;
  };
  for (const v of [[1536, 695], [1280, 600], [820, 1100], [390, 780]]) {
    const p = await open(v[0], v[1]), out = await p.evaluate(async function () {
      const bad = []; let least = 1, small = 99;
      for (const k of RR.subjects.build.kinds) for (let n = 0; n < 14; n++) {
        window.__put(k, n); await new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
        const s = document.getElementById("stage"), z = RR.lessons.fit.state().zoom; least = Math.min(least, z);
        s.querySelectorAll(".bspot, .bpipe, .bcol, .partbtn, .plankbtn").forEach(function (x) { const q = x.getBoundingClientRect(); small = Math.min(small, q.width); if (q.left < 0 || q.right > innerWidth || q.bottom > s.getBoundingClientRect().bottom + 1) bad.push(k + n + " off screen"); });
        if (s.scrollHeight - s.clientHeight > 1) bad.push(k + n + " scrolls " + (s.scrollHeight - s.clientHeight));
      }
      return { bad: bad.slice(0, 5), n: bad.length, least: least, small: Math.round(small) };
    });
    /* (on a phone a lesson may scroll, as all the others do) */
    ok(v[0] < 500 || !out.n, v.join("x") + ": all 56 fit " + JSON.stringify(out));
    ok(out.small >= 34, v.join("x") + ": nothing to tap is narrower than " + out.small + " dots");
    await p.close();
  }
  const p = await open(1536, 695, true);
  const B = { bridge: 0, ball: 0, pipe: 0, block: 0 };
  for (const k of Object.keys(B)) for (let n = 0; n < 14; n++) {
    await p.evaluate(function (a) { window.__said = []; window.__put(a[0], a[1]); }, [k, n]);
    if (SHOTS && [0, 4, 9, 13].indexOf(n) >= 0) await p.screenshot({ path: path.join(SHOTS, k + "-" + (n + 1) + "-start.png") });
    /* a first wrong try (a first thing tapped where Go needs one), twice */
    const r = await p.evaluate(async function (a) {
      const wait = function (ms) { return new Promise(function (x) { setTimeout(x, ms * 12); }); }, $ = function (s) { return document.querySelector("#stage " + s); }, go = $("[data-primary]");
      const idle = async function () { for (let i = 0; i < 400 && !window.__run.expect.next(); i++) { if (window.__out) return; await wait(20); } };
      for (let t = 0; t < 2; t++) { if (go.disabled) { const f = $(".bcol:last-of-type") || $(".plankbtn"); const all = document.querySelectorAll("#stage .plankbtn"); if (a[0] === "bridge") { let low = all[0]; all.forEach(function (x) { if (+x.textContent < +low.textContent) low = x; }); low.click(); } else f.click(); } go.click(); await wait(30); await idle(); if (window.__out) return { early: 1 }; }
      const lit = document.querySelectorAll("#stage .lit").length, msg = $(".bmsg").textContent; let taps = 0;
      while (!window.__out && taps < 90) { const x = window.__run.expect.next(); if (x) { if (x.disabled) return { dead: x.textContent }; if (!x.classList.contains("lit")) return { unlit: x.className }; x.click(); taps++; await wait(5); } else await wait(20); }
      for (let i = 0; i < 100 && !window.__out; i++) await wait(20);
      return { lit: lit, msg: msg, taps: taps, out: window.__out, stars: window.__run.cur, said: window.__said.length };
    }, [k, n]);
    if (r.out && r.out.built && r.lit === 1 && r.msg && r.stars === 1) B[k]++; else console.log(k, n + 1, JSON.stringify(r));
  }
  Object.keys(B).forEach(function (k) { ok(B[k] === 14, k + ": " + B[k] + " of 14 fail kindly, light the way, and can be finished for a star"); });
  /* the workshop, and a whole STEM lesson's place kept */
  await p.evaluate(function () { RR.platform.S.run = null; document.getElementById("stage").classList.remove("subrun"); RR.subjects.choose(window.__r, "stem"); RR.app.showReader(window.__r); });
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "workshop.png") });
  ok(await p.evaluate(function () { return document.querySelectorAll("#stage .shoptile").length; }) === 6, "the workshop has six things to open");
  for (const k of ["robot", "bridge", "ball", "pipe", "block", "free"]) {
    await p.click('[data-shop="' + k + '"]');
    const r = await p.evaluate(async function (k) {
      const S = RR.platform.S, wait = function (ms) { return new Promise(function (x) { setTimeout(x, ms * 12); }); }, kinds = [];
      for (let i = 0; i < 1500; i++) {
        const run = S.run; if (!run) return { home: !!document.querySelector(".workshop"), kinds: kinds, built: document.querySelector('[data-shop="' + k + '"]').textContent };
        const x = run.expect, pr = document.querySelector("#stage [data-primary]:not([disabled])");
        if (x && x.next && run.i < run.acts.length) { const b = x.next(); if (run.acts[run.i] && kinds[run.i] !== k) kinds[run.i] = k; if (b && !b.disabled) b.click(); }
        else if (x && x.t === "robot") { if (pr) pr.click(); else if (!document.querySelector("#stage .rchip:not(.empty)")) x.solve(); }
        else if (document.querySelector("#stage .stickpick")) return { sticker: 1 };
        else if (pr) pr.click();
        await wait(12);
      }
      return { stuck: document.getElementById("stage").textContent.slice(0, 90) };
    }, k);
    ok(r.home && !r.sticker, "workshop " + k + " plays through and comes back to the STEM page " + JSON.stringify(r));
  }
  const keep = await p.evaluate(function () { const s = window.__r.subj.stem; return [s.bd, s.pz, s.n]; });
  ok(keep[0].bridge === 3 && keep[0].block === 3 && keep[1] === 3 && keep[2] === 0, "progress is kept: " + JSON.stringify(keep));
  ok(!errs.length, "no page errors " + errs.slice(0, 3).join(" | "));
  await b.close(); sv.close(); console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
