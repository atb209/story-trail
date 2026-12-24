/* The test page's recording flow, with a stand-in microphone (a sound file) and no listening models. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const APP = "/home/claude/story-trail", TEST = "/home/claude/kidmodel-branch";
const WAV = process.argv[2] || path.join(__dirname, "bursts.wav");
(async function () {
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-audio-capture=" + WAV] });
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 695 } });
  const H = { "access-control-allow-origin": "*", "cross-origin-resource-policy": "cross-origin" };
  await ctx.route("**/*", function (route) {
    const u = new URL(route.request().url());
    if (u.hostname === "atb209.github.io" && u.pathname === "/story-trail/README.md") return route.fulfill({ status: 200, contentType: "text/html", headers: { "cross-origin-opener-policy": "same-origin", "cross-origin-embedder-policy": "require-corp" }, body: "<!doctype html><title>x</title><body>readme</body>" });
    let file = null;
    if (u.hostname === "atb209.github.io") file = path.join(APP, u.pathname.replace("/story-trail/", ""));
    if (u.hostname === "raw.githubusercontent.com") { const p = u.pathname.split("/").slice(4).join("/"); file = /^(prons|ears-core)\.js$/.test(p) ? path.join(APP, p) : path.join(TEST, p); }
    if (file && fs.existsSync(file)) return route.fulfill({ status: 200, headers: Object.assign({ "content-type": /\.js$/.test(file) ? "text/javascript" : /\.json$/.test(file) ? "application/json" : "application/octet-stream" }, H), body: fs.readFileSync(file) });
    return route.abort();
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", function (e) { errs.push(String(e)); });
  page.on("console", function (m) { if (m.type() === "error") errs.push(m.text()); });
  await page.goto("https://atb209.github.io/story-trail/README.md");
  await page.evaluate(async function () {
    window.__kidTest = { base: "https://raw.githubusercontent.com/atb209/story-trail/T/", core: "https://raw.githubusercontent.com/atb209/story-trail/C/", models: "atb209/story-trail/M/models/{model}/" };
    const src = await (await fetch(window.__kidTest.base + "test/side.js")).text();
    (0, eval)(src);
  });
  await page.waitForFunction("window.KidTest && window.KidTest.state !== 'loading'", null, { timeout: 20000 });
  console.log("state:", await page.evaluate("KidTest.state + ' ' + KidTest.error"), "| isolated:", await page.evaluate("self.crossOriginIsolated"));
  await page.screenshot({ path: "home.png" });
  await page.click("text=Start: James");
  await page.waitForTimeout(6500);
  await page.screenshot({ path: "turn.png" });
  console.log("after 6.5 s:", await page.evaluate("KidTest.state + ' recs=' + KidTest.recs.length + ' ' + document.querySelector('#kt .count').textContent"));
  /* "Say it again" takes the last word back */
  const before = await page.evaluate("KidTest.recs.length");
  await page.click("text=Say it again");
  const after = await page.evaluate("KidTest.recs.length");
  console.log("say it again:", before, "->", after, await page.evaluate("document.querySelector('#kt .count').textContent"));
  await page.waitForSelector("#kt .passage", { timeout: 90000 });
  await page.waitForTimeout(7500);
  await page.screenshot({ path: "reading.png" });
  await page.click("button:text-is('Done')");
  await page.waitForFunction("KidTest.state === 'home'", null, { timeout: 90000 });
  console.log("reading:", await page.evaluate("KidTest.pass.J ? KidTest.pass.J.segs.map(s => s.ms + 'ms pk' + s.peak).join(', ') : 'none'"));
  const recs = await page.evaluate("KidTest.recs.map(r => r.who + r.n + ' ' + r.word + ' ' + r.ms + 'ms v' + r.voiced + ' pk' + r.peak + ' nz' + r.noise + ' near=' + r.near.join('/')).join('\\n')");
  console.log(recs);
  console.log("done:", await page.evaluate("JSON.stringify(KidTest.done)"), "| microphone closed:", await page.evaluate("!document.querySelector('#kt .meter')"));
  await page.screenshot({ path: "home2.png" });
  console.log("errors:", errs.length ? errs.join(" | ").slice(0, 500) : "none");
  await browser.close();
})().catch(function (e) { console.error("FAILED", e); process.exit(1); });
