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
    z: ["bˈʌz", "end", "buzz"], v: ["vˈæn", "start", "buzz"], l: ["lˈɛɡ", "start", "glide"], r: ["ɹˈɛd", "start", "glide"],
    a: ["hˈæt", "vowel", "vowel"], e: ["pˈɛt", "vowel", "vowel"], i: ["pˈɪt", "vowel", "vowel"], o: ["hˈɑːt", "vowel", "vowel"], u: ["hˈʌt", "vowel", "vowel"],
    p: ["pˈæt", "start", "puff"], t: ["tˈæp", "start", "puff"], k: ["kˈʌp", "start", "puff"], c: ["kˈʌp", "start", "puff"], h: ["hˈæt", "start", "puff"], ch: ["ʧˈɪp", "start", "puff"],
    b: ["bˈʌs", "start", "pop"], d: ["dˈʌɡ", "start", "pop"], g: ["ɡˈʌm", "start", "pop"], j: ["ʤˈʌɡ", "start", "pop"],
    w: ["wˈʌn", "start", "slide"], y: ["jˈʌm", "start", "slide"], q: ["kwˈɪt", "start", "slide"], x: ["bˈɑːks", "end", "ks"],
  };
  LS.LIST = "abcdefghijklmnopqrstuvwxyz".split("").concat(["sh", "ch", "th", "ng"]);

  /* ---------- Measuring the word, 10 ms at a time ---------- */
  function frames(a, rate) {
    const hop = Math.round(rate / 100), win = Math.round(rate * 0.03), n = Math.max(0, Math.floor((a.length - win) / hop) + 1);
    const out = [];
    const lagMin = Math.round(rate / 420), lagMax = Math.round(rate / 85);
    for (let f = 0; f < n; f++) {
      const s = f * hop;
      let e = 0, d = 0, z = 0;
      for (let i = s; i < s + win; i++) { const x = a[i]; e += x * x; if (i > s) { const y = x - a[i - 1]; d += y * y; if ((x >= 0) !== (a[i - 1] >= 0)) z++; } }
      /* How regular the waveform is (1 = a clear voice, 0 = noise). */
      let best = 0;
      if (e > 1e-7) {
        for (let lag = lagMin; lag <= lagMax; lag += 2) {
          let c = 0, e1 = 0, e2 = 0;
          for (let i = s; i < s + win - lag; i++) { c += a[i] * a[i + lag]; e1 += a[i] * a[i]; e2 += a[i + lag] * a[i + lag]; }
          const r = c / Math.sqrt(e1 * e2 + 1e-12);
          if (r > best) best = r;
        }
      }
      out.push({ db: 10 * Math.log10(e / win + 1e-10), tilt: d / (e + 1e-12), zcr: z / win, voice: best });
    }
    return out;
  }
  function smooth(v, k) { return v.map(function (x, i) { let s = 0, n = 0; for (let j = Math.max(0, i - k); j <= Math.min(v.length - 1, i + k); j++) { s += v[j]; n++; } return s / n; }); }
  function voicedRun(F, peakDb) {
    /* The main voiced stretch: frames that are loud and regular. */
    const isV = F.map(function (f) { return f.voice > 0.6 && f.db > peakDb - 28 && f.zcr < 0.25; });
    let bestA = -1, bestB = -1, a = -1;
    for (let i = 0; i <= isV.length; i++) {
      if (i < isV.length && isV[i]) { if (a < 0) a = i; }
      else if (a >= 0) { if (i - a > bestB - bestA) { bestA = a; bestB = i; } a = -1; }
    }
    return bestA < 0 ? null : [bestA, bestB];   /* [first voiced frame, one past the last] */
  }

  /* ---------- Holding a sound longer ---------- */
  /* Waveform-similarity overlap-add: pieces of the steady part are laid end to end, each one
     placed where it lines up best with what came before, so a voice keeps its pitch and a hiss
     stays a hiss. */
  function stretch(seg, rate, target, noise) {
    const W = Math.round(rate * (noise ? 0.03 : 0.04)), H = W >> 1;
    if (seg.length < W * 2) return seg;
    const n = Math.max(target, seg.length), out = new Float32Array(n + W), wsum = new Float32Array(n + W);
    const win = new Float32Array(W);
    for (let i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (W - 1));
    const tol = Math.round(rate * 0.012);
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
    const where = src[1], kind = src[2], hop = rate / 100;
    const F = frames(a, rate);
    if (F.length < 10) return null;
    const peakDb = Math.max.apply(null, F.map(function (f) { return f.db; }));
    const run = voicedRun(F, peakDb);
    if (!run) return null;
    const dbS = smooth(F.map(function (f) { return f.db; }), 2);
    const info = { run: run, frames: F.length };
    let seg, out;
    const hold = ms(rate, 460), holdVowel = ms(rate, 420);
    if (kind === "hiss") {
      /* After the voice stops: the hiss, until it fades away. */
      let s0 = run[1];
      let s1 = F.length;
      while (s1 > s0 + 3 && dbS[s1 - 1] < peakDb - 45) s1--;
      if (s1 - s0 < 6) return null;
      seg = a.slice(Math.round(s0 * hop), Math.round(s1 * hop));
      const steady = seg.slice(Math.round(seg.length * 0.12), Math.round(seg.length * 0.8));
      out = stretch(steady, rate, hold, true);
      info.cut = [s0, s1];
      out = fade(level(out, 0.07), rate, 45, 110);
    } else if (kind === "hum" || (kind === "buzz" && where === "end")) {
      /* A held sound at the end of the word: from where the vowel gives way to it. For m, n, ng
         the voice gets quieter (the sound goes through the nose); for z the hiss comes in. */
      const r0 = run[0], r1 = run[1];
      let b = -1;
      if (kind === "hum") {
        /* the steepest fall in loudness inside the second half of the voiced stretch */
        let worst = 0;
        for (let i = Math.round(r0 + (r1 - r0) * 0.35); i < r1 - 4; i++) { const d = dbS[i + 2] - dbS[i - 1]; if (d < worst) { worst = d; b = i + 1; } }
        info.drop = worst;
        if (b < 0 || worst > -3) return null;
      } else {
        const tilt = smooth(F.map(function (f) { return f.tilt; }), 2);
        let best = 0;
        for (let i = Math.round(r0 + (r1 - r0) * 0.3); i < F.length - 4; i++) { const d = tilt[i + 2] - tilt[i - 1]; if (d > best) { best = d; b = i + 1; } }
        if (b < 0) return null;
      }
      let s1 = F.length;
      while (s1 > b + 3 && dbS[s1 - 1] < peakDb - 40) s1--;
      if (s1 - b < 6) return null;
      seg = a.slice(Math.round((b + 2) * hop), Math.round(s1 * hop));
      const steady = seg.slice(Math.round(seg.length * 0.1), Math.round(seg.length * 0.75));
      out = stretch(steady, rate, hold, kind !== "hum" ? false : false);
      info.cut = [b, s1];
      out = fade(level(out, kind === "hum" ? 0.075 : 0.07), rate, 40, 120);
    } else if (kind === "buzz" || kind === "glide") {
      /* A held sound at the start: up to the steepest rise into the vowel. */
      let b = -1, best = 0;
      for (let i = 3; i < Math.min(F.length - 3, run[0] + 30); i++) { const d = dbS[i + 2] - dbS[i - 1]; if (d > best) { best = d; b = i; } }
      if (b < 4) return null;
      seg = a.slice(Math.round(1 * hop), Math.round((b - 1) * hop));
      if (seg.length < ms(rate, 50)) return null;
      const steady = seg.slice(Math.round(seg.length * 0.2), Math.round(seg.length * 0.9));
      out = stretch(steady, rate, hold, false);
      info.cut = [1, b - 1]; info.rise = best;
      out = fade(level(out, 0.07), rate, 40, 120);
    } else if (kind === "vowel") {
      /* The voiced stretch between the two quiet sounds; its steady middle, held. */
      const r0 = run[0], r1 = run[1];
      if (r1 - r0 < 8) return null;
      seg = a.slice(Math.round((r0 + (r1 - r0) * 0.22) * hop), Math.round((r0 + (r1 - r0) * 0.78) * hop));
      out = stretch(seg, rate, holdVowel, false);
      info.cut = [r0, r1];
      out = fade(level(out, 0.085), rate, 35, 110);
    } else if (kind === "puff") {
      /* From the start of the sound until the voice comes in: the puff of air, nothing after. */
      let s1 = run[0];
      if (s1 < 2) return null;
      seg = a.slice(0, Math.round(s1 * hop) + ms(rate, 8));
      out = fade(level(seg.slice(), g === "h" ? 0.05 : 0.06), rate, 2, 25);
      if (g === "h" || g === "ch") out = fade(level(stretch(seg, rate, ms(rate, g === "h" ? 260 : 200), true), g === "h" ? 0.05 : 0.065), rate, g === "h" ? 30 : 3, 70);
      info.cut = [0, s1];
    } else if (kind === "pop") {
      /* The burst and the first moment of voice, then a quick fade, so it is "b", not "buh". */
      const s1 = run[0];
      seg = a.slice(0, Math.round(s1 * hop) + ms(rate, g === "j" ? 70 : 45));
      out = fade(level(seg.slice(), 0.07), rate, 2, g === "j" ? 35 : 28);
      info.cut = [0, s1];
    } else if (kind === "slide") {
      /* w, y and qu glide into the vowel: keep the glide and a little of the vowel. */
      let b = -1, best = 0;
      for (let i = run[0]; i < Math.min(F.length - 3, run[0] + 25); i++) { const d = dbS[i + 2] - dbS[i - 1]; if (d > best) { best = d; b = i; } }
      if (b < 0) b = run[0] + 6;
      seg = a.slice(0, Math.round((b + 4) * hop));
      out = fade(level(seg.slice(), 0.07), rate, 4, 45);
      info.cut = [0, b + 4];
    } else if (kind === "ks") {
      /* From the end of the vowel: the k and the s together. */
      const s0 = run[1];
      let s1 = F.length;
      while (s1 > s0 + 3 && dbS[s1 - 1] < peakDb - 45) s1--;
      seg = a.slice(Math.round(s0 * hop), Math.round(s1 * hop));
      out = fade(level(seg.slice(), 0.065), rate, 6, 70);
      info.cut = [s0, s1];
    }
    if (!out || out.length < ms(rate, 40)) return null;
    /* a little silence on each side keeps the start and end soft when sounds are joined */
    const padded = new Float32Array(out.length + ms(rate, 20));
    padded.set(out, ms(rate, 10));
    info.ms = Math.round(out.length / rate * 1000);
    return { audio: padded, rate: rate, info: info };
  };
  if (typeof window !== "undefined") (window.RR = window.RR || {}).lettersounds = LS;
  if (typeof module !== "undefined") module.exports = LS;
})();
