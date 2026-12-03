/* Story Trail, standalone: storage, Pip's voice, listening, sounds and story writing.
   Everything runs on this device. The voice and the listening are two small models that download
   once (about 450 MB together) and are then kept by the browser. A child's audio never leaves the
   device; progress is saved in this browser, with a backup file a grown-up can keep. */
(function () {
  "use strict";
  const RR = window.RR, C = RR.CURR, E = RR.engine, K = window.EarsCore;
  const P = (RR.platform = {});
  RR.STANDALONE = true;
  /* The version this page was loaded with ("?v=12" on its script address). */
  const VER = (function () { try { const m = /\?v=[\w.-]+/.exec(document.currentScript.src); return m ? m[0] : ""; } catch (e) { return ""; } })();
  P.version = VER.replace("?v=", "");

  P.el = function (tag, props, kids) {
    const n = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      const v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, "");
      else n.setAttribute(k, v);
    });
    (Array.isArray(kids) ? kids : kids != null ? [kids] : []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
    return n;
  };
  P.pause = function (ms) { return new Promise(function (res) { setTimeout(res, ms); }); };

  /* ---------- State ---------- */
  const S = (P.S = {
    caps: { tts: null, mic: null, sample: null },
    capsReady: false,
    flags: { ttsOff: false, micOff: false, sampleOff: false, ttsCool: 0, sampleCool: 0 },
    readers: [], deleted: [],
    settings: { voice: "af_heart", mood: 0, fresh: true, gaps: true, strict: "standard", young: true, sayAs: {}, apiKey: "", checks: {}, setup: false },
    models: { voice: "idle", ears: "idle", voiceP: 0, earsP: 0, voiceErr: "", earsErr: "", rtf: null, device: "" },
    reader: null, run: null, save: "local",
    onChange: null,
  });
  function changed() { if (S.onChange) { try { S.onChange(); } catch (e) { console.error(e); } } }
  P.changed = changed;
  /* Download progress goes to whatever is showing it; a model becoming ready also redraws the page.
     Once both are in, the browser keeps them and later visits load them straight away. */
  function modelsMoved(done) {
    if (S.models.voice === "ready" && S.models.ears === "ready" && !S.settings.setup) { S.settings.setup = true; P.saveSettings(); }
    if (S.onModels) { try { S.onModels(); } catch (e) { console.error(e); } }
    if (done) changed();
  }

  /* ---------- Saved progress: this browser, plus a backup file ---------- */
  const LS = "storytrail.web.v1";
  P.loadLocal = function () {
    try {
      const j = JSON.parse(localStorage.getItem(LS) || "null");
      if (j) { S.readers = (j.readers || []).map(E.migrate); S.deleted = j.deleted || []; Object.assign(S.settings, j.settings || {}); }
    } catch (e) { /* storage can be missing; the app still works */ }
    /* One voice: Heart, the warm one. Other voices from older versions are not used. No story key. */
    S.settings.voice = "af_heart";
    if (S.settings.apiKey) { S.settings.apiKey = ""; S.settings.freshOk = false; }
    /* Version 17: Pip's pace is set per age by the app again. Settings tuned before this version
       were tuned while waits for speech still added to every stop, so they are cleared once. */
    if (!S.settings.pace17) { delete S.settings.pace; S.settings.mood = 0; S.settings.pace17 = true; }
    P.takeHandover();
  };
  /* Two tabs of Story Trail can be open at once. Before saving, anything another tab has saved
     since (a reader this tab does not have, or a newer copy of one it is not using) is taken in, so
     neither tab wipes out the other's work. */
  function takeIn(stored, keep) {
    let moved = false;
    if (!stored) return moved;
    (stored.deleted || []).forEach(function (id) { if (S.deleted.indexOf(id) < 0) { S.deleted.push(id); moved = true; } });
    (stored.readers || []).forEach(function (raw) {
      if (!raw || !raw.id || S.deleted.indexOf(raw.id) >= 0) return;
      const i = S.readers.findIndex(function (x) { return x.id === raw.id; });
      if (i < 0) { S.readers.push(E.migrate(raw)); moved = true; }
      else if ((raw.updatedAt || 0) > (S.readers[i].updatedAt || 0) && S.readers[i] !== keep && S.readers[i] !== S.reader) { S.readers[i] = E.migrate(raw); moved = true; }
    });
    const gone = S.readers.length;
    S.readers = S.readers.filter(function (r) { return S.deleted.indexOf(r.id) < 0 || r === S.reader; });
    if (S.readers.length !== gone) moved = true;
    if (moved) S.readers.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    return moved;
  }
  function saveLocal(keep) {
    try {
      try { takeIn(JSON.parse(localStorage.getItem(LS) || "null"), keep); } catch (e) { /* unreadable: this tab's copy stands */ }
      localStorage.setItem(LS, JSON.stringify({ readers: S.readers, settings: S.settings, deleted: S.deleted })); S.save = "local";
    }
    catch (e) { S.save = "unsaved"; }
  }
  try {
    window.addEventListener("storage", function (e) {
      if (e.key !== LS || !e.newValue) return;
      try { if (takeIn(JSON.parse(e.newValue)) && !S.run) changed(); } catch (err) { /* ignore */ }
    });
  } catch (e) { /* no window events here */ }
  /* Progress handed over from the old version inside Claude. It is taken in when the page opens
     (newer copies win, removed readers stay removed) and kept for two weeks in case an old tab
     saves over it in the meantime. */
  const HANDOVER = "storytrail.handover.v1";
  P.takeHandover = function () {
    try {
      const h = JSON.parse(localStorage.getItem(HANDOVER) || "null");
      if (!h || !h.readers) return 0;
      if (Date.now() - (h.at || 0) > 14 * 86400000) { localStorage.removeItem(HANDOVER); return 0; }
      const before = S.readers.length;
      if (takeIn({ readers: h.readers })) { saveLocal(); return Math.max(1, S.readers.length - before); }
    } catch (e) { /* ignore */ }
    return 0;
  };
  P.saveReader = function (r) { r.updatedAt = Date.now(); saveLocal(r); };
  P.saveSettings = function () { saveLocal(); };
  P.addReader = function (r) { S.readers.push(r); P.saveReader(r); };
  P.removeReader = function (r) { S.readers = S.readers.filter(function (x) { return x.id !== r.id; }); S.deleted.push(r.id); saveLocal(); };
  /* A backup a grown-up can download and restore on this or another device. The story key stays out. */
  P.backup = function () {
    const settings = Object.assign({}, S.settings); delete settings.apiKey; delete settings.pin;
    return JSON.stringify({ app: "story-trail", v: 1, exported: new Date().toISOString(), readers: S.readers, settings: settings }, null, 1);
  };
  P.restore = function (text) {
    const j = JSON.parse(text);
    if (!j || !Array.isArray(j.readers)) throw new Error("This is not a Story Trail backup file.");
    let added = 0, updated = 0;
    j.readers.forEach(function (raw) {
      if (!raw || !raw.id || !raw.name) return;
      const r = E.migrate(JSON.parse(JSON.stringify(raw)));
      const i = S.readers.findIndex(function (x) { return x.id === r.id; });
      if (i < 0) { S.readers.push(r); added++; }
      else if ((r.updatedAt || 0) >= (S.readers[i].updatedAt || 0)) { S.readers[i] = r; updated++; }
    });
    S.deleted = S.deleted.filter(function (id) { return !j.readers.some(function (r) { return r && r.id === id; }); });
    if (j.settings) ["voice", "gaps", "strict", "young", "sayAs"].forEach(function (k) { if (j.settings[k] !== undefined) S.settings[k] = j.settings[k]; });
    S.readers.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    saveLocal(); changed();
    return { added: added, updated: updated };
  };

  /* ---------- Pip the guide: whatever is spoken is also shown in the speech bubble ---------- */
  const $ = function (id) { return document.getElementById(id); };
  const Coach = (P.Coach = {
    /* The bubble is a caption: the sentence Pip is saying now, not the whole script. full: show
       everything (used when the voice is off and the words are all there is). */
    show: function (text, full) {
      const c = $("coach"), t = $("coachText");
      if (!c || !t) return;
      clearTimeout(this.restT);
      t.textContent = text; c.classList.remove("quiet"); c.classList.toggle("full", !!full);
    },
    hide: function () { const c = $("coach"); clearTimeout(this.restT); if (c) c.classList.add("quiet"); },
    /* After Pip stops talking the caption goes away for readers too young to read it; the round
       button beside Pip says it again. */
    rest: function () {
      const self = this, r = S.reader;
      clearTimeout(this.restT);
      if (r && (r.age || 9) <= 6) this.restT = setTimeout(function () { self.hide(); }, 2200);
    },
    again: function (on) { const b = $("coachAgain"); if (b) b.hidden = !on; },
    talk: function (on) { const c = $("coach"); if (c) c.classList.toggle("talk", !!on); },
    /* Pip is getting ready to talk (the speech is being made): three dots, mouth closed. */
    think: function (on) { const c = $("coach"); if (c) c.classList.toggle("think", !!on); },
    cheer: function () { const c = $("coach"); if (!c) return; c.classList.remove("cheer"); void c.offsetWidth; c.classList.add("cheer"); },
  });
  const CONFETTI = ["#ff7a1a", "#ffd23f", "#2fb36a", "#3aa7ff", "#ff5c8a"];
  P.burst = function (target, count) {
    const fx = $("fx");
    if (!fx || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const r = target ? target.getBoundingClientRect() : { left: window.innerWidth / 2 - 50, top: window.innerHeight / 3, width: 100, height: 40 };
    for (let i = 0; i < (count || 18); i++) {
      const d = document.createElement("i");
      d.style.left = (r.left + r.width / 2) + "px"; d.style.top = (r.top + r.height / 2) + "px";
      d.style.background = CONFETTI[i % CONFETTI.length];
      d.style.setProperty("--dx", (Math.random() * 260 - 130) + "px");
      d.style.setProperty("--dy", (-Math.random() * 200 - 40) + "px");
      d.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      fx.appendChild(d);
      setTimeout(function () { d.remove(); }, 1300);
    }
  };

  /* ---------- Sound effects and the shared audio output ---------- */
  const Sfx = (P.Sfx = {
    ctx: null,
    wake: function () {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!this.ctx) this.ctx = new AC();
        if (this.ctx.state === "suspended") this.ctx.resume().catch(function () {});
        if (!this.clapAsked) this.loadClap();
        return this.ctx;
      } catch (e) { return null; }
    },
    tone: function (notes) {
      const ctx = this.ctx;
      if (!ctx || S.settings.mute) return;
      try {
        let t = ctx.currentTime;
        notes.forEach(function (n) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = n[2] || "sine"; o.frequency.value = n[0];
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
          o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + n[1] + 0.02);
          t += n[1] * 0.8;
        });
      } catch (e) { /* ignore */ }
    },
    /* A real hand clap (a short recording), with a made-up one as a stand-in until it has loaded. */
    clapBuf: null, clapAsked: false,
    loadClap: function () {
      const ctx = this.ctx, self = this;
      if (!ctx || this.clapAsked) return;
      this.clapAsked = true;
      fetch("sounds/clap.mp3" + VER).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); })
        .then(function (buf) { self.clapBuf = buf; }).catch(function () { self.clapAsked = false; });
    },
    clap: function () {
      const ctx = this.wake();
      if (!ctx || S.settings.mute) return;
      this.loadClap();
      try {
        if (this.clapBuf) {
          const src = ctx.createBufferSource(), g = ctx.createGain();
          src.buffer = this.clapBuf; g.gain.value = 0.9; src.connect(g); g.connect(ctx.destination); src.start();
          return;
        }
        /* Stand-in: a short burst of filtered noise, which is what a clap is. */
        const n = Math.round(ctx.sampleRate * 0.16), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
        const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
        bp.type = "bandpass"; bp.frequency.value = 1600; bp.Q.value = 0.8; g.gain.value = 0.7;
        src.buffer = buf; src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start();
      } catch (e) { /* ignore */ }
    },
    good: function () { this.tone([[660, 0.12], [880, 0.18]]); },
    bad: function () { this.tone([[230, 0.2, "triangle"]]); },
    win: function () { this.tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]); },
  });

  /* ---------- Pip's voice ----------
     Each sentence is made separately, so the pause after it is exactly as long as it should be.
     Young readers get a slower voice and longer stops. Words can also be said one syllable at a
     time, or stretched out sound by sound, because the voice model takes sounds as well as text. */
  function sentencesOf(text) {
    const out = [];
    String(text).split(/(?<=[.!?]["”’)]?)\s+/).forEach(function (bit) {
      bit = bit.trim();
      if (!bit) return;
      if (!/[a-z0-9]/i.test(bit) && out.length) out[out.length - 1] += " " + bit; else out.push(bit);
    });
    return out;
  }
  function speakable(text) {
    const mine = S.settings.sayAs || {}, base = C.sayAs || {};
    return String(text).replace(/·/g, "").replace(/[A-Za-z']+/g, function (w) {
      const k = w.toLowerCase(), to = mine[k] || base[k];
      if (!to) return w;
      return w[0] === w[0].toUpperCase() ? to.charAt(0).toUpperCase() + to.slice(1) : to;
    });
  }
  /* For young listeners a very long sentence gets a comma or two, so the voice takes its own short
     breath there. It stays one piece of speech: nothing is cut up, and no silence is added. */
  const LINK = /^(and|but|or|so|then|because|when|while|on|in|at|with|from|into|under|over|by|after|before|until|who|which|where)$/i;
  function breathe(s) {
    return String(s).split(/(?<=[,;:])\s+/).map(function (part) {
      const w = part.split(/\s+/).filter(Boolean);
      if (w.length < 9) return part;
      const out = [];
      let run = 0;
      w.forEach(function (x, i) {
        if (run >= 4 && w.length - i >= 3 && LINK.test(x.replace(/[^A-Za-z]/g, ""))) { out[out.length - 1] += ","; run = 0; }
        out.push(x); run++;
      });
      return out.join(" ");
    }).join(" ");
  }
  /* The voice model leaves silence of its own at the start and end of everything it says. That is
     cut off here, so the stop between two sentences is exactly the stop asked for and no longer. */
  /* The voice model is at its worst on very short things said alone: a lone "Sat." or one beat of
     a word comes out with junk at its edges and with its vowel off (measured: the listening model
     hears a lone "Sat." as "is that", and a lone "hen" as "han"). Said after a short lead-in
     sentence, the same word comes out clean, every time. So every short piece is made as
     "Now listen. Sat." and the lead-in is cut off at the stop between the two. On this model that
     stop is 170 to 240 ms of silence starting 0.7 to 0.8 s in; it is found in the sound itself.
     Returns the sound after the stop, or null when no such stop is there. */
  const LEAD_TEXT = "Now listen. ", LEAD_IPA = "nˈaʊ lˈɪsən. ";
  /* How long speech takes to make, and to say, on this computer: learned as Pip talks. Used to
     start a line only when the rest of it will be ready in time, so the stops between sentences
     are the stops that were set and not the time spent making the next sentence. Starting
     values were measured on a laptop with Intel Iris Xe graphics (making takes about 0.7 s plus
     50 ms a letter; saying, about 62 ms a letter). */
  const Est = (P.SpeechEst = {
    mk: 1, sayL: 62, sayS: 85,
    chars: function (p) { return (p.short ? 12 : 0) + String(p.ipa || p.text || "").length; },
    make: function (p) { return (700 + 50 * this.chars(p)) * this.mk; },
    say: function (p) { const n = String(p.ipa || p.text || "").length; return (p.short ? this.sayS : this.sayL) * n * (0.97 / (p.speed || 1)); },
    noteMake: function (p, ms) { if (!(ms > 0)) return; const k = ms / (700 + 50 * this.chars(p)); if (k > 0.2 && k < 8) this.mk = this.mk * 0.8 + k * 0.2; },
    noteSay: function (p, clip) {
      const n = String(p.ipa || p.text || "").length;
      if (!clip || n < 3) return;
      const per = clip.audio.length / clip.rate * 1000 / n * ((p.speed || 1) / 0.97);
      if (per > 20 && per < 300) { if (p.short) this.sayS = this.sayS * 0.8 + per * 0.2; else this.sayL = this.sayL * 0.8 + per * 0.2; }
    },
  });
  function cutLead(audio, rate, speed) {
    const hop = Math.max(1, Math.round(rate / 100)), F = Math.floor(audio.length / hop);
    if (F < 60) return null;
    const e = new Float32Array(F);
    let peak = 0;
    for (let f = 0; f < F; f++) { let sum = 0; for (let i = f * hop, end = i + hop; i < end; i++) sum += audio[i] * audio[i]; e[f] = Math.sqrt(sum / hop); if (e[f] > peak) peak = e[f]; }
    if (peak < 0.002) return null;
    const quiet = peak * 0.04, k = 1 / (speed || 1), first = Math.round(45 * k), last = Math.round(140 * k);
    let from = -1;
    for (let f = 0; f < F; f++) {
      const q = e[f] < quiet;
      if (q && from < 0) from = f;
      if (!q && from >= 0) {
        if (from >= first && from <= last && f - from >= 11 && F - f >= 6) return audio.slice(Math.max(0, (f - 3) * hop));
        from = -1;
      }
    }
    return null;
  }
  function shortText(t) { const w = String(t).trim().split(/\s+/); return w.length <= 3 && t.length <= 24 && !/[,;:—…]/.test(t) && !/[.!?].*[.!?]/.test(t); }
  function shortIpa(x) { return String(x).length <= 18 && !/[,;:—…]/.test(x) && !/[.!?].+/.test(x); }
  function trimClip(audio, rate) {
    const win = Math.max(1, Math.round(rate / 100)), n = Math.floor(audio.length / win);
    if (n < 4) return { audio: audio, lead: 0, tail: 0 };
    const rms = new Float32Array(n);
    let peak = 0;
    for (let w = 0; w < n; w++) {
      let sum = 0;
      for (let i = w * win, e = i + win; i < e; i++) sum += audio[i] * audio[i];
      rms[w] = Math.sqrt(sum / win);
      if (rms[w] > peak) peak = rms[w];
    }
    const thr = Math.max(0.002, peak * 0.02);
    let a = 0;
    while (a < n && rms[a] < thr) a++;
    if (a >= n) return { audio: audio.slice(0, Math.min(audio.length, win * 2)), lead: 0, tail: 0, silent: true };
    let b = n - 1;
    while (b > a && rms[b] < thr) b--;
    /* Keep a little air: 30 ms before the first sound, 70 ms after the last, for soft starts and endings. */
    const from = Math.max(0, (a - 3) * win), to = Math.min(audio.length, (b + 8) * win);
    const out = audio.slice(from, to), fade = Math.min(Math.round(rate * 0.004), out.length >> 1);
    for (let i = 0; i < fade; i++) { out[i] *= i / fade; out[out.length - 1 - i] *= i / fade; }
    return { audio: out, lead: Math.round(from / rate * 1000), tail: Math.round((audio.length - to) / rate * 1000) };
  }
  P.trimClip = trimClip; P.breathe = breathe;
  /* Everything Pip has ever said is kept in this browser, so it never has to be made twice. On a
     computer that makes speech only about as fast as it is spoken, that is the difference between
     Pip answering at once and Pip making the child wait. */
  const Kept = (P.Kept = {
    db: null, opening: null, puts: 0, MAX: 4000,
    open: function () {
      if (this.opening) return this.opening;
      this.opening = new Promise(function (res) {
        try {
          const rq = indexedDB.open("storytrail-voice", 1);
          rq.onupgradeneeded = function () { const st = rq.result.createObjectStore("clips", { keyPath: "k" }); st.createIndex("t", "t"); };
          rq.onsuccess = function () { Kept.db = rq.result; res(Kept.db); };
          rq.onerror = function () { res(null); };
          rq.onblocked = function () { res(null); };
        } catch (e) { res(null); }
      });
      return this.opening;
    },
    get: function (k) {
      return this.open().then(function (db) {
        if (!db) return null;
        return new Promise(function (res) {
          try {
            const rq = db.transaction("clips").objectStore("clips").get(k);
            rq.onsuccess = function () {
              const v = rq.result;
              if (!v || !v.pcm) return res(null);
              const pcm = new Int16Array(v.pcm), audio = new Float32Array(pcm.length);
              for (let i = 0; i < pcm.length; i++) audio[i] = pcm[i] / 32767;
              res({ audio: audio, rate: v.rate, kept: true });
              /* used again: it is kept longer (the oldest-used go first when the store is full) */
              if (Date.now() - (v.t || 0) > 3600000) { try { v.t = Date.now(); db.transaction("clips", "readwrite").objectStore("clips").put(v); } catch (e) { /* only a convenience */ } }
            };
            rq.onerror = function () { res(null); };
          } catch (e) { res(null); }
        });
      });
    },
    put: function (k, clip) {
      const self = this;
      this.open().then(function (db) {
        if (!db) return;
        try {
          const pcm = new Int16Array(clip.audio.length);
          for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-32767, Math.min(32767, Math.round(clip.audio[i] * 32767)));
          db.transaction("clips", "readwrite").objectStore("clips").put({ k: k, t: Date.now(), rate: clip.rate, pcm: pcm.buffer });
          if (++self.puts % 60 === 0) self.prune();
        } catch (e) { /* the store is a convenience; speech still works without it */ }
      });
    },
    /* Keep the store to a sensible size: the oldest go first. */
    prune: function () {
      const db = this.db, MAX = this.MAX;
      if (!db) return;
      try {
        const st = db.transaction("clips", "readwrite").objectStore("clips"), c = st.count();
        c.onsuccess = function () {
          let over = c.result - MAX;
          if (over <= 0) return;
          over += 200;
          st.index("t").openCursor().onsuccess = function (e) { const cur = e.target.result; if (cur && over-- > 0) { cur.delete(); cur.continue(); } };
        };
      } catch (e) { /* ignore */ }
    },
    count: function () {
      return this.open().then(function (db) {
        if (!db) return 0;
        return new Promise(function (res) { try { const c = db.transaction("clips").objectStore("clips").count(); c.onsuccess = function () { res(c.result); }; c.onerror = function () { res(0); }; } catch (e) { res(0); } });
      });
    },
  });
  const pendingAudio = {};      /* job id -> { fn, keep }: speech being made right now */
  const inflight = {};          /* cache key -> promise, for speech being made ahead of time */
  let jobId = 0;
  /* Anything being made for speech that has been cut off is let go, so nothing waits on it for ever. */
  function dropPending() {
    Object.keys(pendingAudio).forEach(function (k) { const p = pendingAudio[k]; if (p.keep) return; delete pendingAudio[k]; p.fn({ error: "stopped" }); });
  }
  const cache = new Map();
  function cacheGet(k) { if (!cache.has(k)) return null; const v = cache.get(k); cache.delete(k); cache.set(k, v); return v; }
  function cachePut(k, v) { cache.set(k, v); if (cache.size > 400) cache.delete(cache.keys().next().value); }

  /* ---------- A soft music box, for sing-alongs ----------
     Each note is a few sine partials with a quick start and a long fade (a celesta / music-box
     sound), a quiet bass underneath, and a little room echo. Kept well below Pip's voice. */
  const Music = (P.Music = {
    timers: [], nodes: [], verb: null, master: null, playing: false,
    room: function (ctx) {
      if (this.verb && this.verb.context === ctx) return this.verb;
      const len = Math.round(ctx.sampleRate * 1.6), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const cv = ctx.createConvolver(); cv.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = 0.22;
      const master = ctx.createGain(); master.gain.value = 0.55;
      cv.connect(wet); wet.connect(master); master.connect(ctx.destination);
      this.verb = cv; this.master = master;
      return cv;
    },
    bell: function (ctx, t, midi, dur, vol) {
      const f = 440 * Math.pow(2, (midi - 69) / 12), g = ctx.createGain(), self = this;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      [[1, 1], [2, 0.3], [3, 0.1], [4.16, 0.04]].forEach(function (h) {
        const o = ctx.createOscillator(), ga = ctx.createGain();
        o.type = "sine"; o.frequency.value = f * h[0]; ga.gain.value = h[1];
        o.connect(ga); ga.connect(g); o.start(t); o.stop(t + dur + 0.05);
        self.nodes.push(o);
      });
      g.connect(this.master); g.connect(this.verb);
    },
    bass: function (ctx, t, midi, dur, vol) {
      const f = 440 * Math.pow(2, (midi - 69) / 12), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
      this.nodes.push(o);
    },
    /* song: { notes: [[midi, beats], ...], bass: [[midi, beats], ...] }. onNote(i) as note i
       sounds. Returns a promise that resolves when the song ends or is stopped. */
    play: function (song, opt) {
      opt = opt || {};
      this.stop();
      const ctx = Sfx.wake();
      if (!ctx || S.settings.mute) return Promise.resolve(false);
      this.room(ctx);
      const self = this, beat = 60 / (window.__musicBpm || opt.bpm || 100), my = (this.gen = (this.gen || 0) + 1);
      this.playing = true;
      return new Promise(function (res) {
        self.done = res;
        /* Schedule only once the sound card's clock is running: notes timed against a clock that
           has not started yet can bunch up at the start. */
        const begin = function () {
          if (my !== self.gen || !self.playing) return;
          const t0 = ctx.currentTime + 0.25, starts = [];
          let t = t0;
          song.notes.forEach(function (n) {
            self.bell(ctx, t, n[0], Math.max(0.6, n[1] * beat * 1.8), 0.13);
            starts.push(t);
            t += n[1] * beat;
          });
          let tb = t0;
          (song.bass || []).forEach(function (b) { if (b[0]) self.bass(ctx, tb, b[0], b[1] * beat * 0.95, 0.07); tb += b[1] * beat; });
          /* Light each letter from the sound card's own clock, so the picture never runs ahead of
             the music even when the page is busy. */
          let next = 0;
          const tick = function () {
            if (my !== self.gen || !self.playing) return;
            const now = ctx.currentTime;
            while (next < starts.length && now >= starts[next] - 0.02) { if (opt.onNote) { try { opt.onNote(next); } catch (e) { /* display */ } } next++; }
            if (now >= t + 0.5) { self.playing = false; self.done = null; res(true); return; }
            self.timers.push(setTimeout(tick, 25));
          };
          tick();
        };
        if (ctx.state === "running") begin();
        else Promise.resolve(ctx.resume && ctx.resume()).then(begin, begin);
      });
    },
    stop: function () {
      this.timers.forEach(clearTimeout); this.timers = [];
      this.nodes.forEach(function (o) { try { o.stop(); } catch (e) { /* already stopped */ } }); this.nodes = [];
      if (this.playing && this.done) { const d = this.done; this.done = null; d(false); }
      this.playing = false;
    },
  });

  /* ---------- Letter sounds recorded by a grown-up ----------
     Pip's voice model can only say words; it cannot say a bare "sss" or a crisp "t" without junk
     around it. A grown-up records each sound once (Grown-ups → Sounds) and Pip uses those
     recordings: when teaching a letter, when a child taps a letter tile, and to blend a word
     sound by sound ("sssaaat"). Kept on this device only. */
  const Sounds = (P.Sounds = {
    db: null, opening: null, mem: {}, built: {}, ready: null, RATE: 24000,
    /* Spellings that make one of the sounds below: duck's ck is k, bell's ll is l, and so on. */
    ALIAS: { ck: "k", ll: "l", ss: "s", ff: "f", zz: "z", wh: "w", qu: "q", tch: "ch", dge: "j", ph: "f" },
    key: function (g) { g = String(g || "").toLowerCase(); return this.ALIAS[g] || g; },
    LIST: "abcdefghijklmnopqrstuvwxyz".split("").concat(["sh", "ch", "th", "ng"]),
    /* Sounds that can be held: these flow into each other when blending. */
    CONT: { a: 1, e: 1, i: 1, o: 1, u: 1, f: 1, h: 0, l: 1, m: 1, n: 1, r: 1, s: 1, v: 1, w: 1, y: 1, z: 1, sh: 1, th: 1, ng: 1 },
    open: function () {
      if (this.opening) return this.opening;
      this.opening = new Promise(function (res) {
        try {
          const rq = indexedDB.open("storytrail-sounds", 1);
          rq.onupgradeneeded = function () { rq.result.createObjectStore("sounds", { keyPath: "g" }); };
          rq.onsuccess = function () { Sounds.db = rq.result; res(Sounds.db); };
          rq.onerror = function () { res(null); };
          rq.onblocked = function () { res(null); };
        } catch (e) { res(null); }
      });
      return this.opening;
    },
    load: function () {
      const self = this;
      return this.open().then(function (db) {
        if (!db) return 0;
        return new Promise(function (res) {
          try {
            const rq = db.transaction("sounds").objectStore("sounds").getAll();
            rq.onsuccess = function () {
              (rq.result || []).forEach(function (v) {
                if (!v || !v.pcm) return;
                const pcm = new Int16Array(v.pcm), audio = new Float32Array(pcm.length);
                for (let i = 0; i < pcm.length; i++) audio[i] = pcm[i] / 32767;
                /* "@1:s" is Pip's own s, made by version 1 of the sound maker; "s" is a grown-up's recording. */
                const m = /^@(\d+):(.+)$/.exec(v.g);
                if (m) { if (RR.lettersounds && +m[1] === RR.lettersounds.VERSION) self.built[m[2]] = { audio: audio, rate: v.rate, at: v.t || 0, own: true }; }
                else self.mem[v.g] = { audio: audio, rate: v.rate, at: v.t || 0 };
              });
              res(Object.keys(self.mem).length);
            };
            rq.onerror = function () { res(0); };
          } catch (e) { res(0); }
        });
      });
    },
    /* A sound Pip can play: a grown-up's recording if there is one, otherwise Pip's own. */
    has: function (g) { return !!this.clip(g); },
    /* Recorded by a grown-up. */
    mine: function (g) { return !!this.mem[this.key(g)]; },
    /* Pip's own sound is ready. */
    own: function (g) { return !!this.built[this.key(g)]; },
    count: function () { return Object.keys(this.mem).length; },
    clip: function (g) { const k = this.key(g); return this.mem[k] || this.built[k] || null; },
    /* All of these graphemes have a recorded sound. */
    hasAll: function (gs) { const self = this; return gs.length > 0 && gs.every(function (g) { return self.has(g); }); },
    save: function (g, clip) {
      this.mem[g] = { audio: clip.audio, rate: clip.rate, at: Date.now() };
      return this.open().then(function (db) {
        if (!db) return false;
        try {
          const pcm = new Int16Array(clip.audio.length);
          for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-32767, Math.min(32767, Math.round(clip.audio[i] * 32767)));
          db.transaction("sounds", "readwrite").objectStore("sounds").put({ g: g, t: Date.now(), rate: clip.rate, pcm: pcm.buffer });
          return true;
        } catch (e) { return false; }
      });
    },
    /* Keep one of Pip's own sounds (see LetterSounds below). */
    keepOwn: function (g, clip) {
      this.built[g] = { audio: clip.audio, rate: clip.rate, at: Date.now(), own: true };
      const v = RR.lettersounds ? RR.lettersounds.VERSION : 0;
      return this.open().then(function (db) {
        if (!db) return false;
        try {
          const pcm = new Int16Array(clip.audio.length);
          for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-32767, Math.min(32767, Math.round(clip.audio[i] * 32767)));
          db.transaction("sounds", "readwrite").objectStore("sounds").put({ g: "@" + v + ":" + g, t: Date.now(), rate: clip.rate, pcm: pcm.buffer });
          return true;
        } catch (e) { return false; }
      });
    },
    remove: function (g) {
      delete this.mem[g];
      return this.open().then(function (db) { if (db) { try { db.transaction("sounds", "readwrite").objectStore("sounds").delete(g); } catch (e) { /* ignore */ } } });
    },
    /* One clip that says a word sound by sound, the sounds flowing into each other where they can
       be held ("sssaaat"), as children are taught to blend (Gonzalez-Frey & Ehri 2021).
       slow: hold each sound longer. Returns { audio, rate, starts: [ms] } or null. */
    blend: function (gs, slow) {
      const self = this;
      if (!this.hasAll(gs)) return null;
      const rate = this.RATE, parts = gs.map(function (g) {
        const c = self.clip(g);
        let a = c.audio;
        if (c.rate !== rate) { const n = Math.round(a.length * rate / c.rate), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = a[Math.min(a.length - 1, Math.floor(i * c.rate / rate))]; a = b; }
        const cont = !!self.CONT[self.key(g)], max = Math.round(rate * (cont ? (slow ? 0.62 : 0.3) : 0.3));
        if (a.length > max) { a = a.slice(0, max); const f = Math.min(Math.round(rate * 0.04), a.length >> 1); for (let i = 0; i < f; i++) a[a.length - 1 - i] *= i / f; }
        return { a: a, cont: cont };
      });
      const ov = Math.round(rate * 0.06);
      let total = 0;
      const starts = [];
      parts.forEach(function (p, i) {
        const o = i > 0 && parts[i - 1].cont ? Math.min(ov, p.a.length >> 2, parts[i - 1].a.length >> 2) : 0;
        /* after a quick sound, a short closure, as in real speech, so p is heard as p */
        if (i > 0 && !parts[i - 1].cont) total += Math.round(rate * 0.035);
        else if (i > 0 && !p.cont) total += Math.round(rate * 0.03);
        total -= o; p.at = total; starts.push(Math.round(total / rate * 1000)); total += p.a.length; p.o = o;
      });
      const out = new Float32Array(Math.max(1, total));
      parts.forEach(function (p) {
        for (let i = 0; i < p.a.length; i++) {
          let v = p.a[i];
          if (p.o && i < p.o) v *= Math.sin((i / p.o) * Math.PI / 2);
          out[p.at + i] += v;
        }
        /* the end of a held sound fades into the next one */
        const nx = parts[parts.indexOf(p) + 1];
        if (nx && nx.o) { for (let i = 0; i < nx.o; i++) { const k = nx.at + i; if (k >= p.at && k < p.at + p.a.length) out[k] -= p.a[k - p.at] * (1 - Math.cos((i / nx.o) * Math.PI / 2)); } }
      });
      let peak = 0;
      for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
      if (peak > 0.95) for (let i = 0; i < out.length; i++) out[i] *= 0.95 / peak;
      return { audio: out, rate: rate, starts: starts };
    },
  });
  Sounds.ready = (typeof indexedDB !== "undefined") ? Sounds.load() : Promise.resolve(0);

  /* ---------- Pip's own letter sounds ----------
     Made once on this computer from words Pip says well (see lettersounds.js), in the background
     when Pip is not talking, then kept. About a minute of work for the voice model. A grown-up's
     recording of a sound is always used instead of Pip's. */
  const LetterSounds = (P.LetterSounds = {
    running: false, done: 0, of: 0,
    missing: function () { const LS = RR.lettersounds; return LS ? LS.LIST.filter(function (g) { return !Sounds.own(g); }) : []; },
    build: async function () {
      const LS = RR.lettersounds;
      if (!LS || this.running || !Voice.ready() || S.settings.mute || S.flags.ttsOff) return;
      this.running = true;
      try {
        await Sounds.ready;
        const want = this.missing();
        this.of = want.length; this.done = 0;
        const words = {};
        for (let k = 0; k < want.length; k++) {
          const g = want[k], src = LS.SOURCES[g];
          if (!src) continue;
          /* made as speech for later: it waits while Pip is talking */
          const sp = LS.speedOf ? LS.speedOf(g) : LS.SPEED, wk = src[0] + "@" + sp;
          if (!words[wk]) words[wk] = await Voice.make({ ipa: src[0], speed: sp, short: true }, Voice.seq, true, 1);
          const word = words[wk];
          const made = word ? LS.extract(g, word.audio, word.rate) : null;
          if (made) await Sounds.keepOwn(g, made);
          this.done++;
          if (S.onModels) { try { S.onModels(); } catch (e) { /* display */ } }
        }
      } catch (e) { console.error(e); }
      this.running = false;
    },
  });

  /* Record a few seconds from the microphone for the sound studio. No noise suppression: it would
     wipe out quiet sounds like "fff" and "sss". Returns { audio, rate, peak } trimmed to the sound,
     or null. onLevel(0..1) is called while recording. */
  P.recordSound = async function (ms, onLevel) {
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); }
    catch (e) { return { error: "mic" }; }
    const ctx = Sfx.wake();
    let raf = 0, an = null, src = null;
    try {
      if (ctx && onLevel) {
        src = ctx.createMediaStreamSource(stream); an = ctx.createAnalyser(); an.fftSize = 512; src.connect(an);
        const buf = new Float32Array(an.fftSize);
        const tick = function () { an.getFloatTimeDomainData(buf); let m = 0; for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i])); try { onLevel(Math.min(1, m * 1.6)); } catch (e) { /* display */ } raf = requestAnimationFrame(tick); };
        tick();
      }
      const rec = new MediaRecorder(stream), chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      const stopped = new Promise(function (res) { rec.onstop = res; });
      rec.start();
      await P.pause(ms);
      rec.stop();
      await stopped;
      const raw = await new Blob(chunks).arrayBuffer();
      const dec = await (ctx || new (window.AudioContext || window.webkitAudioContext)()).decodeAudioData(raw);
      const mono = dec.getChannelData(0);
      const rate = Sounds.RATE, n = Math.ceil(mono.length * rate / dec.sampleRate);
      let audio;
      try {
        const oc = new OfflineAudioContext(1, n, rate), b = oc.createBuffer(1, mono.length, dec.sampleRate);
        b.getChannelData(0).set(mono);
        const s2 = oc.createBufferSource(); s2.buffer = b; s2.connect(oc.destination); s2.start();
        audio = (await oc.startRendering()).getChannelData(0);
      } catch (e) { audio = new Float32Array(n); for (let k = 0; k < n; k++) audio[k] = mono[Math.floor(k * dec.sampleRate / rate)]; }
      return P.trimSound(audio, rate);
    } catch (e) { return { error: "record" }; }
    finally {
      cancelAnimationFrame(raf);
      try { if (src) src.disconnect(); } catch (e) { /* ignore */ }
      stream.getTracks().forEach(function (t) { t.stop(); });
    }
  };
  /* Cut a recorded sound down to the sound itself, at an even loudness. */
  P.trimSound = function (audio, rate) {
    const win = Math.round(rate / 100), n = Math.floor(audio.length / win);
    if (n < 5) return null;
    const e = new Float32Array(n);
    let peak = 0;
    for (let w = 0; w < n; w++) { let sum = 0; for (let i = w * win, end = i + win; i < end; i++) sum += audio[i] * audio[i]; e[w] = Math.sqrt(sum / win); if (e[w] > peak) peak = e[w]; }
    if (peak < 0.008) return { error: "quiet", peak: peak };
    const thr = Math.max(0.006, peak * 0.1);
    let a = 0; while (a < n && e[a] < thr) a++;
    let b = n - 1; while (b > a && e[b] < thr) b--;
    const from = Math.max(0, (a - 2) * win), to = Math.min(audio.length, (b + 5) * win, from + Math.round(rate * 1.6));
    const out = audio.slice(from, to);
    let pk = 0; for (let i = 0; i < out.length; i++) pk = Math.max(pk, Math.abs(out[i]));
    const g = pk > 0 ? 0.8 / pk : 1;
    const f = Math.min(Math.round(rate * 0.008), out.length >> 1);
    for (let i = 0; i < out.length; i++) out[i] *= g;
    for (let i = 0; i < f; i++) { out[i] *= i / f; out[out.length - 1 - i] *= i / f; }
    return { audio: out, rate: rate, ms: Math.round(out.length / rate * 1000), peak: peak };
  };

  /* Pip's pace for each age group, before any change in Grown-ups > Pip's pace.
     rate: speaking speed (1 = the voice's normal speed). gap: the stop after each sentence, in ms.
     opt: the stop between answer choices read one at a time. ex: worked examples, where a stop is
     left between the parts ("basket ... ball"); 1 as made, more is slower. */
  const PACE_DEFAULT = { "3-4": { rate: 0.97, gap: 400, opt: 525, ex: 1 }, "5-6": { rate: 0.97, gap: 380, opt: 455, ex: 1 }, "7-8": { rate: 0.97, gap: 320, opt: 315, ex: 1 }, "9+": { rate: 1.0, gap: 250, opt: 315, ex: 1 } };
  function paceBand(age) { return age <= 4 ? "3-4" : age <= 6 ? "5-6" : age <= 8 ? "7-8" : "9+"; }
  P.PACE_DEFAULT = PACE_DEFAULT; P.paceBand = paceBand;
  const Voice = (P.Voice = {
    seq: 0, lineCb: null, worker: null, sources: [], last: null,
    ready: function () { return S.models.voice === "ready"; },
    can: function () {
      if (S.settings.mute || S.flags.ttsOff) return false;
      return this.ready() || S.models.voice === "loading" || !!window.speechSynthesis;
    },
    init: function () {
      if (this.worker || typeof Worker === "undefined") return;
      try { this.worker = new Worker("voice-worker.js" + VER, { type: "module" }); }
      catch (e) { S.models.voice = "failed"; S.models.voiceErr = "This browser cannot run Pip's voice."; changed(); return; }
      this.worker.onmessage = function (e) {
        const m = e.data || {};
        if (m.type === "progress") { S.models.voiceP = m.total ? m.loaded / m.total : 0; modelsMoved(); }
        else if (m.type === "ready") { S.models.voice = "ready"; S.models.voiceP = 1; S.models.device = m.device; S.caps.tts = true; modelsMoved(true); setTimeout(function () { LetterSounds.build(); }, 4000); if (RR.app && RR.app.idleWarm) RR.app.idleWarm(); }
        else if (m.type === "error") { S.models.voice = "failed"; S.models.voiceErr = m.message; changed(); }
        else if (m.type === "audio") { const p = pendingAudio[m.id]; if (p) { delete pendingAudio[m.id]; p.fn(m); } }
      };
      this.worker.onerror = function (e) { S.models.voice = "failed"; S.models.voiceErr = String(e && e.message || "worker error"); changed(); };
    },
    load: function () { this.init(); if (this.worker && S.models.voice !== "ready") { if (S.models.voice !== "loading") { S.models.voice = "loading"; changed(); } this.worker.postMessage({ type: "load", gpu: true }); } },
    /* How fast Pip talks and how long Pip stops, for the current reader.
       gap: the silence between two sentences, in milliseconds. It is exact: each piece of speech has
       its own silence trimmed off first. Four tenths of a second for the youngest is a clear stop
       without dragging (longer stops felt slow to a parent watching a three-year-old); older readers
       get a little less.
       item: lessons ask for longer stops between things said one at a time (answer choices, the two
       halves of a word, claps). Those were written generously and are scaled by this.
       breathe: a very long sentence gets a comma so the voice takes its own short breath. */
    /* How Pip speaks to each age group. A grown-up can change these in Grown-ups > Pip's pace
       while listening to samples; the starting point is below. forAge: work out the pace for that
       age (the pace tester) instead of for the reader who is reading. */
    pace: function (forAge) {
      const r = forAge == null ? S.reader : null;
      const age = forAge != null ? forAge : r ? r.age || 8 : 9, step = r ? Math.max(-2, Math.min(2, r.speed || 0)) : 0;
      const band = paceBand(age), d = PACE_DEFAULT[band], o = (S.settings.pace || {})[band] || {};
      const num = function (v, dflt, lo, hi) { v = Number(v); return isFinite(v) && v >= lo && v <= hi ? v : dflt; };
      let rate = num(o.rate, d.rate, 0.7, 1.3), gap = num(o.gap, d.gap, 0, 2500), opt = num(o.opt, d.opt, 0, 2500), ex = num(o.ex, d.ex, 0.3, 3);
      let item = 0.7;
      /* the reader's own "Pip's voice speed" nudges these, a step at a time */
      rate = Math.max(0.7, Math.min(1.3, rate + 0.04 * step));
      gap = Math.max(100, gap - 120 * step);
      opt = Math.max(150, opt - 100 * step);
      item = Math.max(0.4, item - 0.1 * step);
      if (S.settings.gaps === false) { gap = 150; item = 0.4; opt = 200; }
      return { rate: rate, gap: gap, item: item, opt: opt, ex: ex, band: band, breathe: age <= 6 && S.settings.gaps !== false };
    },
    rate: function () { return this.pace().rate; },
    stop: function () {
      this.seq++;
      if (this.worker) this.worker.postMessage({ type: "cancel", seq: this.seq });
      this.sources.forEach(function (s) { try { s.onended = null; s.stop(); } catch (e) { /* already stopped */ } if (s._done) s._done(); });
      this.sources = [];
      dropPending();
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
      Coach.talk(false); Coach.think(false);
    },
    /* One piece of speech: from memory, from what has been kept, or made now by the voice model.
       keep: it is being made ahead of time, and is finished and kept even if Pip is interrupted.
       pri: among speech made ahead of time, 1 is wanted soon and 0 is for later. */
    /* Pip's mood (Grown-ups > Tune Pip): 0 is Heart's own voice; a little more is brighter. */
    /* Pip speaks in Heart's own voice. (A brighter mood was tried in versions 15 and 16 and set
       aside: the blend was too subtle and the pitch lift sounded distorted.) */
    mood: function () { return 0; },
    keyOf: function (piece) { const m = this.mood(); return (piece.short ? "3s|" : "2|") + S.settings.voice + (m ? "~" + m : "") + "|" + piece.speed + "|" + (piece.ipa ? "ipa:" + piece.ipa : piece.text); },
    make: function (piece, my, keep, pri) {
      if (piece.clip) return Promise.resolve(piece.clip);
      const lead = !!piece.short;
      const key = this.keyOf(piece);
      const hit = cacheGet(key);
      if (hit) return Promise.resolve(hit);
      const self = this, going = inflight[key];
      if (going) {
        /* Already being made ahead of time, and now wanted: move it to the front of the line. */
        if (!keep) { going.now = true; if (going.id && this.worker) this.worker.postMessage({ type: "bump", id: going.id }); }
        return going.p;
      }
      const entry = { id: 0, p: null }, speed = piece.speed;
      entry.p = Kept.get(key).then(function (old) {
        if (old) { cachePut(key, old); return old; }
        if (!keep && my !== self.seq) return null;                     /* cut off while looking */
        if (!self.worker) return null;
        return new Promise(function (res) {
          const id = (entry.id = ++jobId), t0 = performance.now();
          pendingAudio[id] = { keep: !!keep, fn: function (m) {
            if (m.error || !m.audio) return res(null);
            let sound = m.audio;
            if (lead) {
              sound = cutLead(m.audio, m.rate, speed);
              if (!sound) {
                /* The stop could not be found (it always should be): make it the plain way, once, and keep that. */
                self.make(Object.assign({}, piece, { short: false }), my, keep, pri).then(function (c) { if (c) { cachePut(key, c); Kept.put(key, c); } res(c); });
                return;
              }
            }
            const t = trimClip(sound, m.rate), out = { audio: t.audio, rate: m.rate, lead: t.lead, tail: t.tail, took: Math.round(performance.now() - t0), work: m.ms || 0 };
            Est.noteMake(piece, m.ms); Est.noteSay(piece, out);
            /* How fast this computer makes speech: time spent making it over how long it lasts. */
            if (m.ms && m.audio.length > m.rate * 0.4) { const x = m.ms / (m.audio.length / m.rate * 1000); self.rtf = self.rtf ? self.rtf * 0.7 + x * 0.3 : x; }
            cachePut(key, out);
            if (!t.silent) Kept.put(key, out);
            res(out);
          } };
          self.worker.postMessage({ type: "say", id: id, seq: my, keep: !!keep, pri: pri || 0, now: !!entry.now, ipa: piece.ipa ? (lead ? LEAD_IPA : "") + piece.ipa + (/[.!?]$/.test(piece.ipa) ? "" : ".") : null, text: piece.ipa ? null : (lead ? LEAD_TEXT : "") + piece.text, voice: S.settings.voice, mood: self.mood(), speed: speed, gpu: true });
        });
      });
      if (keep) { inflight[key] = entry; entry.p.then(function () { if (inflight[key] === entry) delete inflight[key]; }); }
      return entry.p;
    },
    play: function (clip, my) {
      const self = this, ctx = Sfx.wake();
      if (!ctx || !clip) return Promise.resolve();
      return new Promise(function (res) {
        if (my !== self.seq) return res();
        try {
          const buf = ctx.createBuffer(1, clip.audio.length, clip.rate);
          buf.copyToChannel ? buf.copyToChannel(clip.audio, 0) : buf.getChannelData(0).set(clip.audio);
          const src = ctx.createBufferSource();
          src.buffer = buf; src.connect(ctx.destination);
          const over = function () { self.sources = self.sources.filter(function (s) { return s !== src; }); if (!self.sources.length) Coach.talk(false); self.hushOff(); res(); };
          src.onended = over;
          src._done = over;
          self.sources.push(src);
          self.hushOn();
          Coach.talk(true);
          src.start();
          setTimeout(res, buf.duration * 1000 + 1500);
        } catch (e) { res(); }
      });
    },
    /* say("text") or say([...]). A line may be a string or { text, id, show, gap, ipa, speed }.
       id: handed to lineCb as that line starts. gap: the stop before that line. ipa: exact sounds for
       the voice (used for syllables and sounding out). Resolves when finished or stopped; never rejects. */
    say: async function (what, opt) {
      opt = opt || {};
      const lines = (Array.isArray(what) ? what : [what]).map(function (x) { return typeof x === "string" ? { text: x } : x; })
        .filter(function (x) { return x && ((x.text && String(x.text).trim()) || x.ipa || x.sound || x.blend); });
      if (!lines.length) return;
      const my = ++this.seq;
      if (this.worker) this.worker.postMessage({ type: "cancel", seq: my });
      dropPending();
      this.last = lines; this.lastQuiet = !!opt.quiet;
      Coach.again(true);
      const whole = lines.map(function (l) { return l.show != null ? l.show : l.text || ""; }).join(" ").trim();
      if (S.settings.mute || S.flags.ttsOff) { if (!opt.quiet) Coach.show(whole, true); return; }
      if (!opt.quiet) Coach.show(sentencesOf(whole)[0] || whole);
      await this.speak(lines, opt, my);
      if (!opt.quiet && my === this.seq) Coach.rest();
    },
    /* Pip's own voice must not be heard as the reader: listening is hushed exactly while Pip can be
       heard (and a moment after, for the echo), not while speech is only being prepared. */
    hushOn: function () { clearTimeout(this.quietT); if (!Mic.hush) { Mic.hush = true; if (Mic.state === "listening") VAD.flush(false); } },
    hushOff: function () {
      const self = this;
      clearTimeout(this.quietT);
      this.quietT = setTimeout(function () { if (!self.sources.length && !self.sysTalking) { Mic.hush = false; VAD.reset(); } }, 180);
    },
    /* Lines to the pieces the voice model is asked for: one per sentence (or per set of exact sounds).
       A piece of one to three words with no stop inside it is "short": see cutLead. */
    pieces: function (lines, opt) {
      const pace = this.pace(opt && opt.age != null ? opt.age : null), out = [];
      /* a line's own stop is scaled with the reader's pace, unless it is exact (already worked out) */
      const own = function (g, l) { return l && l.exact ? Math.round(g) : Math.round(g * pace.item); };
      lines.forEach(function (l) {
        /* A recorded letter sound, or a word blended from recorded sounds. When the sound has not
           been recorded, the line's words (alt) are said instead, or nothing. */
        if (l.sound || l.blend) {
          const c = l.sound ? Sounds.clip(l.sound) : Sounds.blend(l.blend, !!l.slow);
          if (c) { out.push({ clip: c, sound: l.sound || "blend", id: l.id, gap: l.gap != null ? own(l.gap, l) : pace.gap, speed: 1, show: l.show || "", follow: l.follow || null, starts: c.starts || [0], base: 0 }); return; }
          if (!l.alt) return;
          l = { text: l.alt, id: l.id, gap: l.gap, exact: l.exact, follow: l.altFollow || null };
        }
        const speed = l.speed || (opt && opt.slow ? pace.rate * 0.96 : pace.rate);
        if (l.ipa) { out.push({ ipa: l.ipa, id: l.id, gap: l.gap != null ? own(l.gap, l) : pace.gap, speed: speed, show: l.text || "", follow: l.follow || null, weights: l.weights || null, base: 0, short: l.short != null ? !!l.short : shortIpa(l.ipa) }); return; }
        let base = 0;
        sentencesOf(String(l.text).trim()).forEach(function (raw, k) {
          const bit = speakable(raw), toks = l.follow ? raw.split(/\s+/).filter(Boolean) : null;
          const text = (pace.breathe ? breathe(bit) : bit).slice(0, 480);
          out.push({ text: text, id: k === 0 ? l.id : null, gap: k === 0 && l.gap != null ? own(l.gap, l) : pace.gap, speed: speed, follow: l.follow || null, toks: toks, base: base, short: l.short != null ? !!l.short : shortText(text) });
          if (toks) base += toks.length;
        });
      });
      return out;
    },
    /* Make speech ahead of time (the next question, the "Yes!" after an answer, the story for story
       time), so it starts at once when its turn comes instead of after a wait. Nothing is played.
       opt.later: not needed soon; it is made when nothing else is waiting. opt.max: how many pieces. */
    prime: function (what, opt) {
      opt = opt || {};
      if (!this.worker || S.models.voice === "failed" || S.settings.mute || S.flags.ttsOff) return;
      const lines = (Array.isArray(what) ? what : [what]).map(function (x) { return typeof x === "string" ? { text: x } : x; })
        .filter(function (x) { return x && ((x.text && String(x.text).trim()) || x.ipa); });
      /* pri: how soon it is wanted. 3: the reply to the answer being given; 2: the next question
         (the default); 1: a reply that may not be needed; 0 (later): when nothing else waits. */
      const pri = opt.later ? 0 : opt.pri || 2;
      this.pieces(lines, opt).slice(0, opt.max || (opt.later ? 200 : 8)).forEach(function (p) { Voice.make(p, 0, true, pri); });
    },
    /* Make every line now and resolve once all of it is ready, so saying the same lines next plays
       straight through with exactly the stops asked for (used by the grown-ups' pace and mood samples). */
    /* Set aside speech that was being made for later (a lesson is starting). */
    dropLater: function () { if (this.worker) this.worker.postMessage({ type: "dropLater" }); },
    primeAll: function (what, opt) {
      opt = opt || {};
      if (!this.worker || S.models.voice === "failed" || S.settings.mute || S.flags.ttsOff) return Promise.resolve(false);
      const lines = (Array.isArray(what) ? what : [what]).map(function (x) { return typeof x === "string" ? { text: x } : x; })
        .filter(function (x) { return x && ((x.text && String(x.text).trim()) || x.ipa); });
      return Promise.all(this.pieces(lines, opt).map(function (p) { return Voice.make(p, 0, true, 3); })).then(function () { return true; }, function () { return false; });
    },
    speak: async function (lines, opt, my) {
      const pieces = this.pieces(lines, opt);
      /* Only recorded sounds: they need no voice model. */
      const onlyClips = pieces.length > 0 && pieces.every(function (p) { return !!p.clip; });
      if (!this.ready() && !onlyClips) {
        if (S.models.voice === "loading") {
          for (let i = 0; i < 40 && !this.ready() && my === this.seq; i++) await P.pause(250);
        }
        if (!this.ready()) { await browserSay(pieces, my); return; }
      }
      try {
        /* Ask for every piece at once; the model works through them while the first one plays. */
        const clips = pieces.map(function (p) { return Voice.make(p, my); });
        const got = new Array(pieces.length), doneAt = new Array(pieces.length);
        clips.forEach(function (c, i) { c.then(function (v) { got[i] = v || false; doneAt[i] = performance.now(); }); });
        /* Start once playing straight through will not have to wait for a piece: then every stop
           is exactly as long as it should be. Pip thinks (…) while the speech is being made. */
        const t0 = performance.now();
        let thinking = false;
        for (;;) {
          if (my !== this.seq) break;
          if (got[0] !== undefined && this.startWait(pieces, got, doneAt, t0) <= 0) break;
          if (!thinking && performance.now() - t0 > 250) { thinking = true; Coach.think(true); }
          await P.pause(60);
        }
        if (thinking) Coach.think(false);
        let endedAt = 0;
        for (let i = 0; i < pieces.length; i++) {
          const clip = await clips[i];
          if (my !== this.seq) break;
          /* The stop is counted from the moment the last piece ended, so time spent waiting for
             this piece to be made is part of the stop, not added on top of it. */
          if (i > 0) { const left = pieces[i].gap - (performance.now() - endedAt); if (left > 0) await P.pause(left); }
          if (my !== this.seq) break;
          if (this.lineCb && pieces[i].id) { try { this.lineCb({ line: i, id: pieces[i].id }); } catch (e) { /* display hook */ } }
          if (!(opt && opt.quiet)) { const cap = pieces[i].text || pieces[i].show; if (cap) Coach.show(cap); }
          if (pieces[i].follow && clip) this.pointAlong(pieces[i], clip, my);
          await this.play(clip, my);
          endedAt = performance.now();
        }
      } finally { if (my === this.seq) { Coach.talk(false); Coach.think(false); } }
    },
    /* How much longer to wait before starting, so that no piece arrives after its turn. Pieces
       still being made are made one after another, in order. */
    startWait: function (pieces, got, doneAt, t0) {
      const now = performance.now();
      let readyAt = now, need = -1, off = 0, prev = t0, first = true;
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        if (i > 0) off += p.gap || 0;
        let r = now;
        if (got[i] === undefined) {
          let mk = Est.make(p) * 1.1;
          /* the first one still being made may be partly done */
          if (first) { mk = Math.max(mk * 0.25, mk - (now - prev)); first = false; }
          readyAt += mk; r = readyAt;
        } else if (doneAt[i]) prev = Math.max(prev, doneAt[i]);
        need = Math.max(need, r - off - now);
        off += got[i] ? got[i].audio.length / got[i].rate * 1000 : got[i] === false ? 0 : Est.say(p);
      }
      return need;
    },
    /* Reading with a finger under the words: while a sentence plays, its words are pointed to one
       after another. The voice model does not say when each word starts, so the time is shared
       out by how many sounds each word has (a comma takes a little extra). line.follow(n) is
       called with the word's place in the line. */
    pointAlong: function (piece, clip, my) {
      const self = this, dur = clip.audio.length / clip.rate * 1000;
      /* Recorded sounds blended into a word: the exact moment each sound starts is known. */
      if (piece.starts) {
        piece.starts.forEach(function (at, i) { setTimeout(function () { if (my === self.seq) { try { piece.follow(piece.base + i); } catch (e) { /* display hook */ } } }, at); });
        return;
      }
      const w = piece.weights ? piece.weights : piece.toks.map(function (t) {
        const letters = K.clean(t), pr = letters ? K.lookup(letters) : null;
        return (pr ? pr[0].ph.length : Math.max(1, Math.round(letters.length * 0.8))) + 0.6 + (/[,;:]$/.test(t) ? 2.2 : 0);
      });
      const total = w.reduce(function (a, b) { return a + b; }, 0) || 1;
      let acc = 0;
      w.forEach(function (t, i) {
        const at = 30 + Math.max(0, dur - 110) * acc / total;
        acc += w[i];
        setTimeout(function () { if (my === self.seq) { try { piece.follow(piece.base + i); } catch (e) { /* display hook */ } } }, at);
      });
    },
    /* One word, said inside a sentence and a little slower: short words like "an" come out clearly. */
    word: function (w, opt) { return this.say([{ text: "This word is " + w + ".", speed: this.pace().rate * 0.96 }], opt || { quiet: true }); },
    /* The exact sounds of a word, as the voice should say them. */
    ipaOf: function (word) {
      const prons = K.lookup(word);
      return prons ? K.wordVoice(K.voicePron(word, prons[0])) : null;
    },
    /* One short piece of exact sounds (a beat of a word, half of a compound word). onStart is
       called as it starts to play. */
    bit: function (ipa, text, onStart, gap) {
      return { ipa: ipa, text: text || "", short: true, weights: [1], follow: onStart || null, gap: gap != null ? gap : 450, speed: this.pace().rate };
    },
    /* A word said one syllable at a time ("rab", "bit"): one piece per syllable, so the stop
       between them is exact and a clap can land on each. A syllable never ends on a short vowel:
       the next consonant closes it, the way a teacher claps a word (rab-bit, lem-mon). Each is
       said as a whole little word, so its vowel is clear. onPart(i) is called as part i starts.
       Returns null when the word's sounds are not known or do not match the written parts. */
    sylLines: function (word, chunks, onPart, gap) {
      const prons = K.lookup(word);
      if (!prons) return null;
      let syl = K.syllables(K.voicePron(word, prons[0]));
      if (chunks && chunks.length !== syl.length) return null;
      syl = syl.map(function (s2, i) {
        const next = syl[i + 1], last = s2.ph[s2.ph.length - 1];
        if (!next || !K.isVowel(last) || K.isVowel(next.ph[0])) return s2;
        const close = chunks ? /[^aeiouy]$/i.test(chunks[i]) : "@EIUA".indexOf(last) >= 0 || (last === "x" && s2.stress);
        return close ? { ph: s2.ph + next.ph[0], stress: s2.stress } : s2;
      });
      const self = this;
      return syl.map(function (s2, i) {
        /* A beat that ends in "uh" (the ba and na of banana): after b, p, t, d, k, g or r the voice
           says it best as a full "uh"; after other sounds (n, s, m, l) as a light one. Measured. */
        const n = s2.ph.length, light = n >= 2 && s2.ph[n - 1] === "x" && "bptdkgr".indexOf(s2.ph[n - 2]) < 0;
        return self.bit(K.toVoice(s2.ph, !light), chunks ? chunks[i] : K.spell(s2.ph), onPart ? function () { onPart(i); } : null, gap);
      });
    },
    /* Raw audio for the self-test. */
    synth: function (ipa) { const my = this.seq; return this.make({ ipa: ipa, speed: 1 }, my); },
  });
  function browserSay(pieces, my) {
    return new Promise(function (res) {
      const ss = window.speechSynthesis;
      if (!ss || typeof window.SpeechSynthesisUtterance === "undefined") return setTimeout(res, 600);
      let done = false;
      const finish = function () { if (!done) { done = true; Voice.sysTalking = false; Voice.hushOff(); res(); } };
      try {
        ss.cancel();
        Voice.sysTalking = true; Voice.hushOn();
        let i = 0;
        const next = function () {
          if (my !== Voice.seq || i >= pieces.length) return finish();
          const p = pieces[i];
          if (!p.text) { i++; return next(); }
          const u = new window.SpeechSynthesisUtterance(p.text);
          u.lang = "en-US"; u.rate = Math.max(0.5, Math.min(1.2, p.speed * 0.95));
          if (Voice.lineCb && p.id) Voice.lineCb({ line: i, id: p.id });
          i++;
          const wait = (pieces[i] && pieces[i].gap) || 0;
          u.onend = function () { setTimeout(next, wait); }; u.onerror = finish;
          ss.speak(u);
        };
        next();
        setTimeout(finish, 8000 + 120 * pieces.reduce(function (a, p) { return a + (p.text || "").length; }, 0));
      } catch (e) { finish(); }
    });
  }

  /* ---------- Listening ----------
     The microphone's sound goes through three steps, all on this device:
     1. Find the stretches where someone is talking (and skip the silence in between).
     2. Run the listening model on each stretch: it reports the sounds it heard.
     3. Line those sounds up with the words the reader was meant to say and judge each word.
     The result is handed to the lessons as a string of words, like a transcript: a word read right
     appears as itself; a word read wrong appears the way it was said ("shaddy"); a skipped word does
     not appear. Nothing is ever corrected to the word the reader was meant to say. */
  const RATE = 16000, FR = 320;
  const Mic = (P.Mic = {
    finals: "", partial: "", state: "idle", reason: null, lastError: null, subs: [], free: false,
    mode: "read", words: [], ptr: 0, paused: false, hush: false, busy: 0, sounding: false, snd: { n: 0, of: 0, sounded: false, codes: "", loose: [], at: 0, tries: 0 }, heardAt: 0, voiceAt: 0, details: {}, times: {}, log: [],
    ok: function () { return !!S.caps.mic && !S.flags.micOff && S.models.ears !== "failed" && !(S.reader && S.reader.noMic); },
    text: function () { return (this.finals + " " + this.partial).trim(); },
    on: function (fn) { const subs = this.subs; subs.push(fn); return function () { const i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; },
    emit: function (kind) { this.subs.slice().forEach(function (fn) { try { fn(kind); } catch (e) { console.error(e); } }); },
    /* What the reader is about to say: one word ("word") or a passage ("read"). */
    /* opt.sounding: the reader may say the word a sound at a time first. Mic.snd then follows how
       far they have got ({ n, of, sounded }) and "sound" is sent to listeners as it changes. */
    expect: function (words, mode, opt) {
      this.mode = mode || (words.length === 1 ? "word" : "read");
      this.words = words.map(function (w) { return { text: String(w), prons: K.lookup(w) }; });
      this.ptr = 0; this.carry = null;
      this.sounding = !!(opt && opt.sounding);
      this.snd = { n: 0, of: 0, sounded: false, codes: "", loose: [], at: 0, tries: 0 };
      const unknown = this.words.filter(function (w) { return !w.prons && K.clean(w.text); }).map(function (w) { return K.clean(w.text); });
      if (unknown.length) Ears.g2p(unknown).then(function (map) {
        Mic.words.forEach(function (w) { const ipa = map[K.clean(w.text)]; if (!w.prons && ipa) { const codes = K.fromIPA(ipa); if (codes.replace(/[',]/g, "")) { K.addPron(K.clean(w.text), [codes]); w.prons = K.lookup(w.text); } } });
      });
    },
    /* Must be called from a tap. Resolves true once the microphone is on. */
    start: function (keep) {
      if (!keep) { this.finals = ""; this.details = {}; this.times = {}; this.ptr = 0; this.carry = null; }
      this.partial = ""; this.lastError = null; this.paused = false;
      Voice.stop();
      const self = this;
      Sfx.wake();
      if (S.models.ears === "idle") Ears.load();
      return Capture.open().then(function () {
        self.state = "listening"; self.reason = null; self.emit("state");
        return true;
      }, function (e) {
        self.lastError = (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) ? "not_granted" : "upstream_error";
        if (self.lastError === "not_granted") { S.flags.micOff = true; changed(); }
        return false;
      });
    },
    /* Stop, finish judging everything already heard, then report idle. */
    stop: function () {
      const self = this;
      if (this.state === "idle") return Promise.resolve();
      this.state = "finishing";
      Capture.close();
      VAD.flush(true);
      return Ears.drain().then(function () {
        self.state = "idle"; self.reason = "stopped"; self.emit("state");
      });
    },
    pause: function () { this.paused = true; VAD.flush(false); this.emit("paused"); },
    resume: function () { this.paused = false; VAD.reset(); this.emit("paused"); },
    show: function (token) { return token; },
    /* Readers 4 and under. Listening models are trained on grown-ups' speech and cannot tell what
       a 3- or 4-year-old said, so Pip does not judge their words sound by sound: a voice counts as
       a try, and Pip says the word back to them. */
    little: function () { const r = S.reader; return !!r && (r.age || 7) <= 4; },
    /* A word was judged. */
    put: function (token, info) {
      if (!token) return;
      this.finals += " " + token;
      if (info) this.details[info.word] = info;
      if (info && info.index != null && info.at != null && this.times[info.index] == null) this.times[info.index] = info.at;
      this.log.push({ t: Date.now(), token: token, info: info || null });
      if (this.log.length > 200) this.log.shift();
      this.emit("text");
    },
  });

  /* Microphone capture, turned into 16 kHz audio. */
  const Capture = {
    stream: null, node: null, src: null,
    open: async function () {
      if (this.stream) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no microphone");
      const ctx = Sfx.wake();
      if (!ctx) throw new Error("no audio");
      /* The browser's noise filter can also turn down a child's high voice; a grown-up can switch
         it off in Grown-ups > Tune Pip > Microphone check. */
      const filter = S.settings.micFilter !== false;
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: filter, autoGainControl: true } });
      this.src = ctx.createMediaStreamSource(this.stream);
      const ratio = ctx.sampleRate / RATE;
      let acc = 0, accN = 0, pos = 0;
      const out = [];
      const feed = function (data) {
        /* Average down to 16 kHz: simple, and plenty for speech. */
        for (let i = 0; i < data.length; i++) {
          acc += data[i]; accN++; pos += 1;
          if (pos >= ratio) { out.push(acc / accN); acc = 0; accN = 0; pos -= ratio; }
        }
        while (out.length >= FR) VAD.frame(Float32Array.from(out.splice(0, FR)));
      };
      VAD.reset();
      if (ctx.audioWorklet && window.AudioWorkletNode) {
        const code = "class T extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor('st-tap',T);";
        const url = URL.createObjectURL(new Blob([code], { type: "application/javascript" }));
        if (!Capture.loaded) { await ctx.audioWorklet.addModule(url); Capture.loaded = true; }
        this.node = new AudioWorkletNode(ctx, "st-tap");
        this.node.port.onmessage = function (e) { if (!Mic.paused && !Mic.hush) feed(e.data); };
        this.src.connect(this.node);
      } else {
        this.node = ctx.createScriptProcessor(2048, 1, 1);
        this.node.onaudioprocess = function (e) { if (!Mic.paused && !Mic.hush) feed(e.inputBuffer.getChannelData(0)); };
        this.src.connect(this.node); this.node.connect(ctx.destination);
      }
      this.stream.getAudioTracks().forEach(function (t) {
        t.onended = function () { if (Mic.state === "listening") { Capture.close(); VAD.flush(true); Ears.drain().then(function () { Mic.state = "idle"; Mic.reason = "ended"; Mic.emit("state"); }); } };
      });
    },
    close: function () {
      try { if (this.node) { this.node.disconnect(); if (this.node.port) this.node.port.onmessage = null; } } catch (e) { /* ignore */ }
      try { if (this.src) this.src.disconnect(); } catch (e) { /* ignore */ }
      if (this.stream) this.stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
      this.stream = null; this.node = null; this.src = null;
    },
  };

  /* Finding the stretches of speech. */
  const VAD = (P.VAD = {
    noise: -60, on: false, count: 0, quiet: 0, seg: [], pre: [], level: 0, segs: 0, heardSegs: 0,
    reset: function () { this.on = false; this.count = 0; this.quiet = 0; this.seg = []; this.pre = []; },
    endFrames: function () {
      const r = S.reader, lvl = r ? C.levels[r.level] : null;
      const slow = !lvl || lvl.kind === "pre" || (lvl.kind === "unit" && lvl.unit < 8);
      return Mic.mode === "word" ? 30 : slow ? 33 : 22;        /* 20 ms frames: 600 / 660 / 440 ms of quiet ends a stretch */
    },
    frame: function (f) {
      let e = 0;
      for (let i = 0; i < f.length; i++) e += f[i] * f[i];
      const db = 10 * Math.log10(e / f.length + 1e-12);
      this.level = db;
      if (!this.on) {
        if (db < this.noise + 6) this.noise = this.noise * 0.96 + db * 0.04;
        this.noise = Math.max(-80, Math.min(-35, this.noise));
      }
      /* Young children often read quietly, from further away, in a higher voice: listen for them a
         little more keenly (the listening model still decides whether it was speech). */
      const r = S.reader, kid = !r || (r.age || 9) <= 8;
      const loud = db > Math.max(this.noise + (kid ? 8 : 11), kid ? -62 : -55);
      if (!this.on) {
        this.pre.push(f); if (this.pre.length > 12) this.pre.shift();
        this.count = loud ? this.count + 1 : 0;
        if (this.count >= 3) { this.on = true; this.seg = this.pre.slice(); this.t0 = performance.now() - this.seg.length * 20; this.pre = []; this.quiet = 0; this.voiced = this.count; }
        return;
      }
      this.seg.push(f);
      if (loud) { this.quiet = 0; this.voiced++; } else this.quiet++;
      if (this.quiet >= this.endFrames()) this.close(false);
      else if (this.seg.length >= 400) this.close(false);            /* 8 seconds without a pause */
    },
    close: function (final) {
      const frames = this.seg.slice(0, Math.max(0, this.seg.length - Math.max(0, this.quiet - 8)));
      const voiced = this.voiced || 0;
      this.on = false; this.seg = []; this.quiet = 0; this.count = 0; this.pre = []; this.voiced = 0;
      if (voiced < 6 || frames.length < 10) { if (final) Ears.push(null, true); return; }      /* a click or a bump, not speech */
      this.segs++;
      if (voiced >= 12) { Mic.voiceAt = Date.now(); Mic.emit("voice"); }           /* a quarter second of voice */
      const audio = new Float32Array(frames.length * FR);
      frames.forEach(function (fr, i) { audio.set(fr, i * FR); });
      Ears.push(audio, final, this.t0);
    },
    flush: function (final) { if (this.on) this.close(final); else if (final) Ears.push(null, true); },
  });

  /* The listening model and the judging. */
  const Ears = (P.Ears = {
    worker: null, queue: [], running: false, waiters: [], g2pWait: {}, id: 0, idle: [],
    init: function () {
      if (this.worker || typeof Worker === "undefined") return;
      try { this.worker = new Worker("ears-worker.js" + VER, { type: "module" }); }
      catch (e) { S.models.ears = "failed"; S.models.earsErr = "This browser cannot run the listening model."; changed(); return; }
      this.worker.onmessage = function (e) {
        const m = e.data || {};
        if (m.type === "progress") { S.models.earsP = m.total ? m.loaded / m.total : 0; modelsMoved(); }
        else if (m.type === "ready") { S.models.ears = "ready"; S.models.earsP = 1; S.models.rtf = m.rtf; S.models.threads = m.threads; S.models.isolated = m.isolated; modelsMoved(true); }
        else if (m.type === "error") { S.models.ears = "failed"; S.models.earsErr = m.message; changed(); }
        else if (m.type === "result") { const w = Ears.waiters[m.id]; if (w) { delete Ears.waiters[m.id]; w(m); } }
        else if (m.type === "g2p") { const w = Ears.g2pWait[m.id]; if (w) { delete Ears.g2pWait[m.id]; w(m.ipa || {}); } }
      };
      this.worker.onerror = function (e) { S.models.ears = "failed"; S.models.earsErr = String(e && e.message || "worker error"); changed(); };
    },
    load: function () { this.init(); if (this.worker && S.models.ears !== "ready") { if (S.models.ears !== "loading") { S.models.ears = "loading"; changed(); } this.worker.postMessage({ type: "load" }); } },
    g2p: function (words) {
      this.init();
      if (!this.worker) return Promise.resolve({});
      const id = ++this.id, self = this;
      return new Promise(function (res) { self.g2pWait[id] = res; self.worker.postMessage({ type: "g2p", id: id, words: words }); setTimeout(function () { if (self.g2pWait[id]) { delete self.g2pWait[id]; res({}); } }, 15000); });
    },
    run: function (audio) {
      this.init();
      const id = ++this.id, self = this;
      return new Promise(function (res) { self.waiters[id] = res; self.worker.postMessage({ type: "run", id: id, audio: audio }); });
    },
    /* The same speech, a little lower and slower: stretched by k (1.16 is about two and a half
       semitones lower). */
    lower: function (a, k) {
      const n = Math.floor(a.length * k), out = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = i / k, j = Math.floor(x), f = x - j; out[i] = (a[j] || 0) * (1 - f) + (a[j + 1] || a[j] || 0) * f; }
      return out;
    },
    push: function (audio, final, t0) {
      this.queue.push({ audio: audio, final: final, mode: Mic.mode, t0: t0 || performance.now() });
      Mic.busy = this.queue.length + (this.running ? 1 : 0);
      this.pump();
    },
    drain: function () {
      const self = this;
      if (!this.running && !this.queue.length) return Promise.resolve();
      return new Promise(function (res) { self.idle.push(res); });
    },
    pump: async function () {
      if (this.running) return;
      this.running = true;
      while (this.queue.length) {
        const job = this.queue.shift();
        Mic.busy = this.queue.length + 1;
        try { await this.handle(job); } catch (e) { console.error(e); }
      }
      this.running = false; Mic.busy = 0;
      const w = this.idle.splice(0); w.forEach(function (f) { f(); });
    },
    opt: function () {
      const r = S.reader, lvl = r ? C.levels[r.level] : null;
      /* A beginner reads word by word, sounding out as they go: nothing is skipped on their behalf. */
      const beginner = !!lvl && (lvl.kind === "pre" || (lvl.kind === "unit" && lvl.unit < 10));
      return { tau: K.STRICT[S.settings.strict] || K.STRICT.standard, young: S.settings.young !== false && (!r || (r.age || 9) <= 7), noSkip: beginner };
    },
    handle: async function (job) {
      let audio = job.audio, carryMs = 0, carryT0 = 0;
      if (Mic.carry && Mic.carryAt && Date.now() - Mic.carryAt > 9000) Mic.carry = null;      /* too long ago to be the same word */
      if (Mic.carry && audio) {
        const gap = new Float32Array(2400), joined = new Float32Array(Mic.carry.length + gap.length + audio.length);
        joined.set(Mic.carry, 0); joined.set(gap, Mic.carry.length); joined.set(audio, Mic.carry.length + gap.length);
        carryMs = Mic.carry.length / 16; carryT0 = Mic.carryT0;
        audio = joined; Mic.carry = null;
      } else if (Mic.carry && job.final) { audio = Mic.carry; job.t0 = Mic.carryT0; Mic.carry = null; }
      if (!audio) return;
      if (Mic.mode === "word" && Mic.little() && Mic.words.length) {
        if (audio.length >= 4000) { const w = K.clean(Mic.words[0].text); VAD.heardSegs++; Mic.heardAt = Date.now(); Mic.put(w, { word: w, ok: true, effort: true, index: 0 }); }
        return;
      }
      /* When, on the page's clock, a frame of this audio was said: used to measure stops at periods. */
      let warp = 1;
      const orig = audio;
      const timeOf = function (f) { const ms = f * 20 / warp; return carryMs && ms < carryMs ? carryT0 + ms : job.t0 + ms - (carryMs ? carryMs + 150 : 0); };
      const m = await this.run(audio);
      if (!m || m.error || !m.logits) return;
      let Sx = K.prepare(m.logits, m.T, m.V, MAP), heard = K.greedy(Sx);
      if (S.models.rtf == null || m.seconds > 0.6) S.models.rtf = m.ms / 1000 / Math.max(0.3, m.seconds);
      const opt = this.opt();
      /* The listening model learned from grown-ups' voices. A young child's voice is higher all
         through (a shorter throat), so when it hears too little, it listens again with the voice
         lowered a little (the audio played slower), as if a grown-up had said it. */
      if (opt.young && audio.length > 4800 && heard.length < 2) {
        const low = Ears.lower(audio, 1.16), m2 = await this.run(low);
        if (m2 && m2.logits) {
          const Sx2 = K.prepare(m2.logits, m2.T, m2.V, MAP), heard2 = K.greedy(Sx2);
          if (heard2.length > heard.length) { Sx = Sx2; heard = heard2; warp = 1.16; Mic.lowered = (Mic.lowered || 0) + 1; }
        }
      }
      if (!heard.length) return;
      VAD.heardSegs++;
      Mic.heardAt = Date.now();
      if (job.mode === "word") {
        const w = Mic.words[0];
        if (!w) return;
        if (!w.prons) { Mic.put(w.text, { word: K.clean(w.text), ok: true, why: "unknown word" }); return; }
        const judgeSpan = function (hs) {
          const t0 = Math.max(0, hs[0].f0 - 3), t1 = Math.min(Sx.T - 1, hs[hs.length - 1].f1 + 3);
          return K.judge(Sx, t0, t1, w.prons, hs, Object.assign({ alone: true }, opt));
        };
        if (!Mic.sounding) {
          let j = judgeSpan(heard);
          /* A young child's word that was not matched gets a second listen with the voice lowered. */
          if (!j.ok && opt.young && warp === 1 && audio.length > 4800) {
            const m2 = await this.run(Ears.lower(audio, 1.16));
            if (m2 && m2.logits) {
              const Sx2 = K.prepare(m2.logits, m2.T, m2.V, MAP), h2 = K.greedy(Sx2);
              if (h2.length) {
                const j2 = K.judge(Sx2, Math.max(0, h2[0].f0 - 3), Math.min(Sx2.T - 1, h2[h2.length - 1].f1 + 3), w.prons, h2, Object.assign({ alone: true }, opt));
                if (j2.ok) { j = j2; Mic.lowered = (Mic.lowered || 0) + 1; }
              }
            }
          }
          Mic.put(j.ok ? w.text : heardToken(j, w), { word: K.clean(w.text), ok: j.ok, heard: K.spell(j.heard), diffs: j.diffs, gap: j.gap, why: j.why });
          return;
        }
        /* The reader may be sounding the word out. What was said is split where they stopped; the
           last run of sounds said together is the try at the whole word. */
        const J = Mic.snd, prons = w.prons.some(function (p) { return p.st.length; }) ? w.prons.filter(function (p) { return p.st.length; }) : w.prons;
        const len = prons[0].ph.length, groups = K.groups(heard, 12), last = groups[groups.length - 1];
        if (Date.now() - J.at > 12000) { J.codes = ""; J.loose = []; J.n = 0; }       /* a long silence: start again */
        J.at = Date.now();
        if (last.length >= Math.min(2, len)) {
          const j = judgeSpan(last);
          if (j.ok) {
            J.n = J.of = len; J.sounded = true; J.codes = ""; J.loose = [];
            Mic.put(w.text, { word: K.clean(w.text), ok: true, heard: K.spell(j.heard), diffs: [], gap: j.gap, why: j.why, soundedFirst: groups.length > 1 });
            Mic.emit("sound");
            return;
          }
        }
        groups.forEach(function (g) { g.forEach(function (h) { J.codes += h.c; J.loose.push(g.length === 1); }); });
        if (J.codes.length > 40) { J.codes = J.codes.slice(-40); J.loose = J.loose.slice(-40); }
        const sd = K.sounding(prons, J.codes, J.loose);
        if (sd.n > 0) {
          J.n = sd.n; J.of = sd.of;
          if (sd.done) { J.sounded = true; J.codes = ""; J.loose = []; }             /* every sound said, one at a time */
          Mic.emit("sound");
          return;
        }
        /* Not the start of the word. Sounds said together are a try at the word, and it was wrong. */
        if (last.length >= Math.max(2, len - 1)) {
          const j = judgeSpan(last);
          J.codes = ""; J.loose = []; J.n = 0; J.tries++;
          Mic.put(heardToken(j, w), { word: K.clean(w.text), ok: false, heard: K.spell(j.heard), diffs: j.diffs, gap: j.gap, why: j.why });
        }
        Mic.emit("sound");
        return;
      }
      /* Reading: line the sounds up with a window of the text around where the reader is. */
      const lo = Math.max(0, Mic.ptr - 4), hi = Math.min(Mic.words.length, Mic.ptr + 16);
      const win = Mic.words.slice(lo, hi).map(function (w) { return w.prons ? w : { text: w.text, prons: [K.parse(K.clean(w.text).replace(/[^a-z]/g, "").split("").map(function (ch) { return "aeiou".indexOf(ch) >= 0 ? "x" : "t"; }).join(""))] }; });
      const L = K.lineUp(win, Mic.ptr - lo, heard, opt);
      for (let n = 0; n < L.items.length; n++) {
        const it = L.items[n], k = lo + it.w, w = Mic.words[k];
        if (!it.complete && !job.final) {
          /* The speech stopped in the middle of this word: hold on to its sound and finish it with the next stretch. */
          const from = Math.max(0, Math.floor((it.heard[0].f0 - 3) * FR / warp));
          Mic.carry = orig.slice(from); Mic.carryT0 = timeOf(Math.max(0, it.heard[0].f0 - 3)); Mic.carryAt = Date.now();
          Mic.emit("sound");
          break;
        }
        const t0 = Math.max(0, it.heard[0].f0 - 2), t1 = Math.min(Sx.T - 1, it.heard[it.heard.length - 1].f1 + 2);
        if (!w.prons) { Mic.put(w.text, { word: K.clean(w.text), ok: true, why: "unknown word" }); Mic.ptr = Math.max(Mic.ptr, k + 1); continue; }
        const j = K.judge(Sx, t0, t1, w.prons, it.heard, opt);
        const soft = K.clean(w.text).length === 1;            /* "I" and "a" are too short to judge fairly */
        const good = j.ok || soft;
        Mic.put(good ? w.text : heardToken(j, w), { word: K.clean(w.text), ok: good, heard: K.spell(j.heard), diffs: j.diffs, gap: j.gap, why: j.why, index: k, at: timeOf(it.heard[0].f0) });
        Mic.ptr = Math.max(Mic.ptr, k + 1);
      }
    },
  });
  /* What to put in the transcript for a word read wrong: the way it was said, never the word itself. */
  function heardToken(j, w) {
    const target = E.tokens(w.text)[0];
    let s = K.spell(j.heard);
    if (!s || E.tokens(s)[0] === target) {
      const d = j.diffs && j.diffs[0];
      if (d && d.i >= 0 && j.pron) { const ph = j.pron.ph.split(""); if (d.got) ph[d.i] = d.got; else ph.splice(d.i, 1); s = K.spell(ph.join("")); }
      if (!s || E.tokens(s)[0] === target) s = (s || "uh") + "h";
    }
    return s;
  }
  const VOCAB = { " ": 16, "[PAD]": 41, "[UNK]": 40, "aɪ": 5, "aʊ": 4, "b": 6, "d": 8, "eɪ": 13, "f": 14, "g": 15, "h": 17, "i": 19, "j": 38, "k": 21, "l": 22, "m": 23, "n": 24, "oʊ": 26, "p": 28, "s": 30, "t": 32, "u": 35, "v": 36, "w": 37, "z": 39, "|": 0, "æ": 2, "ð": 9, "ŋ": 25, "ɑ": 1, "ɔɪ": 27, "ə": 3, "ɛ": 11, "ɝ": 12, "ɪ": 18, "ɹ": 29, "ɾ": 10, "ʃ": 31, "ʊ": 34, "ʤ": 20, "ʧ": 7, "θ": 33 };
  const MAP = K.makeMap(VOCAB);

  /* Check the whole chain with Pip's own voice: say words right and wrong, and see whether the
     listening tells them apart. Used by the grown-up check and to tune how strict it is. */
  /* Speech from the voice model at the listening model's rate, with a little silence around it. */
  P.to16 = async function (clip) {
    const n = Math.ceil(clip.audio.length * RATE / clip.rate);
    try {
      const oc = new OfflineAudioContext(1, n, RATE), b = oc.createBuffer(1, clip.audio.length, clip.rate);
      b.getChannelData(0).set(clip.audio);
      const src = oc.createBufferSource();
      src.buffer = b; src.connect(oc.destination); src.start();
      const x = (await oc.startRendering()).getChannelData(0), a = new Float32Array(x.length + 6400);
      a.set(x, 3200);
      return a;
    } catch (e) {
      const a = new Float32Array(n + 6400);
      for (let k = 0; k < n; k++) a[k + 3200] = clip.audio[Math.floor(k * clip.rate / RATE)];
      return a;
    }
  };
  /* What the listening model hears in a recording, as its sound codes (for the sound studio). */
  P.hearCodes = async function (clip) {
    if (S.models.ears !== "ready") return null;
    try {
      const a = await P.to16(clip), m = await Ears.run(a);
      if (!m || !m.logits) return null;
      return K.greedy(K.prepare(m.logits, m.T, m.V, MAP)).map(function (q) { return q.c; }).join("");
    } catch (e) { return null; }
  };
  P.selfTest = async function (onStep) {
    const cases = [
      ["shady", "ʃˈeɪdi", true], ["shady", "ʃˈædi", false], ["jogger", "dʒˈɑːɡɚ", true], ["jogger", "dʒˈʌɡɚ", false],
      ["far", "fˈɑːɹ", true], ["far", "fˈɛɹ", false], ["Nadia", "nˈɑːdiə", true], ["Nadia", "nˈændi", false],
      ["an", "ˈæn", true], ["an", "ˈɪn", false], ["stopped", "stˈɑːpt", true], ["stopped", "stˈɑːmpt", false],
    ];
    const out = [];
    Voice.load(); Ears.load();
    for (let i = 0; i < 600 && (!Voice.ready() || S.models.ears !== "ready"); i++) {
      if (S.models.voice === "failed" || S.models.ears === "failed") break;
      await P.pause(500);
    }
    if (!Voice.ready() || S.models.ears !== "ready") return { error: "The voice or the listening is not ready.", cases: out };
    for (const c of cases) {
      const clip = await Voice.make({ ipa: c[1], speed: 0.95, short: true }, Voice.seq);
      if (!clip) { out.push({ word: c[0], said: c[1], expect: c[2], error: "no audio" }); continue; }
      /* 24 kHz to 16 kHz, with a little silence around it. */
      const a = await P.to16(clip);
      const m = await Ears.run(a);
      const Sx = K.prepare(m.logits, m.T, m.V, MAP), heard = K.greedy(Sx), prons = K.lookup(c[0]);
      const j = heard.length ? K.judge(Sx, Math.max(0, heard[0].f0 - 3), Math.min(Sx.T - 1, heard[heard.length - 1].f1 + 3), prons, heard, Object.assign({ alone: true }, Ears.opt())) : { ok: false, heard: "", gap: 0 };
      const row = { word: c[0], said: c[1], expect: c[2], ok: j.ok, pass: j.ok === c[2], heard: K.spell(j.heard), codes: j.heard, gap: Math.round(j.gap * 10) / 10, why: j.why, ms: Math.round(m.ms) };
      out.push(row);
      if (onStep) onStep(row, out.length, cases.length);
    }
    const passed = out.filter(function (r) { return r.pass; }).length;
    S.settings.selfTest = { at: Date.now(), passed: passed, of: cases.length };
    P.saveSettings();
    return { cases: out, passed: passed, of: cases.length, rtf: S.models.rtf, device: S.models.device, threads: S.models.threads, isolated: S.models.isolated };
  };

  /* ---------- New stories (Claude, with the grown-up's own key) ----------
     Off until a grown-up adds a Claude API key in Grown-ups. The key stays on this device and is
     sent only to Anthropic. Story requests carry the reader's age, interests and practice words,
     never their name. */
  const Gen = (P.Gen = {});
  Gen.ok = function () { return !!S.settings.apiKey && S.settings.fresh !== false && !S.flags.sampleOff && Date.now() > S.flags.sampleCool; };
  Gen.blocker = function () {
    if (!S.settings.apiKey) return "To turn on new stories and free read, add a Claude API key in Grown-ups.";
    if (S.settings.fresh === false) return "New stories are switched off in Grown-ups.";
    if (S.flags.sampleOff) return "The Claude API key was not accepted. Check it in Grown-ups.";
    if (Date.now() <= S.flags.sampleCool) return "Claude is busy or at its limit. New stories will be tried again in a few minutes.";
    return "";
  };
  function note(code) { S.flags.genLast = { code: code, at: Date.now() }; }
  Gen.json = async function (prompt, tier, force) {
    if (!force && !Gen.ok()) return null;
    if (!S.settings.apiKey) return null;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": S.settings.apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model: tier === "quick" ? "claude-haiku-5-5" : "claude-sonnet-5-5", max_tokens: 2400, messages: [{ role: "user", content: prompt + "\n\nReply with the JSON object only, no other text." }] }),
      });
      if (res.status === 401 || res.status === 403) { note("not_granted"); S.flags.sampleOff = true; changed(); return null; }
      if (res.status === 429 || res.status === 529) { note("rate_limited"); S.flags.sampleCool = Date.now() + 5 * 60000; changed(); return null; }
      if (!res.ok) { note("error"); return null; }
      const body = await res.json();
      const text = (body.content || []).map(function (c) { return c.text || ""; }).join("");
      const a = text.indexOf("{"), b = text.lastIndexOf("}");
      if (a < 0 || b < a) { note("bad_shape"); return null; }
      const j = JSON.parse(text.slice(a, b + 1));
      note("ok");
      return j;
    } catch (e) { note("error"); return null; }
  };
  function str(x, max) { return typeof x === "string" ? x.trim().slice(0, max) : ""; }
  function emo(x) { return typeof x === "string" && x.trim() && x.trim().length <= 8 ? x.trim() : ""; }
  function normQs(qs, max) {
    if (!Array.isArray(qs)) return [];
    return qs.filter(function (q) {
      return q && typeof q.q === "string" && Array.isArray(q.choices) && q.choices.length >= 3 && q.choices.length <= 4 &&
        q.choices.every(function (c) { return typeof c === "string" && c.trim(); }) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length;
    }).slice(0, max).map(function (q) { return { q: str(q.q, 200), c: q.choices.map(function (c) { return str(c, 120); }), a: q.answer, k: ["detail", "inference", "vocab", "main"].indexOf(q.kind) >= 0 ? q.kind : "" }; });
  }
  function topicFor(r) { const list = r.interests && r.interests.length ? r.interests : C.interests; return list[Math.floor(Math.random() * list.length)]; }
  function namesOf(j) { return Array.isArray(j.names) ? j.names.filter(function (n) { return typeof n === "string"; }).slice(0, 12).map(function (n) { return n.slice(0, 30); }) : []; }
  function sceneOf(j) { return C.scenes.indexOf(j.scene) >= 0 ? j.scene : ""; }
  function pointsOf(j) { return Array.isArray(j.points) ? j.points.filter(function (p) { return typeof p === "string" && p.trim(); }).slice(0, 4).map(function (p) { return str(p, 140); }) : []; }
  const SAFE = "Keep it gentle and suitable for a young child: nothing scary, sad, violent or mature. No brand names and no real people.";
  const SCENE = 'Also pick the "scene" that best fits where the story happens, one of: ' + C.scenes.join(", ") + ".";
  Gen.story = async function (r, opt) {
    opt = opt || {};
    const lvl = C.levels[r.level];
    if (lvl.kind === "pre") return null;
    const focus = E.focus(r), pat = focus && focus.type === "pattern" ? focus.pattern : null;
    const patWords = pat ? E.shuffle(C.units[E.patternUnit[pat]].words).slice(0, 8).map(E.plain) : [];
    const due = E.dueWords(r, 6).concat(Object.keys(r.words)).filter(function (w, i, a) { return a.indexOf(w) === i; }).slice(0, 6);
    const wish = opt.wish ? "The reader asked for this story: a " + opt.wish.kind + " story about " + opt.wish.hero + " " + opt.wish.place + "." : "";
    if (lvl.kind === "unit") {
      const ui = lvl.unit, u = C.units[ui], strict = ui < 8, allowed = E.allowed(ui);
      const fresh = [];
      for (let k = 0; k < 6; k++) fresh.push(E.plain(u.words[(r.unit.ptrW + k) % u.words.length]));
      const practice = fresh.concat(due, patWords).filter(function (w) { return !strict || allowed.has(w); });
      const prompt = [
        "You are writing a tiny story for a child who is learning to read. Reply with only JSON.",
        "The reader is about " + r.age + " years old.",
        "Write " + (ui < 4 ? "4" : ui < 8 ? "5" : "6 to 8") + " sentences. Each sentence has at most " + (ui < 4 ? 6 : ui < 8 ? 9 : 12) + " words.",
        strict
          ? "STRICT RULE: use ONLY words from the word list below. You may add s to the end of a listed word and you may capitalise. Do not use any other word at all, not even a name that is missing from the list.\nWORD LIST: " + Array.from(allowed).join(" ")
          : "Use short, common words that a beginning reader can sound out. The reader has learned these spelling patterns: " + C.units.slice(0, ui + 1).map(function (x) { return x.sub; }).join(", ") + ". Avoid harder patterns, apart from very common words.",
        "Use as many of these practice words as fit naturally: " + practice.join(", ") + ".",
        pat && !strict ? "The reader needs extra practice with " + E.patternName[pat] + ", so use several words with that pattern." : "",
        wish ? wish + (strict ? " Follow it only as far as the word list allows." : "") : "The story must make sense from start to finish and be a little bit funny. Story idea: " + topicFor(r) + (strict ? " (only if the word list allows it; otherwise any simple idea)." : "."),
        SAFE, SCENE,
        'JSON shape: {"title": "2 to 4 words", "scene": "meadow", "pages": ["one sentence", "one sentence"], "emoji": ["one emoji per sentence"], "names": ["any names used"], "points": ["3 short key points of the story"], "questions": [{"q": "question", "choices": ["a", "b", "c"], "answer": 0, "kind": "detail"}]}',
        'Write exactly 2 questions with 3 choices each. Put the right answer at a random position and set "answer" to its index.',
      ].filter(Boolean).join("\n");
      const j = await Gen.json(prompt, opt.tier || "default");
      if (!j || !Array.isArray(j.pages)) return null;
      const pages = j.pages.filter(function (p) { return typeof p === "string" && p.trim(); }).map(function (p) { return p.trim().slice(0, 220); }).slice(0, 10);
      if (pages.length < 3) { note("too_short"); return null; }
      if (strict && !E.decodable(pages.join(" "), ui).ok) { note("off_word_list"); return null; }
      const em = Array.isArray(j.emoji) ? j.emoji : [];
      return { id: "gen" + Date.now(), gen: true, level: r.level, title: str(j.title, 60), scene: sceneOf(j), pages: pages.map(function (t, k) { return { t: t, e: emo(em[k]) }; }), questions: normQs(j.questions, 2), focus: [], names: namesOf(j), points: pointsOf(j), pattern: pat };
    }
    const g = lvl.grade, kind = opt.wish ? (opt.wish.kind === "true facts" ? "facts" : "story") : r.sessionCount % 2 ? "facts" : "story";
    const target = { 3: 120, 4: 150, 5: 170, 6: 190, 7: 210, 8: 230 }[g];
    const comp = focus && focus.type === "comp" ? focus.kind : null;
    const prompt = [
      "You are writing an original reading passage for a one-to-one reading lesson. Reply with only JSON.",
      "The reader reads at a grade " + g + " level and is about " + r.age + " years old. Pitch it at that level, with four or five words that stretch them a little.",
      "Type: " + (kind === "facts" ? "nonfiction. Use only well-established facts and leave out any figure you are not sure of." : "fiction with a clear problem and a satisfying ending.") + (wish ? " " + wish : " Topic idea: " + topicFor(r) + "."),
      "Length: about " + target + " words in 3 or 4 paragraphs. Vocabulary and sentence length should suit grade " + g + ".",
      "Write every number as a word, never as digits. Use first names that are common and easy to say.",
      due.length ? "Work these words in naturally, because the reader is practicing them: " + due.join(", ") + "." : "",
      pat ? "The reader needs practice with " + E.patternName[pat] + ". Use at least eight different words with that pattern, such as: " + patWords.join(", ") + "." : "",
      SAFE, SCENE,
      'JSON shape: {"title": "...", "scene": "meadow", "paragraphs": ["..."], "names": ["every proper name used"], "points": ["3 short key points a child could use to retell it"], "hard": [{"word": "a challenging word from the passage", "syllables": "chal·leng·ing", "meaning": "short child-friendly meaning"}], "questions": [{"q": "...", "choices": ["...", "...", "...", "..."], "answer": 0, "kind": "detail"}]}',
      'Give exactly 4 "hard" words and exactly 4 questions: one "detail", one "inference", one "vocab" about a word in the passage, and one "main" about the main idea or theme.' + (comp ? ' Make the questions fair but careful for the "' + comp + '" kind, since the reader is working on it.' : ""),
    ].filter(Boolean).join("\n");
    const j = await Gen.json(prompt, opt.tier || "default");
    if (!j || !Array.isArray(j.paragraphs)) return null;
    const paras = j.paragraphs.filter(function (p) { return typeof p === "string" && p.trim(); }).map(function (p) { return p.trim().slice(0, 1500); }).slice(0, 6);
    const n = paras.join(" ").split(/\s+/).length;
    if (!paras.length || n < 60 || n > 420) { note("bad_length"); return null; }
    const text = paras.join(" ").toLowerCase();
    const hard = (Array.isArray(j.hard) ? j.hard : []).filter(function (x) { return x && typeof x.word === "string" && typeof x.meaning === "string" && text.indexOf(x.word.toLowerCase()) >= 0; }).slice(0, 4)
      .map(function (x) {
        const w = x.word.toLowerCase().replace(/[^a-z'-]/g, "");
        const syl = typeof x.syllables === "string" && x.syllables.replace(/[·.\-\s]/g, "").toLowerCase() === w ? x.syllables.toLowerCase().replace(/[.\-\s]/g, "·") : w;
        return [syl, str(x.meaning, 90)];
      });
    return { id: "gen" + Date.now(), gen: true, level: r.level, kind: kind, title: str(j.title, 80), scene: sceneOf(j), emoji: "", pages: paras.map(function (t) { return { t: t }; }), questions: normQs(j.questions, 4), focus: hard, names: namesOf(j), points: pointsOf(j), pattern: pat };
  };
  Gen.fix = async function (r, words) {
    const lvl = C.levels[r.level];
    const strict = lvl.kind === "unit" && lvl.unit < 8;
    const allowed = strict ? new Set(Array.from(E.allowed(lvl.unit)).concat(words)) : null;
    const prompt = [
      "A child is learning to read and just had trouble with these words: " + words.join(", ") + ".",
      "Write 3 new short sentences for them to read aloud. Each sentence must use at least one of those words. Reply with only JSON.",
      lvl.kind === "grade" ? "Write at a grade " + lvl.grade + " reading level, 8 to 14 words per sentence."
        : strict ? "STRICT RULE: use ONLY words from this list (you may add s to a listed word, and capitalise). At most 8 words per sentence.\nWORD LIST: " + Array.from(allowed).join(" ")
          : "Use short, common words a beginning reader can sound out. At most 10 words per sentence.",
      SAFE,
      'JSON shape: {"sentences": ["...", "...", "..."]}',
    ].join("\n");
    const j = await Gen.json(prompt, "quick");
    if (!j || !Array.isArray(j.sentences)) return null;
    const out = j.sentences.filter(function (x) { return typeof x === "string" && x.trim(); }).map(function (x) { return x.trim().slice(0, 200); }).slice(0, 3);
    if (!out.length) return null;
    if (strict) {
      const bad = E.plainWords(out.join(" ")).some(function (w) { return !allowed.has(w) && !(w.slice(-1) === "s" && allowed.has(w.slice(0, -1))); });
      if (bad) return null;
    }
    return out;
  };
  Gen.retell = async function () { return null; };
  Gen.ping = async function () {
    S.flags.sampleOff = false;
    const j = await Gen.json('Reply with only this JSON: {"ok": true}', "quick", true);
    const ok = !!(j && j.ok);
    S.settings.freshOk = ok; P.saveSettings(); changed();
    return ok;
  };

  /* ---------- Start-up ---------- */
  P.init = function () {
    P.ready = (async function () {
      S.caps.mic = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && typeof Worker !== "undefined";
      S.caps.tts = typeof Worker !== "undefined";
      S.caps.sample = !!S.settings.apiKey;
      S.capsReady = true;
      /* Once the models have been downloaded, start loading them from the browser's store right away. */
      if (S.settings.setup) { Voice.load(); Ears.load(); }
      changed();
    })();
    return P.ready;
  };
  /* again: start over after a failed download. */
  P.downloadModels = function (again) {
    if (again) {
      if (S.models.voice === "failed" && Voice.worker) { Voice.worker.terminate(); Voice.worker = null; S.models.voice = "idle"; }
      if (S.models.ears === "failed" && Ears.worker) { Ears.worker.terminate(); Ears.worker = null; S.models.ears = "idle"; }
    }
    Voice.load(); Ears.load();
  };
})();
