/* Speed and sanity check of the converted children's model in this browser. No microphone, no sound. */
(function () {
  const B = window.KidBench = { log: [], state: "idle", out: {} };
  const note = function (s) { B.log.push(Math.round(performance.now()) + " " + s); if (B.log.length > 60) B.log.shift(); };
  B.makeWorker = async function (base) {
    const src = await (await fetch(base + "test/worker.js")).text();
    return new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })), { type: "module" });
  };
  B.model = function (w, cfg) {
    const M = { w: w, seq: 0, wait: {}, prog: {} };
    M.ready = new Promise(function (res, rej) {
      w.onmessage = function (e) {
        const m = e.data;
        if (m.type === "progress") { M.prog[m.file] = Math.round(m.loaded / 1e6) + "/" + Math.round(m.total / 1e6); return; }
        if (m.type === "ready") { M.info = m; res(m); return; }
        if (m.type === "error") { rej(new Error(m.error)); return; }
        if (m.type === "result") { const f = M.wait[m.id]; delete M.wait[m.id]; if (f) f(m); }
      };
      w.onerror = function (e) { rej(new Error("worker: " + (e.message || e))); };
    });
    w.postMessage(Object.assign({ type: "load" }, cfg));
    M.run = function (audio) { return new Promise(function (res) { const id = ++M.seq; M.wait[id] = res; w.postMessage({ type: "run", id: id, audio: audio }); }); };
    return M;
  };
  B.decode = function (m, vocab) {
    const inv = {}; Object.keys(vocab).forEach(function (k) { inv[vocab[k]] = k; });
    let prev = -1, s = "", nan = 0;
    for (let t = 0; t < m.T; t++) {
      let best = 0, bv = -Infinity;
      for (let v = 0; v < m.V; v++) { const x = m.logits[t * m.V + v]; if (x !== x) nan++; if (x > bv) { bv = x; best = v; } }
      if (best !== prev && best !== 0) s += inv[best] === "|" ? " " : (inv[best] || "?");
      prev = best;
    }
    return { text: s.trim(), nan: nan };
  };
  B.clip = async function (url) {
    const buf = await (await fetch(url)).arrayBuffer();
    const ac = new OfflineAudioContext(1, 16000, 16000), dec = await ac.decodeAudioData(buf);
    const oc = new OfflineAudioContext(1, Math.ceil(dec.duration * 16000), 16000), src = oc.createBufferSource();
    src.buffer = dec; src.connect(oc.destination); src.start();
    return (await oc.startRendering()).getChannelData(0).slice();
  };
  B.start = async function (name, base, cfg, clips) {
    B.state = name + ": loading"; const R = B.out[name] = { cfg: cfg.dtype + "/" + cfg.device };
    try {
      const w = await B.makeWorker(base), M = B.model(w, cfg);
      B.cur = M;
      const info = await M.ready;
      R.load = info.ms; R.warm = info.warm; R.threads = info.threads; R.isolated = info.isolated;
      B.state = name + ": timing"; R.speed = [];
      for (const sec of [1, 3, 5]) {
        const a = new Float32Array(sec * 16000);
        for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * 0.05 * (1 + Math.sin(i / 900));
        let best = Infinity;
        for (let k = 0; k < 2; k++) { const m = await M.run(a); if (m.error) throw new Error(m.error); best = Math.min(best, m.ms); }
        R.speed.push(sec + "s " + Math.round(best) + "ms x" + (best / 1000 / sec).toFixed(2));
      }
      if (clips && clips.length) {
        const vocab = await (await fetch(base + "models/pasketti-phonetic/vocab.json")).json();
        R.heard = [];
        for (const c of clips) { const a = await B.clip(c), m = await M.run(a), d = B.decode(m, vocab); R.heard.push(d.text + (d.nan ? " NaN:" + d.nan : "") + " (" + Math.round(m.ms) + "ms for " + m.seconds.toFixed(1) + "s)"); }
      }
      w.terminate(); B.cur = null; B.state = name + ": done";
    } catch (e) { R.error = String(e && e.message || e); B.state = name + ": failed"; note(R.error); }
    return R;
  };
})();
