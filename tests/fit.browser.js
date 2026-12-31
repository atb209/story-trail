/* Story Trail: does every lesson screen fit the window? (Version 21.)
   "The kids should not need to scroll while using the app." This test puts up every step of every
   subject's lessons, from the first level to the last, for a young child and an older one, at
   several window sizes, and measures each screen: nothing may reach below the bottom of the
   window, nothing may be wider than it, and every button must be on screen.
   Run: NODE_PATH=/opt/npm-tools/node_modules node tests/fit.browser.js
   Optional: SHOTS=/tmp/fit saves a picture of the tightest screens. LESSONS=40 limits how far each
   subject is walked (default: to the end, at most 160 lessons). */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), SHOTS = process.env.SHOTS || "", LESSONS = parseInt(process.env.LESSONS || "160", 10);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const STUB = "self.onmessage=function(e){const m=e.data||{};if(m.type==='load')setTimeout(function(){self.postMessage({type:'ready',device:'stub',rtf:0.1,threads:1,isolated:false})},10);else if(m.type==='run')self.postMessage({type:'result',id:m.id,error:'stand-in'});else if(m.type==='g2p')self.postMessage({type:'g2p',id:m.id,ipa:{}});};";
/* The window sizes: this family's laptop with the browser's bars showing, a smaller laptop, a
   large one, and a tablet lying down and standing up. */
const VIEWS = (process.env.VIEWS || "1536x695,1366x625,1280x600,1024x700,820x1100").split(",").map(function (v) { const m = v.split("x"); return { width: +m[0], height: +m[1] }; });
/* The real fonts, when they are on this computer (a wider font wraps sooner, so this matters). */
const FONTS = "/home/claude/work/fonts/node_modules/@fontsource";
const fontCss = (function () {
  const face = function (fam, dir, w) { const f = path.join(FONTS, dir, "files", dir + "-latin-" + w + "-normal.woff2"); return fs.existsSync(f) ? "@font-face{font-family:'" + fam + "';font-weight:" + w + ";src:url(data:font/woff2;base64," + fs.readFileSync(f).toString("base64") + ") format('woff2');}" : ""; };
  return [400, 600, 700, 800].map(function (w) { return face("Grandstander", "grandstander", w); }).join("") + [400, 700].map(function (w) { return face("Andika", "andika", w); }).join("");
})();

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
  ok(!!fontCss, "the real fonts are used for measuring" + (fontCss ? "" : " (not found: measuring with stand-in fonts)"));
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

  for (const view of VIEWS) {
    const tagV = view.width + "x" + view.height;
    const ctx = await browser.newContext({ viewport: view });
    const page = await ctx.newPage(), errors = [];
    page.on("pageerror", function (e) { errors.push(e.message); });
    await page.route("**/voice-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: STUB }); });
    await page.route("**/ears-worker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: STUB }); });
    await page.route("**/coi-serviceworker.js*", function (r) { r.fulfill({ contentType: "text/javascript", body: "" }); });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, function (r) { r.abort(); });
    await page.goto(base);
    await page.waitForFunction(function () { return window.RR && window.RR.platform && window.RR.platform.S.capsReady && window.RR.subjects && window.RR.subjects.start; });
    if (fontCss) { await page.addStyleTag({ content: fontCss }); await page.evaluate(function () { return document.fonts.ready; }); await page.evaluate(function () { return Promise.all([document.fonts.load("800 20px Grandstander"), document.fonts.load("400 20px Andika"), document.fonts.load("700 20px Andika")]); }); }
    for (const age of (process.env.AGES || "9,5,3").split(",").map(Number)) {
      const out = await page.evaluate(async function (o) {
        const RR = window.RR, P = RR.platform, S = P.S, E = RR.engine, SUB = RR.subjects, L = RR.lessons, kit = L.kit;
        P.Voice.say = function () { return Promise.resolve(); }; P.Voice.prime = function () {}; P.Sfx.good = P.Sfx.bad = P.Sfx.win = function () {};
        const frame = function () { return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }); };
        const stage = document.getElementById("stage"); stage.classList.add("subrun");
        const bad = [], stats = { steps: 0, fit1: 0, fit2: 0, zoomed: 0, minZoom: 1, kinds: {} }, tight = [];
        const r = E.newReader({ name: o.age === 3 ? "Christopher" : "Fit", age: o.age, avatar: "🦊" }); r.placed = true;
        document.body.dataset.age = o.age <= 7 ? "young" : "older";
        for (const def of SUB.list.concat(o.age === 3 ? [SUB.by.pre, SUB.by.myname] : [])) {
          let now = Date.now(), n = 0;
          const seen = {};
          for (; n < o.lessons; n++) {
            const rng = SUB.rng(n * 7919 + 11), plan = def.plan(r, now, rng), res = [];
            /* Small steps: every picture of a show is a screen of its own. */
            plan.steps = [].concat.apply([], plan.steps.map(function (x) {
              const one = function (z, f, k) { return { t: "show", math: z.math || z.t === "guide", lead: z.lead, title: z.title + (k ? " " + (k + 1) : ""), bg: z.bg, frames: [f] }; }, each = function (z) { return z.frames.map(function (f, k) { return one(z, f, k); }); };
              if (x.t === "show") return each(x);
              if (x.t === "guide") return each(x).concat([x.ask]);
              return x.work ? [x].concat(each(x.work)) : [x];
            }));
            const sig = plan.steps.map(function (s) { return s.t + ":" + (s.key || s.title || s.q || "").slice(0, 30); }).join("|");
            /* the lessons have come round to ones already measured: this subject is done */
            if (seen[sig]) { if (++seen.__again >= 3) break; } else { seen[sig] = 1; seen.__again = 0; }
            if (RR.app.setTheme) RR.app.setTheme(def.id);
            for (let i = 0; i < plan.steps.length; i++) {
              const st = plan.steps[i];
              const run = kit.makeRun(r, plan.steps, 8);
              run.subject = def.id; run.plan = plan; run.base = 0; run.results = res; run.rng = rng; run.i = i; run.askStop = function () {};
              if (st.t === "branch") { const more = st.go(run) || []; plan.steps.splice.apply(plan.steps, [i + 1, 0].concat(more)); res[i] = {}; continue; }
              S.run = run; S.reader = r;
              let threw = null;
              const p = SUB.STEP[st.t] ? SUB.STEP[st.t](run, st) : null;
              if (p && p.catch) p.catch(function (e) { if (e !== kit.CANCEL) threw = e; });
              await frame();
              const over = stage.scrollHeight - stage.clientHeight, act = stage.firstElementChild, fit = L.fit.state();
              const sb = stage.getBoundingClientRect();
              let low = 0, wide = 0;
              if (act) {
                Array.prototype.forEach.call(act.querySelectorAll("button, input, .numdisp, .choices, svg, p, h2"), function (b) { const rc = b.getBoundingClientRect(); if (!rc.width || !rc.height) return; low = Math.max(low, rc.bottom - sb.bottom); wide = Math.max(wide, rc.right - innerWidth, -rc.left); });
                wide = Math.max(wide, document.documentElement.scrollWidth - innerWidth);
              }
              /* Nothing on a small-steps picture may stick out of its frame (measured standing still). */
              const sm = act && act.querySelector(".smstage");
              if (sm) { const o2 = sm.getBoundingClientRect(); Array.prototype.forEach.call(sm.querySelectorAll(".smemo, .smword, .smletter, .smname, .vis, .vis svg, .thing, .mexpr, .mpic, .bigexpr"), function (b) { b.style.animation = "none"; const rc = b.getBoundingClientRect(); wide = Math.max(wide, rc.right - o2.right, o2.left - rc.left); low = Math.max(low, rc.bottom - o2.bottom, o2.top - rc.top); }); }
              stats.steps++; stats.kinds[st.t] = (stats.kinds[st.t] || 0) + 1;
              if (fit.level >= 1) stats.fit1++; if (fit.level >= 2) stats.fit2++; if (fit.zoom < 1) { stats.zoomed++; stats.minZoom = Math.min(stats.minZoom, fit.zoom); }
              const where = def.id + " lesson " + (n + 1) + " step " + (i + 1) + " (" + st.t + "): " + (st.title || st.q || st.text || st.word || "").slice(0, 60);
              if (over > 1 || low > 1 || wide > 1 || threw) bad.push({ where: where, over: over, low: Math.round(low), wide: Math.round(wide), err: threw ? String(threw.message || threw) : "", zoom: fit.zoom, level: fit.level });
              if (fit.zoom < 0.8 && tight.length < 40) tight.push({ where: where, zoom: fit.zoom, id: def.id + "-" + (n + 1) + "-" + (i + 1) });
              if (o.shots && fit.zoom < 0.8 && window.__shot) await window.__shot(def.id + "-" + (n + 1) + "-" + (i + 1) + "-" + st.t);
              run.cancelled = true; run._cancel(kit.CANCEL);
              res[i] = st.t === "card" || st.t === "do" ? {} : st.t === "verse" && st.echo ? { ok: null, key: st.key } : { ok: true, key: st.key };
            }
            S.run = null;
            SUB.record(r, def.id, plan, res, 300000, 5, now);
            now += 86400000;
          }
          stats[def.id] = n;
        }
        stage.textContent = "";
        return { bad: bad, stats: stats, tight: tight };
      }, { age: age, lessons: LESSONS, shots: false });
      const s = out.stats;
      ok(s.steps > 200, tagV + ", age " + age + ": " + s.steps + " screens measured (" + Object.keys(s.kinds).map(function (k) { return k + " " + s.kinds[k]; }).join(", ") + ")");
      ok(out.bad.length === 0, tagV + ", age " + age + ": every screen fits without scrolling" + (out.bad.length ? " — " + out.bad.length + " do not, e.g. " + JSON.stringify(out.bad.slice(0, 4)) : ""));
      console.log("     " + tagV + ", age " + age + ": tightened " + s.fit1 + ", tightened twice " + s.fit2 + ", scaled down " + s.zoomed + " (smallest " + s.minZoom + ")" + (out.tight.length ? "; tightest: " + out.tight.slice(0, 3).map(function (t) { return t.where + " ×" + t.zoom; }).join(" | ") : ""));
      /* Text must stay readable: a screen scaled below three fifths has too much on it and should be redesigned instead. */
      ok(s.minZoom >= 0.6, tagV + ", age " + age + ": nothing is scaled down below three fifths (smallest " + s.minZoom + ")");
    }
    ok(errors.length === 0, tagV + ": no page errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.error(e); process.exit(1); });
