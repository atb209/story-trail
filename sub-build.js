/* Story Trail STEM: things to build on the screen (version 30).

   The robot puzzle is what a five-year-old came back for: make something, press Go, watch what it
   does, change it, try again. These four work the same way.
     bridge  lay planks across a river so a truck can cross (lengths that add up; a joint needs a post)
     ball    put ramps in the way of a falling ball so it lands in the bucket (gravity, slopes)
     pipe    turn the pipes so the water reaches the flower (a path with no gaps)
     block   build what the plan shows, from the bottom up, then watch it go
   One comes after the robot puzzle in every STEM lesson that Pip reads aloud, and all of them,
   the robot and a box of blocks with no plan at all are in the workshop on the STEM page.

   Nothing here is counted wrong: a test that fails is part of building. A puzzle done always earns
   its star. The very first of each kind lights up each thing to tap, one after the other, and any
   puzzle does the same after two tests that fail. */
(function () {
  "use strict";
  const RR = (window.RR = window.RR || {});
  const SUB = RR.subjects;
  if (!SUB || !SUB.by.stem) return;
  const B = (SUB.build = { kinds: ["bridge", "ball", "pipe", "block"] });

  /* ---------- Bridge: gap in squares, posts standing in the river, planks to choose from ---------- */
  const G = function (gap, posts, have) { return { gap: gap, posts: posts, have: have }; };
  const bridge = [
    G(3, [], [2, 3]), G(4, [], [3, 4, 2]), G(4, [2], [2, 2, 3]), G(5, [2], [3, 2, 1]), G(5, [3], [2, 3, 4]),
    G(6, [3], [2, 3, 4, 3]), G(6, [2, 4], [2, 3, 2, 2]), G(6, [1, 4], [3, 2, 1, 4]), G(7, [3, 5], [2, 4, 3, 2]), G(7, [2], [4, 5, 3, 2]),
    G(8, [4], [3, 4, 5, 4]), G(8, [3, 6], [2, 3, 4, 3]), G(8, [2, 3, 7], [1, 4, 2, 1, 3]), G(8, [1, 5], [4, 5, 3, 1, 2]),
  ];
  /* laid: places in lv.have, left to right */
  B.bridgeRun = function (lv, laid) {
    let x = 0;
    for (let i = 0; i < laid.length; i++) {
      const to = x + lv.have[laid[i]];
      if (to > lv.gap) return { ok: false, why: "long", at: x, i: i };
      if (to < lv.gap && lv.posts.indexOf(to) < 0) return { ok: false, why: i === laid.length - 1 ? "short" : "post", at: x, to: to, i: i };
      x = to;
    }
    return x === lv.gap ? { ok: true, at: x } : { ok: false, why: "short", at: x };
  };
  B.bridgeSolve = function (lv, from) {
    const go = function (laid) {
      const r = B.bridgeRun(lv, laid);
      if (r.ok) return laid;
      if (r.why !== "short" || (laid.length && r.to != null)) return null;
      for (let i = 0; i < lv.have.length; i++) if (laid.indexOf(i) < 0) { const s = go(laid.concat([i])); if (s) return s; }
      return null;
    };
    return go((from || []).slice());
  };

  /* ---------- Ball: w x h, the ball drops in at the top of column s, the bucket is under column g ---------- */
  const D = function (w, h, s, g, walls, gem) { return { w: w, h: h, s: s, g: g, walls: walls || [], gem: gem || null }; };
  const ball = [
    D(3, 3, 0, 1), D(3, 3, 2, 1), D(3, 4, 0, 2), D(4, 4, 1, 2, [[1, 2]]), D(4, 4, 3, 1), D(4, 4, 0, 2, [[0, 2], [1, 3]]),
    D(4, 4, 0, 0, [[0, 2]]), D(5, 4, 2, 4, [[2, 3]], [3, 2]), D(4, 4, 3, 0, [[2, 3]]), D(5, 5, 2, 2, [[2, 2]]),
    D(5, 5, 0, 3, [], [1, 2]), D(5, 5, 4, 1, [[3, 2], [4, 3]]), D(5, 5, 1, 3, [[1, 3], [2, 1]], [0, 3]), D(5, 5, 0, 4, [[1, 1], [2, 3]], [3, 2]),
  ];
  const key = function (x, y) { return x + "," + y; };
  const walls = function (lv) { const o = {}; lv.walls.forEach(function (w) { o[key(w[0], w[1])] = 1; }); return o; };
  /* ramps: { "x,y": 1 (rolls right) or -1 (rolls left) } */
  B.ballRun = function (lv, ramps) {
    const W = walls(lv), path = [[lv.s, 0]], seen = {};
    let x = lv.s, y = 0, gem = !lv.gem;
    for (;;) {
      if (lv.gem && x === lv.gem[0] && y === lv.gem[1]) gem = true;
      if (seen[key(x, y)]) return { ok: false, why: "stuck", path: path, gem: gem };
      seen[key(x, y)] = 1;
      const r = ramps[key(x, y)];
      let nx = x, ny = y + 1;
      if (r) { nx = x + r; ny = y; }
      else if (y === lv.h - 1) return { ok: x === lv.g && gem, why: x !== lv.g ? "miss" : gem ? "" : "gem", path: path, gem: gem };
      if (nx < 0 || nx >= lv.w || W[key(nx, ny)]) return { ok: false, why: "stuck", path: path, gem: gem };
      x = nx; y = ny; path.push([x, y]);
    }
  };
  B.ballSolve = function (lv) {
    const W = walls(lv), bad = function (x, y) { return (x === lv.g && y === lv.h - 1) || (lv.gem && x === lv.gem[0] && y === lv.gem[1]); };
    let q = [{ x: lv.s, y: 0, r: {}, n: 0, seen: {} }], best = null;
    /* fewest ramps first */
    for (let n = 0; n < 9 && !best; n++) {
      const walk = function (x, y, r, left, seen) {
        if (best || seen[key(x, y)]) return;
        const s2 = Object.assign({}, seen); s2[key(x, y)] = 1;
        if (!left && B.ballRun(lv, r).ok) { best = r; return; }
        if (y < lv.h - 1 && !W[key(x, y + 1)]) walk(x, y + 1, r, left, s2);
        if (left && !bad(x, y)) [1, -1].forEach(function (d) { const nx = x + d; if (nx < 0 || nx >= lv.w || W[key(nx, y)]) return; const r2 = Object.assign({}, r); r2[key(x, y)] = d; walk(nx, y, r2, left - 1, s2); });
      };
      walk(lv.s, 0, {}, n, {});
    }
    q = null;
    return best;
  };
  ball.forEach(function (lv) { lv.max = Object.keys(B.ballSolve(lv) || {}).length + 1; });

  /* ---------- Pipes: the water comes in at the left of the first square and goes out at the right of the last ---------- */
  const way = function (w, h, str, extra) { const p = str.split(" ").map(function (s) { return [+s[0], +s[1]]; }); return { w: w, h: h, path: p, extra: !!extra }; };
  const pipe = [
    way(3, 1, "00 10 20"), way(2, 2, "00 01 11"), way(3, 2, "00 10 11 21"), way(3, 2, "01 00 10 20"), way(3, 3, "00 01 11 12 22"), way(4, 2, "00 01 11 10 20 30"),
    way(4, 3, "02 01 11 10 20 30"), way(3, 3, "00 10 20 21 11 01 02 12 22"), way(4, 3, "00 10 11 12 22 32", true), way(4, 3, "01 00 10 20 21 22 32", true),
    way(4, 4, "03 02 12 11 21 20 30", true), way(5, 3, "00 01 02 12 11 10 20 30 31 41", true), way(5, 4, "00 10 11 12 13 23 22 32 31 41", true), way(5, 4, "03 13 12 02 01 00 10 20 21 31 32 42", true),
  ];
  /* sides: 0 up, 1 right, 2 down, 3 left. A straight at turn 0 runs left to right; a corner at turn 0 joins up and right. */
  const STEP4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  B.sides = function (t) { return t.k === "I" ? (t.r % 2 ? [0, 2] : [1, 3]) : [t.r % 4, (t.r + 1) % 4]; };
  const turnFor = function (a, b) { if ((a + 2) % 4 === b) return { k: "I", r: a % 2 ? 0 : 1 }; return { k: "L", r: (a + 1) % 4 === b ? a : b }; };
  B.pipeTiles = function (lv, n) {
    const rng = SUB.rng(97 + (n || 0) * 131), at = {};
    lv.want = {};
    lv.path.forEach(function (c, i) {
      const prev = i ? lv.path[i - 1] : [c[0] - 1, c[1]], next = lv.path[i + 1] || [c[0] + 1, c[1]];
      const side = function (o) { return STEP4.findIndex(function (s) { return c[0] + s[0] === o[0] && c[1] + s[1] === o[1]; }); };
      const t = turnFor(side(prev), side(next));
      lv.want[key(c[0], c[1])] = t.r;
      /* turned the wrong way to begin with (one or two in the longest paths are right already) */
      const off = t.k === "I" ? 1 : SUB.ri(rng, 1, 3);
      at[key(c[0], c[1])] = { k: t.k, r: (t.r + (lv.path.length > 6 && i % 4 === 2 ? 0 : off)) % (t.k === "I" ? 2 : 4) };
    });
    if (lv.extra) for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) if (!at[key(x, y)] && rng() < 0.6) { const k = rng() < 0.5 ? "I" : "L"; at[key(x, y)] = { k: k, r: SUB.ri(rng, 0, k === "I" ? 1 : 3) }; }
    return at;
  };
  B.pipeRun = function (lv, tiles) {
    let x = lv.path[0][0], y = lv.path[0][1], from = 3;
    const end = lv.path[lv.path.length - 1], wet = [];
    for (let i = 0; i < 60; i++) {
      const t = tiles[key(x, y)], s = t && B.sides(t);
      if (!s || s.indexOf(from) < 0) return { ok: false, wet: wet, at: [x, y] };
      wet.push([x, y]);
      const out = s[0] === from ? s[1] : s[0];
      if (x === end[0] && y === end[1] && out === 1) return { ok: true, wet: wet };
      x += STEP4[out][0]; y += STEP4[out][1]; from = (out + 2) % 4;
      if (x < 0 || y < 0 || x >= lv.w || y >= lv.h) return { ok: false, wet: wet, at: null };
    }
    return { ok: false, wet: wet, at: null };
  };

  /* ---------- Blocks: a plan drawn in letters, top row first. Every block rests on the one below it. ---------- */
  B.parts = { R: ["#ff6b6b", "", "red"], B: ["#4dabf7", "", "blue"], Y: ["#ffd43b", "", "yellow"], G: ["#51cf66", "", "green"], O: ["#ff9f43", "", "orange"], P: ["#b197fc", "", "purple"], W: ["#dfe6ee", "", "gray"],
    "^": ["", "🔺", "roof"], w: ["#dfe6ee", "🪟", "window"], d: ["#ffe3bf", "🚪", "door"], o: ["", "🛞", "wheel"], f: ["", "🔥", "fire"], e: ["#dfe6ee", "👁️", "eye"], "*": ["", "⭐", "star"] };
  const K = function (name, rows, end, fx) { return { name: name, rows: rows.split("/"), end: end, fx: fx || "hop" }; };
  const block = [
    K("a tower", ".R./.B./.Y.", "It stands up all by itself!"),
    K("some stairs", "..B/.BB/BBB", "Up, up, up! Blocks at the bottom hold up the blocks on top."),
    K("a house", ".^./RRR/wdw", "Somebody can live in it!"),
    K("a car", ".ww./RRRR/oWWo", "Beep beep! Off it goes!", "drive"),
    K("a rocket", ".^./.W./.w./RWR/fff", "Three, two, one, blast off!", "fly"),
    K("a pyramid", "..*../.YYY./YYYYY", "A wide bottom makes it very strong."),
    K("a robot", ".ee./.WW./BBBB/BYYB", "Beep boop! Hello!"),
    K("a castle", "^..^/P..P/PwwP/PddP", "A castle fit for a king!"),
    K("a sailboat", "..^../..W../.WWW./OOOOO", "Away it sails!", "drive"),
    K("a train", "P..../PP.YY/PPRYY/oWoWo", "Choo choo! All aboard!", "drive"),
    K("a checkered wall", "RBRB/BRBR/RBRB", "Red, blue, red, blue. That is a pattern!"),
    K("a skyscraper", "..*../.BwB./.BwB./BBwBB/BBdBB", "It nearly touches the clouds!"),
    K("a fire truck", "..ww./RRRRR/RYRYR/oWWWo", "Nee naw, nee naw! Here it comes!", "drive"),
    K("a big rocket", "..^../..R../..w../.WRW./.WRW./RfffR", "Three, two, one, blast off!", "fly"),
  ];
  B.cols = function (lv) { const h = lv.rows.length, w = lv.rows[0].length, c = []; for (let x = 0; x < w; x++) { c.push([]); for (let y = h - 1; y >= 0; y--) if (lv.rows[y][x] !== ".") c[x].push(lv.rows[y][x]); } return c; };

  B.levels = { bridge: bridge, ball: ball, pipe: pipe, block: block };
  B.info = {
    bridge: { icon: "🌉", name: "Bridges", lead: "Build a bridge", first: "The truck needs to get across the river. Tap a plank to put it down. The planks must reach all the way to the other side. Then tap Go.", say: "Build a bridge for the truck. Every place where two planks meet needs a post under it. Then tap Go.",
      sayShort: "Build a bridge for the truck. Then tap Go.", q: "Build a bridge so the truck can cross." },
    ball: { icon: "🎳", name: "Ball ramps", lead: "Build a ball run", first: "The ball wants to fall straight down. A ramp makes it roll to the side. Tap a square to put a ramp there. Tap again to turn it. Then tap Go.", say: "Get the ball into the bucket. Tap a square to put in a ramp, and tap again to turn it. Then tap Go.", q: "Put in ramps so the ball lands in the bucket." },
    pipe: { icon: "🚰", name: "Water pipes", lead: "Build a water pipe", first: "The flower is thirsty. Tap a pipe to turn it. Make one long pipe with no gaps, all the way to the flower. Then tap Go.", say: "Turn the pipes so the water gets to the flower. Then tap Go.", q: "Turn the pipes so the water gets to the flower." },
    block: { icon: "🧱", name: "Blocks", lead: "Build from a plan", first: "Here is a plan. Builders start at the bottom. Tap a block, then tap where it goes. When yours looks like the plan, tap Go.", say: "", q: "" },
  };
  B.FAIL = {
    long: "That plank is too long. Take it off and try another one.", short: "Splash! The bridge is not long enough yet.", post: "Crack! Two planks met with no post under them. Try them in another order.",
    stuck: "The ball got stuck. Move a ramp and try again.", miss: "The ball missed the bucket. Move a ramp and try again.", gem: "The ball needs to touch the gem on the way.",
    pipe: "Drip, drip! The water leaked out. Turn that pipe and try again.", block: "Not the same as the plan yet. Look at the blocks that shake.",
  };
  B.GOOD = {
    bridge: ["The truck made it across! Your bridge is strong.", "It holds! Posts help a bridge carry a heavy truck."], ball: ["Right in the bucket! Your ramps worked.", "Plop! Gravity pulls the ball down, and your ramps steer it."],
    pipe: ["The flower got its water! Look at it grow.", "No leaks! Water runs all the way through your pipe."],
  };
  /* The step for the n-th puzzle of a kind. */
  B.step = function (kind, n) {
    const list = B.levels[kind], i = n % list.length, lv = list[i], f = B.info[kind];
    const say = i === 0 && n < list.length ? f.first : kind === "block" ? "Build " + lv.name + ". Look at the plan. Start at the bottom. Then tap Go." : kind === "bridge" && !lv.posts.length ? f.sayShort : kind === "ball" && lv.gem ? f.say.replace("into the bucket", "to touch the gem and land in the bucket") : f.say;
    return { t: "build", kind: kind, n: i, level: lv, key: "b:" + kind + i, lead: f.lead + ": " + (i + 1) + " of " + list.length, q: kind === "block" ? "Build " + lv.name + ", just like the plan." : kind === "ball" && lv.gem ? "Touch the gem, then land in the bucket." : f.q, say: say, help: i === 0 };
  };

  /* ---------- In the lessons, and in the workshop ---------- */
  const stem = SUB.by.stem, robot = stem.content.extra, finish0 = stem.content.onFinish;
  const built = function (st) { st.bd = st.bd || {}; return st.bd; };
  B.next = function (st) { const b = built(st), t = B.kinds.reduce(function (a, k) { return a + (b["l" + k] || 0); }, 0); return B.kinds[t % B.kinds.length]; };
  stem.content.extra = function (r, l, st, again, rng) {
    const s = robot(r, l, st, again, rng);
    if (SUB.speaks(r)) { const k = B.next(st), g = B.step(k, built(st)[k] || 0); g.lesson = true; s.push(g); }
    return s;
  };
  B.keep = function (st, plan, res) {
    const b = built(st);
    plan.steps.forEach(function (s, i) { if (s.t !== "build" || !res[i] || !res[i].built) return; b[s.kind] = (b[s.kind] || 0) + 1; if (s.lesson) b["l" + s.kind] = (b["l" + s.kind] || 0) + 1; });
  };
  stem.content.onFinish = function (r, plan, res, now, st) { finish0(r, plan, res, now, st); B.keep(st, plan, res); };

  /* The workshop: three puzzles of one kind, or a box of blocks. It keeps its place in the same list
     as the lessons, gives stars, and leaves the lessons themselves alone. */
  SUB.by.shop = {
    id: "shop", name: "Workshop", icon: "🧰", hidden: true, about: "",
    init: function () { return { pick: "block" }; },
    plan: function (r) {
      const st = SUB.state(r, "stem"), k = SUB.state(r, "shop").pick, steps = [];
      if (k === "free") return { title: "Build anything", say: "build anything you like", pic: "🧸", steps: [{ t: "free", q: "Build anything you like!", say: "Build anything you like. Tap a block, then tap where it goes. Tap All done when you are finished." }], minutes: 5, play: true };
      const b = built(st);
      for (let i = 0; i < 3; i++) steps.push(k === "robot" ? robot(r, null, Object.assign({}, st, { pz: (st.pz || 0) + i }))[0] : B.step(k, (b[k] || 0) + i));
      const f = k === "robot" ? { icon: "🤖", name: "Robot puzzles" } : B.info[k];
      return { title: f.name, say: f.name.toLowerCase(), pic: f.icon, steps: steps, minutes: 5, play: true };
    },
    finish: function (r, plan, res, now) { const st = SUB.state(r, "stem"); finish0(r, plan, res.map(function (x) { return x && x.ok != null ? { ok: true } : x; }), now, st); B.keep(st, plan, res); return {}; },
    status: function () { return { level: "", title: "Workshop", pic: "🧰", sub: "", minutes: 5, trail: [] }; },
    levels: function () { return []; }, levelOf: function () { return ""; }, setLevel: function () {},
  };
  const kit = RR.lessons && RR.lessons.kit, P = RR.platform;
  if (!kit || !P || typeof document === "undefined") return;
  const el = P.el, S = P.S, Voice = P.Voice, Sfx = P.Sfx, Coach = P.Coach, pause = P.pause, STEP = SUB.STEP;

  stem.homeExtra = function (r) {
    if (SUB.small(r)) return null;
    const st = SUB.state(r, "stem"), b = built(st), open = function (k) { return function () { Sfx.wake(); SUB.state(r, "shop").pick = k; SUB.start(r, "shop"); }; };
    const tile = function (k, icon, name) { return el("button", { class: "shoptile", type: "button", "data-shop": k, onclick: open(k) }, [el("span", { class: "emo", text: icon }), el("span", { text: name }), b[k] ? el("span", { class: "shopn", text: b[k] + " built" }) : null]); };
    return el("section", { class: "card workshop" }, [el("h3", { text: "🧰 " + r.name + "'s workshop" }), el("p", { class: "muted small", text: "Build as much as you like." }),
      el("div", { class: "shoprow" }, [tile("robot", "🤖", "Robot")].concat(B.kinds.map(function (k) { return tile(k, B.info[k].icon, B.info[k].name); }), [tile("free", "🧸", "Build anything")]))]);
  };

  const box = function (cls, style, text) { return el("div", { class: cls, style: style || "", text: text || "" }); };
  const partNode = function (c, cls) { const p = B.parts[c]; return box(cls + (p[0] ? "" : " bare"), p[0] ? "background:" + p[0] : "", p[1]); };
  const again = function (node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

  /* What every builder shares: the board, the things to tap, Go, what Pip says, and the light on the
     next thing to tap. o: { board, tray: [nodes], ready(), lock(on), undo() or null, test() (resolves
     with { ok, say }), next() (what to tap next; null means Go) } */
  function shell(run, st, make) {
    const auto = SUB.speaks(run.reader);
    return kit.until(run, new Promise(function (resolve) {
      let busy = false, done = false, misses = 0;
      const msg = el("p", { class: "hint why bmsg", "aria-live": "polite", text: "" });
      const go = el("button", { class: "btn big green", type: "button", text: "▶ Go", "data-primary": true, disabled: true });
      const api = { busy: function () { return busy || done; }, changed: null };
      const o = make(api);
      const undo = o.undo ? el("button", { class: "btn quiet", type: "button", text: "⌫ Undo", onclick: function () { if (busy || done) return; Sfx.wake(); o.undo(); api.changed(); } }) : null;
      const target = function () { const n = o.next(); return n === "undo" ? undo : n || go; };
      api.changed = function () {
        go.disabled = busy || done || !o.ready();
        if (undo) undo.disabled = busy || done || !o.canUndo();
        layout.querySelectorAll(".lit").forEach(function (x) { x.classList.remove("lit"); });
        if (!busy && !done && (st.help || misses >= 2)) { const t = target(); if (t) t.classList.add("lit"); }
      };
      go.addEventListener("click", async function () {
        if (busy || done) return;
        Sfx.wake(); Voice.stop(); busy = true; msg.textContent = ""; api.changed();
        const out = await o.test();
        if (S.run !== run || !layout.isConnected) return;
        msg.textContent = out.say;
        if (out.ok) {
          done = true; api.changed(); Sfx.good(); kit.star(run); P.burst(o.board, 20); Coach.cheer();
          const said = auto ? Voice.say(out.say, { quiet: true }) : pause(1500);
          return void Promise.all([Promise.race([said, pause(8000)]), pause(1900)]).then(function () { resolve({ ok: null, built: true, key: st.key }); });
        }
        misses++; Sfx.bad();
        if (auto) Voice.say(out.say, { quiet: true });
        await pause(900);
        if (S.run !== run || !layout.isConnected) return;
        busy = false; o.reset(); api.changed();
      });
      const layout = el("div", { class: "robolayout build b-" + st.kind }, [o.board, msg, el("div", { class: "btray" }, o.tray || []), el("div", { class: "row center" }, [undo, go])]);
      run.expect = { t: "build", next: function () { return busy || done ? null : target(); } };
      kit.act([st.lead ? el("p", { class: "muted sublead", text: st.lead }) : null, el("p", { class: "prompt", text: st.q }), layout]);
      api.changed();
      if (auto) { Voice.say(st.say || st.q, { quiet: true }); if (Voice.prime) Voice.prime(o.lines || [], { pri: 1 }); }
    }));
  }
  const goodLine = function (st) { const g = B.GOOD[st.kind]; return g[st.n % g.length]; };
  const unit = function (w, h, most) { return Math.floor(Math.min(66, 300 / h, Math.min(window.innerWidth * 0.84, most || 380) / w)); };

  const MAKE = {};
  MAKE.bridge = function (st) { return function (api) {
    const lv = st.level, u = unit(lv.gap + 3, 4, 500), X = function (n) { return (n + 1.5) * u; };
    let laid = [];
    const truck = box("btruck", "font-size:" + Math.round(u * 1.05) + "px;left:" + Math.round(u * 0.15) + "px", "🚚"), deck = box("bdeck");
    const board = box("bboard river", "width:" + (lv.gap + 3) * u + "px;height:" + Math.round(u * 3.6) + "px;--u:" + u + "px");
    board.appendChild(box("bwater", "left:" + X(0) + "px;width:" + lv.gap * u + "px"));
    board.appendChild(box("bbank", "left:0;width:" + X(0) + "px")); board.appendChild(box("bbank", "left:" + X(lv.gap) + "px;right:0"));
    lv.posts.forEach(function (p) { board.appendChild(box("bpost", "left:" + (X(p) - u * 0.14) + "px;width:" + u * 0.28 + "px")); });
    /* marks along the top of the river, so the squares can be counted */
    for (let i = 0; i < lv.gap; i++) board.appendChild(box("bmark", "left:" + X(i) + "px;width:" + u + "px"));
    board.appendChild(deck); board.appendChild(truck);
    const plank = function (n) { const p = el("span", { class: "bplank", style: "width:" + n * u + "px" }); for (let i = 1; i < n; i++) p.appendChild(box("bnotch", "left:" + i * u + "px")); return p; };
    const tray = lv.have.map(function (n, i) { return el("button", { class: "plankbtn", type: "button", "aria-label": "Plank " + n + " long", onclick: function () {
      if (api.busy() || laid.indexOf(i) >= 0) return;
      const r = B.bridgeRun(lv, laid); if (r.at >= lv.gap || laid.reduce(function (a, k) { return a + lv.have[k]; }, 0) >= lv.gap) return;
      Sfx.wake(); Sfx.tone([[320 + n * 50, 0.08]]); laid.push(i); draw(); api.changed();
    } }, [plank(n), el("span", { class: "plankn", text: String(n) })]); });
    const draw = function () {
      deck.textContent = ""; let x = 0;
      laid.forEach(function (i) { const p = plank(lv.have[i]); p.style.left = X(x) + "px"; deck.appendChild(p); x += lv.have[i]; });
      tray.forEach(function (b, i) { b.classList.toggle("used", laid.indexOf(i) >= 0); });
    };
    return { board: board, tray: tray, lines: [goodLine(st), B.FAIL.short, B.FAIL.long].concat(lv.posts.length ? [B.FAIL.post] : []),
      ready: function () { return laid.length > 0; }, canUndo: function () { return laid.length > 0; }, undo: function () { laid.pop(); draw(); },
      reset: function () { truck.className = "btruck"; truck.style.transition = "none"; truck.style.left = u * 0.15 + "px"; void truck.offsetWidth; truck.style.transition = ""; draw(); },
      next: function () { const r = B.bridgeRun(lv, laid); if (r.ok) return null; const s = B.bridgeSolve(lv, laid); return s ? tray[s[laid.length]] : laid.length ? "undo" : null; },
      test: async function () {
        const r = B.bridgeRun(lv, laid), drive = function (to, ms) { truck.style.transitionDuration = ms + "ms"; truck.style.left = to + "px"; return pause(ms + 60); };
        if (r.why === "long") { again(deck.children[r.i], "shake"); await pause(500); return { ok: false, say: B.FAIL.long }; }
        if (r.ok) { await drive(X(lv.gap) + u * 0.3, 1900); return { ok: true, say: goodLine(st) }; }
        await drive(X(r.at) - u * 0.2 + (r.to != null ? u * 0.5 : 0), 500 + r.at * 200);
        if (r.to != null) deck.children[r.i].classList.add("fall");
        truck.classList.add("splash"); Sfx.tone([[300, 0.1], [200, 0.16]]); await pause(700);
        return { ok: false, say: B.FAIL[r.why] };
      } };
  }; };

  MAKE.ball = function (st) { return function (api) {
    const lv = st.level, u = unit(lv.w, lv.h + 1.7), W = walls(lv), ramps = {}, sol = B.ballSolve(lv), cell = {};
    const board = box("bboard balls", "width:" + lv.w * u + "px;height:" + (lv.h + 1.7) * u + "px;--u:" + u + "px"), Y = function (y) { return (y + 0.85) * u; };
    const ballN = box("bball", "left:" + lv.s * u + "px;top:0;width:" + u + "px;height:" + u * 0.85 + "px;font-size:" + Math.round(u * 0.56) + "px", "🔴");
    const bucket = box("bbucket", "left:" + lv.g * u + "px;top:" + Y(lv.h) + "px;width:" + u + "px;height:" + u * 0.85 + "px;font-size:" + Math.round(u * 0.66) + "px", "🪣");
    const left = el("p", { class: "muted", text: "" }), used = function () { return Object.keys(ramps).length; };
    const paint = function (k) { const c = cell[k]; c.classList.toggle("r", ramps[k] === 1); c.classList.toggle("l", ramps[k] === -1); left.textContent = "Ramps left: " + (lv.max - used()); };
    const gem = lv.gem ? box("bgem", "", "💎") : null;
    for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) {
      const k = key(x, y), isGem = lv.gem && lv.gem[0] === x && lv.gem[1] === y, pos = "left:" + x * u + "px;top:" + Y(y) + "px;width:" + u + "px;height:" + u + "px;font-size:" + Math.round(u * 0.6) + "px";
      if (W[k]) { board.appendChild(box("bwall", pos, "🧱")); continue; }
      const c = cell[k] = el("button", { class: "bspot", type: "button", style: pos, "aria-label": "Square", disabled: isGem || (x === lv.g && y === lv.h - 1), onclick: function () {
        if (api.busy()) return;
        if (!ramps[k] && used() >= lv.max) { again(left, "shake"); return; }
        Sfx.wake(); Sfx.tone([[440, 0.05]]);
        if (!ramps[k]) ramps[k] = 1; else if (ramps[k] === 1) ramps[k] = -1; else delete ramps[k];
        paint(k); api.changed();
      } }, [el("span", { class: "bramp" })]);
      if (isGem) c.appendChild(gem);
      board.appendChild(c);
    }
    board.appendChild(bucket); board.appendChild(ballN);
    const put = function (x, y, ms) { ballN.style.transitionDuration = ms + "ms"; ballN.style.left = x * u + "px"; ballN.style.top = (y < 0 ? 0 : Y(y)) + "px"; };
    left.textContent = "Ramps left: " + lv.max;
    return { board: board, tray: [left], lines: [goodLine(st), B.FAIL.miss, B.FAIL.stuck], ready: function () { return true; }, canUndo: function () { return false; },
      reset: function () { put(lv.s, -1, 0); if (gem) gem.hidden = false; },
      next: function () {
        if (B.ballRun(lv, ramps).ok) return null;
        /* a ramp in the wrong place goes first, then the ones still missing */
        const k = Object.keys(ramps).filter(function (q) { return ramps[q] !== sol[q]; })[0] || Object.keys(sol).filter(function (q) { return !ramps[q]; })[0];
        return k ? cell[k] : null;
      },
      test: async function () {
        const r = B.ballRun(lv, ramps); let py = -1;
        for (const p of r.path) { put(p[0], p[1], 260); Sfx.tone([[p[1] === py ? 420 : 360 - p[1] * 20, 0.04]]); py = p[1]; await pause(270); if (!board.isConnected) return { ok: false, say: "" }; if (gem && lv.gem[0] === p[0] && lv.gem[1] === p[1]) gem.hidden = true; }
        if (r.why !== "stuck") { const l = r.path[r.path.length - 1]; put(l[0], lv.h, 240); await pause(300); }
        if (r.ok) again(bucket, "hop"); else again(ballN, "shake");
        return { ok: r.ok, say: r.ok ? goodLine(st) : B.FAIL[r.why] };
      } };
  }; };

  const PIPE = { I: '<path d="M0 50H100"/>', L: '<path d="M50 0V34Q50 50 66 50H100"/>' };
  const pipeSvg = function (k) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><g class="pw">' + PIPE[k] + '</g><g class="pi">' + PIPE[k] + "</g></svg>"; };
  MAKE.pipe = function (st) { return function (api) {
    const lv = st.level, u = unit(lv.w + 2, lv.h), tiles = B.pipeTiles(lv, st.n), node = {}, rot = {}, first = lv.path[0], last = lv.path[lv.path.length - 1];
    const board = box("bboard pipes", "width:" + (lv.w + 2) * u + "px;height:" + lv.h * u + "px");
    const sz = "width:" + u + "px;height:" + u + "px;font-size:" + Math.round(u * 0.7) + "px;";
    board.appendChild(box("bend", sz + "left:0;top:" + first[1] * u + "px", "🚰"));
    const flower = box("bend", sz + "left:" + (lv.w + 1) * u + "px;top:" + last[1] * u + "px", "🥀"); board.appendChild(flower);
    for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) {
      const k = key(x, y), t = tiles[k], pos = sz + "left:" + (x + 1) * u + "px;top:" + y * u + "px";
      if (!t) { board.appendChild(box("bsoil", pos, "🪨")); continue; }
      rot[k] = t.r;
      const b = node[k] = el("button", { class: "bpipe", type: "button", style: pos, "aria-label": "Pipe" });
      b.innerHTML = pipeSvg(t.k);
      const g = b.firstChild; g.style.transform = "rotate(" + t.r * 90 + "deg)";
      b.addEventListener("click", function () { if (api.busy()) return; Sfx.wake(); Sfx.tone([[500, 0.04]]); rot[k]++; t.r = rot[k] % (t.k === "I" ? 2 : 4); g.style.transform = "rotate(" + rot[k] * 90 + "deg)"; api.changed(); });
      board.appendChild(b);
    }
    return { board: board, lines: [goodLine(st), B.FAIL.pipe], ready: function () { return true; }, canUndo: function () { return false; },
      reset: function () { Object.keys(node).forEach(function (k) { node[k].classList.remove("wet", "leak"); }); },
      next: function () { if (B.pipeRun(lv, tiles).ok) return null; const k = lv.path.map(function (c) { return key(c[0], c[1]); }).filter(function (q) { return tiles[q].r !== lv.want[q]; })[0]; return k ? node[k] : null; },
      test: async function () {
        const r = B.pipeRun(lv, tiles);
        for (const c of r.wet) { node[key(c[0], c[1])].classList.add("wet"); Sfx.tone([[600, 0.03]]); await pause(210); if (!board.isConnected) return { ok: false, say: "" }; }
        if (r.ok) { flower.textContent = "🌻"; again(flower, "hop"); await pause(300); return { ok: true, say: goodLine(st) }; }
        const bad = (r.at && node[key(r.at[0], r.at[1])]) || (r.wet.length ? node[key.apply(null, r.wet[r.wet.length - 1])] : null);
        if (bad) { bad.classList.add("leak"); again(bad, "shake"); }
        await pause(500);
        return { ok: false, say: B.FAIL.pipe };
      } };
  }; };

  /* A board of columns. Tap a block in the box, then a column: it drops onto whatever is there. */
  function yard(api, w, h, u, parts, onDrop) {
    const cols = [], put = [], board = box("bboard yard", "width:" + w * u + "px;height:" + h * u + "px;--u:" + u + "px"), nodes = [];
    let pick = parts[0];
    for (let x = 0; x < w; x++) {
      cols.push([]);
      const c = el("button", { class: "bcol", type: "button", style: "left:" + x * u + "px;width:" + u + "px", "aria-label": "Place " + (x + 1), onclick: function () {
        if (api.busy() || cols[x].length >= h) return;
        Sfx.wake(); const n = partNode(pick, "bblock mv-drop"); n.style.cssText += ";left:" + x * u + "px;bottom:" + cols[x].length * u + "px;width:" + u + "px;height:" + u + "px;font-size:" + Math.round(u * 0.72) + "px";
        cols[x].push(pick); put.push([x, n]); board.appendChild(n); Sfx.tone([[300 + cols[x].length * 60, 0.07]]); onDrop();
      } });
      nodes.push(c); board.appendChild(c);
    }
    const tray = parts.map(function (p) { const b = el("button", { class: "partbtn", type: "button", "aria-label": B.parts[p][2], onclick: function () { if (api.busy()) return; Sfx.wake(); pick = p; show(); onDrop(); } }, [partNode(p, "bpart")]); return b; });
    const show = function () { tray.forEach(function (b, i) { b.classList.toggle("on", parts[i] === pick); }); };
    show();
    return { board: board, tray: tray, cols: cols, nodes: nodes, put: put, pick: function () { return pick; }, undo: function () { const p = put.pop(); if (p) { cols[p[0]].pop(); p[1].remove(); } } };
  }
  MAKE.block = function (st) { return function (api) {
    const lv = st.level, want = B.cols(lv), w = lv.rows[0].length, h = lv.rows.length, parts = [];
    for (let y = h - 1; y >= 0; y--) lv.rows[y].split("").forEach(function (c) { if (c !== "." && parts.indexOf(c) < 0) parts.push(c); });
    const u = Math.min(unit(w * 1.6 + 0.5, h), 58), y = yard(api, w, h, u, parts, function () { api.changed(); }), s = Math.round(u * 0.6);
    const plan = box("bplan", "width:" + w * s + "px;height:" + h * s + "px");
    lv.rows.forEach(function (row, ry) { row.split("").forEach(function (c, x) { if (c === ".") return; const n = partNode(c, "bblock"); n.style.cssText += ";left:" + x * s + "px;top:" + ry * s + "px;width:" + s + "px;height:" + s + "px;font-size:" + Math.round(s * 0.72) + "px"; plan.appendChild(n); }); });
    const board = el("div", { class: "bpair" }, [el("div", { class: "bplanbox" }, [el("span", { class: "muted", text: "Plan" }), plan]), y.board]);
    const same = function () { return want.every(function (c, x) { return c.join("") === y.cols[x].join(""); }); };
    return { board: board, tray: y.tray, lines: [lv.end, B.FAIL.block], ready: function () { return y.put.length > 0; }, canUndo: function () { return y.put.length > 0; }, undo: y.undo, reset: function () {},
      next: function () {
        if (same()) return null;
        if (y.cols.some(function (c, x) { return c.join("") !== want[x].slice(0, c.length).join("") || c.length > want[x].length; })) return "undo";
        const need = want.map(function (c, x) { return c[y.cols[x].length] || null; }), x = need.indexOf(y.pick());
        if (x >= 0) return y.nodes[x];
        const p = need.filter(Boolean)[0];
        return y.tray[parts.indexOf(p)];
      },
      test: async function () {
        if (!same()) {
          const at = y.cols.map(function () { return 0; });
          y.put.forEach(function (p) { const i = at[p[0]]++, c = y.cols[p[0]][i]; if (want[p[0]][i] !== c) again(p[1], "shake"); });
          /* nothing wrong, only not finished: the places still empty shake */
          want.forEach(function (c, x) { if (y.cols[x].length < c.length) again(y.nodes[x], "shake"); });
          await pause(500);
          return { ok: false, say: y.put.some(function (p) { return p[1].classList.contains("shake"); }) ? B.FAIL.block : "Not finished yet. Look at the plan again." };
        }
        y.board.classList.add("fx-" + lv.fx); Sfx.tone([[400, 0.08], [520, 0.08], [660, 0.12]]); await pause(900);
        return { ok: true, say: lv.end };
      } };
  }; };
  STEP.build = function (run, st) { return shell(run, st, MAKE[st.kind](st)); };

  /* A box of blocks and no plan. */
  STEP.free = function (run, st) {
    const auto = SUB.speaks(run.reader);
    return kit.until(run, new Promise(function (resolve) {
      const done = el("button", { class: "btn big green", type: "button", text: "All done", "data-primary": true, disabled: true });
      const undo = el("button", { class: "btn quiet", type: "button", text: "⌫ Undo", disabled: true });
      let over = false;
      const y = yard({ busy: function () { return over; } }, 8, 6, unit(8, 6), Object.keys(B.parts), function () { done.disabled = undo.disabled = !y.put.length; });
      undo.addEventListener("click", function () { if (over) return; y.undo(); done.disabled = undo.disabled = !y.put.length; });
      done.addEventListener("click", function () {
        if (over) return; over = true; Sfx.good(); P.burst(y.board, 20); Coach.cheer(); y.board.classList.add("fx-hop");
        const said = auto ? Voice.say("Wow! Look what you built! Show it to someone in your family.", { quiet: true }) : pause(600);
        Promise.all([Promise.race([said, pause(8000)]), pause(1500)]).then(function () { resolve({ ok: null }); });
      });
      run.expect = { t: "build", next: function () { return over ? null : y.put.length < 5 ? y.nodes[y.put.length % 8] : done; } };
      kit.act([el("p", { class: "prompt", text: st.q }), el("div", { class: "robolayout build b-free" }, [y.board, el("div", { class: "btray parts" }, y.tray), el("div", { class: "row center" }, [undo, done])])]);
      if (auto) Voice.say(st.say, { quiet: true });
    }));
  };
})();
