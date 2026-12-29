/* Story Trail listening core.
   The listening model hears sounds, not words: for every 20 ms of audio it gives a score for each
   of 38 English sounds. This file turns those scores into a decision about each word the reader
   was meant to say: right, wrong (and what was said instead), or skipped.

   How a word is judged, the way a tutor would:
   1. Line the sounds heard up against the sounds of the words on the page (the reader may skip,
      repeat or go back, so the line-up allows for that).
   2. For each word, compare how well the audio fits the word as it should be said against how well
      it fits what the model actually heard. A big gap means the word was said differently
      ("shaddy" for "shady"). A small gap is normal noise and the word counts.
   3. Differences that are not reading mistakes are let through: a flapped t ("budder" for butter),
      unstressed vowels, and, for young children, the speech sounds they cannot make yet (w for r).

   Pure functions only, so the same code runs in the page and in tests. */
(function (root) {
  "use strict";
  const K = {};

  /* ---------- Sounds ----------
     One letter per sound. Vowels first. These match the listening model's 38 sounds. */
  K.VOWELS = "A@xWYEReiIoOUu";
  K.CONS = "bCdDFfghJklmnGprsStTvwyz";
  K.CODES = K.VOWELS + K.CONS;
  const VOW = new Set((K.VOWELS + "c").split(""));   /* c: the "aw/or" vowel, used only when speaking (see K.voicePron) */
  K.isVowel = function (c) { return VOW.has(c); };
  /* The model's own symbols. */
  K.TOK = {
    "ɑ": "A", "æ": "@", "ə": "x", "aʊ": "W", "aɪ": "Y", "ɛ": "E", "ɝ": "R", "eɪ": "e", "i": "i", "ɪ": "I", "oʊ": "o", "ɔɪ": "O", "ʊ": "U", "u": "u",
    "b": "b", "ʧ": "C", "d": "d", "ð": "D", "ɾ": "F", "f": "f", "g": "g", "h": "h", "ʤ": "J", "k": "k", "l": "l", "m": "m", "n": "n", "ŋ": "G",
    "p": "p", "ɹ": "r", "s": "s", "ʃ": "S", "t": "t", "θ": "T", "v": "v", "w": "w", "j": "y", "z": "z",
  };
  /* Sounds as the voice should say them (espeak-style IPA, which the voice model was trained on). */
  const VOICE_IPA = {
    A: "ɑː", c: "ɔː", "@": "æ", x: "ə", W: "aʊ", Y: "aɪ", E: "ɛ", R: "ɚ", e: "eɪ", i: "i", I: "ɪ", o: "oʊ", O: "ɔɪ", U: "ʊ", u: "uː",
    b: "b", C: "tʃ", d: "d", D: "ð", F: "ɾ", f: "f", g: "ɡ", h: "h", J: "dʒ", k: "k", l: "l", m: "m", n: "n", G: "ŋ",
    p: "p", r: "ɹ", s: "s", S: "ʃ", t: "t", T: "θ", v: "v", w: "w", y: "j", z: "z",
  };
  const VOICE_IPA_STRESSED = { x: "ʌ", R: "ɜː", i: "iː" };
  /* Sounds that can be held without stopping (used when stretching a word out to sound it). */
  K.CONTINUOUS = new Set("A@xWYEReiIoOUufvDTszSmnlrwy".split(""));

  /* ---------- Pronunciations ---------- */
  let PRON = null;
  const EXTRA = new Map();
  K.loadPron = function (raw) {
    PRON = new Map();
    String(raw || "").split(";").forEach(function (e) {
      const i = e.indexOf(":");
      if (i > 0) PRON.set(e.slice(0, i), e.slice(i + 1).split("|"));
    });
    return PRON.size;
  };
  K.addPron = function (word, prons) { EXTRA.set(String(word).toLowerCase(), prons); };
  /* "S'edi" -> { ph: "Sedi", st: [1], sec: [] }: st holds the positions of stressed vowels. */
  K.parse = function (p) {
    let ph = "";
    const st = [], sec = [];
    for (let i = 0; i < p.length; i++) {
      const ch = p[i];
      if (ch === "'") st.push(ph.length);
      else if (ch === ",") sec.push(ph.length);
      else ph += ch;
    }
    return { ph: ph, st: st, sec: sec, raw: p };
  };
  K.clean = function (w) { return String(w || "").toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z']/g, "").replace(/^'+|'+$/g, ""); };
  /* In the page, the dictionary arrives as RR.PRON_RAW (prons.js) and is read the first time it is needed. */
  function rawOf(w) {
    if (!PRON) { const g = typeof globalThis !== "undefined" ? globalThis : {}; if (g.RR && g.RR.PRON_RAW) K.loadPron(g.RR.PRON_RAW); }
    return EXTRA.get(w) || (PRON && PRON.get(w)) || null;
  }
  /* Is this string of sounds a word of its own, near this one but not it ("hoping" for "hopping",
     "table" for "label")? In running speech the end of a word runs into the next one, and the
     listening writes "stoppoosh" for "stopped": that is not a word, and no sign of a misreading. */
  let SOUNDS = null;
  K.otherWord = function (got, word) {
    const mine = K.lookup(word) || [];
    if (!got || got.length < 2 || !mine.length || mine.some(function (p) { return p.ph === got; })) return false;
    if (!SOUNDS) { rawOf("the"); SOUNDS = new Set(); if (PRON) PRON.forEach(function (list) { list.forEach(function (p) { SOUNDS.add(K.parse(p).ph); }); }); }
    if (!SOUNDS.has(got)) return false;
    return mine.some(function (p) {
      if (Math.abs(p.ph.length - got.length) > 2) return false;
      const a = p.ph, n = a.length, m = got.length;
      let row = Array.from({ length: m + 1 }, function (_, j) { return j; });
      for (let i = 1; i <= n; i++) { const next = [i]; for (let j = 1; j <= m; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === got[j - 1] ? 0 : 1)); row = next; }
      return row[m] <= Math.max(1, Math.floor(n / 2));
    });
  };
  /* All the ways a word may be said, or null when it is not known (the page then asks the
     phonemizer). Simple endings are worked out from the base word. */
  K.lookup = function (word) {
    const w = K.clean(word);
    if (!w) return null;
    let raw = rawOf(w);
    if (!raw && /'s$/.test(w)) { const b = rawOf(w.slice(0, -2)); if (b) raw = b.map(function (p) { return p + (/[sSzCJ]$/.test(p) ? "Iz" : /[ptkfT]$/.test(p) ? "s" : "z"); }); }
    if (!raw && /s$/.test(w) && w.length > 3) { const b = rawOf(w.slice(0, -1)); if (b) raw = b.map(function (p) { return p + (/[ptkfT]$/.test(p) ? "s" : "z"); }); }
    if (!raw && /ed$/.test(w) && w.length > 4) {
      const b = rawOf(w.slice(0, -2)) || rawOf(w.slice(0, -1));
      if (b) raw = b.map(function (p) { return p + (/[td]$/.test(p) ? "Id" : /[pkfsSCT]$/.test(p) ? "t" : "d"); });
    }
    if (!raw && /ing$/.test(w) && w.length > 5) { const b = rawOf(w.slice(0, -3)) || rawOf(w.slice(0, -3) + "e"); if (b) raw = b.map(function (p) { return p + "IG"; }); }
    return raw ? raw.map(K.parse) : null;
  };
  /* espeak IPA (from the phonemizer) to sound letters, with stress marks kept. */
  K.fromIPA = function (ipa) {
    const s = String(ipa || "").replace(/ː/g, "").replace(/[ˑ̩̯̃]/g, "");
    const two = { "eɪ": "e", "aɪ": "Y", "aʊ": "W", "oʊ": "o", "ɔɪ": "O", "əʊ": "o", "dʒ": "J", "tʃ": "C", "ɪɹ": "Ir", "ʊɹ": "Ur", "ɛɹ": "Er", "ɑɹ": "Ar", "ɔɹ": "or" };
    const one = { "ɑ": "A", "ɒ": "A", "ɔ": "A", "æ": "@", "ʌ": "x", "ə": "x", "ɐ": "x", "ᵻ": "I", "ɚ": "R", "ɜ": "R", "ɝ": "R", "ɛ": "E", "e": "E", "ɪ": "I", "i": "i", "ʊ": "U", "u": "u", "o": "o", "a": "@",
      "ɾ": "F", "ɹ": "r", "r": "r", "ɡ": "g", "g": "g", "ŋ": "G", "ʃ": "S", "ʒ": "S", "θ": "T", "ð": "D", "j": "y", "ʔ": "t", "x": "k", "ç": "h",
      b: "b", d: "d", f: "f", h: "h", k: "k", l: "l", m: "m", n: "n", p: "p", s: "s", t: "t", v: "v", w: "w", z: "z", "ɫ": "l" };
    let out = "";
    for (let i = 0; i < s.length;) {
      const ch = s[i];
      if (ch === "ˈ") { out += "'"; i++; continue; }
      if (ch === "ˌ") { out += ","; i++; continue; }
      const pair = s.substr(i, 2);
      if (two[pair]) { out += two[pair]; i += 2; continue; }
      if (one[ch]) out += one[ch];
      i++;
    }
    /* Stress marks sit before the onset in some phonemizer output: move each one to its vowel. */
    let fixed = "", pending = "";
    for (let i = 0; i < out.length; i++) {
      const c = out[i];
      if (c === "'" || c === ",") { pending = c; continue; }
      if (pending && K.isVowel(c)) { fixed += pending; pending = ""; }
      fixed += c;
    }
    return fixed;
  };

  /* ---------- Syllables and the voice ---------- */
  const ONSETS = new Set(("b C d D f g h J k l m n p r s S t T v w y z " +
    "pl pr py bl br by tr tw dr dw kl kr kw ky gl gr gw fl fr fy Tr Tw Sr sp st sk sm sn sl sw sf spr spl str skr skw sky my hy vy ny").split(" "));
  /* Split a pronunciation into syllables (each vowel is one; consonants go to the next syllable when
     they can start one). Returns [{ ph, stress }]. */
  K.syllables = function (pron) {
    const p = typeof pron === "string" ? K.parse(pron) : pron, ph = p.ph;
    const vi = [];
    for (let i = 0; i < ph.length; i++) if (K.isVowel(ph[i])) vi.push(i);
    if (vi.length <= 1) return [{ ph: ph, stress: p.st.length > 0 || vi.length === 1 }];
    const cuts = [0];
    for (let k = 0; k + 1 < vi.length; k++) {
      const a = vi[k] + 1, b = vi[k + 1];        /* consonants between two vowels: ph[a..b) */
      let cut = b;
      for (let j = a; j <= b; j++) { if (j === b || ONSETS.has(ph.slice(j, b))) { cut = j; break; } }
      cuts.push(cut);
    }
    const out = [];
    for (let k = 0; k < cuts.length; k++) {
      const from = cuts[k], to = k + 1 < cuts.length ? cuts[k + 1] : ph.length;
      out.push({ ph: ph.slice(from, to), stress: p.st.some(function (s) { return s >= from && s < to; }) });
    }
    return out.filter(function (s) { return s.ph; });
  };
  /* Sound letters to what the voice reads. stretch: hold the sounds that can be held (for sounding a
     word out slowly without breaking it into pieces). */
  K.toVoice = function (ph, stressed, stretch) {
    let out = "", markDone = false;
    for (let i = 0; i < ph.length; i++) {
      const c = ph[i];
      const v = K.isVowel(c);
      if (v && stressed && !markDone) { out += "ˈ"; markDone = true; }
      out += (v && stressed && VOICE_IPA_STRESSED[c]) || VOICE_IPA[c] || "";
      if (stretch && K.CONTINUOUS.has(c)) out += "ːː";
    }
    return out;
  };
  /* The listening model hears "or" and "ar" as one vowel, so the dictionary writes both the same
     way. The voice must not say them the same: corn is not "carn", and for is not "far". The
     spelling says which one it is. Returns a copy of the pronunciation, for speaking only, with
     the "or/aw" vowel marked. */
  const AR_SAID = new Set(["sorry", "tomorrow", "borrow", "sorrow"]);
  K.voicePron = function (word, pron) {
    const p = typeof pron === "string" ? K.parse(pron) : pron, w = K.clean(word);
    let ph = p.ph;
    if (ph.indexOf("A") < 0) return p;
    if (!AR_SAID.has(w)) {
      const kinds = [], re = /(?:wh|qu|w)ar|oar|oor|our|ore|or|aur|ear(?=t)|ar/g;
      let m;
      while ((m = re.exec(w))) kinds.push(/^(?:ear|ar)/.test(m[0]) ? "A" : "c");
      let k = 0, out = "";
      for (let i = 0; i < ph.length; i++) {
        if (ph[i] === "A" && ph[i + 1] === "r") { out += kinds[k] || "A"; k++; } else out += ph[i];
      }
      ph = out;
    }
    /* saw, ball, walk, caught: one "aw" vowel, and the spelling shows it */
    let lone = -1, many = false;
    for (let i = 0; i < ph.length; i++) if (ph[i] === "A" && ph[i + 1] !== "r") { if (lone >= 0) many = true; lone = i; }
    if (lone >= 0 && !many && /aw|au|al[lk]|alt|ought|aught/.test(w)) ph = ph.slice(0, lone) + "c" + ph.slice(lone + 1);
    return ph === p.ph ? p : { ph: ph, st: p.st, sec: p.sec, raw: p.raw };
  };
  /* A whole word for the voice, stress where the dictionary puts it. */
  K.wordVoice = function (pron) {
    const p = typeof pron === "string" ? K.parse(pron) : pron;
    let out = "";
    for (let i = 0; i < p.ph.length; i++) {
      const c = p.ph[i], stressed = p.st.indexOf(i) >= 0;
      if (stressed) out += "ˈ";
      out += (stressed && VOICE_IPA_STRESSED[c]) || VOICE_IPA[c] || "";
    }
    return out;
  };

  /* ---------- Spelling what was heard ("shaddy"), for the grown-up and the word review ---------- */
  const SPELL = { A: "o", "@": "a", x: "u", W: "ow", Y: "i", E: "e", R: "er", e: "ay", i: "ee", I: "i", o: "oa", O: "oy", U: "oo", u: "oo",
    b: "b", C: "ch", d: "d", D: "th", F: "d", f: "f", g: "g", h: "h", J: "j", k: "k", l: "l", m: "m", n: "n", G: "ng", p: "p", r: "r", s: "s", S: "sh", t: "t", T: "th", v: "v", w: "w", y: "y", z: "z" };
  const SHORT = new Set("@EIAxU".split(""));
  K.spell = function (codes) {
    const c = String(codes || "");
    let out = "";
    for (let i = 0; i < c.length; i++) {
      const x = c[i], next = c[i + 1], after = c[i + 2];
      let s = SPELL[x] || "";
      if (x === "k" && i === 0 && next && "ieIEy".indexOf(next) < 0) s = "c";
      if (x === "i" && i === c.length - 1 && i > 0) s = "y";
      if (x === "o" && (i === c.length - 1 || !K.isVowel(next))) s = i === c.length - 1 ? "o" : "oa";
      if (x === "E" && next === "r") s = "ai";
      if (x === "A" && next === "r") s = "a";
      if (x === "Y" && i === c.length - 1) s = "y";
      /* A short vowel, one consonant, then another vowel: double it, so "sh-a-d-ee" reads "shaddy". */
      if (!K.isVowel(x) && s.length === 1 && i > 0 && SHORT.has(c[i - 1]) && next && K.isVowel(next) && !(after === undefined && next === "x")) s = s + s;
      if (x === "k" && i > 0 && SHORT.has(c[i - 1]) && !next) s = "ck";
      out += s;
    }
    return out.replace(/cc/g, "ck").replace(/^c(?=[ei])/, "k");
  };

  /* ---------- Comparing sounds ---------- */
  const PAIRS = {};
  function pair(a, b, cost) { a.split("").forEach(function (x) { b.split("").forEach(function (y) { if (x !== y) { PAIRS[x + y] = Math.min(PAIRS[x + y] || 9, cost); PAIRS[y + x] = Math.min(PAIRS[y + x] || 9, cost); } }); }); }
  pair("tdF", "tdF", 0.2);                 /* butter said with a flap */
  pair("bp", "bp", 0.5); pair("dt", "dt", 0.5); pair("gk", "gk", 0.5); pair("vf", "vf", 0.5); pair("zs", "zs", 0.5);
  pair("JC", "JC", 0.5); pair("SC", "SC", 0.5); pair("mn", "mn", 0.5); pair("nG", "nG", 0.5); pair("DT", "DT", 0.5);
  pair("rR", "rR", 0.4); pair("yi", "yi", 0.4); pair("wu", "wu", 0.5);
  /* Sounds a young child may not make yet. These are speech, not reading, so they are let through. */
  const YOUNG = { rw: 1, wr: 1, lw: 1, wl: 1, Tf: 1, fT: 1, Dd: 1, dD: 1, Dv: 1, vD: 1, sT: 1, Ts: 1, zD: 1, Dz: 1, Ss: 1, sS: 1, CS: 1, SC: 1 };
  K.subCost = function (exp, got) {
    if (exp === got) return 0;
    const vv = K.isVowel(exp), gv = K.isVowel(got);
    if (PAIRS[exp + got] != null) return PAIRS[exp + got];
    if (vv && gv) return 0.7;
    if (!vv && !gv) return 0.85;
    return 1.3;
  };
  /* Is this difference a reading mistake at all? exp is the sound on the page, got what was heard. */
  K.benign = function (exp, got, ctx) {
    if (exp === got) return true;
    ctx = ctx || {};
    if ("tdF".indexOf(exp) >= 0 && "tdF".indexOf(got) >= 0) return true;
    if (ctx.young && YOUNG[exp + got]) return true;
    if (K.isVowel(exp) && K.isVowel(got) && !ctx.stressed) {
      /* Unstressed vowels drift toward "uh" in ordinary speech: the "a" in "about". */
      if ("xIiEU".indexOf(exp) >= 0 && "xIiEU".indexOf(got) >= 0) return true;
      if (exp === "R" && got === "x") return true;
    }
    if (exp === "z" && got === "s" && ctx.last) return true;
    /* A strong puff of air on a first p, t or k can be heard as "h" (found on real recordings). */
    if (ctx.first && "ptk".indexOf(exp) >= 0 && got === "h") return true;
    if (!ctx.stressed && ((exp === "y" && got === "i") || (exp === "i" && got === "y"))) return true;   /* Na-dya and Na-dee-a */
    if ((exp === "E" || exp === "@" || exp === "e") && (got === "E" || got === "@" || got === "e") && ctx.beforeR) return true;   /* Mary, merry, marry */
    return false;
  };
  /* Edit-distance alignment of what was heard against one way of saying the word, counting only the
     differences that matter. Returns { cost, ops: [{ e: index in word or -1, g: index in heard or -1 }] } */
  K.compare = function (pron, heard, opt) {
    const p = typeof pron === "string" ? K.parse(pron) : pron, e = p.ph, g = heard;
    const n = e.length, m = g.length, D = [], B = [];
    for (let i = 0; i <= n; i++) { D.push(new Float64Array(m + 1)); B.push(new Int8Array(m + 1)); }
    const ctxOf = function (i) { return { young: opt && opt.young, stressed: p.st.indexOf(i) >= 0 || p.sec.indexOf(i) >= 0, first: i === 0, last: i === n - 1, beforeR: e[i + 1] === "r" }; };
    const delC = function (i) { return e[i] === "x" || e[i] === "h" ? 0.5 : 1; };
    const insC = function (j) { return g[j] === "x" || g[j] === "h" ? 0.4 : 0.8; };
    for (let i = 1; i <= n; i++) { D[i][0] = D[i - 1][0] + delC(i - 1); B[i][0] = 1; }
    for (let j = 1; j <= m; j++) { D[0][j] = D[0][j - 1] + insC(j - 1); B[0][j] = 2; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const s = D[i - 1][j - 1] + (K.benign(e[i - 1], g[j - 1], ctxOf(i - 1)) ? 0 : K.subCost(e[i - 1], g[j - 1]));
      const d = D[i - 1][j] + delC(i - 1), ins = D[i][j - 1] + insC(j - 1);
      if (s <= d && s <= ins) { D[i][j] = s; B[i][j] = 0; } else if (d <= ins) { D[i][j] = d; B[i][j] = 1; } else { D[i][j] = ins; B[i][j] = 2; }
    }
    const ops = [];
    for (let i = n, j = m; i > 0 || j > 0;) {
      const b = i > 0 && j > 0 ? B[i][j] : i > 0 ? 1 : 2;
      if (b === 0) { ops.unshift({ e: i - 1, g: j - 1 }); i--; j--; } else if (b === 1) { ops.unshift({ e: i - 1, g: -1 }); i--; } else { ops.unshift({ e: -1, g: j - 1 }); j--; }
    }
    return { cost: D[n][m], ops: ops };
  };

  /* ---------- Sounding a word out ----------
     How far through a word a reader has got when saying it a sound at a time ("s ... a ... t").
     heard: the sounds so far, as a string of codes. loose[j] is true for a sound that was said on
     its own (a vowel said alone is hard to tell from its neighbours, so it is matched gently).
     Earlier tries before the last start of the word are ignored. Returns { n, of, done }: n sounds
     of the word said in order. It decides only whether to keep waiting, never whether the word
     was read: that takes the whole word said together. */
  K.sounding = function (prons, heard, loose) {
    const g = typeof heard === "string" ? heard : heard.map(function (h) { return h.c; }).join("");
    const m = g.length;
    let best = { n: 0, of: prons.length ? prons[0].ph.length : 0, done: false, cost: 0 };
    prons.forEach(function (p) {
      const e = p.ph, n = e.length;
      if (!n) return;
      const D = [];
      for (let i = 0; i <= n; i++) D.push(new Float64Array(m + 1).fill(1e9));
      for (let j = 0; j <= m; j++) D[0][j] = 0.001 * j;                 /* start anywhere: earlier tries do not count */
      for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
        const h = g[j - 1], t = e[i - 1];
        let sub = h === t || K.benign(t, h, { young: true, last: i === n }) ? 0 : 1e9;
        if (sub && loose && loose[j - 1] && K.isVowel(t) && K.isVowel(h)) sub = 0.45;
        /* an extra "uh" after a sound ("tuh"), a breath, or the same sound said again */
        const ins = h === "x" || h === "h" || h === t ? 0.1 : 0.8;
        D[i][j] = Math.min(D[i - 1][j - 1] + sub, D[i][j - 1] + ins);
      }
      for (let i = n; i >= 1; i--) {
        if (D[i][m] <= 0.25 + 0.3 * i) {
          if (i > best.n || (i === best.n && n < best.of)) best = { n: i, of: n, done: i === n, cost: D[i][m] };
          break;
        }
      }
    });
    return best;
  };
  /* Which sounds of a word each letter group stands for: "ship" as sh-i-p gives [1, 1, 1], "box"
     as b-o-x gives [1, 1, 2], "cake" as c-a-k-e gives [1, 1, 1, 0]. Returns how many sounds each
     group covers, or null when the letters and the sounds cannot be matched up. */
  const LETTER_SOUNDS = { b: "b", c: "ks", d: "dt", f: "fv", g: "gJ", h: "h", j: "J", k: "k", l: "l", m: "m", n: "nG", p: "p", q: "k", r: "r", s: "szS", t: "tCF", v: "v", w: "w", x: "kz", y: "y", z: "zs",
    ch: "CkS", sh: "S", th: "TD", wh: "wh", ck: "k", ng: "G", ph: "f", tch: "C", dge: "J", kn: "n", wr: "r", ll: "l", ss: "sz", ff: "f", zz: "z", nk: "G", gh: "gf", mb: "m" };
  K.letterSounds = function (groups, ph, silent) {
    const n = groups.length, m = ph.length, INF = 1e9;
    const vowelG = function (g) { return /^[aeiouy]/.test(g) && !(g === "y" && false); };
    const cost = function (k, a, b) {                 /* group k covering sounds a..b-1 */
      const g = groups[k], len = b - a, s = ph.slice(a, b);
      if (len === 0) return silent && silent[k] ? 0.05 : g === "e" || g === "h" || g === "gh" ? 0.6 : 1.4;
      if (len === 1) {
        if (vowelG(g)) return K.isVowel(s) ? 0 : g === "y" && s === "y" ? 0 : (g === "u" && s === "w") ? 0.2 : 1.5;
        if (g === "y" && K.isVowel(s)) return 0.1;
        if (g === "w" && K.isVowel(s)) return 0.9;
        if (K.isVowel(s)) return g === "r" && s === "R" ? 0.2 : 1.5;
        return (LETTER_SOUNDS[g] || g[0]).indexOf(s) >= 0 ? 0 : 1;
      }
      if (len === 2) {
        if (g === "x" && (s === "ks" || s === "gz")) return 0;
        if (g === "qu" && s === "kw") return 0;
        if (g === "nk" && s === "Gk") return 0;
        if (vowelG(g) && K.isVowel(s[0]) && s[1] === "r" && /r/.test(g)) return 0;
        if (vowelG(g) && s[0] === "y" && K.isVowel(s[1])) return 0.1;      /* u as in cube */
        if (vowelG(g) && K.isVowel(s[0]) && K.isVowel(s[1])) return 0.6;
        if (!vowelG(g) && s[0] === "x" && (LETTER_SOUNDS[g] || g[0]).indexOf(s[1]) >= 0) return 0.5;   /* "-le" as ul */
        return 1.6;
      }
      return INF;
    };
    const D = [], B = [];
    for (let k = 0; k <= n; k++) { D.push(new Float64Array(m + 1).fill(INF)); B.push(new Int8Array(m + 1)); }
    D[0][0] = 0;
    for (let k = 1; k <= n; k++) for (let j = 0; j <= m; j++) for (let len = 0; len <= 2 && len <= j; len++) {
      const c = D[k - 1][j - len] + cost(k - 1, j - len, j);
      if (c < D[k][j]) { D[k][j] = c; B[k][j] = len; }
    }
    if (D[n][m] > 0.9 + 0.25 * n) return null;
    const out = new Array(n);
    for (let k = n, j = m; k > 0; k--) { out[k - 1] = B[k][j]; j -= B[k][j]; }
    return out;
  };
  /* Split what was heard where the reader stopped for a moment: [[sounds], [sounds], ...]. frames:
     how long a silence counts as a stop (20 ms each). */
  K.groups = function (heard, frames) {
    const out = [];
    heard.forEach(function (h, k) { if (!k || h.f0 - heard[k - 1].f1 >= (frames || 12)) out.push([]); out[out.length - 1].push(h); });
    return out;
  };

  /* ---------- The children's model ----------
     A second listening model, taught on children's voices (drivendata/pasketti-phonetic), writes
     sounds in a wider alphabet. Three things differ from the first model:
     - a two-part vowel is written as its two parts with a tie bar between them ("ɑ͡ɪ" for the vowel
       of "ride"), so one of the app's sounds can be three of the model's symbols in a row;
     - it has plain "e", plain "o" and open "o" (ɔ), which the app's sounds do not tell apart from
       their neighbours unless they are part of a two-part vowel;
     - it has symbols for ways children say things (a slushy "s", a throaty "r"), which count here as
       the sound the child was aiming for.
     Its classes are the app's 38 sounds followed by four of its own: tie bar "^", plain e "3",
     plain o "0", open o "c". */
  K.KID = {
    codes: K.CODES + "^30c",
    tok: {
      "ɑ": "A", "æ": "@", "ə": "x", "ʌ": "x", "ɐ": "x", "ɛ": "E", "ɚ": "R", "i": "i", "ɪ": "I", "ʊ": "U", "u": "u", "e": "3", "o": "0", "ɔ": "c", "͡": "^",
      "b": "b", "ʧ": "C", "d": "d", "ð": "D", "ɾ": "F", "f": "f", "g": "g", "ɟ": "g", "h": "h", "ç": "h", "χ": "h", "ʤ": "J", "k": "k", "c": "k", "x": "k",
      "l": "l", "ɫ": "l", "m": "m", "n": "n", "ŋ": "G", "p": "p", "ɹ": "r", "r": "r", "ʁ": "r", "s": "s", "ɬ": "s", "ʃ": "S", "ʒ": "S", "t": "t", "ʔ": "t",
      "θ": "T", "v": "v", "w": "w", "j": "y", "ʝ": "y", "z": "z",
    },
    /* How each of the app's sounds may be written in the model's alphabet. */
    alts: { Y: ["A^I"], W: ["A^U"], e: ["3^I", "3"], o: ["0^U", "0"], O: ["c^I", "0^I"], A: ["A", "c"] },
    lone: { "3": "e", "0": "o", "c": "A" },
    /* Two of the model's sounds joined by a tie bar: which of the app's sounds that is ("" if none). */
    pair: function (a, b) {
      const front = "IiE3", back = "Uu0";
      if ("A@".indexOf(a) >= 0) return front.indexOf(b) >= 0 ? "Y" : back.indexOf(b) >= 0 ? "W" : "";
      if (a === "x") return front.indexOf(b) >= 0 ? "Y" : back.indexOf(b) >= 0 ? "o" : "";
      if (a === "3" || a === "E") return "Ii".indexOf(b) >= 0 ? "e" : "";
      if (a === "0" || a === "c") return "Ii".indexOf(b) >= 0 ? "O" : back.indexOf(b) >= 0 ? "o" : "";
      if (a === "t" && b === "S") return "C";
      if (a === "d" && b === "S") return "J";
      return "";
    },
    /* The model's sounds, as heard, in the app's sounds: joined pairs become one sound. */
    collapse: function (raw) {
      const out = [], n = raw.length;
      for (let i = 0; i < n; i++) {
        const a = raw[i];
        if (a.c === "^") continue;                          /* a tie bar with nothing to join */
        if (i + 2 < n && raw[i + 1].c === "^" && raw[i + 2].c !== "^") {
          const d = K.KID.pair(a.c, raw[i + 2].c);
          if (d) { out.push({ c: d, f0: a.f0, f1: raw[i + 2].f1 }); i += 2; continue; }
        }
        out.push({ c: K.KID.lone[a.c] || a.c, f0: a.f0, f1: a.f1 });
      }
      return out;
    },
    /* Every way of writing a string of the app's sounds in the model's alphabet (at most 24):
       [{ s: the model's symbols, own: for each symbol, which of the app's sounds it belongs to }] */
    expand: function (codes) {
      let out = [{ s: "", own: [] }];
      for (let i = 0; i < codes.length; i++) {
        const al = K.KID.alts[codes[i]] || [codes[i]], use = out.length * al.length > 24 ? al.slice(0, 1) : al, next = [];
        out.forEach(function (v) { use.forEach(function (a) { next.push({ s: v.s + a, own: v.own.concat(a.split("").map(function () { return i; })) }); }); });
        out = next;
      }
      return out;
    },
    /* A line of the model's own writing (IPA) in the app's sounds, one string per spoken word. */
    read: function (ipa) {
      return String(ipa || "").split(/\s+/).filter(Boolean).map(function (w) {
        const raw = [];
        for (const ch of w) { const c = K.KID.tok[ch]; if (c) raw.push({ c: c, f0: 0, f1: 0 }); }
        return K.KID.collapse(raw).map(function (h) { return h.c; }).join("");
      });
    },
  };

  /* ---------- The model's scores ---------- */
  /* Turn raw model output (T frames x V symbols) into log-probabilities over 39 classes: class 0 is
     "no new sound" (the model's blank and its word gaps), classes 1..38 follow K.CODES. */
  K.makeMap = function (vocab, kid) {
    const codes = kid ? K.KID.codes : K.CODES, toks = kid ? K.KID.tok : K.TOK;
    const ids = new Int32Array(codes.length).fill(-1), sets = [], blanks = [];
    for (let c = 0; c < codes.length; c++) sets.push([]);
    Object.keys(vocab).forEach(function (tok) {
      const id = vocab[tok], code = toks[tok];
      if (code) { const k = codes.indexOf(code); sets[k].push(id); if (ids[k] < 0) ids[k] = id; }
      else blanks.push(id);
    });
    return { ids: ids, sets: sets, blanks: blanks, NC: codes.length + 1, codes: codes, kid: !!kid };
  };
  K.prepare = function (logits, T, V, map) {
    const NC = map.NC, lp = new Float32Array(T * NC);
    for (let t = 0; t < T; t++) {
      const o = t * V;
      let mx = -Infinity;
      for (let v = 0; v < V; v++) if (logits[o + v] > mx) mx = logits[o + v];
      let sum = 0;
      for (let v = 0; v < V; v++) sum += Math.exp(logits[o + v] - mx);
      const lse = mx + Math.log(sum);
      let bs = 0;
      for (let k = 0; k < map.blanks.length; k++) bs += Math.exp(logits[o + map.blanks[k]] - lse);
      lp[t * NC] = Math.log(Math.max(bs, 1e-30));
      for (let c = 0; c < NC - 1; c++) {
        const set = map.sets ? map.sets[c] : null;
        if (!set || set.length < 2) { lp[t * NC + 1 + c] = map.ids[c] >= 0 ? logits[o + map.ids[c]] - lse : -30; continue; }
        let s2 = 0;                                       /* several of the model's symbols count as this one sound */
        for (let k = 0; k < set.length; k++) s2 += Math.exp(logits[o + set[k]] - lse);
        lp[t * NC + 1 + c] = Math.log(Math.max(s2, 1e-30));
      }
    }
    return { lp: lp, T: T, NC: NC, codes: map.codes || K.CODES, kid: !!map.kid };
  };
  /* The single most likely string of sounds, with the frames each sound covers. */
  K.greedy = function (S, t0, t1) {
    const lp = S.lp, NC = S.NC, out = [], codes = S.codes || K.CODES;
    t0 = t0 || 0; t1 = t1 == null ? S.T - 1 : t1;
    let prev = 0;
    for (let t = t0; t <= t1; t++) {
      let best = 0, bv = lp[t * NC];
      for (let k = 1; k < NC; k++) if (lp[t * NC + k] > bv) { bv = lp[t * NC + k]; best = k; }
      if (best !== 0 && best !== prev) out.push({ c: codes[best - 1], f0: t, f1: t });
      else if (best !== 0 && best === prev && out.length) out[out.length - 1].f1 = t;
      prev = best;
    }
    return S.kid ? K.KID.collapse(out) : out;
  };
  function lse2(a, b) { if (a === -Infinity) return b; if (b === -Infinity) return a; return a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b)); }
  /* How well frames t0..t1 fit a string of sounds (CTC log-likelihood). */
  K.fit = function (S, t0, t1, codes) {
    if (!S.kid) return fitRaw(S, t0, t1, codes);
    let best = -Infinity;
    K.KID.expand(codes).forEach(function (v) { const f = fitRaw(S, t0, t1, v.s); if (f > best) best = f; });
    return best;
  };
  function fitRaw(S, t0, t1, codes) {
    const lp = S.lp, NC = S.NC, L = codes.length, N = 2 * L + 1, all = S.codes || K.CODES;
    const lab = new Int32Array(N);
    for (let s = 0; s < N; s++) lab[s] = s % 2 ? all.indexOf(codes[(s - 1) >> 1]) + 1 : 0;
    let prev = new Float64Array(N).fill(-Infinity), cur = new Float64Array(N);
    prev[0] = lp[t0 * NC];
    if (L) prev[1] = lp[t0 * NC + lab[1]];
    for (let t = t0 + 1; t <= t1; t++) {
      for (let s = 0; s < N; s++) {
        let v = prev[s];
        if (s > 0) v = lse2(v, prev[s - 1]);
        if (s > 1 && s % 2 && lab[s] !== lab[s - 2]) v = lse2(v, prev[s - 2]);
        cur[s] = v + lp[t * NC + lab[s]];
      }
      const tmp = prev; prev = cur; cur = tmp;
    }
    return L ? lse2(prev[N - 1], prev[N - 2]) : prev[0];
  }
  /* Which frames went to which sound when the frames are made to fit a given string (best path).
     Returns for each sound the frames [f0, f1] and how far its score falls below the strongest
     other sound in those frames (0 means it was the model's first choice), plus that other sound. */
  K.force = function (S, t0, t1, codes) {
    if (!S.kid) return forceRaw(S, t0, t1, codes);
    /* The children's model: line the frames up with the best-fitting way of writing the word in its
       alphabet, then put the pieces of each two-part vowel back together. */
    let v = null, bf = -Infinity;
    K.KID.expand(codes).forEach(function (x) { const f = fitRaw(S, t0, t1, x.s); if (!v || f > bf) { bf = f; v = x; } });
    if (!v) return [];
    const al = forceRaw(S, t0, t1, v.s);
    if (!al.length) return [];
    return codes.split("").map(function (c, i) {
      const parts = al.filter(function (a, k) { return v.own[k] === i && a.c !== "^" && a.f0 >= 0; });
      if (!parts.length) return { c: c, f0: -1, f1: -1, gop: -9, other: null };
      let gop = 0;
      parts.forEach(function (a) { gop += a.gop; });
      const o = parts.length === 1 ? parts[0].other : null;
      return { c: c, f0: parts[0].f0, f1: parts[parts.length - 1].f1, gop: gop / parts.length, other: o ? (K.KID.lone[o] || o) : null };
    });
  };
  function forceRaw(S, t0, t1, codes) {
    const lp = S.lp, NC = S.NC, L = codes.length, N = 2 * L + 1, T = t1 - t0 + 1, all = S.codes || K.CODES, tie = S.kid ? all.indexOf("^") + 1 : -1;
    if (!L || T < 1) return [];
    const lab = new Int32Array(N);
    for (let s = 0; s < N; s++) lab[s] = s % 2 ? all.indexOf(codes[(s - 1) >> 1]) + 1 : 0;
    const V = new Float64Array(T * N).fill(-Infinity), BP = new Int8Array(T * N);
    V[0] = lp[t0 * NC]; V[1] = lp[t0 * NC + lab[1]];
    for (let t = 1; t < T; t++) for (let s = 0; s < N; s++) {
      let best = V[(t - 1) * N + s], from = 0;
      if (s > 0 && V[(t - 1) * N + s - 1] > best) { best = V[(t - 1) * N + s - 1]; from = 1; }
      if (s > 1 && s % 2 && lab[s] !== lab[s - 2] && V[(t - 1) * N + s - 2] > best) { best = V[(t - 1) * N + s - 2]; from = 2; }
      V[t * N + s] = best + lp[(t0 + t) * NC + lab[s]]; BP[t * N + s] = from;
    }
    let s = V[(T - 1) * N + N - 1] >= V[(T - 1) * N + N - 2] ? N - 1 : N - 2;
    const frames = codes.split("").map(function () { return []; });
    for (let t = T - 1; t >= 0; t--) {
      if (s % 2) frames[(s - 1) >> 1].push(t0 + t);
      s -= BP[t * N + s];
      if (s < 0) break;
    }
    return codes.split("").map(function (c, i) {
      const fr = frames[i].sort(function (a, b) { return a - b; });
      if (!fr.length) return { c: c, f0: -1, f1: -1, gop: -9, other: null };
      const k = all.indexOf(c) + 1;
      let gop = 0;
      const votes = {};
      fr.forEach(function (t) {
        let mx = -Infinity, arg = 0;
        for (let q = 1; q < NC; q++) if (q !== k && q !== tie && lp[t * NC + q] > mx) { mx = lp[t * NC + q]; arg = q; }
        gop += Math.min(0, lp[t * NC + k] - mx);
        votes[arg] = (votes[arg] || 0) + 1;
      });
      const other = Object.keys(votes).sort(function (a, b) { return votes[b] - votes[a]; })[0];
      return { c: c, f0: fr[0], f1: fr[fr.length - 1], gop: gop / fr.length, other: all[other - 1] };
    });
  }

  /* ---------- Judging one word ----------
     prons: the ways the word may be said; heard: the sounds the model heard for it; frames t0..t1.
     opt: { tau (how much worse the expected sounds may fit before it counts as wrong), young }.
     Returns { ok, why, heard, pron, gap, diffs: [{ i, exp, got }] } */
  K.STRICT = { gentle: 7, standard: 4.5, strict: 2.5 };
  /* The children's model is surer of itself: with two children on the family's laptop (Dec 28, 2026)
     words said right came out 0 to 1.2 from a perfect fit and look-alike wrong words 3 or more, and
     with computer voices 2.5 still let through 6 wrong words in 100. So its numbers sit lower. */
  K.STRICT_KID = { gentle: 3, standard: 2, strict: 1.5 };
  /* Reading aloud runs the words together, and a word read right then fits a little less well than
     the same word said alone. The numbers above come from single words; no child has yet been
     recorded misreading a passage, so for reading aloud the children's model is given more room:
     with computer voices it accepted 93% of right words at 4.5 against 88% at 2.5, and let through
     9 wrong words in 100 against 6. A reader marked wrong on words read right is the worse fault. */
  K.STRICT_KID_READ = { gentle: 4.5, standard: 3.5, strict: 2.5 };
  K.judge = function (S, t0, t1, prons, heard, opt) {
    opt = opt || {};
    const tau = opt.tau == null ? K.STRICT.standard : opt.tau;
    /* A word read on its own is said in full: "an" as "an", not the quick "un" used in a sentence. */
    if (opt.alone && prons.some(function (p) { return p.st.length; })) prons = prons.filter(function (p) { return p.st.length; });
    /* Several tries in one breath ("fair... far", or "c-a... cat"): the last good try is the one that
       counts, as in a running record. Sounds after it still count against the word. */
    if (heard.length > 2 && heard.length <= 24) {
      let bestSpan = null;
      for (let a = 0; a < heard.length; a++) for (let b = a + 1; b <= heard.length; b++) {
        const sub = heard.slice(a, b).map(function (h) { return h.c; }).join("");
        let c = Infinity;
        prons.forEach(function (p) { c = Math.min(c, K.compare(p, sub, opt).cost); });
        c += 0.12 * a + 0.8 * (heard.length - b);
        if (!bestSpan || c <= bestSpan.c + 1e-9) bestSpan = { a: a, b: b, c: c };
      }
      if (bestSpan && (bestSpan.a > 0 || bestSpan.b < heard.length)) {
        const kept = heard.slice(bestSpan.a, bestSpan.b);
        if (bestSpan.a > 0 && S) t0 = Math.max(t0, kept[0].f0 - 2);
        heard = kept;
      }
    }
    const got = heard.map(function (h) { return h.c; }).join("");
    let best = null;
    prons.forEach(function (p) {
      const cmp = K.compare(p, got, opt);
      const score = { p: p, cmp: cmp };
      if (!best || cmp.cost < best.cmp.cost) best = score;
    });
    if (!best) return { ok: true, why: "unknown word", heard: got, gap: 0, diffs: [] };
    const diffs = [];
    best.cmp.ops.forEach(function (op) {
      const e = op.e >= 0 ? best.p.ph[op.e] : "", g = op.g >= 0 ? got[op.g] : "";
      if (e === g) return;
      const ctx = { young: opt.young, stressed: op.e >= 0 && (best.p.st.indexOf(op.e) >= 0 || best.p.sec.indexOf(op.e) >= 0), first: op.e === 0, last: op.e === best.p.ph.length - 1, beforeR: best.p.ph[op.e + 1] === "r" };
      if (e && g && K.benign(e, g, ctx)) return;
      if (!e && (g === "x" || g === "h")) return;            /* a breath or "uh" around the word */
      /* The release of a last b, d or g can be heard as a tiny extra vowel ("dig-ih"). */
      if (!e && g === "I" && op.g === got.length - 1 && "bdgptk".indexOf(best.p.ph[best.p.ph.length - 1]) >= 0) return;
      /* The tongue getting ready for g or k can be heard as "ng" just before it. */
      if (!e && g === "G" && (got[op.g + 1] === "g" || got[op.g + 1] === "k")) return;
      if (!g && e === "x" && !ctx.stressed) return;          /* a swallowed unstressed vowel */
      diffs.push({ i: op.e, exp: e, got: g, stressed: ctx.stressed });
    });
    if (!diffs.length) return { ok: true, why: "sounds match", heard: got, pron: best.p, gap: 0, diffs: [] };
    if (!S || t1 < t0) return { ok: false, why: "sounds differ", heard: got, pron: best.p, gap: 99, diffs: diffs };
    /* The sounds heard differ. Was it really said differently, or is the model unsure? Compare how
       well the audio fits the word as written against what was heard. */
    const fitHeard = K.fit(S, t0, t1, got);
    let fitWord = -Infinity, bestP = best.p;
    prons.forEach(function (p) { const f = K.fit(S, t0, t1, p.ph); if (f > fitWord) { fitWord = f; bestP = p; } });
    const gap = Math.max(0, fitHeard - fitWord);
    /* The stressed vowel carries the word. If the model was sure it heard another vowel there, that
       alone is a mistake ("sh-a-dy" for "shady"), whatever the overall fit. */
    let vowelSlip = null;
    if (gap > tau * 0.4) {
      const al = K.force(S, t0, t1, bestP.ph);
      al.forEach(function (a, i) {
        if (!K.isVowel(a.c) || bestP.st.indexOf(i) < 0) return;
        if (a.gop < -2.5 && a.other && K.isVowel(a.other) && !K.benign(a.c, a.other, { stressed: true, beforeR: bestP.ph[i + 1] === "r" })) vowelSlip = { i: i, exp: a.c, got: a.other, stressed: true };
      });
    }
    const ok = gap < tau && !vowelSlip;
    return { ok: ok, why: ok ? "close enough" : vowelSlip ? "vowel" : "sounds differ", heard: got, pron: bestP, gap: gap, diffs: vowelSlip ? [vowelSlip] : diffs };
  };

  /* ---------- Lining up a stretch of speech with the words on the page ----------
     words: [{ text, prons }] for a window of the text; from: index in the window where the reader is
     expected to be. heard: greedy sounds with frames. Returns the words the speech covered, in
     order: [{ w: window index, heard: [sounds], complete }], plus skipped words. */
  K.lineUp = function (words, from, heard, opt) {
    opt = opt || {};
    const cols = [], wordAt = [], starts = [];
    words.forEach(function (w, k) {
      const p = w.prons && w.prons.length ? w.prons[0].ph : "";
      starts.push(cols.length);
      for (let i = 0; i < p.length; i++) { cols.push(p[i]); wordAt.push(k); }
    });
    starts.push(cols.length);
    const N = cols.length, M = heard.length, INF = 1e9;
    if (!N || !M) return { items: [], skipped: [], end: from };
    const D = [], B = [];
    for (let j = 0; j <= M; j++) { D.push(new Float64Array(N + 1).fill(INF)); B.push(new Int32Array(N + 1).fill(-1)); }
    /* Where the reader may start: at the expected word (free), a few words back (going back to fix
       or repeat), or a few words ahead (skipped). */
    for (let k = 0; k < words.length; k++) {
      const back = from - k, fwd = k - from;
      /* opt.reach { back, fwd, per }: looking for a reader who has got away from the pointer: any
         word within reach may be the start, at a small cost for each word of distance. */
      if (opt.reach) { if (back > opt.reach.back || fwd > opt.reach.fwd) continue; D[0][starts[k]] = opt.reach.per * Math.abs(back); B[0][starts[k]] = -2; continue; }
      if (back > (opt.noSkip ? 2 : 4) || fwd > (opt.noSkip ? 0 : 6)) continue;
      D[0][starts[k]] = back > 0 ? 0.25 * back : fwd > 0 ? 1.2 * fwd : 0;
      B[0][starts[k]] = -2;
    }
    const edgeC = opt.edge || 0.3;
    const insC = function (c, edge) { return edge ? edgeC : c === "x" || c === "h" ? 0.45 : 0.85; };
    const delC = function (col) { return cols[col] === "x" || cols[col] === "h" ? 0.55 : 1.0; };
    for (let j = 0; j <= M; j++) {
      for (let c = 0; c <= N; c++) {
        let v = D[j][c];
        /* skip a whole word at a word start */
        if (c > 0) {
          const d = D[j][c - 1] + delC(c - 1);
          if (d < v) { v = d; B[j][c] = 1; }
          const k = wordAt[c - 1];
          if (starts[k + 1] === c && !opt.noSkip) {
            const len = starts[k + 1] - starts[k], sk = D[j][starts[k]] + 0.9 + 0.15 * len;
            if (sk < v) { v = sk; B[j][c] = 3; }
          }
        }
        if (j > 0) {
          const ins = D[j - 1][c] + insC(heard[j - 1].c, c === 0 || c === N);
          if (ins < v) { v = ins; B[j][c] = 2; }
          if (c > 0) {
            const m = D[j - 1][c - 1] + K.subCost(cols[c - 1], heard[j - 1].c);
            if (m < v) { v = m; B[j][c] = 0; }
          }
        }
        D[j][c] = v;
      }
    }
    /* End anywhere: the speech may stop mid-sentence. */
    let endC = 0, ev = INF;
    for (let c = 0; c <= N; c++) { const v = D[M][c] + (starts.indexOf(c) >= 0 ? 0 : 0.6); if (v < ev) { ev = v; endC = c; } }
    const perWord = words.map(function () { return { heard: [], matched: 0, touched: false, skipped: false }; });
    let j = M, c = endC, startC = 0;
    while (j > 0 || c > 0) {
      const b = B[j][c];
      if (b === -2 || (b === -1 && j === 0)) { startC = c; break; }
      if (b === 0) { const k = wordAt[c - 1]; perWord[k].heard.unshift(heard[j - 1]); perWord[k].touched = true; if (cols[c - 1] === heard[j - 1].c) perWord[k].matched++; j--; c--; }
      else if (b === 1) { perWord[wordAt[c - 1]].touched = true; c--; }
      else if (b === 3) { const k = wordAt[c - 1]; perWord[k].skipped = true; c = starts[k]; }
      else if (b === 2) {
        /* An extra sound belongs to the word it sits next to. */
        const k = c > 0 ? wordAt[c - 1] : c < N ? wordAt[c] : -1;
        if (k >= 0 && c > starts[k] && c < starts[k + 1]) perWord[k].heard.unshift(heard[j - 1]);
        j--;
      } else break;
    }
    const firstW = cols.length ? wordAt[Math.min(startC, N - 1)] : 0;
    const lastW = endC > 0 ? wordAt[endC - 1] : firstW - 1;
    const items = [], skipped = [];
    for (let k = Math.min(firstW, from); k <= lastW; k++) {
      if (k < firstW) { if (k >= from) skipped.push(k); continue; }
      const pw = perWord[k], len = starts[k + 1] - starts[k];
      if (pw.skipped || !pw.heard.length) { skipped.push(k); continue; }
      const complete = k < lastW || endC === starts[k + 1];
      items.push({ w: k, heard: pw.heard, complete: complete, m: pw.matched, len: len });
    }
    return { items: items, skipped: skipped, start: firstW, end: lastW + 1, cost: ev };
  };

  /* Where in the text is the reader? (Version 23.) all: every word of the text, each with its
     sounds. ptr: the word expected next. Returns { lo, L }: a line-up (K.lineUp) of a window of the
     text that starts at word lo; L.items is empty when the sounds are not the text.
     Why: the first time a fluent nine-year-old read a 123-word passage aloud to the children's
     model, 13 words were lined up and the rest of her reading was never looked at. Two causes, both
     found by lining up what the model had written down for that reading:
     - Sounds before and after the text cost 0.3 each, so for a stretch of real speech with a few
       sounds heard differently, "none of this is the text" was the cheaper answer. opt.edge
       raises that cost (0.5 with the children's model).
     - After one bad guess the pointer sat twelve words ahead of her, further than a line-up may
       start, and nothing after that could be placed. So when a stretch cannot be placed near the
       pointer, or only as one poorly matched word some way off, it is looked for across the next
       seventy words (opt.refind), and taken only if two words or more line up with half their
       sounds heard exactly, and only if it fits the text as reading does (see fits below).
     With both, most of her 123 words were lined up, each stretch against the words she was reading
     (tests/engine.test.js has the count on a made-up reading of the same kind). */
  K.findLine = function (all, ptr, heard, opt) {
    opt = opt || {};
    const lo = Math.max(0, ptr - 4), hi = Math.min(all.length, ptr + 16);
    const L = K.lineUp(all.slice(lo, hi), ptr - lo, heard, opt);
    if (!opt.refind) return { lo: lo, L: L };
    const none = { items: [], skipped: [], start: ptr - lo, end: ptr - lo, cost: L.cost };
    const sum = function (L) {
      let m = 0, n = 0, used = 0;
      L.items.forEach(function (it) { m += it.m; n += it.len; used += it.heard.length; });
      return { m: m, n: n, words: L.items.length, each: L.cost / heard.length, cover: used / heard.length };
    };
    /* Is this the text, or somebody talking? Other talk can always be laid over a few words of
       the text ("that was a funny story" over "she was sleepy"), but it fits badly: measured on
       that reading and on fourteen sentences of household talk, the talk cost 0.45 or more for
       each sound heard and left sounds over, while her reading cost less, or used every sound. */
    const fits = function (g) { return g.words > 0 && (g.each <= 0.44 || (g.cover >= 0.95 && g.each <= 0.62)); };
    const g = sum(L), first = g.words ? lo + L.items[0].w : ptr, near = g.words > 0 && Math.abs(first - ptr) <= 2;
    if (heard.length < 9) {
      /* A short piece (a word or two): taken where the reader is, not as a reason to move on, and
         only if some of the word was really heard (a cough or an "um" has none of its sounds). */
      return near && g.m >= g.n * 0.34 ? { lo: lo, L: L } : { lo: lo, L: none };
    }
    const sure = fits(g) && g.m >= g.n * 0.5;
    if (sure && (near || g.words >= 2)) return { lo: lo, L: L };
    /* Not plainly the words at the pointer: is it plainly some other part of the text? */
    const lo2 = Math.max(0, ptr - 10), hi2 = Math.min(all.length, ptr + 70);
    const L2 = K.lineUp(all.slice(lo2, hi2), ptr - lo2, heard, Object.assign({}, opt, { reach: { back: 10, fwd: 70, per: 0.04 }, edge: Math.max(opt.edge || 0.3, 0.55) }));
    const g2 = sum(L2);
    if (g2.words >= 2 && g2.m >= g2.n * 0.5 && fits(g2)) return { lo: lo2, L: L2, found: true };
    /* Neither: words read badly at the pointer are still the reader's try at them. */
    if (near && fits(g) && g.m >= g.n * 0.34) return { lo: lo, L: L };
    return { lo: lo, L: none };
  };

  /* ---------- Finding the stretches of speech ----------
     One 20 ms frame at a time. A stretch starts when three frames in a row stand out from the room,
     and ends after a pause. Rebuilt in version 21 from recordings made on the family's laptop, in a
     room with other children talking:
     - The room's level is the quietest twentieth of the last six seconds: the gaps between words
       and sentences. It follows a room that gets louder as well as one that gets quieter. (Before,
       the level could only come down, so once the room got busier everything counted as speech and
       stretches ran on for 8 seconds.)
     - Inside a stretch, a frame far below its loudest point is a pause too, whatever the room does.
     - A stretch that reaches its longest length is cut at its quietest recent moment, not mid-sound,
       and what follows carries on as the next stretch.
     Version 22, from a test with two children in the same room (Dec 28, 2026): 20 of their 24 single
     words ran on to the 3.5-second limit. A bare laptop microphone in a lived-in room jumps about
     from one 20 ms frame to the next (from -55 to -40 dB there), so the quietest twentieth sat 6 dB
     under the usual frame and stray frames kept counting as voice: a stretch began before the word
     and never found its pause. For one word (cfg.smooth) the level is therefore averaged over five
     frames (100 ms) before it is compared, and the room's level is taken from the averaged levels:
     the room then stays within a couple of dB of itself, and a word stands clear of it. Tried on the
     same recordings, every word came out as its own stretch of 0.6 to 1.6 seconds and the room on
     its own gave none. A quiet ending ("wa-ter") used to be trimmed away with the pause, so more of
     the pause is kept (cfg.tail frames). Reading aloud is left as it was: there the averaged level
     dropped the quiet words between louder ones.
     cfg: { margin (dB over the room), floor (dB), end (quiet frames that end a stretch), max (frames),
            smooth (compare the level averaged over 100 ms), tail (quiet frames kept at the end; 8) }.
     frame() returns null or a finished stretch: { frames, voiced, peak, noise, cut }. */
  const VAD_AVG = 5;
  K.Vad = function () { this.noise = -60; this.noiseAvg = -60; this.level = -99; this.hist = []; this.histAvg = []; this.pw = []; this.n = 0; this.tail = 8; this.need = 6; this.reset(); };
  K.Vad.prototype.reset = function () { this.on = false; this.count = 0; this.quiet = 0; this.seg = []; this.lv = []; this.fl = []; this.pre = []; this.preLv = []; this.voiced = 0; this.peak = -99; this.pw = []; };
  K.Vad.prototype.loud = function (db, cfg) { return db > Math.max((cfg.smooth ? this.noiseAvg : this.noise) + cfg.margin, cfg.floor) && (!this.on || db > this.peak - 28); };
  K.Vad.prototype.frame = function (f, cfg) {
    let e = 0;
    for (let i = 0; i < f.length; i++) e += f[i] * f[i];
    e /= f.length || 1;
    const raw = 10 * Math.log10(e + 1e-12);
    this.pw.push(e); if (this.pw.length > VAD_AVG) this.pw.shift();
    let sum = 0;
    for (let i = 0; i < this.pw.length; i++) sum += this.pw[i];
    const avg = 10 * Math.log10(sum / this.pw.length + 1e-12);
    this.level = raw; this.n++;
    /* Both levels of the room are always kept up, so that going from reading to one word (or back)
       never starts from a level learned the other way. */
    this.hist.push(raw); if (this.hist.length > 300) this.hist.shift();
    this.histAvg.push(avg); if (this.histAvg.length > 300) this.histAvg.shift();
    /* The very first second of listening: the room is not known yet, so it is learned outright
       (before version 22 it was crept up on from -60 dB, and until it got there the room itself
       passed for a voice: a stretch of nothing at the start of the first listen). */
    const fresh = this.n <= 50;
    if (fresh || this.n % 5 === 0) {
      const low = function (h) { const s = h.slice().sort(function (a, b) { return a - b; }); return s[Math.floor(s.length * 0.05)]; }, k = fresh ? 1 : 0.3;
      this.noise = Math.max(-80, Math.min(-35, this.noise * (1 - k) + low(this.hist) * k));
      this.noiseAvg = Math.max(-80, Math.min(-35, this.noiseAvg * (1 - k) + low(this.histAvg) * k));
    }
    const db = cfg.smooth ? avg : raw, room = cfg.smooth ? this.noiseAvg : this.noise;
    /* A sound has to last: six loud frames, or eight when the level is averaged (averaging spreads
       a 40 ms tap on the table over five frames, and a tap is not a word). */
    this.tail = cfg.tail || 8; this.need = cfg.smooth ? 8 : 6; this.room = room;
    const loud = this.loud(db, cfg);
    if (!this.on) {
      this.pre.push(f); this.preLv.push(db);
      if (this.pre.length > 12) { this.pre.shift(); this.preLv.shift(); }
      this.count = loud ? this.count + 1 : 0;
      if (this.count >= 3 && this.n > 10) {              /* (not in the first fifth of a second: the room comes first) */
        this.on = true; this.seg = this.pre; this.lv = this.preLv; this.fl = this.lv.map(function (_, i, a) { return i >= a.length - 3; });
        this.pre = []; this.preLv = []; this.quiet = 0; this.voiced = this.count; this.peak = Math.max.apply(null, this.lv.slice(-3));
      }
      return null;
    }
    this.seg.push(f); this.lv.push(db); this.fl.push(loud);
    if (db > this.peak) this.peak = db;
    if (loud) { this.quiet = 0; this.voiced++; } else this.quiet++;
    if (this.quiet >= cfg.end) return this.close();
    if (this.seg.length >= cfg.max) {
      /* Cut where it was quietest in the last second and a bit, and keep going with the rest. */
      const from = Math.max(25, this.seg.length - 60);
      let at = this.seg.length - 1, low = Infinity;
      for (let i = from; i < this.seg.length; i++) if (this.lv[i] < low) { low = this.lv[i]; at = i; }
      const head = { frames: this.seg.slice(0, at + 1), voiced: this.fl.slice(0, at + 1).filter(Boolean).length, peak: this.peak, noise: room, cut: true };
      this.seg = this.seg.slice(at + 1); this.lv = this.lv.slice(at + 1); this.fl = this.fl.slice(at + 1);
      this.voiced = this.fl.filter(Boolean).length; this.peak = this.lv.length ? Math.max.apply(null, this.lv) : -99;
      let q = 0; for (let i = this.fl.length - 1; i >= 0 && !this.fl[i]; i--) q++;
      this.quiet = q;
      return head.voiced >= this.need && head.frames.length >= 10 ? head : null;
    }
    return null;
  };
  /* End the stretch now (the microphone was stopped or hushed). Null for a click or a bump. */
  K.Vad.prototype.close = function () {
    if (!this.on) return null;
    const out = { frames: this.seg.slice(0, Math.max(0, this.seg.length - Math.max(0, this.quiet - this.tail))), voiced: this.voiced, peak: this.peak, noise: this.room == null ? this.noise : this.room, cut: false };
    const pw = this.pw;
    this.reset();
    this.pw = pw;                 /* the room has not changed: only a fresh start (reset) forgets the last frames */
    return out.voiced >= this.need && out.frames.length >= 10 ? out : null;
  };

  root.EarsCore = K;
  if (typeof module !== "undefined" && module.exports) module.exports = K;
})(typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : globalThis);
