/* Story Trail letter sounds: Pip's own sound for each letter, made on this device.
   A speech model says whole words well but cannot say a sound like "sss" or "mmm" on its own: it
   adds a vowel ("suh", "muh"). So each sound is cut out of a word Pip says well, where the sound
   is clearest, and then held for as long as a teacher would hold it:
     - sounds that can be held (s, f, th, sh, m, n, ng, l, r, v, z, and the short vowels) are taken
       from the steady middle of the sound and stretched smoothly, without changing its pitch;
     - quick sounds (b, d, g, p, t, k, j, ch, w, y, x, qu, h) are kept short and crisp, with as
       little "uh" after them as the word allows.
   Everything here works on plain arrays of samples, so it runs in the page or a worker. A sound a
   grown-up records in Grown-ups > Letter sounds is always used instead. */
(function () {
  "use strict";
  const LS = {};
  /* The word each sound comes from (written for the voice), where the sound sits in it, and the
     kind of sound. "end": the last sound of the word; "start": the first. */
  LS.SOURCES = {
    s: ["bˈʌs", "end", "hiss"], f: ["pˈʌf", "end", "hiss"], th: ["bˈæθ", "end", "hiss"], sh: ["fˈɪʃ", "end", "hiss"],
    m: ["hˈʌm", "end", "hum"], n: ["pˈæn", "end", "hum"], ng: ["ɹˈɪŋ", "end", "hum"],
    z: ["zˈɪp", "start", "buzz"], v: ["vˈæn", "start", "buzz"], l: ["lˈʌl", "start", "glide"], r: ["ɹˈɛd", "start", "glide"],
    a: ["hˈæt", "vowel", "vowel"], e: ["pˈɛt", "vowel", "vowel"], i: ["pˈɪt", "vowel", "vowel"], o: ["hˈɑːt", "vowel", "vowel"], u: ["hˈʌt", "vowel", "vowel"],
    p: ["pˈæt", "start", "puff"], t: ["tˈæp", "start", "puff"], k: ["kˈʌp", "start", "puff"], c: ["kˈʌp", "start", "puff"], h: ["hˈæt", "start", "puff"], ch: ["ʧˈɪp", "start", "puff"],
    b: ["bˈʌs", "start", "pop"], d: ["dˈʌɡ", "start", "pop"], g: ["ɡˈʌm", "start", "pop"], j: ["ʤˈʌɡ", "start", "pop"],
    w: ["wˈʌn", "start", "slide"], y: ["jˈʌm", "start", "slide"], q: ["kwˈɪt", "start", "slide"], x: ["bˈɑːks", "end", "ks"],
  };
  LS.LIST = "abcdefghijklmnopqrstuvwxyz".split("").concat(["sh", "ch", "th", "ng"]);
  /* Raised whenever the way sounds are made changes, so they are made again. */
  LS.VERSION = 2;
  /* The speed the source words are said at: a little slow, so each sound has a steady middle.
     Vowels come from words said slowly, so the vowel is long in Pip's own voice and needs no
     stretching (stretching a short vowel sounded layered and glitchy: version 1). */
  LS.SPEED = 0.85;
  LS.VOWEL_SPEED = 0.6;
  LS.speedOf = function (g) { const s = LS.SOURCES[g]; return s && s[2] === "vowel" ? LS.VOWEL_SPEED : LS.SPEED; };

  /* ---------- Measuring the word, 10 ms at a time ----------
     Two numbers per step tell the kinds of sound apart in Pip's voice (measured on its words):
     loudness, and how much of the sound is high-pitched hiss ("tilt": the energy of the change
     from one sample to the next over the energy itself). A hiss (s, sh, f, th, the puff after p,
     t, k) has tilt above about 0.25; a vowel 0.03 to 0.25; a hum or glide through the nose or
     with the tongue up (m, n, ng, l, r, w) below 0.03. */
  function frames(a, rate) {
    const hop = Math.round(rate / 100), win = Math.round(rate * 0.03), n = Math.max(0, Math.floor((a.length - win) / hop) + 1);
    const out = [];
    for (let f = 0; f < n; f++) {
      const s = f * hop;
      let e = 0, d = 0;
      for (let i = s; i < s + win; i++) { const x = a[i]; e += x * x; if (i > s) { const y = x - a[i - 1]; d += y * y; } }
      out.push({ db: 10 * Math.log10(e / win + 1e-10), tilt: d / (e + 1e-12) });
    }
    return out;
  }
  function classify(F) {
    const peak = Math.max.apply(null, F.map(function (f) { return f.db; }));
    return F.map(function (f) {
      if (f.tilt >= 0.25 && f.db > peak - 50) return "F";            /* hiss */
      if (f.tilt < 0.03 && f.db > peak - 40) return "N";             /* hum or glide */
      if (f.tilt >= 0.03 && f.db > peak - 26) return "V";            /* vowel */
      return ".";
    });
  }
  /* The longest stretch of one kind, optionally inside [from, to). */
  function longest(cls, kind, from, to) {
    from = from || 0; to = to == null ? cls.length : to;
    let bestA = -1, bestB = -1, a = -1;
    for (let i = from; i <= to; i++) {
      if (i < to && cls[i] === kind) { if (a < 0) a = i; }
      else if (a >= 0) { if (i - a > bestB - bestA) { bestA = a; bestB = i; } a = -1; }
    }
    return bestA < 0 ? null : [bestA, bestB];
  }
  function first(cls, kind, from, to) { for (let i = from; i < to; i++) if (cls[i] === kind) return i; return -1; }
  function runFrom(cls, kind, at) { let b = at; while (b < cls.length && cls[b] === kind) b++; return [at, b]; }

  /* ---------- Holding a sound longer ---------- */
  /* Waveform-similarity overlap-add: pieces of the steady part are laid end to end, each one
     placed where it lines up best with what came before, so a voice keeps its pitch and a hiss
     stays a hiss. */
  function stretch(seg, rate, target, noise) {
    /* Pieces of 30 to 40 ms; shorter when the steady part itself is short (a quick l or n). */
    const W = Math.max(2, Math.min(Math.round(rate * (noise ? 0.03 : 0.04)), Math.floor(seg.length / 3)) & ~1), H = W >> 1;
    if (seg.length < Math.round(rate * 0.02)) return seg;
    const n = Math.max(target, seg.length), out = new Float32Array(n + W), wsum = new Float32Array(n + W);
    const win = new Float32Array(W);
    for (let i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (W - 1));
    const tol = Math.max(1, Math.min(Math.round(rate * 0.012), Math.floor(W / 3)));
    let src = 0, step = (seg.length - W) / Math.max(1, (n - W) / H), seed = 7;
    for (let o = 0; o + W <= out.length - 1 && o < n; o += H) {
      let at = Math.round(src);
      if (o > 0) {
        if (noise) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; at = Math.min(seg.length - W, Math.max(0, at + (seed % (2 * tol)) - tol)); }
        else {
          /* line up with the tail of what has been written */
          let best = at, bv = -1e9;
          for (let k = Math.max(0, at - tol); k <= Math.min(seg.length - W, at + tol); k++) {
            let c = 0;
            for (let i = 0; i < H; i++) c += seg[k + i] * (out[o + i] / (wsum[o + i] || 1));
            if (c > bv) { bv = c; best = k; }
          }
          at = best;
        }
      }
      at = Math.min(seg.length - W, Math.max(0, at));
      for (let i = 0; i < W; i++) { out[o + i] += seg[at + i] * win[i]; wsum[o + i] += win[i]; }
      src += step;
    }
    const res = new Float32Array(n);
    for (let i = 0; i < n; i++) res[i] = out[i] / (wsum[i] > 0.1 ? wsum[i] : 1);
    return res;
  }
  function fade(a, rate, inMs, outMs) {
    const fi = Math.min(a.length >> 1, Math.round(rate * inMs / 1000)), fo = Math.min(a.length >> 1, Math.round(rate * outMs / 1000));
    for (let i = 0; i < fi; i++) a[i] *= Math.sin(Math.PI / 2 * i / fi);
    for (let i = 0; i < fo; i++) a[a.length - 1 - i] *= Math.sin(Math.PI / 2 * i / fo);
    return a;
  }
  function level(a, rms) {
    let s = 0, pk = 0;
    for (let i = 0; i < a.length; i++) { s += a[i] * a[i]; pk = Math.max(pk, Math.abs(a[i])); }
    const cur = Math.sqrt(s / Math.max(1, a.length)) || 1e-6;
    const g = Math.min(rms / cur, 0.92 / (pk || 1));
    for (let i = 0; i < a.length; i++) a[i] *= g;
    return a;
  }
  const ms = function (rate, x) { return Math.round(rate * x / 1000); };

  /* Cut the sound for grapheme g out of its word (a: samples of the word alone, already trimmed).
     Returns { audio, rate, info } or null when the word does not look as expected. */
  LS.extract = function (g, a, rate) {
    const src = LS.SOURCES[g];
    if (!src || !a || a.length < rate * 0.12) return null;
    const kind = src[2], hop = rate / 100;
    const F = frames(a, rate);
    if (F.length < 10) return null;
    const cls = classify(F), vow = longest(cls, "V");
    if (!vow || vow[1] - vow[0] < 6) return null;
    const info = { cls: cls.join(""), vowel: vow };
    const at = function (f) { return Math.max(0, Math.min(a.length, Math.round(f * hop))); };
    const hold = ms(rate, 460);
    let out = null, cut = null;
    if (kind === "hiss") {
      /* After the vowel: the hiss, from where it starts until it fades. */
      cut = longest(cls, "F", vow[1]);
      if (!cut || cut[1] - cut[0] < 8) return null;
      const seg = a.slice(at(cut[0]), at(cut[1]));
      out = fade(level(stretch(seg.slice(Math.round(seg.length * 0.1), Math.round(seg.length * 0.85)), rate, hold, true), 0.07), rate, 45, 110);
    } else if (kind === "hum") {
      /* After the vowel: the hum through the nose. */
      const s0 = first(cls, "N", vow[1], cls.length);
      if (s0 < 0) return null;
      cut = runFrom(cls, "N", s0);
      if (cut[1] - cut[0] < 6) return null;
      const seg = a.slice(at(cut[0]), at(cut[1]));
      out = fade(level(stretch(seg.slice(Math.round(seg.length * 0.08), Math.round(seg.length * 0.85)), rate, hold, false), 0.075), rate, 40, 120);
    } else if (kind === "glide") {
      /* Before the vowel: l or r, held with the tongue in place. */
      const s0 = first(cls, "N", 0, vow[0]);
      if (s0 < 0) return null;
      cut = [s0, vow[0]];
      if (cut[1] - cut[0] < 4) return null;
      const seg = a.slice(at(cut[0]), at(cut[1]));
      out = fade(level(stretch(seg.slice(Math.round(seg.length * 0.15), Math.round(seg.length * 0.9)), rate, hold, false), 0.07), rate, 40, 120);
    } else if (kind === "buzz") {
      /* Before the vowel: z or v, a voice and a hiss at the same time. Pip's word has the voice
         first (a low hum) and then the hiss, both short, so each is held on its own and the two
         are laid on top of each other. */
      const fz = longest(cls, "F", 0, vow[0]);
      if (!fz || fz[1] - fz[0] < 2) return null;
      const hiss = stretch(a.slice(at(fz[0]), at(fz[1])), rate, hold, true);
      let v0 = fz[0];
      while (v0 > 0 && cls[v0 - 1] !== ".") v0--;
      const voice = fz[0] - v0 >= 2 ? stretch(a.slice(at(v0), at(fz[0])), rate, hold, false) : null;
      level(hiss, 0.06);
      if (voice) { level(voice, 0.045); for (let i = 0; i < hiss.length && i < voice.length; i++) hiss[i] += voice[i]; }
      cut = [v0, fz[1]];
      out = fade(level(hiss, 0.07), rate, 40, 120);
    } else if (kind === "vowel") {
      /* The vowel just as Pip said it (slowly), without the edges where it turns into the
         consonants. Nothing is stretched or layered. */
      cut = vow;
      const seg = a.slice(at(vow[0] + (vow[1] - vow[0]) * 0.06), at(vow[0] + (vow[1] - vow[0]) * 0.94));
      out = fade(level(seg.slice(), 0.085), rate, 25, 80);
    } else if (kind === "puff") {
      /* From the start until the vowel: the puff of air, nothing after it. */
      cut = [0, vow[0]];
      if (vow[0] < 2) return null;
      const seg = a.slice(0, at(vow[0]) + ms(rate, 6));
      if (g === "h") out = fade(level(stretch(seg.slice(ms(rate, 10)), rate, ms(rate, 240), true), 0.05), rate, 30, 70);
      else if (g === "ch") out = fade(level(seg.slice(), 0.07), rate, 2, 45);
      else out = fade(level(seg.slice(), 0.07), rate, 2, 30);
    } else if (kind === "pop") {
      /* The burst and the first moment of voice, then a quick fade: "b", not "buh". */
      cut = [0, vow[0]];
      const seg = a.slice(0, at(vow[0]) + ms(rate, g === "j" ? 30 : 40));
      out = fade(level(seg.slice(), 0.07), rate, 2, g === "j" ? 25 : 28);
    } else if (kind === "slide") {
      /* w, y and qu glide into the vowel: the glide and a little of the vowel. */
      cut = [0, vow[0]];
      const seg = a.slice(0, at(vow[0]) + ms(rate, 50));
      out = fade(level(seg.slice(), 0.07), rate, 4, 40);
    } else if (kind === "ks") {
      /* After the vowel: the k and the s together. */
      const fr = longest(cls, "F", vow[1]);
      if (!fr) return null;
      cut = [vow[1], fr[1]];
      const seg = a.slice(at(cut[0]), at(cut[1]));
      out = fade(level(seg.slice(), 0.065), rate, 6, 70);
    }
    if (!out || out.length < ms(rate, 40)) return null;
    info.cut = cut;
    /* a little silence on each side keeps the start and end soft when sounds are joined */
    const padded = new Float32Array(out.length + ms(rate, 20));
    padded.set(out, ms(rate, 10));
    info.ms = Math.round(out.length / rate * 1000);
    return { audio: padded, rate: rate, info: info };
  };
  if (typeof window !== "undefined") (window.RR = window.RR || {}).lettersounds = LS;
  if (typeof module !== "undefined") module.exports = LS;
})();
