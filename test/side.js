/* Side-by-side listening test. A reader says a short list of words, one at a time. The same sound is
   then heard by today's listening model and by the children's model, and judged the way the app
   judges a word. Nothing is saved or sent: the sound stays in this tab's memory and is gone when
   the tab closes. Nothing in the app (readers, progress, settings) is read or changed. */
(function () {
  "use strict";
  const CFG = window.__kidTest || {};
  const BASE = CFG.base, CORE = CFG.core, MODELS = CFG.models;
  const T = (window.KidTest = { recs: [], pass: {}, lines: [], state: "loading", done: {}, error: "", summary: "" });
  let K = null;
  const READERS = [
    { id: "J", name: "James", young: true, passage: "The red hen sat on a big log. A dog can run and hop.", words: [
      ["cat", "cap cut kit"], ["dog", "dig dot log"], ["sun", "sum fun sit"], ["fish", "fist dish fit"], ["red", "bed rid rod"], ["big", "bag bug pig"],
      ["hop", "hot hip hope"], ["ship", "shop sheep"], ["jump", "bump dump jumped"], ["bed", "bad red bid"], ["map", "mop nap mat"], ["tree", "three tea try"]] },
    { id: "A", name: "Aubrey", young: false, passage: "In summer, leaves are busy. They use sunlight, water, and air to make food for the tree. The green color inside each leaf helps do this work. That green is so strong that it hides the other colors in the leaf.", words: [
      ["because", "become before became"], ["friend", "fried trend fred"], ["little", "middle litter kettle"], ["water", "waiter wetter wander"], ["school", "skull scale stool"],
      ["people", "purple pebble peep"], ["thought", "taught though that"], ["beautiful", "bountiful beauty"], ["different", "difference differ"], ["animal", "enamel annual animals"],
      ["question", "quest questions session"], ["through", "throw true three"]] },
  ];
  const ENGINES = [
    { name: "old", label: "Today's model", kid: false, cfg: { model: "robg/speako-phoneme-recognizer", dtype: "q8", device: "wasm" } },
    { name: "kid8", label: "Children's model", kid: true, cfg: { model: "pasketti-phonetic", host: "https://raw.githubusercontent.com/", template: MODELS, dtype: "q8", device: "wasm", ext: 4 } },
    { name: "kid4", label: "Children's model, on the graphics chip", kid: true, cfg: { model: "pasketti-phonetic", host: "https://raw.githubusercontent.com/", template: MODELS, dtype: "q4", device: "webgpu", ext: 4 } },
  ];
  const OLD_VOCAB = { " ": 16, "[PAD]": 41, "[UNK]": 40, "aɪ": 5, "aʊ": 4, "b": 6, "d": 8, "eɪ": 13, "f": 14, "g": 15, "h": 17, "i": 19, "j": 38, "k": 21, "l": 22, "m": 23, "n": 24, "oʊ": 26, "p": 28, "s": 30, "t": 32, "u": 35, "v": 36, "w": 37, "z": 39, "|": 0, "æ": 2, "ð": 9, "ŋ": 25, "ɑ": 1, "ɔɪ": 27, "ə": 3, "ɛ": 11, "ɝ": 12, "ɪ": 18, "ɹ": 29, "ɾ": 10, "ʃ": 31, "ʊ": 34, "ʤ": 20, "ʧ": 7, "θ": 33 };
  const TAUS = [2.5, 4.5, 7, 10, 14];
  const VADCFG = { margin: 8, floor: -62, end: 30, max: 175 };     /* the app's settings for one word from a child */
  const READCFG = { margin: 8, floor: -62, end: 22, max: 250 };    /* the app's settings while a child reads on */
  const RATE = 16000, FR = 320;

  /* ---------- page ---------- */
  const css = "body{margin:0;background:#f6f3ec;color:#1f2a37;font:18px/1.5 system-ui,Segoe UI,Arial,sans-serif}#kt{max-width:900px;margin:0 auto;padding:28px 24px;text-align:center}" +
    "#kt h1{font-size:30px;margin:0 0 6px}#kt .sub{color:#5b6672;margin:0 auto 22px;max-width:680px}#kt button{font:inherit;font-weight:600;border:0;border-radius:14px;padding:16px 26px;margin:8px;cursor:pointer;background:#1f6feb;color:#fff}" +
    "#kt button.quiet{background:#e3e6ea;color:#1f2a37}#kt button:disabled{opacity:.45;cursor:default}#kt .word{font-size:120px;font-weight:800;letter-spacing:1px;margin:18px 0 6px}#kt .hint{color:#5b6672;min-height:28px}" +
    "#kt .meter{width:420px;max-width:90%;height:16px;border-radius:8px;background:#dfe3e8;margin:16px auto;overflow:hidden}#kt .meter i{display:block;height:100%;width:0;background:#2da44e;transition:width .08s}" +
    "#kt .count{font-weight:700;color:#5b6672}#kt .ok{font-size:90px;color:#2da44e}#kt table{margin:18px auto;border-collapse:collapse;text-align:left}#kt td,#kt th{padding:6px 14px;border-bottom:1px solid #dde1e6}" +
    "#kt .passage{font-size:32px;line-height:1.55;text-align:left;background:#fff;border-radius:18px;padding:22px 30px;margin:14px auto;max-width:860px}#kt .y{color:#1a7f37;font-weight:700}#kt .n{color:#b42318;font-weight:700}#kt .err{color:#b42318}";
  function el(tag, attrs, kids) {
    const e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === "text") e.textContent = attrs[k]; else if (k === "on") Object.keys(attrs.on).forEach(function (ev) { e.addEventListener(ev, attrs.on[ev]); }); else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  let stage = null;
  function frame() {
    document.title = "Listening test";
    document.head.appendChild(el("style", { text: css }));
    document.body.textContent = "";
    stage = el("div", { id: "kt-stage" });
    document.body.appendChild(el("div", { id: "kt" }, [
      el("h1", { text: "Listening test" }),
      el("p", { class: "sub", text: "Each reader says 12 words, one at a time, then reads a few sentences aloud. Nothing is saved or sent anywhere: the sound stays in this tab and is gone when the tab is closed." }),
      stage,
    ]));
  }
  function show(nodes) { stage.textContent = ""; nodes.forEach(function (n) { stage.appendChild(n); }); }

  /* ---------- microphone ---------- */
  const Mic = { ctx: null, stream: null, node: null, src: null, vad: null, on: false, onSeg: null, level: -99, cfg: VADCFG };
  async function micOpen() {
    if (Mic.stream) return;
    Mic.ctx = Mic.ctx || new (window.AudioContext || window.webkitAudioContext)();
    await Mic.ctx.resume();
    Mic.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    Mic.src = Mic.ctx.createMediaStreamSource(Mic.stream);
    Mic.vad = new K.Vad();
    const ratio = Mic.ctx.sampleRate / RATE, out = [];
    let acc = 0, accN = 0, pos = 0;
    const feed = function (data) {
      for (let i = 0; i < data.length; i++) { acc += data[i]; accN++; pos += 1; if (pos >= ratio) { out.push(acc / accN); acc = 0; accN = 0; pos -= ratio; } }
      while (out.length >= FR) {
        const f = Float32Array.from(out.splice(0, FR));
        const seg = Mic.vad.frame(f, Mic.cfg);
        Mic.level = Mic.vad.level;
        if (seg && Mic.on && Mic.onSeg) Mic.onSeg(seg);
      }
    };
    const code = "class T extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor('kt-tap',T);";
    if (!Mic.loaded) { await Mic.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: "application/javascript" }))); Mic.loaded = true; }
    Mic.node = new AudioWorkletNode(Mic.ctx, "kt-tap");
    Mic.node.port.onmessage = function (e) { feed(e.data); };
    Mic.src.connect(Mic.node);
  }
  function micClose() {
    try { if (Mic.node) { Mic.node.port.onmessage = null; Mic.node.disconnect(); } } catch (e) { /* ignore */ }
    try { if (Mic.src) Mic.src.disconnect(); } catch (e) { /* ignore */ }
    if (Mic.stream) Mic.stream.getTracks().forEach(function (t) { t.stop(); });
    Mic.stream = null; Mic.node = null; Mic.src = null; Mic.on = false; Mic.onSeg = null;
  }

  /* ---------- one reader's turn ---------- */
  function home() {
    T.state = "home";
    const nodes = [];
    READERS.forEach(function (r) {
      const n = T.recs.filter(function (x) { return x.who === r.id; }).length;
      nodes.push(el("button", { text: (T.done[r.id] ? "\u2713 " + r.name + " is done (" + n + " words). Do it again" : "Start: " + r.name), class: T.done[r.id] ? "quiet" : "", on: { click: function () { turn(r); } } }));
    });
    if (T.recs.length) nodes.push(el("div", {}, [el("button", { text: "Finished: check the recordings", on: { click: function () { check(); } } })]));
    nodes.push(el("p", { class: "hint", text: "The reader sits where they sit for Story Trail and says each word once, in their normal voice. If they need help with a word, tell them the word, press \u201cSay it again\u201d, and let them say it on their own." }));
    if (T.error) nodes.push(el("p", { class: "err", text: T.error }));
    show(nodes);
  }
  async function turn(r) {
    T.recs = T.recs.filter(function (x) { return x.who !== r.id; });
    delete T.pass[r.id];
    T.done[r.id] = false; T.error = "";
    try { await micOpen(); } catch (e) { T.error = "The microphone did not open (" + (e && e.name || e) + "). Check that Chrome may use the microphone on this site, then try again."; micClose(); home(); return; }
    T.state = "turn " + r.id;
    let i = 0, timer = null, raf = 0;
    const word = el("div", { class: "word" }), hint = el("div", { class: "hint" }), count = el("div", { class: "count" }), bar = el("i"), meter = el("div", { class: "meter" }, [bar]);
    const again = el("button", { class: "quiet", text: "Say it again", on: { click: function () { redo(); } } });
    const skip = el("button", { class: "quiet", text: "Skip this word", on: { click: function () { next(); } } });
    const stop = el("button", { class: "quiet", text: "Stop", on: { click: function () { end(false); } } });
    show([count, word, hint, meter, el("div", {}, [again, skip, stop])]);
    const tick = function () { bar.style.width = Math.max(0, Math.min(100, (Mic.level + 70) * 1.8)) + "%"; raf = requestAnimationFrame(tick); };
    tick();
    function ask() {
      if (i >= r.words.length) { if (r.passage) reading(); else end(true); return; }
      Mic.cfg = VADCFG;
      count.textContent = r.name + ": word " + (i + 1) + " of " + r.words.length;
      word.textContent = r.words[i][0]; word.className = "word"; hint.textContent = "Say this word";
      again.disabled = !T.recs.some(function (x) { return x.who === r.id; });
      Mic.vad.reset(); Mic.on = true;
      clearTimeout(timer);
      timer = setTimeout(function () { hint.textContent = "I have not heard anything yet. Say the word a little louder."; }, 9000);
      Mic.onSeg = function (seg) {
        if (seg.voiced < 6 || seg.frames.length < 10 || seg.peak < seg.noise + 10) return;   /* a click, a bump or the room, not a word */
        Mic.on = false; clearTimeout(timer);
        const audio = new Float32Array(seg.frames.length * FR);
        seg.frames.forEach(function (fr, k) { audio.set(fr, k * FR); });
        T.recs.push({ who: r.id, n: i + 1, word: r.words[i][0], near: r.words[i][1].split(" "), young: r.young, audio: audio, ms: seg.frames.length * 20, voiced: seg.voiced, peak: Math.round(seg.peak), noise: Math.round(seg.noise), cut: !!seg.cut, out: {} });
        word.textContent = "\u2713"; word.className = "ok"; hint.textContent = "Got it";
        i++;
        timer = setTimeout(ask, 900);
      };
    }
    function redo() {                       /* take the last word again */
      clearTimeout(timer); Mic.on = false;
      const mine = T.recs.filter(function (x) { return x.who === r.id; });
      if (mine.length) { const last = mine[mine.length - 1]; T.recs.splice(T.recs.indexOf(last), 1); i = last.n - 1; }
      ask();
    }
    function next() { clearTimeout(timer); Mic.on = false; i++; ask(); }
    /* Last, a few sentences read aloud in one go. Every stretch of speech is kept until "Done". */
    function reading() {
      clearTimeout(timer); Mic.on = false;
      const segs = [], heardNote = el("div", { class: "hint", text: "Read this aloud, then press Done." });
      const keep = function (seg) {
        if (!seg || seg.voiced < 6 || seg.frames.length < 10 || seg.peak < seg.noise + 10) return;
        const audio = new Float32Array(seg.frames.length * FR);
        seg.frames.forEach(function (fr, k) { audio.set(fr, k * FR); });
        segs.push({ audio: audio, ms: seg.frames.length * 20, voiced: seg.voiced, peak: Math.round(seg.peak), noise: Math.round(seg.noise), cut: !!seg.cut, out: {} });
        heardNote.textContent = "Listening\u2026 press Done at the end.";
      };
      const finish = function (save) {
        Mic.on = false;
        if (save) { keep(Mic.vad.close()); if (segs.length) T.pass[r.id] = { who: r.id, young: r.young, text: r.passage, segs: segs }; }
        end(true);
      };
      const box = el("div", { class: "passage", text: r.passage });
      if (r.passage.length < 80) box.style.fontSize = "56px";
      show([el("div", { class: "count", text: r.name + ": last part" }), box, heardNote, meter,
        el("div", {}, [el("button", { text: "Done", on: { click: function () { finish(true); } } }),
          el("button", { class: "quiet", text: "Start over", on: { click: function () { segs.length = 0; Mic.vad.reset(); heardNote.textContent = "Read this aloud, then press Done."; } } }),
          el("button", { class: "quiet", text: "Skip this part", on: { click: function () { finish(false); } } })])]);
      Mic.cfg = READCFG; Mic.vad.reset(); Mic.onSeg = keep; Mic.on = true;
    }
    function end(finished) {
      clearTimeout(timer); cancelAnimationFrame(raf); micClose();
      T.done[r.id] = finished || T.recs.some(function (x) { return x.who === r.id; });
      home();
    }
    /* Give the microphone a moment to settle before the first word. */
    count.textContent = r.name; hint.textContent = "Get ready\u2026";
    timer = setTimeout(ask, 1200);
  }

  /* ---------- the two models ---------- */
  async function makeWorker() {
    const src = await (await fetch(BASE + "test/worker.js")).text();
    return new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })), { type: "module" });
  }
  function engine(w, cfg) {
    const M = { w: w, seq: 0, wait: {}, prog: "" };
    M.ready = new Promise(function (res, rej) {
      w.onmessage = function (e) {
        const m = e.data;
        if (m.type === "progress") { M.prog = Math.round(m.loaded / 1e6) + " of " + Math.round(m.total / 1e6) + " MB"; return; }
        if (m.type === "ready") { M.info = m; res(m); return; }
        if (m.type === "error") { rej(new Error(m.error)); return; }
        if (m.type === "result") { const f = M.wait[m.id]; delete M.wait[m.id]; if (f) f(m); }
      };
      w.onerror = function (e) { rej(new Error("worker: " + (e.message || e))); };
    });
    w.postMessage(Object.assign({ type: "load" }, cfg));
    M.run = function (audio) { return new Promise(function (res) { const id = ++M.seq; M.wait[id] = res; w.postMessage({ type: "run", id: id, audio: audio }); }); };
    return M;
  }
  function ipaOf(m, vocab) {
    const inv = {}; Object.keys(vocab).forEach(function (k) { inv[vocab[k]] = k; });
    let prev = -1, s = "";
    for (let t = 0; t < m.T; t++) {
      let best = 0, bv = -Infinity;
      for (let v = 0; v < m.V; v++) { const x = m.logits[t * m.V + v]; if (x > bv) { bv = x; best = v; } }
      if (best !== prev && inv[best] && !/^[<\[]/.test(inv[best])) s += inv[best] === "|" || inv[best] === " " ? " " : inv[best];
      prev = best;
    }
    return s.trim();
  }
  function judgeAll(rec, eng, map, vocab) {
    const m = rec.out[eng.name], R = { ms: Math.round(m.ms) };
    if (m.error) { R.error = m.error; return R; }
    const S = K.prepare(m.logits, m.T, m.V, map), heard = K.greedy(S);
    R.codes = heard.map(function (h) { return h.c; }).join(""); R.spell = K.spell(R.codes); R.ipa = ipaOf(m, vocab);
    if (!heard.length) { R.none = true; return R; }
    const t0 = Math.max(0, heard[0].f0 - 3), t1 = Math.min(S.T - 1, heard[heard.length - 1].f1 + 3);
    const J = function (w, tau) { return K.judge(S, t0, t1, K.lookup(w), heard, { alone: true, tau: tau, young: rec.young }); };
    const own = TAUS.map(function (tau) { return J(rec.word, tau); });
    R.ok = own.map(function (j) { return j.ok ? 1 : 0; }).join(""); R.gap = Math.round(own[1].gap * 10) / 10; R.why = own[1].why;
    R.near = rec.near.map(function (w) { const js = TAUS.map(function (tau) { return J(w, tau); }); return { w: w, ok: js.map(function (j) { return j.ok ? 1 : 0; }).join(""), gap: Math.round(js[1].gap * 10) / 10 }; });
    return R;
  }
  /* A passage read aloud: how many of its sounds, in order, the model heard. */
  function readAll(P, eng, map, vocab) {
    const R = { codes: "", ipa: [], ms: 0, sec: 0 };
    for (const sg of P.segs) {
      const m = sg.out[eng.name];
      if (!m || m.error) { R.error = (m && m.error) || "did not run"; return R; }
      const S = K.prepare(m.logits, m.T, m.V, map);
      R.codes += K.greedy(S).map(function (h) { return h.c; }).join(""); R.ipa.push(ipaOf(m, vocab)); R.ms += m.ms; R.sec += sg.ms / 1000;
    }
    const want = P.text.split(/\s+/).map(function (w) { const p = K.lookup(K.clean(w)); return p ? p[0].ph : ""; }).join("");
    const cmp = K.compare(want, R.codes, { young: P.young });
    let same = 0, close = 0, missed = 0, extra = 0;
    const exp = K.parse(want).ph;
    cmp.ops.forEach(function (op) {
      if (op.e < 0) { extra++; return; }
      if (op.g < 0) { missed++; return; }
      if (exp[op.e] === R.codes[op.g]) same++;
      else if (K.benign(exp[op.e], R.codes[op.g], { young: P.young })) close++;
    });
    R.want = exp.length; R.heard = R.codes.length; R.same = same; R.close = close; R.missed = missed; R.extra = extra; R.cost = Math.round(cmp.cost * 10) / 10;
    return R;
  }
  async function check() {
    T.state = "checking"; T.error = "";
    const note = el("p", { class: "hint" });
    show([el("h2", { text: "Checking the recordings" }), note, el("p", { class: "sub", text: "This takes two or three minutes. Please leave this tab open." })]);
    try {
      const kidVocab = await (await fetch(MODELS_URL + "vocab.json")).json();
      for (let e = 0; e < ENGINES.length; e++) {
        const eng = ENGINES[e];
        note.textContent = "Listening model " + (e + 1) + " of " + ENGINES.length + ": getting ready";
        let M = null;
        try {
          const w = await makeWorker(); M = engine(w, eng.cfg);
          const tm = setInterval(function () { if (M.prog && !M.info) note.textContent = "Listening model " + (e + 1) + " of " + ENGINES.length + ": loading " + M.prog; }, 500);
          try { await M.ready; } finally { clearInterval(tm); }
          eng.info = M.info;
          for (let i = 0; i < T.recs.length; i++) {
            note.textContent = "Listening model " + (e + 1) + " of " + ENGINES.length + ": word " + (i + 1) + " of " + T.recs.length;
            const m = await M.run(T.recs[i].audio);
            T.recs[i].out[eng.name] = m;
          }
          const stretches = [];
          Object.keys(T.pass).forEach(function (k) { T.pass[k].segs.forEach(function (sg) { stretches.push(sg); }); });
          for (let i = 0; i < stretches.length; i++) {
            note.textContent = "Listening model " + (e + 1) + " of " + ENGINES.length + ": reading, part " + (i + 1) + " of " + stretches.length;
            stretches[i].out[eng.name] = await M.run(stretches[i].audio);
          }
        } catch (err) {
          eng.error = String(err && err.message || err);
          T.recs.forEach(function (r) { if (!r.out[eng.name]) r.out[eng.name] = { error: eng.error, ms: 0 }; });
          Object.keys(T.pass).forEach(function (k) { T.pass[k].segs.forEach(function (sg) { if (!sg.out[eng.name]) sg.out[eng.name] = { error: eng.error, ms: 0 }; }); });
        }
        if (M) { try { M.w.terminate(); } catch (err) { /* gone */ } }
      }
      const maps = { old: K.makeMap(OLD_VOCAB), kid: K.makeMap(kidVocab, true) };
      T.res = T.recs.map(function (rec) {
        const o = {};
        ENGINES.forEach(function (eng) { o[eng.name] = judgeAll(rec, eng, eng.kid ? maps.kid : maps.old, eng.kid ? kidVocab : OLD_VOCAB); });
        return o;
      });
      T.read = {};
      Object.keys(T.pass).forEach(function (k) {
        T.read[k] = {};
        ENGINES.forEach(function (eng) { T.read[k][eng.name] = readAll(T.pass[k], eng, eng.kid ? maps.kid : maps.old, eng.kid ? kidVocab : OLD_VOCAB); });
      });
      report(); results();
      T.state = "done";
    } catch (err) { T.error = String(err && err.message || err); T.state = "failed"; show([el("p", { class: "err", text: "Something went wrong while checking: " + T.error }), el("button", { text: "Try the check again", on: { click: function () { check(); } } })]); }
  }
  /* Text for Claude to read: what each model heard, and how each word was judged. No sound. */
  function report() {
    T.lines = [];
    const sum = [];
    ENGINES.forEach(function (eng) {
      if (eng.error) { sum.push(eng.name + ": FAILED " + eng.error); return; }
      READERS.forEach(function (r) {
        const idx = T.recs.map(function (x, i) { return x.who === r.id ? i : -1; }).filter(function (i) { return i >= 0; });
        if (!idx.length) return;
        const right = TAUS.map(function () { return 0; }), wrong = TAUS.map(function () { return 0; });
        let nNear = 0, none = 0, ms = 0, sec = 0;
        idx.forEach(function (i) {
          const R = T.res[i][eng.name]; ms += R.ms || 0; sec += T.recs[i].ms / 1000;
          if (R.none || R.error) { none++; return; }
          TAUS.forEach(function (_, t) { if (R.ok[t] === "1") right[t]++; });
          R.near.forEach(function (n) { nNear++; TAUS.forEach(function (_, t) { if (n.ok[t] === "1") wrong[t]++; }); });
        });
        sum.push(eng.name + " " + r.id + " n=" + idx.length + " right@" + TAUS.join("/") + "=" + right.join("/") + " nearOK=" + wrong.join("/") + " of " + nNear + " none=" + none + " x" + (ms / 1000 / Math.max(0.1, sec)).toFixed(2));
      });
    });
    Object.keys(T.read || {}).forEach(function (k) {
      ENGINES.forEach(function (eng) {
        const R = T.read[k][eng.name];
        sum.push(eng.name + " " + k + " reading: " + (R.error ? "ERR " + R.error : R.same + "+" + R.close + " of " + R.want + " sounds, missed " + R.missed + ", extra " + R.extra + ", cost " + R.cost + ", x" + (R.ms / 1000 / Math.max(0.1, R.sec)).toFixed(2)));
        T.lines.push("READ " + k + " " + eng.name + " " + (R.error ? "ERR" : (eng.kid ? R.ipa.join(" / ") : K.spell(R.codes)) + " (" + R.codes + ")"));
      });
      T.lines.push("READ " + k + " parts " + T.pass[k].segs.map(function (sg) { return sg.ms + "ms pk" + sg.peak + " nz" + sg.noise + (sg.cut ? " cut" : ""); }).join(", "));
    });
    T.summary = sum.join("\n") + "\n" + ENGINES.map(function (e) { return e.name + (e.info ? " load " + e.info.ms + "ms thr " + e.info.threads : ""); }).join("; ");
    const readLines = T.lines.splice(0);
    T.recs.forEach(function (rec, i) {
      T.lines.push(rec.who + rec.n + " " + rec.word + " " + rec.ms + "ms v" + rec.voiced + " pk" + rec.peak + " nz" + rec.noise + (rec.cut ? " cut" : ""));
      ENGINES.forEach(function (eng) {
        const R = T.res[i][eng.name];
        if (R.error) { T.lines.push(" " + eng.name + " ERR " + R.error); return; }
        T.lines.push(" " + eng.name + " " + (R.none ? "nothing" : R.spell + "(" + R.codes + ")" + (eng.kid ? " " + R.ipa : "") + " " + R.ok + " g" + R.gap + " " + R.why + " | " + R.near.map(function (n) { return n.w + " " + n.ok + " g" + n.gap; }).join(", ")) + " " + R.ms + "ms");
      });
    });
    readLines.forEach(function (l) { T.lines.push(l); });
  }
  function results() {
    const rows = [el("tr", {}, [el("th", { text: "Reader" }), el("th", { text: "Word" }), el("th", { text: "Today's model heard" }), el("th", { text: "Children's model heard" })])];
    const cell = function (R) {
      if (!R || R.error) return el("td", { text: "did not run" });
      if (R.none) return el("td", { class: "n", text: "nothing" });
      return el("td", { class: R.ok[1] === "1" ? "y" : "n", text: (R.ok[1] === "1" ? "\u2713 " : "\u2717 ") + "\u201c" + R.spell + "\u201d" });
    };
    T.recs.forEach(function (rec, i) {
      const who = READERS.filter(function (r) { return r.id === rec.who; })[0].name;
      rows.push(el("tr", {}, [el("td", { text: who }), el("td", { text: rec.word }), cell(T.res[i].old), cell(T.res[i].kid8)]));
    });
    const reads = [];
    Object.keys(T.read || {}).forEach(function (k) {
      const who = READERS.filter(function (r) { return r.id === k; })[0].name, a = T.read[k].old, b = T.read[k].kid8;
      const pct = function (R) { return !R || R.error ? "did not run" : Math.round(100 * (R.same + R.close) / Math.max(1, R.want)) + "% of the sounds"; };
      reads.push(el("p", { text: who + " reading aloud: today's model heard " + pct(a) + "; the children's model heard " + pct(b) + "." }));
    });
    show([el("h2", { text: "Done. Thank you!" }), el("p", { class: "sub", text: "A first look at what each model heard. Claude reads the full numbers from here. Please leave this tab open until Claude says it is finished; closing it throws the recordings away." }), el("table", {}, rows)].concat(reads));
  }

  /* ---------- start ---------- */
  const MODELS_URL = "https://raw.githubusercontent.com/" + MODELS.replace("{model}", "pasketti-phonetic");
  (async function () {
    try {
      frame();
      show([el("p", { class: "hint", text: "Getting ready\u2026" })]);
      for (const f of ["prons.js", "ears-core.js"]) { const src = await (await fetch(CORE + f)).text(); (0, eval)(src); }
      K = window.EarsCore;
      const missing = [];
      READERS.forEach(function (r) {
        r.words.forEach(function (w) { [w[0]].concat(w[1].split(" ")).forEach(function (x) { if (!K.lookup(x)) missing.push(x); }); });
        (r.passage || "").split(/\s+/).forEach(function (x) { if (x && !K.lookup(K.clean(x))) missing.push(x); });
      });
      if (!K.KID || missing.length) throw new Error("setup: " + (missing.join(",") || "sound code"));
      if (!self.crossOriginIsolated) T.note = "not isolated";
      home();
    } catch (e) { T.error = String(e && e.message || e); T.state = "failed"; if (stage) show([el("p", { class: "err", text: "The test page could not start: " + T.error })]); }
  })();
  /* For checks without a microphone: put a made-up recording in the list. */
  T.fake = function (who, n, audio) { const r = READERS.filter(function (x) { return x.id === who; })[0], w = r.words[n - 1]; T.recs.push({ who: who, n: n, word: w[0], near: w[1].split(" "), young: r.young, audio: audio, ms: Math.round(audio.length / 16), voiced: 0, peak: 0, noise: 0, cut: false, out: {} }); T.done[who] = true; };
  T.fakeRead = function (who, clips) { const r = READERS.filter(function (x) { return x.id === who; })[0]; T.pass[who] = { who: who, young: r.young, text: r.passage, segs: clips.map(function (a) { return { audio: a, ms: Math.round(a.length / 16), voiced: 0, peak: 0, noise: 0, cut: false, out: {} }; }) }; };
  T.home = home; T.check = check;
})();
