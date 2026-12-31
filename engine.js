/* Story Trail engine: listening math, lesson planning and progress rules.
   Pure logic with no page or network access, so it can be tested on its own
   and reused if the app moves to another host. */
(function (root) {
  const RR = (root.RR = root.RR || {});
  const C = RR.CURR;
  const E = (RR.engine = {});

  /* ================= Text normalisation ================= */
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = { 20: "twenty", 30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety" };
  function numWords(n) {
    if (n < 20) return [ONES[n]];
    if (n < 100) { const o = n % 10; return o ? [TENS[n - o], ONES[o]] : [TENS[n]]; }
    if (n < 1000) { const r = n % 100; return [ONES[(n - r) / 100], "hundred"].concat(r ? numWords(r) : []); }
    return null;
  }
  /* Words that sound the same count as the same word when listening. */
  const HOMO = {
    too: "to", two: "to", their: "there", theyre: "there", sea: "see", know: "no", knew: "new",
    write: "right", buy: "by", bye: "by", four: "for", eight: "ate", won: "one", son: "sun",
    hear: "here", wood: "would", hour: "our", bee: "be", eye: "i", mail: "male", tale: "tail",
    whole: "hole", knight: "night", meet: "meat", weak: "week", plain: "plane", road: "rode",
    sail: "sale", weight: "wait", dear: "deer", flour: "flower", pear: "pair", bare: "bear",
    blew: "blue", hi: "high", maid: "made", knot: "not", sew: "so", wear: "where", witch: "which",
    cent: "sent", scent: "sent", steal: "steel", piece: "peace", threw: "through", okay: "ok",
    red: "read", reed: "read", mister: "mr", missus: "mrs", doctor: "dr", mum: "mom", mommy: "mom",
    daddy: "dad", inn: "in", ant: "aunt", aunt: "aunt", wring: "ring", wrap: "rap", haul: "hall",
    paws: "pause", tied: "tide", rose: "rows", nose: "knows", toad: "towed", grown: "groan",
    grey: "gray", colour: "color", favourite: "favorite", centre: "center", theatre: "theater",
    travelled: "traveled", travelling: "traveling", cancelled: "canceled", alright: "allright",
  };
  function bare(raw) {
    return String(raw).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  /* Add every exact sound-alike from the pronouncing dictionary to the hand-made list above. */
  String(C.soundAlikes || "").split("|").forEach(function (g) {
    const ws = g.split(" "), head = HOMO[ws[0]] || ws[0];
    ws.slice(1).forEach(function (w) { if (!(w in HOMO) && w !== head) HOMO[w] = head; });
  });

  E.tokens = function (text) {
    const out = [];
    String(text || "").replace(/[’'`]/g, "").split(/[\s\-–—\/]+/).forEach(function (raw) {
      const w = bare(raw);
      if (!w) return;
      if (/^\d+$/.test(w) && w.length <= 3) {
        numWords(parseInt(w, 10)).forEach(function (x) { out.push(HOMO[x] || x); });
        return;
      }
      out.push(HOMO[w] || w);
    });
    return out;
  };
  /* Plain lower-case words with no sound-alike folding, for spelling-level checks. */
  E.plainWords = function (text) {
    return String(text || "").replace(/[’`]/g, "'").toLowerCase().split(/[^a-z']+/).map(function (w) { return w.replace(/^'+|'+$/g, "").replace(/'s$/, ""); }).filter(Boolean);
  };
  E.clean = function (displayWord) {
    return String(displayWord).replace(/[’`]/g, "'").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "").replace(/'s$/, "");
  };

  const COMMON = new Set("the a an and but or so if we he she it they you i my your his her our their this that these those then when what who why how in on at to of for with from by is are was were be been do does did not no yes".split(" "));
  /* Names are hard for speech recognition, so they are never counted as reading errors. */
  const ABBR = /^(mr|mrs|ms|dr|st|jr)\.$/i;
  const NAMES = new Set(C.names);
  E.properNouns = function (text, extra) {
    const set = new Set();
    let sentenceStart = true;
    String(text || "").split(/\s+/).filter(Boolean).forEach(function (p) {
      const opensQuote = /^["“‘(]/.test(p);
      const word = p.replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, "");
      const capital = word && /^[A-Z][a-z]/.test(word);
      const base = word.replace(/['’]s$/, "");
      if (capital && ((!sentenceStart && !opensQuote) || NAMES.has(base.toLowerCase()))) {
        E.tokens(word).concat(E.tokens(base)).forEach(function (t) { if (!COMMON.has(t)) set.add(t); });
      }
      sentenceStart = /[.!?:]["”’')]*$/.test(p) && !ABBR.test(p);
    });
    (extra || []).forEach(function (name) {
      E.tokens(name).forEach(function (t) { if (!COMMON.has(t)) { set.add(t); set.add(t + "s"); } });
    });
    return set;
  };

  /* Split text into the words shown on screen, each tied to the tokens we listen for. */
  /* Little words that run together in fluent speech ("of the", "in a"). Listening models miss
     them often, so for a reader past the early stops they are never counted as misread inside a
     passage. A beginner's short sentences are judged in full. */
  const LITTLE = new Set(("the a an and of to in it is was he she we they you i at on for with his her its as but or be had has have that this from " +
    "were are by not so if do did my me him them then than there their will would could can up out no us am been our your").split(" "));
  E.littleWords = LITTLE;
  E.layout = function (pages, names, opt) {
    const words = [], T = [];
    pages.forEach(function (txt, p) {
      String(txt).split(/\s+/).filter(Boolean).forEach(function (disp) {
        const toks = E.tokens(disp);
        words.push({ text: disp, page: p, t0: T.length, n: toks.length });
        toks.forEach(function (t) { T.push(t); });
      });
    });
    /* With sound-level listening (the standalone app) names are judged like any other word. */
    const lenient = RR.STANDALONE ? new Set() : E.properNouns(pages.join(" "), names);
    if (opt && opt.fluent) LITTLE.forEach(function (w) { lenient.add(HOMO[w] || w); });
    return { words: words, T: T, lenient: lenient, fluent: !!(opt && opt.fluent), pages: pages.length };
  };

  /* ================= Matching what was heard to the text ================= */
  function editDistance1(a, b) {
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
    }
    return edits + (la - i) + (lb - j) <= 1;
  }
  function sameStem(a, b) {
    if (a === b) return true;
    const x = a.length <= b.length ? a : b, y = a.length <= b.length ? b : a;
    if (x.length < 2) return false;
    if (y.indexOf(x) === 0 && ["s", "es", "ed", "d", "ing"].indexOf(y.slice(x.length)) >= 0) return true;
    const last = x[x.length - 1];
    if (y === x + last + "ed" || y === x + last + "ing") return true;
    if (last === "e" && (y === x.slice(0, -1) + "ing")) return true;
    if (last === "y" && (y === x.slice(0, -1) + "ies" || y === x.slice(0, -1) + "ied")) return true;
    return false;
  }
  E.same = function (target, heard) { return (HOMO[target] || target) === (HOMO[heard] || heard); };

  /* Speech-to-text sometimes splits or joins compound words; undo that where the text shows how. */
  function fixCompounds(H, Tset) {
    const out = [];
    for (let i = 0; i < H.length; i++) {
      const a = H[i], b = H[i + 1];
      if (b && Tset.has(a + b) && !(Tset.has(a) && Tset.has(b))) { out.push(a + b); i++; continue; }
      if (!Tset.has(a) && a.length >= 4) {
        let split = null;
        for (let k = 2; k <= a.length - 2 && !split; k++) {
          if (Tset.has(a.slice(0, k)) && Tset.has(a.slice(k))) split = [a.slice(0, k), a.slice(k)];
        }
        if (split) { out.push(split[0], split[1]); continue; }
      }
      out.push(a);
    }
    return out;
  }

  /* Does what was heard look like an attempt at this word? Only used for the last words said. */
  function resembles(t, h) {
    if (editDistance1(t, h) || sameStem(t, h)) return true;
    if (t[0] === h[0] && Math.abs(t.length - h.length) <= 2) return true;
    return t.length >= 3 && h.length >= 3 && t.slice(-2) === h.slice(-2) && Math.abs(t.length - h.length) <= 1;
  }
  /* Follow the reader through the text one heard word at a time. The place moves forward only when a
     heard word matches the word expected next, or one of the two after it, so the marker never runs
     ahead of the reader. A word passed without a match is "skip": read wrong or left out.
     Children often back up and read a few words again. So a jump ahead onto a word that was also
     among the last few words read needs the next heard word to agree before it counts. */
  E.follow = function (T, H, lenient) {
    const n = T.length, st = new Array(n), alt = new Array(n), loose = [];
    const isName = function (k) { return !!lenient && lenient.has(T[k]) && !LITTLE.has(T[k]); };
    const isLittle = function (k) { return !!lenient && lenient.has(T[k]) && LITTLE.has(T[k]); };
    /* "I" and "a" are too short for speech-to-text to catch reliably, so leaving one out is never
       counted against the reader. */
    const soft = function (k) { return isName(k) || isLittle(k) || T[k].length === 1; };
    const recent = function (p, h) { for (let b = 1; b <= 4 && p - b >= 0; b++) if (T[p - b] === h) return true; return false; };
    let p = 0, miss = 0;
    const sc = new Array(n);
    for (let j = 0; j < H.length && p < n; j++) {
      const h = H[j];
      /* Going back to fix a word ("fair ... far"): the fix counts, and the place does not move. */
      let fixed = -1;
      for (let b = 1; b <= 3 && p - b >= 0; b++) if (T[p - b] === h && st[p - b] === "skip") { fixed = p - b; break; }
      if (fixed >= 0) { st[fixed] = "ok"; sc[fixed] = alt[fixed] || true; alt[fixed] = undefined; continue; }
      let k = -1;
      for (let d = 0; d <= 2 && p + d < n; d++) {
        if (T[p + d] !== h) continue;
        if (d === 0 || !recent(p, h) || p + d === n - 1 || (j + 1 < H.length && H[j + 1] === T[p + d + 1])) { k = d; break; }
      }
      if (k < 0 && isName(p)) k = 0;                          /* names: accept whatever was heard */
      if (k >= 0) {
        /* The words said just before this match were the tries at the words passed over. */
        const hard = [];
        for (let d = 0; d < k; d++) { if (soft(p + d)) st[p + d] = "ok"; else { st[p + d] = "skip"; hard.push(p + d); } }
        for (let d = 0; d < hard.length; d++) {
          const said = loose[loose.length - hard.length + d];
          if (said) alt[hard[d]] = said;
        }
        st[p + k] = "ok"; p += k + 1; miss = 0; loose.length = 0;
        continue;
      }
      miss++; loose.push(h);
      if (miss >= 3) {
        /* Lost the place: look ahead for the last heard words in a row (three for a long jump). */
        for (let q = p + 2; q < Math.min(n - 1, p + 60); q++) {
          const need = q - p > 12 ? 3 : 2;
          let hit = q + need <= n;
          for (let b = 0; hit && b < need; b++) if (T[q + b] !== H[j - need + 1 + b]) hit = false;
          if (!hit) continue;
          for (let d = p; d < q; d++) st[d] = soft(d) ? "ok" : "skip";
          for (let b = 0; b < need; b++) st[q + b] = "ok";
          /* Words heard just before the matching run may have been read right too. */
          for (let b = 1; b <= miss - need && q - b >= p && H[j - need + 1 - b] === T[q - b]; b++) st[q - b] = "ok";
          p = q + need; miss = 0; loose.length = 0;
          break;
        }
      }
    }
    return { pos: p, st: st, alt: alt, sc: sc, loose: loose.slice() };
  };

  /* What kind of slip was it? This is what a tutor listens for: the same word can be missed in
     different ways, and each way calls for a different lesson.
       "ending"    jumped read as jump, or cat read as cats
       "lookalike" stopped read as stomped: starts and ends alike, wrong in the middle
       "vowel"     sat read as sit: every letter right but the vowel
       "left out"  nothing was said for it
       "other"     anything else */
  const ENDINGS = ["s", "es", "ed", "d", "ing", "er", "ly", "est"];
  const skeleton = function (w) { return w.replace(/[aeiou]+/g, "*"); };
  E.miscue = function (target, heard) {
    const t = E.plain(String(target || "")).toLowerCase(), h = String(heard || "").toLowerCase();
    if (!h) return "left out";
    if (t === h) return "other";
    for (let i = 0; i < ENDINGS.length; i++) {
      const e = ENDINGS[i];
      if (t === h + e || h === t + e || (t.slice(-e.length) === e && h.length >= 2 && t.indexOf(h) === 0 && t.length - h.length <= 4)) return "ending";
    }
    if (t.length >= 3 && h.length >= 3 && skeleton(t) === skeleton(h) && t.length === h.length) return "vowel";
    if (t.length >= 4 && h.length >= 3 && t[0] === h[0] && (t.slice(0, 2) === h.slice(0, 2) || t.slice(-2) === h.slice(-2))) return "lookalike";
    return "other";
  };
  /* One word read on its own. Two-letter words (at, in, is) are the hardest thing there is for
     speech-to-text: said alone, "at" comes back as "hat" or "add" about as often as "at". These are
     the mishearings that are not plausible misreadings, so they count as the word. In a sentence the
     word has to be heard exactly. */
  const SHORT_OK = {
    at: ["add", "ad", "hat", "that"], an: ["and", "ann", "anne", "ahn"], "in": ["inn", "n", "en"], it: ["hit", "its"], is: ["his", "iz"],
    as: ["has", "az"], am: ["ham", "m", "em"], on: ["awn", "an"], up: ["yup", "uh"], "if": ["f", "ef"], us: ["bus"], of: ["uv", "have"],
  };
  E.heardWord = function (target, tokens) {
    const t = E.tokens(target)[0];
    if (!t) return false;
    if (t.length === 1) return tokens.length > 0;
    const alts = SHORT_OK[t] || [];
    return tokens.some(function (h) { return h === t || alts.indexOf(h) >= 0; });
  };
  /* Could the two be the same word heard slightly wrong? Used to decide which words get a second
     listen on their own. */
  E.near = function (target, heard) { return !!heard && target !== heard && resembles(target, heard); };

  /* Heard words, tidied so that split or joined compound words line up with the text. */
  E.heard = function (layout, heardText) {
    if (!layout.Tset) layout.Tset = new Set(layout.T);
    return fixCompounds(E.tokens(heardText), layout.Tset);
  };
  /* Did the reader pause at sentence ends? tAt[k] is when word k was heard. The app gets words, not
     sound, so all it can do is compare the gap after a period with this reader's usual gap between
     words in the same reading. If the words arrive in clumps, the timing is too coarse to judge and
     no estimate is given (n is 0). */
  E.pauses = function (layout, tAt, reached) {
    const ends = {}, within = [], bound = [];
    layout.words.forEach(function (w) { if (w.n && /[.!?]["”’')]*$/.test(w.text)) ends[w.t0 + w.n - 1] = true; });
    for (let k = 0; k + 1 < reached; k++) {
      if (tAt[k] == null || tAt[k + 1] == null) continue;
      (ends[k] ? bound : within).push(tAt[k + 1] - tAt[k]);
    }
    if (within.length < 12 || !bound.length) return { n: 0, p: 0 };
    if (within.filter(function (g) { return g < 60; }).length > within.length * 0.5) return { n: 0, p: 0, coarse: true };
    const sorted = within.slice().sort(function (x, y) { return x - y; }), med = sorted[Math.floor(sorted.length / 2)];
    const need = Math.max(med * 1.5, med + 250);
    return { n: bound.length, p: bound.filter(function (g) { return g >= need; }).length };
  };
  /* Version 26. How long a reading at the reader's own pace took, counted the way a teacher with a
     one-minute timer would. A nine-year-old timed by her father read 74 words a minute; the app,
     which ran its clock from the first voice to the last, had written down 51. So:
     - the clock starts at the first word of the story and stops at the last one: talk in the room
       before or after is not reading time;
     - a stop counts for three seconds at most (a teacher tells the word after three seconds);
     - a paused or switched-off microphone is not reading time.
     x: { n: words read, start, end: first and last voice, voice: [[from, to]], marks: [{ i: which
     word, t: when it was heard }], out: [[from, to]] } with all times in ms on one clock.
     Words the listening did not make out are given room (1.5 s each), so a poor listening makes
     the clock run long, never short. */
  E.STOP_MAX = 3000;
  E.readClock = function (x) {
    const out = (x.out || []).slice().sort(function (a, b) { return a[0] - b[0]; });
    /* Time with the pauses taken out. */
    const P0 = function (t) { let gone = 0; out.forEach(function (o) { if (t > o[0]) gone += Math.min(t, o[1]) - o[0]; }); return t - gone; };
    let S = P0(x.start), Z = Math.max(S, P0(x.end));
    const whole = Z - S;
    /* The words in the order of the text: the longest run whose times also go forward. */
    const m = (x.marks || []).filter(function (k) { return k.t >= x.start - 2000 && k.t <= x.end + 2000 && k.i < x.n; })
      .map(function (k) { return { i: k.i, t: P0(k.t) }; }).sort(function (a, b) { return a.i - b.i; });
    const len = [], prev = [];
    let top = -1;
    m.forEach(function (k, a) {
      len[a] = 1; prev[a] = -1;
      for (let b = 0; b < a; b++) if (m[b].t <= k.t && m[b].i < k.i && len[b] + 1 > len[a]) { len[a] = len[b] + 1; prev[a] = b; }
      if (top < 0 || len[a] > len[top]) top = a;
    });
    let marks = [];
    for (let a = top; a >= 0; a = prev[a]) marks.unshift(m[a]);
    if (marks.length < Math.max(5, x.n * 0.3)) marks = [];          /* too few to go by: the voice alone */
    if (marks.length) {
      const a = marks[0], z = marks[marks.length - 1];
      S = Math.min(a.t, Math.max(S, a.t - a.i * 1500 - 300));
      Z = Math.max(z.t, Math.min(Z, z.t + (x.n - 1 - z.i) * 1500 + 1000));
    }
    /* Stops: stretches with no voice and no word of the story. */
    const on = (x.voice || []).map(function (v) { return [P0(v[0]), P0(v[1])]; }).concat(marks.map(function (k) { return [k.t, k.t + 300]; }))
      .filter(function (v) { return v[1] >= S && v[0] <= Z; }).sort(function (a, b) { return a[0] - b[0]; });
    const stops = [];
    let at = S;
    on.concat([[Z, Z]]).forEach(function (v) { if (v[0] - at > E.STOP_MAX) stops.push([at, v[0]]); at = Math.max(at, v[1]); });
    const spent = function (u, v) {
      let t = v - u;
      stops.forEach(function (s) { if (s[0] >= u - 1000 && s[1] <= v + 1) t -= s[1] - s[0] - E.STOP_MAX; });
      return Math.max(0, t);
    };
    let ms = 0, u = S;
    marks.forEach(function (k, j) {
      const t = spent(u, k.t);
      ms += j ? Math.min(t, (k.i - marks[j - 1].i) * E.STOP_MAX) : t;
      u = k.t;
    });
    ms += spent(u, Z);
    return { ms: Math.round(Math.min(whole, ms)), whole: Math.round(whole) };
  };
  E.score = function (layout, heardText, ms) {
    const T = layout.T, H = E.heard(layout, heardText);
    const f = E.follow(T, H, layout.lenient);
    let pos = f.pos;
    /* What was said after the last matched word. Right at the end of the text it was a try at the
       last word or two. Anywhere else it counts as a wrong try only if it sounds like the next word,
       because a reader who stops part-way often says something else ("I'm done", "Dad!"). */
    const tail = f.loose.slice(-2), atEnd = pos >= T.length - 2;
    for (let k = 0; k < tail.length && pos < T.length; k++) {
      if (layout.lenient.has(T[pos]) || (!atEnd && !resembles(T[pos], tail[k]))) break;
      if (T[pos].length === 1) { f.st[pos] = "ok"; pos++; continue; }
      f.st[pos] = "skip"; f.alt[pos] = tail[k]; pos++;
    }
    let attempted = 0, correct = 0;
    const missed = [], wordStatus = [], heardAs = {}, fixed = [];
    layout.words.forEach(function (w, wi) {
      if (!w.n) { wordStatus.push("skip"); return; }
      let st = "ok";
      for (let k = w.t0; k < w.t0 + w.n; k++) {
        if (k >= pos) { st = "none"; break; }
        if (f.st[k] !== "ok") st = "miss";
        if (f.sc && f.sc[k]) fixed.push(wi);
      }
      wordStatus.push(st);
      if (st === "none") return;
      attempted++;
      if (st === "ok") { correct++; return; }
      const cw = E.clean(w.text).toLowerCase();
      missed.push(cw);
      if (w.n === 1 && f.alt[w.t0] && !(cw in heardAs)) heardAs[cw] = f.alt[w.t0];
    });
    const uniq = missed.filter(function (w, i) { return w && missed.indexOf(w) === i; });
    const total = layout.words.filter(function (w) { return w.n; }).length;
    let wcpm = ms > 0 && attempted >= 30 && ms >= 12000 ? Math.round(correct / (ms / 60000)) : null;
    if (wcpm != null && wcpm > 230) wcpm = null;              /* faster than anyone reads aloud: not a real reading */
    return { heard: H.length, reached: pos, total: total, attempted: attempted, correct: correct, accuracy: attempted ? correct / attempted : 0, wcpm: wcpm, missed: uniq, heardAs: heardAs, wordStatus: wordStatus, fixed: fixed };
  };

  /* ================= Word structure ================= */
  const GRAPH = ["tch", "dge", "igh", "sh", "ch", "th", "wh", "ph", "ck", "ng", "qu", "kn", "wr", "ai", "ay", "ee", "ea", "oa", "ow", "oo", "ou", "oi", "oy", "aw", "au", "ar", "or", "er", "ir", "ur", "ll", "ss", "ff", "zz"];
  E.graphemes = function (word) {
    const w = String(word).toLowerCase(), out = [];
    const silentE = /[aeiou][^aeiouwxy]e$/.test(w) && w.length >= 3;
    let i = 0;
    while (i < w.length) {
      let g = null;
      for (let k = 0; k < GRAPH.length; k++) if (w.startsWith(GRAPH[k], i)) { g = GRAPH[k]; break; }
      if (!g) g = w[i];
      out.push({ g: g, silent: silentE && i === w.length - 1 });
      i += g.length;
    }
    return out;
  };

  /* Rough syllable split, used only when a word has no hand-marked breaks. */
  E.syllables = function (word) {
    const w = String(word).toLowerCase().replace(/[^a-z]/g, ""), n = w.length;
    const isV = function (i) {
      const c = w[i];
      if (c === "u" && i > 0 && w[i - 1] === "q") return false;
      return "aeiou".indexOf(c) >= 0 || (c === "y" && i > 0);
    };
    const groups = [];
    let i = 0;
    while (i < n) {
      if (!isV(i)) { i++; continue; }
      let j = i;
      while (j + 1 < n && isV(j + 1)) {
        const pair = w[j] + w[j + 1];
        const ion = pair === "io" && j > 0 && "tsc".indexOf(w[j - 1]) >= 0 && w[j + 2] === "n";
        if ((pair === "ia" || pair === "ua" || pair === "eo" || pair === "iu" || (pair === "io" && !ion)) ) break;
        j++;
      }
      groups.push([i, j]); i = j + 1;
    }
    const endsCle = n >= 3 && w.slice(-2) === "le" && "aeiou".indexOf(w[n - 3]) < 0;
    if (groups.length > 1) {
      const last = groups[groups.length - 1];
      if (last[0] === n - 1 && w[n - 1] === "e" && !endsCle) groups.pop();
      else if (/[^aeioutd]ed$/.test(w)) groups.pop();
      else if (/[^aeiousxz]es$/.test(w) && !/(sh|ch)es$/.test(w)) groups.pop();
    }
    if (groups.length <= 1) return [w];
    const cuts = [];
    for (let k = 0; k < groups.length - 1; k++) {
      const cs = groups[k][1] + 1, ce = groups[k + 1][0], len = ce - cs;
      let cut;
      if (k === groups.length - 2 && endsCle) cut = n - 3;
      else if (len <= 1) cut = cs;
      else {
        const pair = w.slice(cs, cs + 2), dig = ["sh", "ch", "th", "ph", "wh"].indexOf(pair) >= 0;
        if (len === 2) cut = dig ? cs : pair === "ck" ? cs + 2 : cs + 1;
        else cut = dig ? cs + 2 : cs + 1;
      }
      cuts.push(Math.max(cut, (cuts[cuts.length - 1] || 0) + 1));
    }
    const out = [];
    let prev = 0;
    cuts.forEach(function (c) { out.push(w.slice(prev, c)); prev = c; });
    out.push(w.slice(prev));
    return out.filter(Boolean);
  };

  /* Hand-marked syllables ("rab·bit") win over the heuristic. */
  const DOTS = {};
  const WORD_UNIT = {};
  C.units.forEach(function (u, idx) {
    u.words.forEach(function (w) {
      const plain = w.replace(/·/g, "").toLowerCase();
      if (w.indexOf("·") >= 0) DOTS[plain] = w.toLowerCase().split("·");
      WORD_UNIT[plain] = idx;
    });
    u.extra.forEach(function (w) { if (!(w in WORD_UNIT)) WORD_UNIT[w.toLowerCase()] = idx; });
  });
  C.passages.forEach(function (p) { p.focus.forEach(function (f) { DOTS[f[0].replace(/·/g, "").toLowerCase()] = f[0].toLowerCase().split("·"); }); });
  E.plain = function (w) { return String(w).replace(/·/g, ""); };
  E.chunks = function (word, marked) {
    if (marked && marked.indexOf("·") >= 0) return marked.toLowerCase().split("·");
    const w = String(word).toLowerCase();
    return DOTS[w] || E.syllables(w);
  };

  const HEART = {};
  Object.keys(C.heart).forEach(function (w) { HEART[w.toLowerCase()] = C.heart[w]; });
  E.heartPart = function (w) { return HEART[String(w).toLowerCase()] || null; };

  const PATTERN_UNIT = { cvc: 2, double: 4, digraph: 5, blends: 6, ngnk: 7, vce: 8, vteam1: 10, vteam2: 11, rctrl: 12, diph: 13, softsilent: 14, endings: 15, multi: 16, affix: 17 };
  E.patternUnit = PATTERN_UNIT;
  E.patternName = {
    cvc: "short vowel words", double: "ck and double letters", digraph: "sh, ch, th, wh", blends: "blends",
    ngnk: "ng and nk", vce: "magic e", vteam1: "ai, ay, ee, ea", vteam2: "oa, ow, igh, y",
    rctrl: "ar, or, er, ir, ur", diph: "oo, ou, ow, oi, oy, aw", softsilent: "soft c and g, silent letters",
    endings: "word endings", multi: "long words", affix: "prefixes and suffixes", sight: "heart words",
  };
  /* Which spelling pattern is this word practice for? Lets the app find gaps by pattern. */
  E.tagWord = function (word) {
    const w = String(word).toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return null;
    if (HEART[w]) return "sight";
    if (w in WORD_UNIT) return C.units[WORD_UNIT[w]].pattern;
    const syl = E.syllables(w).length;
    if (syl >= 2 && (/(tion|sion|ture|ous|ness|ment|ful|less|able|ible)$/.test(w) || /^(un|dis|mis|pre|non|over|inter|trans|sub)[a-z]{4,}/.test(w))) return "affix";
    if (syl >= 3) return "multi";
    if (syl === 2) return /(ed|ing|es|ies|ied|est)$/.test(w) && w.length >= 5 ? "endings" : "multi";
    if (/ed$/.test(w) && w.length >= 5) return "endings";
    if (/^kn|^wr|mb$|ph|dge$|tch$|c[eiy]|[^g]ge$|^g(em|erm|ym)/.test(w)) return "softsilent";
    if (/oo|ou|ow|oi|oy|aw|au/.test(w)) return "diph";
    if (/ar|or|er|ir|ur/.test(w)) return "rctrl";
    if (/oa|igh|ie|[^aeiou]y$/.test(w) && w.length > 2) return "vteam2";
    if (/ai|ay|ee|ea/.test(w)) return "vteam1";
    if (/[aeiou][^aeiou]e$/.test(w)) return "vce";
    if (/(ng|nk)$/.test(w)) return "ngnk";
    if (/^[bcdfgps][lr]|^s[cklmnptw]|^tw|[lmnsf][dptk]$|mp$|nd$|nt$/.test(w)) return "blends";
    if (/sh|ch|th|wh/.test(w)) return "digraph";
    if (/(ck|ff|ll|ss|zz)$/.test(w)) return "double";
    return "cvc";
  };

  /* ================= Decodable text ================= */
  const allowedCache = {};
  E.allowed = function (unitIdx) {
    if (allowedCache[unitIdx]) return allowedCache[unitIdx];
    const set = new Set();
    for (let u = 0; u <= unitIdx && u < C.units.length; u++) {
      C.units[u].words.forEach(function (w) { set.add(E.plain(w).toLowerCase()); });
      C.units[u].extra.forEach(function (w) { set.add(w.toLowerCase()); });
      C.units[u].sight.forEach(function (w) { set.add(w.toLowerCase()); });
    }
    return (allowedCache[unitIdx] = set);
  };
  function inflectedOk(w, set) {
    const tries = [];
    [["es", ""], ["ed", ""], ["d", ""], ["ing", ""], ["ing", "e"], ["er", ""], ["est", ""], ["ly", ""], ["ies", "y"], ["ied", "y"], ["ier", "y"], ["iest", "y"]].forEach(function (p) {
      if (w.length > p[0].length + 1 && w.slice(-p[0].length) === p[0]) {
        const base = w.slice(0, -p[0].length);
        tries.push(base + p[1]);
        if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) tries.push(base.slice(0, -1));
      }
    });
    return tries.some(function (t) { return set.has(t); });
  }
  E.decodable = function (text, unitIdx) {
    const set = E.allowed(unitIdx), bad = [];
    E.plainWords(text).forEach(function (w) {
      if (set.has(w)) return;
      if (w.length > 2 && w[w.length - 1] === "s" && set.has(w.slice(0, -1))) return;
      if (unitIdx >= 15 && inflectedOk(w, set)) return;
      if (bad.indexOf(w) < 0) bad.push(w);
    });
    return { ok: bad.length === 0, bad: bad };
  };

  /* ================= Readers and memory ================= */
  function rid() { return "r" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
  function freshUnit() { return { ptrW: 0, ptrS: 0, passes: 0, low: 0, n: 0, intro: [] }; }
  E.newReader = function (o) {
    return {
      v: 4, id: rid(), name: o.name, age: o.age, ageAt: Date.now(), avatar: o.avatar || "🦊", interests: o.interests || [],
      level: o.level || 0, placed: !!o.placed, createdAt: Date.now(), updatedAt: Date.now(),
      minutes: null, noMic: false, rate: null,
      sessionCount: 0, stars: 0, fixed: 0, sessions: [],
      words: {}, patterns: {}, letters: {}, sight: {}, parts: {}, pm: {}, comp: {}, stickers: [],
      unit: freshUnit(), seen: { passages: [], listen: [] }, last: null, resume: null, next: null, pause: null,
      pa: {}, mis: {}, misw: [], eval: null, speed: 0,
    };
  };
  E.setLevel = function (r, level) {
    r.level = Math.max(0, Math.min(C.levels.length - 1, level));
    r.unit = freshUnit(); r.next = null; r.resume = null;
  };
  E.gradeForAge = function (age) { return Math.max(0, Math.min(8, age - 5)); };

  E.letterKnown = function (r, l) { const e = r.letters[l]; return !!e && e[1] >= 3 && e[1] / e[0] >= 0.7; };
  /* A reader's age moves on by itself: one year for each year since it was last set. */
  E.growUp = function (r, now) {
    now = now || Date.now();
    if (!r.ageAt) { r.ageAt = r.createdAt || now; return false; }
    const YEAR = 365.25 * 86400000, years = Math.floor((now - r.ageAt) / YEAR);
    if (years < 1 || !(r.age > 0)) return false;
    r.age = Math.min(14, r.age + years); r.ageAt += years * YEAR;
    return true;
  };
  E.knownLetters = function (r) { return C.letterOrder.filter(function (l) { return E.letterKnown(r, l); }); };

  /* ---------- Can Pip judge this reader's words by ear? ----------
     The listening model learned from grown-ups' voices. It hears a nine-year-old well enough to
     follow a passage, and it cannot make out a five-year-old at all (measured, Dec 2026). For a
     reader it cannot hear, judging words by ear only teaches the child that Pip does not listen:
     so their spoken words are tries (answered warmly, never marked wrong), and what they know is
     checked by tapping (the letter for a sound, the word Pip says).
       "try":   6 and under to begin with, and always 4 and under.
       "judge": 7 and up to begin with.
     Then the evidence decides. Whenever Pip has just said a word and the reader says it back, the
     word was almost surely said right, so whether the model matched it shows how well it hears this
     child (E.noteEar). After eight such words: matched 70% or more, the reader is judged by ear;
     under 45%, their words become tries. A grown-up can fix the choice (r.ear.mode). */
  E.earMode = function (r) {
    if (!r) return "judge";
    const e = r.ear || {}, age = r.age || 7;
    if (e.mode === "try" || e.mode === "judge") return e.mode;
    if (age <= 4) return "try";
    return e.auto || (age <= 6 ? "try" : "judge");
  };
  E.noteEar = function (r, ok) {
    if (!r) return;
    const e = r.ear || (r.ear = {});
    e.n = (e.n || 0) + 1; e.ok = (e.ok || 0) + (ok ? 1 : 0);
    if (e.n > 24) { e.n *= 0.75; e.ok *= 0.75; }                 /* the last few weeks count most */
    if (e.n >= 8) { const rate = e.ok / e.n; if (rate >= 0.7) e.auto = "judge"; else if (rate < 0.45) e.auto = "try"; }
  };
  E.noteLetter = function (r, l, ok) { const e = r.letters[l] || (r.letters[l] = [0, 0]); e[0]++; if (ok) e[1]++; };
  E.sightKnown = function (r, w) { const e = r.sight[w.toLowerCase()]; return !!e && e[1] >= 2; };

  /* Trouble words come back on a widening schedule until they have been read right four times.
     Words practiced least recently come first, so the same few do not repeat every day. A word that
     keeps failing three sessions running is "parked" for a grown-up to check: the microphone may be
     mishearing it. */
  const GAPS = [1, 1, 2, 4, 8];
  E.noteWord = function (r, word, ok) {
    const w = String(word).toLowerCase();
    if (!w) return;
    const now = r.sessionCount, e = r.words[w];
    if (!ok) {
      const tries = !e ? 0 : e.last === now ? (e.tries || 0) : (e.tries || 0) + 1;
      r.words[w] = { box: 1, due: now + 1, miss: (e ? e.miss : 0) + (e && e.last === now ? 0 : 1), tries: tries, last: now };
      if (tries >= 3) r.words[w].parked = true;
      const keys = Object.keys(r.words);
      if (keys.length > 120) {
        keys.sort(function (a, b) { return r.words[b].box - r.words[a].box || r.words[a].miss - r.words[b].miss; });
        delete r.words[keys[0]];
      }
    } else if (e && e.last !== now) {
      e.box++; e.tries = 0; e.last = now; delete e.parked;
      if (e.box >= 5) { delete r.words[w]; r.fixed = (r.fixed || 0) + 1; }
      else e.due = now + GAPS[e.box - 1];
    }
  };
  E.dueWords = function (r, max) {
    return Object.keys(r.words).filter(function (w) { return !r.words[w].parked && r.words[w].due <= r.sessionCount; })
      .sort(function (a, b) {
        const x = r.words[a], y = r.words[b];
        return (x.last == null ? -1 : x.last) - (y.last == null ? -1 : y.last) || x.box - y.box || (a < b ? -1 : 1);
      }).slice(0, max);
  };
  E.notePattern = function (r, word, ok) {
    const tag = E.tagWord(word);
    if (!tag) return;
    if (tag === "sight") {
      const w = String(word).toLowerCase(), e = r.sight[w] || (r.sight[w] = [0, 0]);
      e[0]++; if (ok) e[1]++; else e[1] = Math.max(0, e[1] - 1);
      return;
    }
    const p = r.patterns[tag] || (r.patterns[tag] = [0, 0]);
    p[0]++; if (ok) p[1]++;
    if (p[0] > 60) { p[0] = Math.round(p[0] / 2); p[1] = Math.round(p[1] / 2); }
    if (!ok) {
      r.pm = r.pm || {}; r.pm[tag] = (r.pm[tag] || 0) + 1;                  /* recent misses, faded each session */
      /* Keep the last few words missed with this pattern: the rule lesson is built from them. */
      r.pmw = r.pmw || {};
      const w = E.plain(String(word)).toLowerCase(), list = r.pmw[tag] || (r.pmw[tag] = []);
      if (list.indexOf(w) < 0) { list.unshift(w); if (list.length > 4) list.length = 4; }
    }
  };
  /* The kind of slip, kept as fading counts with the last few examples. */
  E.noteMiscue = function (r, target, heard) {
    const kind = E.miscue(target, heard);
    r.mis = r.mis || {}; r.misw = r.misw || [];
    r.mis[kind] = (r.mis[kind] || 0) + 1;
    if (heard && kind !== "other") {
      r.misw = r.misw.filter(function (x) { return x.w !== target; });
      r.misw.unshift({ w: target, h: heard, k: kind });
      if (r.misw.length > 8) r.misw.length = 8;
    }
    return kind;
  };
  /* Sound-game skills: [tries, right, lessons given]. Older results count for less. */
  E.notePA = function (r, kind, ok) {
    r.pa = r.pa || {};
    const e = r.pa[kind] || (r.pa[kind] = [0, 0, 0]);
    if (e[0] >= 8) { e[0] = e[0] / 2; e[1] = e[1] / 2; }
    e[0]++; if (ok) e[1]++;
  };
  E.paStatus = function (r, kind) {
    const e = (r.pa || {})[kind];
    if (!e || e[0] < 2) return "new";
    /* Under five, strong only once it has been taught, or after many right answers: a little one
       can guess a few picture questions right in the evaluation without knowing the skill. */
    const need = (r.age || 5) <= 4 && !(e[2] >= 1) ? 7 : 4;
    return e[0] >= need && e[1] / e[0] >= 0.8 ? "strong" : "learning";
  };
  /* A full lesson until it has been taught twice, and again whenever the skill slips. */
  E.paNeedsLesson = function (r, kind) {
    const e = (r.pa || {})[kind];
    if (!e || (e[2] || 0) < 2) return true;
    return e[0] >= 3 && e[1] / e[0] < 0.6;
  };
  E.paTaught = function (r, kind) { r.pa = r.pa || {}; const e = r.pa[kind] || (r.pa[kind] = [0, 0, 0]); e[2] = (e[2] || 0) + 1; };
  /* Which sound game comes next: the first one in teaching order that is not yet strong. */
  E.paNext = function (r, pool) {
    const order = (pool || C.paOrder).filter(function (k) { return C.paOrder.indexOf(k) >= 0; });
    const open = order.filter(function (k) { return E.paStatus(r, k) !== "strong"; });
    return open.length ? open[0] : order[r.sessionCount % order.length];
  };

  E.noteComp = function (r, kind, ok) {
    if (!kind) return;
    r.comp = r.comp || {};
    const c = r.comp[kind] || (r.comp[kind] = [0, 0]);
    c[0]++; if (ok) c[1]++;
    if (c[0] > 24) { c[0] = Math.round(c[0] / 2); c[1] = Math.round(c[1] / 2); }
  };
  function hereOf(r) { const lvl = C.levels[r.level]; return lvl.kind === "grade" ? 99 : lvl.kind === "unit" ? lvl.unit : -1; }
  /* Patterns from earlier steps that this reader still misses often. */
  E.gaps = function (r) {
    const here = hereOf(r);
    return Object.keys(r.patterns).filter(function (p) {
      const s = r.patterns[p];
      return s[0] >= 5 && s[1] / s[0] < 0.85 && PATTERN_UNIT[p] < here;
    }).sort(function (a, b) { return r.patterns[a][1] / r.patterns[a][0] - r.patterns[b][1] / r.patterns[b][0]; });
  };
  E.compName = { detail: "finding details", inference: "reading between the lines", vocab: "word meanings", main: "the main idea" };
  /* What should the next lesson be built around? The single biggest need, in plain words. */
  E.focus = function (r) {
    /* A sound that keeps getting mixed up (short o read as short u) gets a lesson that sets the two side by side. */
    const conf = topConfusion(r);
    if (conf) {
      const ab = conf.key.split(">");
      return { type: "contrast", key: conf.key, exp: ab[0], got: ab[1], why: E.soundName(ab[0]) + " read as " + E.soundName(ab[1]) };
    }
    /* Leaving endings off (jumped read as jump) is a pattern of its own, whatever the words were. */
    const at = C.levels[r.level], reach = at.kind === "grade" ? 99 : at.kind === "unit" ? at.unit : -1;
    if (r.mis && (r.mis.ending || 0) >= 2.5 && PATTERN_UNIT.endings != null && PATTERN_UNIT.endings <= reach) {
      return { type: "pattern", pattern: "endings", why: "leaving the endings off words" };
    }
    const here = hereOf(r), lvl = C.levels[r.level];
    if (here < 0) return null;
    const pm = r.pm || {};
    let best = null, top = 0;
    Object.keys(pm).forEach(function (p) { if (p in PATTERN_UNIT && PATTERN_UNIT[p] < here && pm[p] > top) { top = pm[p]; best = p; } });
    /* Two different words missed with one pattern, both still missed when read alone. (One miss, or
       misses the listening cannot stand behind, do not send a reader back to an earlier rule.) */
    if (best && top >= 1.6 && ((r.pmw || {})[best] || []).length >= 2) return { type: "pattern", pattern: best, why: "several recent misses on " + E.patternName[best] };
    const g = E.gaps(r)[0];
    if (g) return { type: "pattern", pattern: g, why: "accuracy on " + E.patternName[g] + " is below 85%" };
    if (r.pause && r.pause.flag) return { type: "pause", why: "often reads through periods without stopping (estimated from timing)" };
    const comp = r.comp || {};
    let ck = null, cv = 0.6;
    Object.keys(comp).forEach(function (k) { const c = comp[k]; if (c[0] >= 4 && c[1] / c[0] < cv) { cv = c[1] / c[0]; ck = k; } });
    if (ck) return { type: "comp", kind: ck, why: "questions about " + E.compName[ck] + " are often missed" };
    if (lvl.kind === "grade") {
      const paced = E.fairPaces(r.sessions.filter(function (x) { return x.wcpm != null && x.lvl === r.level && x.valid !== false; }).slice(0, 3));
      if (paced.length >= 2) {
        const pace = paced.reduce(function (a, x) { return a + x.wcpm; }, 0) / paced.length;
        if (pace < E.paceNeed(lvl.grade)) return { type: "fluency", why: "reading pace is well under the typical grade " + lvl.grade + " pace" };
      }
    }
    return null;
  };
  /* Bring an older saved reader up to the current shape. */
  E.migrate = function (r) {
    r = migrateTo3(r);
    if (r && (r.v || 1) < 4) migrate4(r);
    return r;
  };
  /* Version 21 (Dec 24, 2026). Recordings made on the family's laptop showed that the listening
     model cannot make out a five-year-old's words: of six clear words it accepted none, while a
     grown-up's same words through the same microphone were all heard right. So what it "heard"
     from a reader that young was never the reader: the practice list, the misses by pattern and
     the miscues of a reader whose words are now counted as tries (E.earMode) start clean, and a
     lesson saved part-way under the old plan is let go. Stars, stickers, the stop on the trail,
     letters met and session history are kept. */
  function migrate4(r) {
    const lvl = C.levels[r.level];
    if (E.earMode(r) === "try") {
      r.words = {}; r.pm = {}; r.pmw = {}; r.mis = {}; r.misw = []; r.snd = {}; r.sndw = {}; r.pause = null;
      if (r.unit) { r.unit.low = 0; r.unit.passes = 0; }
      r.resume = null;
    } else if (lvl && (lvl.kind === "grade" || (lvl.kind === "unit" && lvl.unit >= 10))) {
      /* A fluent reader: the same recordings showed words read correctly being marked wrong (three
         in fifteen for a nine-year-old), and the listening running behind the reader. From this
         version a word counts as missed only when the reader cannot find it by tapping, so the
         lists built from mishearing start clean, nobody is on the way to being moved back because
         of them, and a lesson saved part-way under the old plan is let go. Passes earned are kept. */
      r.words = {}; r.pm = {}; r.pmw = {}; r.mis = {}; r.misw = []; r.snd = {}; r.sndw = {}; r.pause = null;
      if (r.unit) r.unit.low = 0;
      r.resume = null;
    }
    r.v = 4;
  }
  function migrateTo3(r) {
    if (!r) return r;
    if ((r.v || 1) < 3) migrate3(r);
    if ((r.v || 1) >= 2) return r;
    r.v = 2;
    r.pm = r.pm || {}; r.comp = r.comp || {}; r.stickers = r.stickers || [];
    r.unit = r.unit || freshUnit(); r.unit.intro = r.unit.intro || [];
    if (C.levels[r.level] && C.levels[r.level].kind === "grade") r.unit.passes = 0;   /* earlier sessions could be tapped through */
    r.sessions.forEach(function (x) { if (x.wcpm != null && x.wcpm > 230) { x.wcpm = null; x.valid = false; } });
    r.v = 3;
    return r;
  };

  /* Version 18 (Dec 2026). What was learned from the first weeks of real use:
     - Letters the evaluation found a child could name were skipped as "known" without their sounds
       ever being taught. At a letter stop, every letter is now taught; the stop starts again.
     - Before the on-device listening, a fluent reader's little words ("the", "it") and many others
       were marked wrong by mishearing, which filled the practice list and sent readers back to rules
       they knew. For readers past the early stops, those lists start clean; stars, stickers, the
       stop on the trail, session history and accuracy by pattern are kept.
     - Stories written by the old key-based story writer are let go. */
  function migrate3(r) {
    const was = r.v || 1;
    r.ageAt = r.ageAt || r.createdAt || Date.now();
    r.seen = r.seen || { passages: [], listen: [] };
    r.seen.passages = r.seen.passages || []; r.seen.listen = r.seen.listen || [];
    r.unit = r.unit || freshUnit();
    const lvl = C.levels[r.level];
    if (lvl && lvl.kind === "unit" && C.units[lvl.unit].letters) { r.unit = freshUnit(); }
    if (lvl && (lvl.kind === "grade" || (lvl.kind === "unit" && lvl.unit >= 8))) {
      r.words = {}; r.pm = {}; r.pmw = {}; r.mis = {}; r.misw = []; r.snd = {}; r.sndw = {};
      if (r.unit) { r.unit.low = 0; }
    }
    if (r.next && (r.next.gen || !r.next.bank)) r.next = null;
    r.resume = null;
    r.v = Math.max(was, 2) === 2 && was < 2 ? was : 3;
    if (was >= 2) r.v = 3;
  }
  E.wcpmTarget = function (grade, when) {
    const row = C.wcpm[Math.max(1, Math.min(8, grade))];
    const m = (when ? new Date(when) : new Date()).getMonth();
    const idx = m >= 7 && m <= 10 ? 0 : m === 11 || m <= 1 ? 1 : 2;
    return row[idx] == null ? row[idx + 1] : row[idx];
  };

  /* ================= Small activity builders ================= */
  function shuffle(a, rnd) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((rnd || Math.random)() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  E.shuffle = shuffle;
  function take(list, ptr, n) {
    const out = [];
    for (let k = 0; k < Math.min(n, list.length); k++) out.push(list[(ptr + k) % list.length]);
    return out;
  }
  function firstSound(w) {
    if (/^(sh|ch|th)/.test(w)) return w.slice(0, 2);
    if (/^ph/.test(w)) return "f";
    if (/^wh/.test(w)) return "w";
    if (/^kn/.test(w)) return "n";
    if (/^wr/.test(w)) return "r";
    if (/^c[eiy]/.test(w)) return "s";
    if (/^c|^q/.test(w)) return "k";
    if (/^g[eiy]/.test(w) && w !== "girl" && w !== "gift") return "j";
    if (/^[aeiou]/.test(w)) return null;
    return w[0];
  }
  const CONFUSE = { m: "n", n: "m", b: "pd", p: "b", d: "tb", t: "d", f: "v", v: "f", s: "z", z: "s", k: "g", g: "k", sh: "ch", ch: "shj", j: "ch" };
  function picChoice(w) { return { word: w, emoji: C.pics[w] }; }
  /* "Hat, dog, or sun?" reads aloud as one natural sentence. */
  function listOr(words) {
    const s = words.length > 1 ? words.slice(0, -1).join(", ") + ", or " + words[words.length - 1] : words[0];
    return s.charAt(0).toUpperCase() + s.slice(1) + "?";
  }
  E.listOr = listOr;
  function distinct(words) {
    const seen = {}, out = [];
    words.forEach(function (w) { if (!seen[C.pics[w]]) { seen[C.pics[w]] = 1; out.push(w); } });
    return out;
  }
  /* One sound-awareness question: rhyme, first sound, syllable count, or blending word halves. */
  /* One sound-game item. few: two choices instead of three, for three- and four-year-olds.
     ask is the word in the question, right is the answer word; the lesson code reads the choices
     out one at a time, slowly, so nothing here packs them into one fast sentence. */
  E.makePA = function (kind, rnd, few) {
    rnd = rnd || Math.random;
    const all = Object.keys(C.pics), nOther = few ? 1 : 2;
    if (kind === "rhyme") {
      const fam = C.rhymes[Math.floor(rnd() * C.rhymes.length)], pair = shuffle(fam, rnd);
      const others = distinct(shuffle(all.filter(function (w) {
        return fam.indexOf(w) < 0 && w.slice(-2) !== pair[0].slice(-2) && C.pics[w] !== C.pics[pair[0]] && C.pics[w] !== C.pics[pair[1]];
      }), rnd)).slice(0, nOther);
      const choices = shuffle([pair[1]].concat(others), rnd);
      return { kind: kind, ask: pair[0], right: pair[1], prompt: "Which one rhymes with " + pair[0] + "?", q: "Which one rhymes with " + pair[0] + "?", show: picChoice(pair[0]), choices: choices.map(picChoice), answer: choices.indexOf(pair[1]) };
    }
    if (kind === "first") {
      const pool = shuffle(all.filter(function (w) { return firstSound(w); }), rnd);
      for (let i = 0; i < pool.length; i++) {
        const t = pool[i], fs = firstSound(t);
        const mates = pool.filter(function (w) { return w !== t && firstSound(w) === fs && C.pics[w] !== C.pics[t]; });
        if (!mates.length) continue;
        const others = distinct(pool.filter(function (w) {
          const o = firstSound(w);
          return o !== fs && (CONFUSE[fs] || "").indexOf(o) < 0 && C.pics[w] !== C.pics[t] && C.pics[w] !== C.pics[mates[0]];
        })).slice(0, nOther);
        const choices = shuffle([mates[0]].concat(others), rnd);
        return { kind: kind, ask: t, right: mates[0], prompt: "Which one starts like " + t + "?", q: "Which one starts like " + t + "?", show: picChoice(t), choices: choices.map(picChoice), answer: choices.indexOf(mates[0]) };
      }
    }
    if (kind === "blend") {
      const c = C.compounds[Math.floor(rnd() * C.compounds.length)];
      const others = distinct(shuffle(all.filter(function (w) { return w !== c[2] && C.pics[w] !== C.pics[c[2]] && w.indexOf(c[0]) < 0 && w.indexOf(c[1]) < 0; }), rnd)).slice(0, nOther);
      const choices = shuffle([c[2]].concat(others), rnd);
      return { kind: kind, parts: [c[0], c[1]], right: c[2], prompt: "Put these together: " + c[0] + " + " + c[1], q: "Put these two words together.", show: null, choices: choices.map(picChoice), answer: choices.indexOf(c[2]) };
    }
    const keys = Object.keys(C.syllableWords).filter(function (w) { return !few || C.syllableWords[w] <= 3; });
    const w = keys[Math.floor(rnd() * keys.length)], count = C.syllableWords[w];
    return { kind: "syll", ask: w, count: count, prompt: "How many beats in " + w + "?", q: "Clap the beats in " + w + ". How many beats?", show: picChoice(w), choices: (few ? [1, 2, 3] : [1, 2, 3, 4]).map(function (k) { return { word: String(k), emoji: "👏".repeat(k) }; }), answer: count - 1 };
  };

  /* Tap the word Pip says: how reading a word is checked for a reader whose speech Pip cannot
     judge. The other two choices look like the word (the same length, a letter or two different)
     whenever the stop has such words, so the word has to be read and not guessed from its shape. */
  E.wordTapItems = function (words, pool, n, rnd) {
    rnd = rnd || Math.random;
    const norm = function (w) { return E.plain(w).toLowerCase(); }, ok = function (w) { return /^[a-z]{2,}$/.test(w); };
    const all = [];
    (pool || []).concat(words || []).forEach(function (w) { const p = norm(w); if (ok(p) && all.indexOf(p) < 0) all.push(p); });
    const dist = function (a, b) { if (a.length !== b.length) return 3 + Math.abs(a.length - b.length); let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
    const targets = [];
    shuffle((words || []).map(norm).filter(ok), rnd).forEach(function (w) { if (targets.indexOf(w) < 0) targets.push(w); });
    return targets.slice(0, n).map(function (t) {
      const others = shuffle(all.filter(function (w) { return w !== t; }), rnd).sort(function (a, b) { return dist(t, a) - dist(t, b); }).slice(0, 2);
      return { target: t, choices: shuffle([t].concat(others), rnd) };
    }).filter(function (it) { return it.choices.length === 3; });
  };
  /* ---- Look-alike words, for checking a word by tapping ----
     Every word the app itself uses (its passages, its phonics stops, its heart words): real words a
     child may meet, and nothing else. */
  let KIDWORDS = null;
  E.kidWords = function () {
    if (KIDWORDS) return KIDWORDS;
    const seen = {}, out = [], names = {};
    /* People's names are left out: "kate" in small letters is not a fair choice beside "kite". */
    const name = function (x) { names[String(x).toLowerCase().replace(/[^a-z]/g, "")] = 1; };
    (Array.isArray(C.names) ? C.names : Object.keys(C.names || {})).forEach(name);
    (C.passages || []).forEach(function (p) { (p.names || []).forEach(name); });
    const take = function (w) { const p = E.plain(String(w)).toLowerCase().replace(/[^a-z]/g, ""); if (p.length >= 2 && !seen[p] && !names[p]) { seen[p] = 1; out.push(p); } };
    (C.units || []).forEach(function (u) { (u.words || []).concat(u.extra || [], u.sight || []).forEach(take); (u.sentences || []).forEach(function (t) { String(t).split(/\s+/).forEach(take); }); });
    (C.passages || []).forEach(function (p) { (p.text || []).forEach(function (t) { String(t).split(/\s+/).forEach(take); }); });
    Object.keys(C.heart || {}).forEach(take);
    return (KIDWORDS = out);
  };
  function editDist(a, b) {
    const m = a.length, n = b.length, row = [];
    for (let j = 0; j <= n; j++) row[j] = j;
    for (let i = 1; i <= m; i++) {
      let prev = row[0]; row[0] = i;
      for (let j = 1; j <= n; j++) { const t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
    }
    return row[n];
  }
  /* The n real words that look most like this one: the same first letter and about the same length
     where there are any, so that picking the right one takes reading the whole word. */
  E.lookAlikes = function (word, n, extra) {
    const w = E.plain(String(word)).toLowerCase().replace(/[^a-z]/g, "");
    const stem = function (x) { return x.replace(/(ing|ed|es|s|ly|er)$/, ""); };
    const scored = [];
    E.kidWords().concat((extra || []).map(function (x) { return E.plain(String(x)).toLowerCase().replace(/[^a-z]/g, ""); })).forEach(function (c) {
      if (!c || c === w || c.length < 2 || Math.abs(c.length - w.length) > 2) return;
      /* "jump" for "jumps" or "dance" for "danced" is not a fair choice: the same word, really. */
      if (stem(c) === stem(w) || c.indexOf(w) === 0 || w.indexOf(c) === 0) return;
      let d = editDist(w, c);
      if (c[0] !== w[0]) d += 1.5;
      if (c[c.length - 1] !== w[w.length - 1]) d += 0.5;
      scored.push([d, c]);
    });
    scored.sort(function (x, y) { return x[0] - y[0] || (x[1] < y[1] ? -1 : 1); });
    const out = [];
    for (let k = 0; k < scored.length && out.length < n; k++) if (out.indexOf(scored[k][1]) < 0) out.push(scored[k][1]);
    return out;
  };
  /* Tap checks for words from a reading: each with two look-alikes. A word with no look-alikes to
     set beside it is left out. */
  E.tapCheckItems = function (words, n, extra, rnd) {
    rnd = rnd || Math.random;
    const out = [];
    (words || []).forEach(function (w) {
      const t = E.plain(String(w)).toLowerCase().replace(/[^a-z]/g, "");
      if (out.length >= n || t.length < 3 || out.some(function (x) { return x.target === t; })) return;
      const others = E.lookAlikes(t, 2, extra);
      if (others.length === 2) out.push({ target: t, choices: shuffle([t].concat(others), rnd) });
    });
    return out;
  };
  /* A reading done at the reader's own pace (version 21). The listening checked a sample of it
     (attempted words, flagged of them as not heard right); up to six flagged words were then put to
     the reader as tap checks (checked, of which wrong were missed). Only a word the reader could
     not find counts as a miss, and the share found wrong is taken to hold for the flagged words
     that were not checked. Returns the share of words read right, or null when the listening
     heard too little of the reading to say. */
  E.pacedAccuracy = function (attempted, flagged, checked, wrong) {
    if (!(attempted >= 20)) return null;
    if (!flagged) return 1;
    if (!checked) return null;
    return Math.max(0, 1 - (wrong / checked) * (flagged / attempted));
  };
  E.soundTapItems = function (pool, focus, n, rnd) {
    rnd = rnd || Math.random;
    pool = pool.filter(function (l) { return C.letters[l]; });
    const want = shuffle((focus && focus.length ? focus : pool).filter(function (l) { return pool.indexOf(l) >= 0; }), rnd);
    /* The letters being learned come up twice; letters met before are mixed in between, so a new
       letter is told apart from the old ones and the old ones stay fresh. */
    const older = shuffle(pool.filter(function (l) { return want.indexOf(l) < 0; }), rnd);
    let targets = [];
    if (older.length && want.length * 2 + 1 <= n) {
      targets = want.concat([older[0]], want);
      for (let k = 1; targets.length < n; k++) targets.push(older[k % older.length]);
    } else { for (let k = 0; k < n; k++) targets.push(want[k % want.length]); }
    targets = targets.slice(0, n);
    const out = [];
    for (let k = 0; k < n && pool.length >= 2; k++) {
      const t = targets[k % targets.length];
      const say = C.letters[t].say;
      const others = shuffle(pool.filter(function (l) { return l !== t && C.letters[l].say !== say; }), rnd).slice(0, Math.min(2, pool.length - 1));
      out.push({ target: t, choices: shuffle([t].concat(others), rnd) });
    }
    return out;
  };

  E.buildTiles = function (word, rnd) {
    rnd = rnd || Math.random;
    const parts = E.graphemes(word).map(function (x) { return x.g; });
    const extra = shuffle("abcdefghiklmnoprstuw".split("").filter(function (l) { return parts.indexOf(l) < 0; }), rnd).slice(0, 2);
    let tiles = shuffle(parts.concat(extra), rnd);
    if (tiles.slice(0, parts.length).join("") === parts.join("")) tiles = tiles.reverse();
    return { parts: parts, tiles: tiles };
  };

  E.partQuiz = function (grade, idx, rnd) {
    rnd = rnd || Math.random;
    const list = C.parts[grade], part = list[idx % list.length];
    const seenM = {};
    seenM[part.m] = 1;
    const others = shuffle(list, rnd).filter(function (p) { if (seenM[p.m]) return false; seenM[p.m] = 1; return true; });
    const ex = part.ex[Math.floor(rnd() * part.ex.length)];
    const c1 = shuffle([part.m, others[0].m, others[1].m], rnd);
    const c2 = shuffle([ex[0], others[0].ex[0][0], others[1].ex[1][0]], rnd);
    return {
      part: part,
      questions: [
        { q: "What does the word part \"" + part.p + "\" mean?", c: c1, a: c1.indexOf(part.m) },
        { q: "Which word means \"" + ex[1] + "\"?", c: c2, a: c2.indexOf(ex[0]) },
      ],
    };
  };

  /* ================= Lesson planning =================
     A session is built to fit the reader's time. Each activity has a cost in minutes (measured on
     a real laptop, where Pip makes speech about as fast as she says it), and the plan takes
     activities in order of importance until the time is used: the things that must happen today
     first (new letters, word reading, the reading itself), then the lesson that is due, then one
     or two games that take turns from day to day. Nothing is squeezed in: what does not fit
     comes tomorrow. */
  E.cost = function (a, r) {
    const age = (r && r.age) || 7, wee = age <= 4, slow = age <= 6;
    switch (a.type) {
      case "song": return wee ? 1.4 : 1.2;
      case "pa": {
        const first = a.kinds[0], lesson = r && E.paNeedsLesson(r, first) ? (first === "syll" ? 3.0 : 2.3) : 0;
        return lesson + (a.kinds.length - (lesson ? 1 : 0)) * (wee ? 0.7 : 0.55);
      }
      case "letter": return a.letters.reduce(function (m, l) { return m + ((a.introduce || !(r && r.letters[l])) ? 1.1 : 0.7); }, 0);
      case "write": return a.letters.length * (wee ? 1.8 : 1.5);
      case "soundtap": return 0.3 + (a.n || 3) * (wee ? 0.35 : 0.3);
      case "wordtap": return 0.3 + (a.n || 3) * 0.35;
      case "rule": {
        const screens = a.full ? 5 : 2, checks = a.full ? 3 : 2;
        return screens * 0.4 + checks * 0.35 + (a.lean ? 0 : (a.words || []).length * 0.45 + (a.full ? 0.8 : 0));
      }
      case "contrast": return 4;
      case "words": return 0.4 + (a.items || []).reduce(function (m, x) { return m + (x.kind === "new" ? (slow ? 0.6 : 0.45) : 0.35); }, 0);
      case "build": return (a.words || []).length * 0.7;
      case "chain": return 0.4 + ((a.words || []).length - 1) * 0.45;
      case "read": {
        if (a.source === "passage") { const g = a.grade || 3, words = { 3: 130, 4: 150, 5: 170, 6: 200, 7: 215, 8: 235 }[g] || 150; return 1.2 + words / Math.max(60, E.wcpmTarget(g) * 0.8); }
        return 0.5 + (a.count || 3) * (wee ? 0.55 : slow ? 0.4 : 0.3) + (a.model ? 0.4 : 0);
      }
      case "quiz": return a.source === "passage" ? 2.2 : 1.0;
      case "listen": return 2.6;
      case "wordpart": return 2.2;
      case "retell": return 1.6;
      case "reread": return 2.4;
      default: return 1;
    }
  };
  E.minutes = function (r) { return r.minutes || C.minutesForAge(r.age || 7); };
  /* How long this reader really takes, against the planner's guesses above (version 23). The
     guesses were made for a child who listens to every line and thinks before answering. A
     three-year-old's first session on version 22 was planned at 5 minutes and took 1.4: "Pip only
     has her make a couple letter sounds and that was it." So each finished session compares the
     minutes it took with the minutes guessed for what was done, and the next plan is filled to
     the reader's own pace (kept as r.tempo; r.speed is the grown-up's setting for Pip's voice). (The session itself never runs long on this account: an activity that
     is not a must is left out once the time is up.) */
  E.tempo = function (r) {
    const v = r && r.tempo;
    return v ? Math.max(0.35, Math.min(1.3, v)) : ((r && r.age) || 7) <= 4 ? 0.6 : 1;
  };
  E.noteTempo = function (r, minutes, guessed) {
    if (!r || !(minutes >= 0.5) || !(guessed >= 1)) return;
    r.tempo = Math.round(Math.max(0.35, Math.min(1.3, 0.5 * E.tempo(r) + 0.5 * minutes / guessed)) * 100) / 100;
  };
  const STAGE_ORDER = { song: 0, pa: 1, letter: 10, write: 11, rule: 12, contrast: 12, wordpart: 13, soundtap: 20, words: 21, wordtap: 21.5, build: 22, chain: 23, read: 30, quiz: 31, retell: 32, reread: 33, listen: 34 };
  /* Take activities in order of importance until the time is used. must: always in. */
  function fit(cands, r, minutes) {
    const cap = minutes * 1.12;
    let total = 0;
    const out = [];
    cands.forEach(function (c) {
      if (!c || !c.act) return;
      const m = E.cost(c.act, r) * E.tempo(r);
      if (c.must || total + m <= cap) { total += m; c.act.min = Math.round(m * 10) / 10; if (!c.must) c.act.optional = true; out.push(c.act); }
    });
    out.sort(function (x, y) { return (STAGE_ORDER[x.type] - STAGE_ORDER[y.type]); });
    return { acts: out, total: Math.round(total * 10) / 10 };
  }
  function lettersThrough(unitIdx) {
    let out = [];
    if (unitIdx < 0) return out;
    for (let u = 0; u <= Math.min(unitIdx, 3); u++) out = out.concat(C.units[u].letters);
    return out;
  }
  /* Two quick check words from earlier patterns this reader has been tested on least.
     This is how gaps get found before they show up as trouble in a story. */
  function probeItems(r, n) {
    const here = hereOf(r);
    const pats = Object.keys(PATTERN_UNIT).filter(function (p) { return PATTERN_UNIT[p] < Math.min(here, C.units.length); });
    pats.sort(function (a, b) { return (r.patterns[a] || [0])[0] - (r.patterns[b] || [0])[0] || PATTERN_UNIT[b] - PATTERN_UNIT[a]; });
    return pats.slice(0, n).map(function (p) {
      const u = C.units[PATTERN_UNIT[p]];
      const pool = u.words.filter(function (w) { return !r.words[E.plain(w).toLowerCase()]; });
      const from = pool.length ? pool : u.words, w = from[Math.floor(Math.random() * from.length)];
      return { w: E.plain(w), marked: w, kind: "probe", pattern: p };
    });
  }
  /* The mini-lesson for a gap: the reader's own missed words first, then words from that step that
     share the same letter team (missed "rain" and "paint" brings "mail" and "wait", not "feet"). */
  function ruleAct(pattern, r) {
    const u = C.units[PATTERN_UNIT[pattern]];
    const own = ((r && r.pmw && r.pmw[pattern]) || []).filter(function (w) { return E.tokens(w).length === 1; }).slice(0, 2);
    const teams = {};
    own.forEach(function (w) { E.graphemes(w).forEach(function (g) { if (g.g.length > 1) teams[g.g] = 1; }); });
    const pool = shuffle(u.words).filter(function (w) { return own.indexOf(E.plain(w).toLowerCase()) < 0; });
    const alike = pool.filter(function (w) { return E.graphemes(E.plain(w)).some(function (g) { return teams[g.g]; }); });
    const rest = pool.filter(function (w) { return alike.indexOf(w) < 0; });
    const words = own.map(function (w) { return { w: w, kind: "gap", pattern: pattern }; })
      .concat(alike.concat(rest).slice(0, 4 - own.length).map(function (w) { return { w: E.plain(w), marked: w, kind: "gap", pattern: pattern }; }));
    return { type: "rule", pattern: pattern, unit: PATTERN_UNIT[pattern], words: words };
  }
  E.ruleAct = ruleAct;
  /* The next passage for this grade: one not read yet; when every one has been read, the one read
     longest ago comes round again (a second reading builds smoothness). */
  E.pickPassage = function (r, grade) {
    const pool = C.passages.filter(function (p) { return p.grade === grade; });
    const seen = r.seen.passages || [];
    const fresh = pool.filter(function (p) { return seen.indexOf(p.id) < 0; });
    if (fresh.length) {
      /* stories and fact pieces take turns */
      const lastId = seen.filter(function (id) { return pool.some(function (p) { return p.id === id; }); }).slice(-1)[0];
      const last = pool.filter(function (p) { return p.id === lastId; })[0];
      const other = last ? fresh.filter(function (p) { return p.kind !== last.kind; }) : [];
      return (other.length ? other : fresh)[0];
    }
    return null;
  };
  E.oldestPassage = function (r, grade) {
    const pool = C.passages.filter(function (p) { return p.grade === grade; }), seen = r.seen.passages || [];
    return pool.slice().sort(function (x, y) { return seen.indexOf(x.id) - seen.indexOf(y.id); })[0] || null;
  };
  E.pickListen = function (r) {
    const fresh = C.listen.filter(function (s) { return r.seen.listen.indexOf(s.id) < 0; });
    if (fresh.length) return fresh[0];
    return C.listen[r.sessionCount % C.listen.length];
  };

  /* A word chain: each word changes one sound of the one before (sat, sit, pit, pin), the way
     UFLI's blending drill and word work give mixed practice. Words come from pool (only taught
     patterns). Tries to change a different place each time. Returns a list of words, or null. */
  E.wordChain = function (pool, n, rnd) {
    rnd = rnd || Math.random;
    const seen = {}, words = [];
    pool.forEach(function (w) {
      const p = E.plain(w).toLowerCase();
      if (seen[p] || !/^[a-z]+$/.test(p) || NAMES.has(p)) return;
      const gs = E.graphemes(p);
      if (gs.some(function (g) { return g.silent; }) || gs.length < 2 || gs.length > 5) return;
      seen[p] = 1; words.push({ w: p, gs: gs.map(function (g) { return g.g; }) });
    });
    const diff = function (a, b) {
      if (a.gs.length !== b.gs.length) return -1;
      let at = -1;
      for (let i = 0; i < a.gs.length; i++) if (a.gs[i] !== b.gs[i]) { if (at >= 0) return -1; at = i; }
      return at;
    };
    const nb = words.map(function (a) { return words.map(function (b, j) { return { j: j, at: diff(a, b) }; }).filter(function (x) { return x.at >= 0; }); });
    let best = null;
    for (let tries = 0; tries < 40; tries++) {
      const order = words.map(function (_, i) { return i; }).filter(function (i) { return nb[i].length; });
      if (!order.length) return null;
      let cur = order[(Math.floor(rnd() * order.length) + tries * 7) % order.length], lastAt = -1;
      const chain = [cur], used = {}; used[cur] = 1;
      while (chain.length < n) {
        const opts = nb[cur].filter(function (x) { return !used[x.j]; });
        if (!opts.length) break;
        const fresh = opts.filter(function (x) { return x.at !== lastAt; });
        const from = fresh.length ? fresh : opts, pick = from[(Math.floor(rnd() * from.length) + tries + chain.length) % from.length];
        chain.push(pick.j); used[pick.j] = 1; lastAt = pick.at; cur = pick.j;
      }
      if (!best || chain.length > best.length) best = chain;
      if (best.length >= n) break;
    }
    return best && best.length >= 3 ? best.map(function (i) { return words[i].w; }) : null;
  };

  /* Build today's lesson around the reader's biggest need. env: { mic, bonus }. */
  E.plan = function (r, env) {
    env = env || {};
    const lvl = C.levels[r.level], age = r.age || 7, wee = age <= 4, young = age <= 6;
    const minutes = env.bonus ? Math.max(3, Math.round(E.minutes(r) / 2)) : E.minutes(r);
    const day = r.sessionCount || 0, cands = [];
    const add = function (act, must) { if (act) cands.push({ act: act, must: !!must }); };
    const due = E.dueWords(r, young ? 1 : 3).map(function (w) { return { w: w, kind: "review" }; });
    const openPA = C.paOrder.some(function (k) { return E.paStatus(r, k) !== "strong"; });
    /* One sound game at a time, taught first, until it is strong; then the next one. */
    const paAct = function (n) {
      const kind = E.paNext(r), kinds = [];
      for (let k = 0; k < n; k++) kinds.push(kind);
      return { type: "pa", kinds: kinds };
    };
    if (lvl.kind === "pre") {
      const known = E.knownLetters(r);
      const next = C.letterOrder.filter(function (l) { return !E.letterKnown(r, l); })[0];
      /* The very first letters come as a pair, so there is something to tell apart. */
      const second = known.length ? null : C.letterOrder.filter(function (l) { return l !== next && !E.letterKnown(r, l); })[0];
      const pool = known.concat(next ? [next] : [], second ? [second] : []).slice(-5);
      const tap = pool.length >= 2 ? { type: "soundtap", pool: pool, focus: next && !second ? [next] : null, n: 3 } : null;
      if (env.bonus) { add(paAct(2), true); add(tap); add({ type: "listen" }); const fb = fit(cands, r, minutes); return { minutes: minutes, acts: fb.acts, focus: null, total: fb.total }; }
      /* Three kinds of day take turns: a letter day, a letter-and-writing day, and a story day. */
      const kindOfDay = day % 3;
      if (next) add({ type: "letter", letters: second ? [next, second] : [next] }, true);
      if (kindOfDay === 2) {
        add({ type: "listen" }, true); add(paAct(1)); add(tap); add({ type: "song" });
      } else {
        add(paAct(E.paNeedsLesson(r, E.paNext(r)) ? 1 : 2), true); add(tap);
        if (kindOfDay === 1 && next) add({ type: "write", letters: [next] });
        add({ type: "song" }); add({ type: "listen" });
        if (kindOfDay !== 1 && next) add({ type: "write", letters: [next] });
      }
      const f = fit(cands, r, minutes);
      return { minutes: minutes, acts: f.acts, focus: null, total: f.total };
    }
    const focus = E.focus(r);
    let rule = focus && focus.type === "pattern" && !env.bonus ? ruleAct(focus.pattern, r) : null;
    /* A sound that keeps getting mixed up: the lesson opens with the two sounds side by side. */
    const contrast = focus && focus.type === "contrast" && !env.bonus ? { type: "contrast", key: focus.key, exp: focus.exp, got: focus.got } : null;
    if (lvl.kind === "unit") {
      const u = C.units[lvl.unit], st = r.unit;
      /* Older readers at a phonics stop have longer sessions: more new words and a longer read. */
      const nNew = env.bonus ? 3 : wee ? 2 : young ? 3 : age <= 7 ? 4 : Math.max(5, Math.min(8, Math.round(minutes / 3)));
      const nSent = env.bonus ? 2 : wee ? 2 : young ? 3 : Math.max(4, Math.min(6, Math.round(minutes / 3.5)));
      let wordPool = u.words, sentPool = u.sentences, fresh = [], have = null;
      if (u.letters) {
        /* Letter stops: new letters each session (one for the youngest, two at five and six, three
           after that). Every letter is taught as a Letter Friend, even one the evaluation found the
           reader could already name: naming a letter is not the same as knowing its sound. Words
           and sentences appear only once every letter in them has been taught. */
        st.intro = st.intro || [];
        fresh = env.bonus ? [] : u.letters.filter(function (l) { return st.intro.indexOf(l) < 0; }).slice(0, wee ? 1 : young ? 2 : 3);
        have = lettersThrough(lvl.unit - 1).concat(st.intro, fresh);
        const spellable = function (w) { return E.plain(w).toLowerCase().split("").every(function (ch) { return have.indexOf(ch) >= 0; }); };
        const heart = {};
        for (let k = 0; k <= lvl.unit; k++) C.units[k].sight.forEach(function (w) { heart[w.toLowerCase()] = 1; });
        wordPool = u.words.filter(spellable);
        sentPool = u.sentences.filter(function (s) { return E.plainWords(s).every(function (w) { return heart[w] || spellable(w); }); });
      }
      /* 1. Today's new letters. */
      if (fresh.length) add({ type: "letter", letters: fresh, introduce: true }, true);
      /* This stop's reading rule (on the letter stops: blending). The first time, it is taught in
         full before any word is read, and that day has fewer new words. After that it comes back in
         full once more, then as a short look back every third session. For a young reader the rule
         lesson is the screens and a quick check; the word reading that follows is its practice. */
      /* (Not for the youngest: at three and four, Pip shows blending word by word instead.) */
      const canRule = !wee && !env.bonus && C.rules[u.pattern] && !(rule && rule.pattern === u.pattern) && (!u.letters || wordPool.length >= 2);
      const ruleNew = canRule && (r.rules || {})[u.pattern] == null;
      const ruleDue = canRule && !ruleNew && (st.n < 2 || st.n % 3 === 0);
      const ruleFor = function (full) { return { type: "rule", pattern: u.pattern, unit: lvl.unit, full: full, lean: young, words: take(wordPool, 0, young ? 3 : full ? 5 : 3).map(function (w) { return { w: E.plain(w), marked: w, kind: "rule" }; }) }; };
      if (ruleNew) add(ruleFor(true), true);
      /* 2. Word reading: new words (taught first), a word that is due back, a heart word. */
      const few = ruleNew && young;
      const newWords = take(wordPool, st.ptrW, Math.min(few ? 2 : nNew, wordPool.length)).map(function (w) { return { w: E.plain(w), marked: w, kind: "new" }; });
      const sight = u.sight.filter(function (w) { return !E.sightKnown(r, w); }).slice(0, young ? 1 : 2).map(function (w) { return { w: w, kind: "sight" }; });
      const probes = env.bonus || young || lvl.unit < 4 ? [] : probeItems(r, 2);
      const items = few ? newWords : newWords.concat(due, wordPool.length ? sight : [], probes);
      const wordsAct = items.length ? { type: "words", teach: st.n === 0 && !env.bonus && !ruleNew && !ruleDue ? u.teach : null, items: items, newCount: newWords.length } : null;
      /* 3. The reading: a little book or the stop's own sentences. */
      const hasRead = sentPool.length > 0;
      const readAct = hasRead ? { type: "read", source: "unit", unit: lvl.unit, sentences: take(sentPool, st.ptrS, nSent), count: Math.min(nSent, sentPool.length), stops: !!(focus && focus.type === "pause"), model: lvl.unit < 4 && st.n < 2 } : null;
      /* Tap the letter for a sound: how new letters become known. */
      /* (With one letter taught there is nothing to tell it apart from: no game yet.) */
      const tapAct = u.letters && !env.bonus && have.length >= 2 ? { type: "soundtap", pool: have, focus: st.intro.concat(fresh).slice(-3), n: wee ? 3 : 4 } : null;
      if (wee) {
        /* Four and under: letters and their sounds come first (they are what Pip can check), then
           saying a book back and trying words, which take turns to be first. */
        add(tapAct, true);
        if (day % 2) { add(wordsAct); add(readAct); } else { add(readAct); add(wordsAct); }
      } else {
        add(wordsAct, true);
        /* A reader whose spoken words are tries (E.earMode) shows which words they can read by
           tapping the word Pip says, straight after trying them aloud. */
        if (E.earMode(r) === "try" && !env.bonus && !ruleNew) {         /* (a new rule's lesson has its own tap checks) */
          const said = items.filter(function (x) { return x.kind !== "sight"; }).map(function (x) { return x.w; });
          const tapWords = said.length >= 2 ? said : said.concat(wordPool.slice(0, 3).map(function (w) { return E.plain(w); }));
          const pool = wordPool.concat(lvl.unit > 0 && C.units[lvl.unit - 1] ? C.units[lvl.unit - 1].words || [] : []);
          if (tapWords.length && pool.length >= 3) add({ type: "wordtap", words: tapWords, pool: pool, n: Math.min(3, Math.max(2, tapWords.length)) }, true);
        }
        add(readAct, true);
      }
      /* 4. A lesson that is due: two sounds side by side, a gap from an earlier stop, or a look
            back at this stop's rule. */
      if (contrast) add(contrast);
      if (rule && !wee) { rule.full = true; rule.lean = young; add(rule); }
      if (ruleDue) add(ruleFor(st.n < 2));
      /* 5. */
      if (!wee) add(tapAct);
      /* A second helping at a letter stop before there are words to read: letter taps and a story. */
      if (env.bonus && u.letters && !wordsAct && !readAct) {
        if (have.length >= 2) add({ type: "soundtap", pool: have, focus: st.intro.slice(-3), n: 3 }, true);
        add({ type: "listen" }, have.length < 2);
      }
      /* 6. Questions about the book. */
      if (hasRead && !wee) add({ type: "quiz" });
      /* 7. A young reader keeps one sound game going until all four are strong. */
      if (young && !env.bonus && lvl.unit < 8 && openPA) add(paAct(young && minutes >= 8 ? 2 : 1));
      /* 8. Games that take turns from day to day. */
      if (!env.bonus) {
        const extras = [];
        if (fresh.length && age <= 7) extras.push({ type: "write", letters: [fresh[0]] });
        if (lvl.unit < 16) {
          const buildable = newWords.filter(function (x) { return x.w.length <= 6 && E.graphemes(x.w).length <= 5; }).slice(0, young ? 1 : 2).map(function (x) { return x.w; });
          if (buildable.length) extras.push({ type: "build", words: buildable });
        }
        if (lvl.unit < 8) {
          const chain = E.wordChain(wordPool.concat(u.letters ? [] : (u.extra || [])), young ? 4 : 5);
          if (chain) extras.push({ type: "chain", words: chain, letters: u.letters ? lettersThrough(lvl.unit - 1).concat(st.intro || []) : null });
          if (young) extras.push({ type: "listen" });
        }
        /* The youngest have little that Pip can ask of them yet, and get through it fast: a song,
           a second sound game and a letter met before keep the session from ending after two
           letter sounds. */
        if (wee) {
          extras.push({ type: "song" });
          const other = C.paOrder.filter(function (k) { return k !== E.paNext(r) && E.paStatus(r, k) !== "strong" && !E.paNeedsLesson(r, k); })[0];
          if (other) extras.push({ type: "pa", kinds: [other] });
          const met = (st.intro || []).filter(function (l) { return fresh.indexOf(l) < 0; });
          if (u.letters && met.length) extras.push({ type: "letter", letters: [met[day % met.length]] });
        }
        for (let k = 0; k < extras.length; k++) add(extras[(day + k) % extras.length]);
      }
      const f = fit(cands, r, minutes);
      return { minutes: minutes, acts: f.acts, focus: focus, total: f.total };
    }
    const g = lvl.grade, list = C.parts[g];
    let partIdx = 0, least = Infinity;
    list.forEach(function (p, i) { const n = r.parts[g + ":" + p.p] || 0; if (n < least) { least = n; partIdx = i; } });
    const passage = E.pickPassage(r, g);
    const probes = env.bonus ? [] : probeItems(r, 2);
    add({ type: "read", source: "passage", grade: g, passage: passage ? passage.id : null, timed: true, stops: !!(focus && focus.type === "pause") }, true);
    add({ type: "quiz", source: "passage", tip: focus && focus.type === "comp" ? focus.kind : null }, true);
    add({ type: "words", teach: null, items: due.concat(probes), focusFromPassage: true, newCount: 0 }, true);
    /* A gap lesson replaces the word-part lesson for the day: one new idea per session. */
    if (contrast) add(contrast);
    else if (rule) { rule.full = true; add(rule); }
    else if (!env.bonus) add({ type: "wordpart", grade: g, idx: partIdx });
    if (!env.bonus) {
      const fluency = focus && focus.type === "fluency";
      if (fluency) { add({ type: "reread" }); add({ type: "retell" }); } else { add({ type: "retell" }); add({ type: "reread" }); }
    }
    const f = fit(cands, r, minutes);
    return { minutes: minutes, acts: f.acts, focus: focus, total: f.total };
  };

  /* ================= After a session: update memory and move along the trail ================= */
  /* What "proficient" means at each kind of stop. One place, so the trail, the rules and the
     grown-up view all agree. */
  /* gradePace: a reading passes on pace at three quarters of the typical pace for the grade and
     season (about the 25th percentile in the Hasbrouck and Tindal norms). Reading to a computer
     that follows along is slower than reading to a person, and the listening runs a little behind. */
  E.bar = { unitWords: 0.8, unitRead: 0.9, unitPasses: 2, gradeRead: 0.95, gradeQuiz: 0.75, gradePace: 0.75, gradePasses: 4, tryTaps: 0.75, tryWordTaps: 0.8 };
  E.paceNeed = function (grade, when) { return Math.round(E.wcpmTarget(grade, when) * E.bar.gradePace); };
  E.finish = function (r, s) {
    const lvl = C.levels[r.level], st = r.unit, B = E.bar;
    const valid = s.valid !== false;
    const wAcc = s.words.n ? s.words.c / s.words.n : null;
    const rAcc = s.read.att >= 6 ? s.read.c / s.read.att : null;
    const qAcc = s.quiz.n ? s.quiz.c / s.quiz.n : null;
    let change = 0;
    st.n++;
    if (lvl.kind === "pre") {
      if (E.knownLetters(r).length >= 6) change = 1;
    } else if (lvl.kind === "unit" && E.earMode(r) === "try" && rAcc == null) {
      /* A reader Pip cannot judge by ear (E.earMode) moves along by what can be judged: every
         letter of the stop taught, and the right letter or word tapped when Pip says it (three in
         four at a letter stop, four in five after). Four and under stay at the letter stops until
         a grown-up moves them on or they turn five. */
      const u = C.units[lvl.unit], wee = (r.age || 7) <= 4;
      if (valid && (u.letters || !wee)) {
        const taught = !u.letters || (st.intro || []).length >= u.letters.length;
        const taps = s.taps && s.taps.n >= 3 ? s.taps.c / s.taps.n : null;
        if (taught && taps != null && taps >= (u.letters ? B.tryTaps : B.tryWordTaps)) st.passes++;
        if (st.passes >= B.unitPasses && (!u.letters || u.letters.every(function (l) { return E.letterKnown(r, l); }))) change = 1;
      }
    } else if (lvl.kind === "unit" && rAcc == null && s.read.paced && valid) {
      /* Read at the reader's own pace, and the listening heard too little of it to mark the words:
         the word cards decide. Nobody moves back on a reading that was not marked. */
      if (wAcc != null && wAcc >= B.unitWords && (qAcc == null || qAcc >= B.gradeQuiz)) st.passes++;
      const u = C.units[lvl.unit], lettersDone = !u.letters || (st.intro || []).length >= u.letters.length;
      if (st.passes >= B.unitPasses && lettersDone) change = 1;
    } else if (lvl.kind === "unit") {
      if (rAcc != null && valid) {
        const pass = rAcc >= B.unitRead && (wAcc == null || wAcc >= B.unitWords);
        const ace = rAcc >= 0.97 && wAcc != null && wAcc >= 0.99;
        st.passes += ace ? 2 : pass ? 1 : 0;
        st.low = rAcc < 0.75 ? st.low + 1 : 0;
        const u = C.units[lvl.unit], lettersDone = !u.letters || (st.intro || []).length >= u.letters.length;
        if (st.passes >= B.unitPasses && lettersDone) change = 1; else if (st.low >= 2 && r.level > 1) change = -1;
      }
    } else if (lvl.kind === "grade" && rAcc == null && s.read.paced && valid) {
      /* Read at the reader's own pace, and the listening heard too little of it to mark the words.
         What can be measured decides: the pace by the clock, and the questions. Nobody moves back
         on a reading that was not marked. */
      if (s.read.wcpm != null && s.read.wcpm >= E.paceNeed(lvl.grade, s.date) && qAcc != null && qAcc >= B.gradeQuiz) st.passes++;
      if (st.passes >= B.gradePasses && r.level < C.levels.length - 1) change = 1;
    } else if (rAcc != null && valid) {
      const target = E.wcpmTarget(lvl.grade, s.date);
      /* A reading done at the reader's own pace always has a pace by the clock; it has to be there. */
      const paceOk = s.read.paced ? s.read.wcpm != null && s.read.wcpm >= E.paceNeed(lvl.grade, s.date) : s.read.wcpm == null || s.read.wcpm >= E.paceNeed(lvl.grade, s.date);
      const pass = rAcc >= B.gradeRead && (qAcc == null || qAcc >= B.gradeQuiz) && paceOk;
      const ace = rAcc >= 0.98 && qAcc === 1 && s.read.wcpm != null && s.read.wcpm >= target + 10;
      st.passes += ace ? 2 : pass ? 1 : 0;
      st.low = rAcc < 0.88 ? st.low + 1 : 0;
      if (st.passes >= B.gradePasses && r.level < C.levels.length - 1) change = 1; else if (st.low >= 2) change = -1;
    }
    if (valid && s.guess && !s.resumed) E.noteTempo(r, (s.ms || 0) / 60000, s.guess);
    /* A share just under its mark is not rounded up to it: the grown-up view must agree with the rule. */
    const share = function (x, bar) { if (x == null) return null; const p = Math.round(x * 100), b = Math.round(bar * 100); return x < bar && p >= b ? b - 1 : p; };
    const from = r.level;
    r.sessionCount++;
    r.stars += s.stars || 0;
    r.sessions.unshift({
      d: s.date || Date.now(), min: Math.round((s.ms || 0) / 6000) / 10, lvl: from, valid: valid,
      w: wAcc == null ? null : Math.round(wAcc * 100), r: share(rAcc, B.gradeRead),
      q: share(qAcc, B.gradeQuiz), wcpm: s.read.wcpm == null ? null : s.read.wcpm,
      tp: s.taps && s.taps.n ? Math.round(s.taps.c / s.taps.n * 100) : null,
      /* pc: read at the reader's own pace. hr: the share of the words Pip's listening made out. */
      pc: s.read.paced ? 1 : undefined, hr: s.read.heard != null ? s.read.heard : undefined,
      /* ck: timed by the version 26 clock (E.readClock). was: what the clock before it would have said. */
      ck: s.read.paced && s.read.wcpm != null ? 1 : undefined, was: s.read.was != null && s.read.was !== s.read.wcpm ? s.read.was : undefined,
      title: s.title || null, missed: (s.missed || []).slice(0, 8), focus: s.focus || null, pz: s.pauses || null,
    });
    if (r.sessions.length > 30) r.sessions.length = 30;
    r.last = { title: s.title || null, d: s.date || Date.now() };
    /* Recent misses fade, so the focus follows what is going wrong now. */
    r.pm = r.pm || {};
    Object.keys(r.pm).forEach(function (p) { r.pm[p] *= 0.7; if (r.pm[p] < 0.2) delete r.pm[p]; });
    r.mis = r.mis || {};
    Object.keys(r.mis).forEach(function (k) { r.mis[k] *= 0.75; if (r.mis[k] < 0.2) delete r.mis[k]; });
    r.snd = r.snd || {};
    Object.keys(r.snd).forEach(function (k) { r.snd[k] *= 0.75; if (r.snd[k] < 0.3) { delete r.snd[k]; if (r.sndw) delete r.sndw[k]; } });
    const fromTrail = E.trailOf(from);
    if (change) { r.level = Math.max(0, Math.min(C.levels.length - 1, r.level + change)); r.unit = freshUnit(); r.next = null; }
    r.resume = null;
    r.stickers = r.stickers || [];
    let sticker = null;
    let choices = [];
    if (valid) { choices = E.stickerChoices(r, s.scene || null); sticker = choices[0] || C.stickers[r.stickers.length % C.stickers.length]; r.stickers.push(sticker); }
    r.bestStreak = Math.max(r.bestStreak || 0, E.streak(r, s.date));
    r.updatedAt = Date.now();
    return { change: change, from: from, to: r.level, sticker: sticker, choices: choices, newTrail: change > 0 && E.trailOf(r.level) !== fromTrail ? E.trailOf(r.level) : null };
  };

  /* ================= Rewards: stars, prizes, stickers, streaks, badges ================= */
  E.albumOf = function (sticker) { for (let k = 0; k < C.albums.length; k++) if (C.albums[k].items.indexOf(sticker) >= 0) return C.albums[k]; return null; };
  /* Three stickers to pick from: ones the reader does not have yet, two from the album that goes
     with the day's story when there is one. */
  E.stickerChoices = function (r, scene, rnd) {
    rnd = rnd || Math.random;
    const have = {};
    (r.stickers || []).forEach(function (x) { have[x] = 1; });
    /* What was offered last time and not picked rests for a turn (version 28), as long as at least
       three others are left. Before, the last few of a nearly full album came up every single time. */
    const rest = {}, left = C.albums.reduce(function (n, a) { return n + a.items.filter(function (x) { return !have[x]; }).length; }, 0);
    (r.offered || []).forEach(function (x) { if (!have[x]) rest[x] = 1; });
    const resting = left - Object.keys(rest).length >= 3;
    const fresh = function (a) { return a.items.filter(function (x) { return !have[x] && !(resting && rest[x]); }); };
    const home = C.albums.filter(function (a) { return scene && a.scene.indexOf(scene) >= 0; })[0];
    const out = [];
    if (home) shuffle(fresh(home), rnd).slice(0, 2).forEach(function (x) { out.push(x); });
    /* The rest come from the albums closest to being full, so albums get finished. */
    const others = C.albums.filter(function (a) { return a !== home && fresh(a).length; })
      .sort(function (a, b) { return fresh(a).length - fresh(b).length || rnd() - 0.5; });
    for (let k = 0; out.length < 3 && k < others.length; k++) { const f = shuffle(fresh(others[k]), rnd); if (f.length) out.push(f[0]); }
    if (home) fresh(home).forEach(function (x) { if (out.length < 3 && out.indexOf(x) < 0) out.push(x); });
    /* Never one the child has while there is any they do not. */
    C.albums.forEach(function (a) { fresh(a).forEach(function (x) { if (out.length < 3 && out.indexOf(x) < 0) out.push(x); }); });
    /* Every album full: any sticker will do. */
    for (let k = 0; !left && out.length < 3 && k < 40; k++) { const a = C.albums[Math.floor(rnd() * C.albums.length)], x = a.items[Math.floor(rnd() * a.items.length)]; if (out.indexOf(x) < 0) out.push(x); }
    r.offered = out.slice();
    return shuffle(out, rnd);
  };
  /* The reader chose a different sticker than the one put in the book for them. */
  E.swapSticker = function (r, pick) {
    r.stickers = r.stickers || [];
    if (!r.stickers.length) { r.stickers.push(pick); return; }
    r.stickers[r.stickers.length - 1] = pick;
  };
  function bestStreak(r) {
    const days = {};
    (r.sessions || []).forEach(function (s) { const d = new Date(s.d); days[new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()] = 1; });
    const ks = Object.keys(days).map(Number).sort(function (a, b) { return a - b; });
    let best = 0, run = 0, prev = null;
    ks.forEach(function (t) { run = prev != null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t; });
    return best;
  }
  /* Everything the reader has earned, and what comes next. */
  E.rewards = function (r, now) {
    const stars = r.stars || 0, streak = E.streak(r, now);
    const next = C.prizes.filter(function (p) { return p.at > stars; })[0] || null;
    const won = C.prizes.filter(function (p) { return p.at <= stars; });
    const prev = won.length ? won[won.length - 1].at : 0;
    const albums = C.albums.map(function (a) {
      const got = a.items.filter(function (x) { return (r.stickers || []).indexOf(x) >= 0; });
      return { id: a.id, name: a.name, items: a.items, got: got, full: got.length === a.items.length };
    });
    const extras = (r.stickers || []).filter(function (x, i, arr) { return !E.albumOf(x) && arr.indexOf(x) === i; });
    const trails = C.trails.filter(function (t) { return r.level > t.to; }).length;
    const count = {
      sessions: r.sessionCount || 0, streak: Math.max(streak, r.bestStreak || 0, bestStreak(r)), fixed: r.fixed || 0,
      letters: E.knownLetters ? E.knownLetters(r).length : 0, perfect: (r.sessions || []).some(function (s) { return s.valid !== false && s.r === 100; }) ? 1 : 0,
      trails: trails, albums: albums.filter(function (a) { return a.full; }).length,
    };
    const badges = C.badges.map(function (b) { return { id: b.id, icon: b.icon, name: b.name, have: (count[b.kind] || 0) >= b.at, at: b.at, kind: b.kind, now: count[b.kind] || 0 }; });
    const d = new Date(now || Date.now()), today = (r.sessions || []).some(function (s) { const x = new Date(s.d); return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate(); });
    /* The last seven days, oldest first: was there a session that day? */
    const week = [];
    for (let k = 6; k >= 0; k--) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() - k);
      week.push({ label: "SMTWTFS"[t.getDay()], done: (r.sessions || []).some(function (s) { const x = new Date(s.d); return x.getFullYear() === t.getFullYear() && x.getMonth() === t.getMonth() && x.getDate() === t.getDate(); }), today: k === 0 });
    }
    return { stars: stars, next: next, prev: prev, pct: next ? Math.round(100 * (stars - prev) / (next.at - prev)) : 100, prizes: won, streak: streak, today: today, week: week,
      albums: albums, extras: extras, stickers: (r.stickers || []).length, badges: badges };
  };
  /* What is new since a snapshot taken before the session: prizes and badges just earned. */
  E.newRewards = function (before, after) {
    const had = {};
    before.badges.forEach(function (b) { if (b.have) had[b.id] = 1; });
    return {
      prizes: after.prizes.filter(function (p) { return p.at > before.stars; }),
      badges: after.badges.filter(function (b) { return b.have && !had[b.id]; }),
      albums: after.albums.filter(function (a, i) { return a.full && !before.albums[i].full; }),
    };
  };

  /* ================= Trails: one per grade, with no end until the reader is proficient ================= */
  E.trailOf = function (level) {
    for (let k = 0; k < C.trails.length; k++) if (level >= C.trails[k].from && level <= C.trails[k].to) return C.trails[k];
    return C.trails[0];
  };
  /* Version 26: the last stories of a grade, one by one, each against the marks it had to meet. The
     checklist used to show the average of the last four sessions, while the trail moves one story
     at a time, so every box could be ticked with no strong reading in sight.
     Each: { title, d, strong, old (timed by the clock before version 26), marks: [{ k, val, ok }] }.
     hold: the mark missed most often lately ("pace", "read" or "quiz"), or null. */
  /* Paces from the clock before version 26 could run low: once there is a newer one, they are left out. */
  E.fairPaces = function (list) { return list.some(function (x) { return x.ck; }) ? list.filter(function (x) { return x.ck || !x.pc; }) : list; };
  E.stories = function (r) {
    const lvl = C.levels[r.level], B = E.bar;
    if (lvl.kind !== "grade") return { list: [], hold: null };
    const list = r.sessions.filter(function (x) { return x.lvl === r.level && x.valid !== false && (x.wcpm != null || x.r != null); }).slice(0, 4).map(function (x) {
      const need = E.paceNeed(lvl.grade, x.d), marks = [
        { k: "read", val: x.r, need: Math.round(B.gradeRead * 100), ok: x.r == null ? !!x.pc : x.r >= B.gradeRead * 100 },
        { k: "pace", val: x.wcpm, need: need, ok: x.wcpm == null ? !x.pc : x.wcpm >= need },
        { k: "quiz", val: x.q, need: Math.round(B.gradeQuiz * 100), ok: x.q == null ? x.r != null : x.q >= B.gradeQuiz * 100 },
      ];
      return { title: x.title, d: x.d, old: !!x.pc && !x.ck, marks: marks, strong: marks.every(function (m) { return m.ok; }) };
    });
    /* Paces from the old clock ran low: once there is a new one, only new ones speak about pace. */
    const fresh = list.some(function (x) { return !x.old; }), miss = { pace: 0, read: 0, quiz: 0 };
    list.slice(0, 3).forEach(function (x, i) {
      x.marks.forEach(function (m) { if (!m.ok && !(m.k === "pace" && x.old && fresh)) miss[m.k] += i ? 1 : 1.5; });
    });
    let hold = null;
    ["pace", "read", "quiz"].forEach(function (k) { if (miss[k] > (hold ? miss[hold] : 0)) hold = k; });
    if (list.length && list[0].strong) hold = null;
    return { list: list, hold: hold };
  };
  /* The same in words, for grown-ups. */
  E.holdNote = function (r) {
    const st = E.stories(r), left = E.bar.gradePasses - Math.min((r.unit || {}).passes || 0, E.bar.gradePasses);
    if (!st.list.length) return "No story read at this grade yet. It takes " + E.bar.gradePasses + " strong readings to move up.";
    const more = left + " more strong reading" + (left === 1 ? "" : "s") + " to move up.";
    if (!st.hold) return "Nothing is holding " + r.name + " back: the last story met every mark. " + more;
    const x = st.list.filter(function (s) { return s.marks.some(function (m) { return m.k === st.hold && !m.ok && !(st.hold === "pace" && s.old && st.list.some(function (y) { return !y.old; })); }); })[0];
    const m = x.marks.filter(function (q) { return q.k === st.hold; })[0];
    const what = st.hold === "pace" ? "reading pace" + (m.val == null ? " (it could not be timed)" : ", " + m.val + " words a minute where " + m.need + " is needed" + (x.old ? " (timed the old way, which could run low)" : ""))
      : st.hold === "read" ? "words read right, " + m.val + "% where " + m.need + "% is needed" : "questions about the story, " + m.val + "% right where " + m.need + "% is needed";
    return "Holding " + r.name + " back: " + what + ". " + more;
  };
  /* The checklist a reader has to meet to finish the current stop. */
  E.proficiency = function (r) {
    const lvl = C.levels[r.level], st = r.unit, B = E.bar, items = [];
    const mine = r.sessions.filter(function (x) { return x.lvl === r.level && x.valid !== false; }).slice(0, 4);
    const avg = function (k) {
      const v = mine.filter(function (x) { return x[k] != null; });
      return v.length ? Math.round(v.reduce(function (a, x) { return a + x[k]; }, 0) / v.length) : null;
    };
    if (lvl.kind === "pre") {
      const n = E.knownLetters(r).length;
      items.push({ label: "Know six letters", ok: n >= 6, detail: n + " of 6" });
      return { items: items, passes: Math.min(n, 6), need: 6, unit: "letters" };
    }
    if (lvl.kind === "unit") {
      const u = C.units[lvl.unit], w = avg("w"), rd = avg("r");
      if (u.letters) items.push({ label: "Meet every letter", ok: (st.intro || []).length >= u.letters.length, detail: (st.intro || []).length + " of " + u.letters.length });
      if (E.earMode(r) === "try") {
        /* Words said aloud are tries for this reader: what counts is finding the letter or word Pip says. */
        const tp = avg("tp"), need = Math.round((u.letters ? B.tryTaps : B.tryWordTaps) * 100);
        items.push({ label: u.letters ? "Tap the letter or word Pip says" : "Tap the word Pip says", ok: tp != null && tp >= need, detail: tp == null ? "not yet" : tp + "% (needs " + need + "%)" });
        return { items: items, passes: Math.min(st.passes, B.unitPasses), need: B.unitPasses, unit: "strong sessions" };
      }
      items.push({ label: "Read the word cards", ok: w != null && w >= B.unitWords * 100, detail: w == null ? "not yet" : w + "%" });
      items.push({ label: "Read the sentences", ok: rd != null && rd >= B.unitRead * 100, detail: rd == null ? "not yet" : rd + "%" });
      return { items: items, passes: Math.min(st.passes, B.unitPasses), need: B.unitPasses, unit: "strong sessions" };
    }
    /* One story at a time (E.stories): the ticks are for the last story read, not for an average. */
    const sl = E.stories(r).list[0], mk = function (k) { return sl ? sl.marks.filter(function (m) { return m.k === k; })[0] : { val: null, ok: false }; };
    const rd = mk("read"), pace = mk("pace"), q = mk("quiz"), needR = Math.round(B.gradeRead * 100), needQ = Math.round(B.gradeQuiz * 100);
    items.push({ label: "Read the words right", ok: rd.ok, detail: !sl ? "needs " + needR + "%" : rd.val == null ? "not marked this time" : rd.val + "% (needs " + needR + "%)" });
    items.push({ label: "Read smoothly", ok: pace.ok, detail: !sl ? "needs " + E.paceNeed(lvl.grade) + " words a minute" : pace.val == null ? "not timed" : pace.val + " words a minute (needs " + pace.need + ")" });
    items.push({ label: "Understand the story", ok: q.ok, detail: !sl ? "needs " + needQ + "%" : q.val == null ? "no questions this time" : q.val + "% (needs " + needQ + "%)" });
    return { items: items, passes: Math.min(st.passes, B.gradePasses), need: B.gradePasses, unit: "strong readings" };
  };

  /* Days in a row with at least one session, counting back from today (or yesterday). */
  E.streak = function (r, now) {
    const key = function (d) { return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); };
    const days = {};
    r.sessions.forEach(function (s) { days[key(new Date(s.d))] = 1; });
    /* A lesson in any subject keeps the days-in-a-row count going. */
    Object.keys(r.subj || {}).forEach(function (k) { ((r.subj[k] && r.subj[k].log) || []).forEach(function (x) { days[key(new Date(x.d))] = 1; }); });
    const t = new Date(now || Date.now());
    if (!days[key(t)]) t.setDate(t.getDate() - 1);
    let n = 0;
    while (days[key(t)]) { n++; t.setDate(t.getDate() - 1); }
    return n;
  };

  /* Placement: results is [{ unit, correct, total }] for the stages tried. */
  E.placementStart = function (age) { return age <= 6 ? 0 : age === 7 ? 2 : 3; };
  E.placementNext = function (stage, passed, tried) {
    const P = C.placement;
    if (passed) { const up = stage + 1; return up < P.length && !(up in tried) ? up : null; }
    const down = stage - 1;
    return down >= 0 && !(down in tried) ? down : null;
  };
  E.placementLevel = function (tried, age) {
    const P = C.placement;
    let firstFail = null;
    for (let i = 0; i < P.length; i++) if (i in tried && !tried[i]) { firstFail = i; break; }
    if (firstFail === null) {
      const top = Math.max.apply(null, Object.keys(tried).map(Number));
      if (top < P.length - 1) return 1 + P[top + 1].unit - 1;
      const g = Math.max(3, Math.min(8, E.gradeForAge(age)));
      return 1 + C.units.length + (g - 3);
    }
    return P[firstFail].unit;
  };

  /* ================= Backdrops that match the story ================= */
  /* A whale story gets the ocean, a rocket story gets space. Counted from the words of the story. */
  E.themeOf = function (text) {
    const words = E.plainWords(String(text || ""));
    let best = null, bestN = 0;
    Object.keys(C.themes).forEach(function (scene) {
      const keys = C.themes[scene];
      let n = 0;
      words.forEach(function (w) { if (keys.indexOf(w) >= 0 || keys.indexOf(w.replace(/s$/, "")) >= 0) n++; });
      if (n > bestN) { bestN = n; best = scene; }
    });
    return bestN >= 1 ? best : null;
  };

  /* ================= Which sounds get mixed up ================= */
  /* From the listening: "jogger" said as "jugger" is the short o read as short u. Kept as fading
     counts with examples, so the next lesson can be about exactly that. */
  E.noteSound = function (r, word, diffs) {
    if (!diffs || !diffs.length) return;
    r.snd = r.snd || {}; r.sndw = r.sndw || {};
    diffs.forEach(function (d) {
      if (!d.exp || !d.got) return;
      const key = d.exp + ">" + d.got;
      r.snd[key] = (r.snd[key] || 0) + 1;
      const list = r.sndw[key] || (r.sndw[key] = []);
      if (list.indexOf(word) < 0) { list.unshift(word); if (list.length > 4) list.length = 4; }
    });
  };
  E.soundName = function (code) { return (C.soundNames || {})[code] || code; };
  E.contrastFor = function (key) {
    const ab = key.split(">"), k1 = ab[0] + ab[1], k2 = ab[1] + ab[0];
    return C.pairs[k1] ? { key: k1, set: C.pairs[k1] } : C.pairs[k2] ? { key: k2, set: C.pairs[k2], flip: true } : null;
  };
  function topConfusion(r) {
    let best = null, n = 0;
    Object.keys(r.snd || {}).forEach(function (k) { if (r.snd[k] > n && E.contrastFor(k)) { n = r.snd[k]; best = k; } });
    return n >= 2.5 ? { key: best, n: n } : null;
  }
  E.topConfusion = topConfusion;

  /* ================= The evaluation: what does this reader already have? ================= */
  /* Letters to check, most useful first. A three- or four-year-old gets a short version. */
  const LOOKALIKE = { b: "dpq", d: "bpq", p: "bdq", q: "bdp", m: "nw", n: "mu", u: "nv", v: "uw", w: "mv", i: "lj", l: "ij", j: "il", c: "eo", e: "co", o: "ce", f: "t", t: "f", h: "n", k: "x", x: "k", s: "z", z: "s" };
  E.evalLetters = function (age) { return (age || 5) <= 4 ? C.letterOrder.slice(0, 8) : C.letterOrder.slice(); };
  E.evalLetterItem = function (l, age, rnd) {
    rnd = rnd || Math.random;
    const others = shuffle(C.letterOrder.filter(function (x) { return x !== l && (LOOKALIKE[l] || "").indexOf(x) < 0; }), rnd).slice(0, (age || 5) <= 4 ? 2 : 3);
    return { target: l, choices: shuffle([l].concat(others), rnd) };
  };
  /* Turn the evaluation into a starting point. ev: { letters: {l: bool}, pa: {kind: [right, asked]},
     tried: {stage: passed} }. Letters got right count as known until practice says otherwise. */
  E.applyEval = function (r, ev) {
    const age = r.age || 7;
    Object.keys(ev.letters || {}).forEach(function (l) {
      const had = r.letters[l];
      /* Right in the check: known for placing the reader (its sound is still taught at its stop).
         At three and four a right tap can be a lucky one, so it is a head start, not yet "known". */
      if (ev.letters[l]) { if (!had || had[1] < 3) r.letters[l] = age <= 4 ? [2, 2] : [3, 3]; }
      else if (!had) r.letters[l] = [1, 0];
    });
    r.pa = r.pa || {};
    Object.keys(ev.pa || {}).forEach(function (k) { const x = ev.pa[k], lessons = (r.pa[k] || [0, 0, 0])[2] || 0; r.pa[k] = [x[1] * 2, x[0] * 2, lessons]; });
    const tried = ev.tried || {}, stages = Object.keys(tried);
    const known = Object.keys(ev.letters || {}).filter(function (l) { return ev.letters[l]; }).length;
    let level;
    if (stages.length && stages.some(function (k) { return tried[k]; })) level = E.placementLevel(tried, age);
    else level = age <= 4 && known < 12 ? 0 : 1;
    E.setLevel(r, level);
    r.placed = true;
    r.eval = { at: Date.now(), letters: known, asked: Object.keys(ev.letters || {}).length, words: stages.length ? stages.filter(function (k) { return tried[k]; }).length : null };
    return level;
  };
  /* Does this reader still need the evaluation? Young readers and beginners do; a reader with a
     history of full sessions already has better evidence than a three-minute check. */
  E.needsEval = function (r) {
    if (r.eval) return false;
    if (!r.placed) return true;
    return C.levels[r.level].kind !== "grade" && r.sessions.length < 4;
  };

  /* ================= The game plan: this reader's own program, in plain words ================= */
  function listWords(a, n) { return a.slice(0, n || 6).join(", "); }
  const MISCUE_NOTE = {
    ending: "leaves endings off or adds them",
    lookalike: "swaps in a word that looks alike",
    vowel: "gets the letters right but the vowel wrong",
  };
  E.gamePlan = function (r) {
    const lvl = C.levels[r.level], age = r.age || 7, now = [], next = [], strong = [], watch = [];
    const focus = lvl.kind === "pre" ? null : E.focus(r);
    if (focus) {
      now.push(focus.type === "pattern" ? "A lesson on " + E.patternName[focus.pattern] + ", because of " + focus.why + "."
        : focus.type === "contrast" ? "Hearing and reading " + E.soundName(focus.exp) + " versus " + E.soundName(focus.got) + ", because " + focus.why + "."
        : focus.type === "pause" ? "Stopping at periods."
          : focus.type === "comp" ? "Questions about " + E.compName[focus.kind] + ", which are often missed."
            : "Smooth reading: pace is under the usual pace for this grade.");
    }
    const beginner = lvl.kind === "pre" || (lvl.kind === "unit" && lvl.unit < 8);
    if (beginner) {
      const known = E.knownLetters(r);
      let learning = [];
      if (lvl.kind === "pre") learning = C.letterOrder.filter(function (l) { return !E.letterKnown(r, l); }).slice(0, 3);
      else if (C.units[lvl.unit].letters) learning = C.units[lvl.unit].letters.filter(function (l) { return ((r.unit && r.unit.intro) || []).indexOf(l) < 0; });
      if (learning.length) now.push("Letters: " + learning.join(", ") + ". Each one is taught as a Letter Friend (the letter drawn as a picture of its sound), written by hand, then practiced.");
      if (known.length) strong.push("Knows " + known.length + " letter" + (known.length > 1 ? "s" : "") + ": " + known.join(" "));
      const open = C.paOrder.filter(function (k) { return E.paStatus(r, k) !== "strong"; });
      if (open.length && (age <= 6 || lvl.kind === "pre")) {
        now.push("Sound game: " + C.paLessons[open[0]].name + ", taught first, then practiced.");
        if (open.length > 1) next.push("Sound games after that: " + open.slice(1).map(function (k) { return C.paLessons[k].name; }).join(", ") + ".");
      }
      C.paOrder.forEach(function (k) { if (E.paStatus(r, k) === "strong") strong.push("Sound game: " + C.paLessons[k].name); });
    }
    if (lvl.kind === "unit") {
      const u = C.units[lvl.unit];
      now.push("Reading words with " + u.name.toLowerCase() + ". New words are shown and read to " + r.name + " first, then read together, then alone.");
      const heart = u.sight.filter(function (w) { return !E.sightKnown(r, w); });
      if (heart.length) now.push("Heart words: " + listWords(heart, 5) + ".");
      const nx = C.levels[r.level + 1];
      if (nx) next.push("Next stop: " + nx.name.toLowerCase() + ".");
    } else if (lvl.kind === "grade") {
      now.push("Grade " + lvl.grade + " stories, with questions after each one.");
      if (!focus) now.push("A new word part each lesson (prefixes, suffixes and roots).");
      const nx = C.levels[r.level + 1];
      if (nx) next.push("After four strong readings: " + nx.name.toLowerCase() + ".");
    } else next.push("After six letters are known: the Kindergarten trail, starting with the first words.");
    const due = Object.keys(r.words || {}).filter(function (w) { return !r.words[w].parked; });
    if (due.length) now.push("Practice words that come back until they stick: " + listWords(due, 8) + ".");
    const seenKinds = {};
    (r.misw || []).forEach(function (x) {
      if (!MISCUE_NOTE[x.k] || seenKinds[x.k]) return;
      seenKinds[x.k] = 1;
      watch.push("Sometimes " + MISCUE_NOTE[x.k] + ": read \"" + x.w + "\" as \"" + x.h + "\".");
    });
    /* Sound mix-ups heard by the listening, with the words they turned up in. */
    Object.keys(r.snd || {}).filter(function (k) { return r.snd[k] >= 1; }).sort(function (a, b) { return r.snd[b] - r.snd[a]; }).slice(0, 3).forEach(function (k) {
      const ab = k.split(">"), ws = (r.sndw || {})[k] || [];
      watch.push("Says " + E.soundName(ab[1]) + " where the word has " + E.soundName(ab[0]) + (ws.length ? " (" + ws.slice(0, 3).join(", ") + ")" : "") + ".");
    });
    const parked = Object.keys(r.words || {}).filter(function (w) { return r.words[w].parked; });
    if (parked.length) watch.push("Listen to these yourself, the microphone may be mishearing them: " + listWords(parked, 6) + ".");
    const solid = Object.keys(r.patterns || {}).filter(function (p) { const x = r.patterns[p]; return p in E.patternName && x[0] >= 8 && x[1] / x[0] >= 0.92; })
      .sort(function (a, b) { return r.patterns[b][0] - r.patterns[a][0]; }).slice(0, 4);
    if (solid.length) strong.push("Reads these well: " + solid.map(function (p) { return E.patternName[p]; }).join("; ") + ".");
    if ((r.fixed || 0) > 0) strong.push(r.fixed + " tricky word" + (r.fixed > 1 ? "s" : "") + " mastered.");
    const basis = r.eval ? "Built from the evaluation" + (r.sessions.length ? " and " + r.sessions.length + " session" + (r.sessions.length > 1 ? "s" : "") + " since" : "")
      : r.sessions.length ? "Built from " + r.sessions.length + " session" + (r.sessions.length > 1 ? "s" : "") : "Built from the starting stop";
    return { now: now.slice(0, 5), next: next.slice(0, 3), strong: strong.slice(0, 4), watch: watch.slice(0, 3), basis: basis + ". It changes after every session." };
  };

  /* Plain-language notes for the grown-up view. */
  E.insights = function (r) {
    const out = [], lvl = C.levels[r.level];
    const recent = r.sessions.slice(0, 3).filter(function (s) { return s.r != null; });
    if (!r.sessions.length) { out.push("No sessions yet. The first one sets a baseline."); return out; }
    if (E.earMode(r) === "try") out.push("Pip counts " + r.name + "'s spoken words as tries: its listening cannot reliably make out a voice this young, so nothing said aloud is marked wrong. What " + r.name + " knows is checked by tapping the right letter or word.");
    if (lvl.kind === "grade") {
      out.push(E.holdNote(r));
      const st = E.stories(r);
      if (!st.hold && st.list.length && (r.unit.passes || 0) >= E.bar.gradePasses - 2) out.push("Expect a step up soon.");
    }
    const taps = r.sessions.slice(0, 3).filter(function (s) { return s.tp != null; });
    if (taps.length && !recent.length) out.push("Letters and words found by tapping over the last " + taps.length + " session" + (taps.length > 1 ? "s" : "") + ": " + Math.round(taps.reduce(function (a, s) { return a + s.tp; }, 0) / taps.length) + "%.");
    if (recent.length) {
      const avg = Math.round(recent.reduce(function (a, s) { return a + s.r; }, 0) / recent.length);
      out.push("Read-aloud accuracy over the last " + recent.length + " session" + (recent.length > 1 ? "s" : "") + ": " + avg + "%. " +
        (avg >= 95 ? "The words at this level are comfortable." : avg >= 90 ? "This is the right level of challenge." : "This level is hard right now, so lessons stay here and add extra practice."));
    }
    const focus = E.focus(r);
    if (focus) {
      out.push("Next lesson is built around: " + (focus.type === "pattern" ? E.patternName[focus.pattern] : focus.type === "pause" ? "stopping at periods" : focus.type === "comp" ? E.compName[focus.kind] : "reading smoothly") +
        ". Why: " + focus.why + "." + (focus.type === "pattern" ? " It opens with a short lesson on the rule, and the story is written to use those words." : ""));
    } else out.push("No single gap stands out right now. Lessons keep checking earlier skills with two test words a day.");
    const parked = Object.keys(r.words).filter(function (w) { return r.words[w].parked; });
    if (parked.length) out.push("Check these yourself: " + parked.join(", ") + ". They were missed three sessions running, so either they need you, or the microphone is mishearing them. They are off the daily list until read right in a story.");
    if (r.pause && r.pause.n >= 4) out.push("Stopping at periods (rough estimate from timing): paused at " + r.pause.p + " of " + r.pause.n + " sentence ends in the last reading.");
    const due = Object.keys(r.words).length;
    if (due) out.push(due + " tricky word" + (due > 1 ? "s are" : " is") + " on the practice list. Each one comes back until it is read right four times.");
    if (r.fixed) out.push(r.fixed + " tricky word" + (r.fixed > 1 ? "s" : "") + " mastered so far.");
    if (lvl.kind === "grade") {
      const paced = E.fairPaces(r.sessions.filter(function (s) { return s.wcpm != null; }).slice(0, 3));
      if (paced.length) {
        const pace = Math.round(paced.reduce(function (a, s) { return a + s.wcpm; }, 0) / paced.length), target = E.wcpmTarget(lvl.grade);
        out.push("Reading pace is about " + pace + " words correct per minute. A typical grade " + lvl.grade + " reader at this time of year reads about " + target + ". " +
          (pace >= E.paceNeed(lvl.grade) ? "Pace is on track." : "Repeated readings are being added to build fluency."));
      }
    }
    return out;
  };
})(typeof window !== "undefined" ? window : globalThis);
