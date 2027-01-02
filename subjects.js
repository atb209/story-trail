/* Story Trail subjects: one switcher and one lesson runner for Spelling, Math, Science, History,
   Bible and STEM. Reading keeps its own code; everything here is added beside it.

   How the lessons are built (the same ideas as the reading side):
   1. Teach before testing: a short card or a worked example comes first.
   2. Pulling an answer out of memory is what makes it stick, so every lesson asks, and the right
      answer always comes with the reason.
   3. What was learned comes back later, a little further apart each time (1, 3, 7, 16, 35 days).
   4. Nothing can be tapped straight through, and one wrong tap never ends anything.
   The top half of this file has no screen code, so the tests can run it without a browser. */
(function () {
  "use strict";
  const RR = (window.RR = window.RR || {});
  const SUB = (RR.subjects = { list: [], by: {}, vis: {}, STEP: {} });
  const DAY = 86400000;
  SUB.DAYS = [0, 1, 3, 7, 16, 35, 70];

  SUB.add = function (def) { SUB.list.push(def); SUB.by[def.id] = def; return def; };
  SUB.rng = function (seed) { let s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  SUB.ri = function (rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); };
  SUB.one = function (rng, arr) { return arr[Math.floor(rng() * arr.length)]; };
  SUB.shuffle = function (rng, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  SUB.day0 = function (now) { const d = new Date(now); d.setHours(0, 0, 0, 0); return d.getTime(); };
  SUB.state = function (r, id) {
    r.subj = r.subj || {};
    if (!r.subj[id]) r.subj[id] = Object.assign({ n: 0, stars: 0, log: [], rev: {} }, SUB.by[id] && SUB.by[id].init ? SUB.by[id].init(r) : {});
    return r.subj[id];
  };
  /* Spaced review: right moves an item one box up (seen again later), wrong sends it back to tomorrow. */
  SUB.bump = function (rev, key, ok, now) {
    const x = rev[key] || { b: 0 };
    x.b = ok ? Math.min(SUB.DAYS.length - 1, x.b + 1) : 1;
    x.d = SUB.day0(now) + SUB.DAYS[x.b] * DAY;
    rev[key] = x;
    return x;
  };
  SUB.due = function (rev, now, max) {
    return Object.keys(rev || {}).filter(function (k) { return rev[k].d <= now; })
      .sort(function (a, b) { return rev[a].d - rev[b].d || (a < b ? -1 : a > b ? 1 : 0); }).slice(0, max || 99);
  };
  SUB.speaks = function (r) { return (r.age || 7) <= 7; };
  /* Small steps (sub-small.js, version 27): the lessons for ages 3 and 4. A grown-up can choose otherwise. */
  SUB.small = function (r) { return !!SUB.sm && (r.small != null ? !!r.small : (r.age || 7) <= 4); };

  /* ---------- Numbers as words, so Pip says "seven plus five", not symbols ---------- */
  const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const TENS = "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  const PARTS = [null, null, "half", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
  SUB.words = function (n) {
    let s = String(n).replace(/,/g, "");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return String(n);
    const neg = s[0] === "-";
    if (neg) s = s.slice(1);
    const parts = s.split("."), i = parseInt(parts[0], 10);
    const under = function (x) {
      const o = [];
      if (x >= 100) { o.push(ONES[Math.floor(x / 100)] + " hundred"); x %= 100; }
      if (x >= 20) o.push(TENS[Math.floor(x / 10)] + (x % 10 ? "-" + ONES[x % 10] : ""));
      else if (x > 0 || !o.length) o.push(ONES[x]);
      return o.join(" ");
    };
    let out;
    if (i < 1000) out = under(i);
    else {
      const chunks = [], names = ["", " thousand", " million", " billion"];
      let x = i, k = 0;
      while (x > 0) { const c = x % 1000; if (c) chunks.unshift(under(c) + names[k]); x = Math.floor(x / 1000); k++; }
      out = chunks.join(" ");
    }
    if (parts[1]) out += " point " + parts[1].split("").map(function (d) { return ONES[+d]; }).join(" ");
    return (neg ? "negative " : "") + out;
  };
  SUB.fracWords = function (a, b) {
    if (!PARTS[b]) return SUB.words(a) + " over " + SUB.words(b);
    return SUB.words(a) + " " + (b === 2 ? (a === 1 ? "half" : "halves") : PARTS[b] + (a === 1 ? "" : "s"));
  };
  SUB.speakable = function (t) {
    return String(t)
      .replace(/\$(\d+)\.(\d\d)/g, function (m, a, b) { return (+a ? SUB.words(a) + (+a === 1 ? " dollar" : " dollars") + " and " : "") + SUB.words(+b) + " cents"; })
      .replace(/\$(\d+(?:,\d{3})*)/g, function (m, a) { return SUB.words(a) + (a === "1" ? " dollar" : " dollars"); })
      .replace(/(\d+)¢/g, function (m, a) { return SUB.words(a) + (a === "1" ? " cent" : " cents"); })
      .replace(/(\d+)\s*\/\s*(\d+)/g, function (m, a, b) { return SUB.fracWords(+a, +b); })
      .replace(/(\d+):(\d\d)/g, function (m, a, b) { return SUB.words(a) + " " + (b === "00" ? "o'clock" : (b[0] === "0" ? "oh " : "") + SUB.words(+b)); })
      .replace(/-?\d+(?:,\d{3})*(\.\d+)?/g, function (m) { return SUB.words(m); })
      .replace(/\s*\+\s*/g, " plus ").replace(/\s*−\s*/g, " minus ").replace(/\s*×\s*/g, " times ").replace(/\s*÷\s*/g, " divided by ")
      .replace(/\s*=\s*/g, " equals ").replace(/\s*>\s*/g, " is greater than ").replace(/\s*<\s*/g, " is less than ")
      .replace(/[□_]+/g, " what number ").replace(/\s+/g, " ").replace(/ ([?.!,])/g, "$1").trim();
  };

  /* For each question of a lesson, the place of the card after which everything its question and answer
     talk about has been said (as much of it as the cards ever say). */
  const SMALL = {}; "a an the of to in on is are it its at and or for with your you his her their he she they them that this what which who how when where why do does did be was were as by from not no yes one all up very can things thing some into too many more most if has have will would".split(" ").forEach(function (w) { SMALL[w] = 1; });
  const roots = function (t) { return String(t).toLowerCase().split(/[^a-z0-9']+/).filter(function (w) { return w && !SMALL[w]; }).map(function (w) { return w.replace(/'s?$/, "").replace(/(ing|ies|es|s|ed|ly|er|est|y|e)$/, "").slice(0, 6); }).filter(function (w) { return w.length > 1; }); };
  SUB.taughtAt = function (l) {
    const sets = l.cards.map(function (c) { const o = {}; roots(c[1]).forEach(function (w) { o[w] = 1; }); return o; });
    return l.qs.map(function (q) {
      const right = Array.isArray(q[1][0]) ? q[1][0][1] : q[1][0], want = roots(q[0] + " " + right);
      let at = 0;
      want.forEach(function (w) { const k = sets.findIndex(function (s) { return s[w]; }); if (k > at) at = k; });
      /* nothing in common with any card: after all of them */
      return want.some(function (w) { return sets.some(function (s) { return s[w]; }); }) ? at : l.cards.length - 1;
    });
  };
  /* A verse in little bits a child can say back (version 28): at its own stops first, and a long bit
     is parted near its middle, before a joining word. */
  const JOIN = /^(and|in|for|with|to|of|but|that|as|when|do|on|is|has|over|into|from|who)$/i;
  SUB.phrases = function (text) {
    const cut = function (w) {
      if (w.length <= 5) return [w];
      let best = -1, far = 99;
      for (let i = 2; i <= w.length - 2; i++) { const d = Math.abs(i - w.length / 2) + (JOIN.test(w[i]) ? 0 : 1.6) + (JOIN.test(w[i - 1]) || /^(the|a|an|my|his|your|our)$/i.test(w[i - 1]) ? 2.5 : 0); if (d < far) { far = d; best = i; } }
      return cut(w.slice(0, best)).concat(cut(w.slice(best)));
    };
    const bits = String(text).split(/(?<=[,;:.!?]["”]?)\s+/).filter(Boolean), out = [];
    bits.forEach(function (b) { cut(b.split(/\s+/)).forEach(function (w) { out.push(w.join(" ")); }); });
    return out;
  };

  /* ---------- Subjects made of lessons: cards that teach, questions that bring it back ----------
     A lesson: { id, t: title, p: picture, cards: [[picture, text], ...],
                 qs: [[question, [right, wrong, wrong], why], ...]  (the right answer is written first
                 and the choices are mixed on screen; a choice may be [picture, label]),
                 order: { q, items, why }, sort: { q, bins, items: [[label, bin, picture]] },
                 do: { t, need: [...], steps: [...] }, verse: "John 3:16" } */
  SUB.addContent = function (o) {
    /* Lessons that belong together come together (o.units: [[name, "id id id"], ...]). Themed units
       build knowledge that carries over to reading (Kim and others 2021, 2023: randomized trials of
       science and social studies units in grades 1 and 2). A lesson in no unit keeps its place at the end. */
    const UNIT = {};
    ["little", "big"].forEach(function (b) {
      const place = {}; let k = 0;
      ((o.units || {})[b] || []).forEach(function (u) { u[1].split(" ").forEach(function (id) { UNIT[id] = u[0]; place[id] = k++; }); });
      if (k) o.lessons[b] = o.lessons[b].map(function (l, i) { return [l, place[l.id] != null ? place[l.id] : k + i]; }).sort(function (x, y) { return x[1] - y[1]; }).map(function (x) { return x[0]; });
    });
    const def = {
      id: o.id, name: o.name, icon: o.icon, about: o.about, content: o,
      init: function () { return { done: {}, band: null, verses: {} }; },
      /* The level goes by age unless a grown-up has set it. Where the subject says so (moveUp:
         science and STEM), a child of five or six who has finished every lesson for little learners,
         and answered them well, goes on to the lessons for big learners by themselves. Pip still
         reads everything aloud, because that goes by age (SUB.speaks). */
      shaky: function (d) { return !!d && d.of >= 2 && d.ok / d.of < 0.6; },
      movedUp: function (r) {
        if (!o.moveUp || (r.age || 7) < 5 || (r.age || 7) > 6) return false;
        const st = SUB.state(r, o.id), L = o.lessons.little || [];
        return L.length > 0 && (o.lessons.big || []).length > 0 && L.every(function (l) { return st.done[l.id] && !def.shaky(st.done[l.id]); });
      },
      bandOf: function (r) { const st = SUB.state(r, o.id); return st.band || ((r.age || 7) <= 6 ? (def.movedUp(r) ? "big" : "little") : "big"); },
      lessons: function (r) { return o.lessons[def.bandOf(r)] || []; },
      find: function (id) { return (o.lessons.little || []).concat(o.lessons.big || []).filter(function (l) { return l.id === id; })[0] || null; },
      next: function (r) {
        const st = SUB.state(r, o.id), all = def.lessons(r);
        const fresh = all.filter(function (l) { return !st.done[l.id]; });
        if (fresh.length) return { lesson: fresh[0], again: false };
        /* Before the old ones come round, or the child moves up: a lesson whose questions went
           badly is taught again, cards and all. */
        const weak = o.moveUp ? all.filter(function (l) { return def.shaky(st.done[l.id]) && (st.done[l.id].n || 0) < 4; }).sort(function (a, b) { return st.done[a.id].at - st.done[b.id].at; }) : [];
        if (weak.length) return { lesson: weak[0], again: true, reteach: true };
        const old = all.slice().sort(function (a, b) { return st.done[a.id].at - st.done[b.id].at; });
        return { lesson: old[0], again: true };
      },
      qStep: function (l, i) {
        const q = l.qs[i], pics = q[1].every(function (c) { return Array.isArray(c); });
        return { t: "q", q: q[0], c: q[1].map(function (c) { return Array.isArray(c) ? c[1] : c; }), e: pics ? q[1].map(function (c) { return c[0]; }) : null, a: 0, why: q[2] || "", key: l.id + ":" + i };
      },
      qByKey: function (key) { const p = String(key).split(":"), l = def.find(p[0]); return l && l.qs[+p[1]] ? def.qStep(l, +p[1]) : null; },
      plan: function (r, now, rng) {
        const st = SUB.state(r, o.id), nx = def.next(r), l = nx.lesson, little = def.bandOf(r) === "little", steps = [];
        SUB.due(st.rev, now, 12).filter(function (k) { return k.split(":")[0] !== l.id; }).slice(0, little ? 1 : 2).forEach(function (k) {
          const q = def.qByKey(k);
          if (q) steps.push(Object.assign(q, { lead: "Do you remember?", review: true }));
        });
        const qs = l.qs.map(function (q, i) { return def.qStep(l, i); });
        if (nx.again && !nx.reteach) qs.forEach(function (q, i) { steps.push(i ? q : Object.assign(q, { lead: "Do you remember this one?" })); });
        else {
          /* A question is asked only once the card that teaches it has been shown (version 29).
             Before, one came after every second card whatever it was about, so "What does a ruler
             measure?" came before the card about rulers. */
          const keep = little ? 1 : Math.min(2, Math.max(0, qs.length - 2)), need = SUB.taughtAt(l), left = qs.map(function (q, i) { return i; });
          const cards = l.cards.length;
          l.cards.forEach(function (c, i) {
            steps.push({ t: "card", pic: c[0], text: c[1], see: true });
            if (i === 0 || (i % 2 === 0 && i < cards - 1 && cards > 3)) return;
            const k = left.findIndex(function (q) { return need[q] <= i; });
            if (k >= 0 && left.length > keep) steps.push(qs[left.splice(k, 1)[0]]);
          });
          left.forEach(function (q, k) { steps.push(k ? qs[q] : Object.assign(qs[q], { lead: "Quick quiz" })); });
        }
        if (l.order) steps.push({ t: "order", q: l.order.q, items: l.order.items, why: l.order.why || "", key: l.id + ":o" });
        if (l.sort) steps.push({ t: "sort", q: l.sort.q, bins: l.sort.bins, items: l.sort.items, key: l.id + ":s" });
        if (o.extra) (o.extra(r, l, st, nx.again, rng) || []).forEach(function (s) { steps.push(s); });
        /* A lesson with nothing to make or try ends with the child teaching it to someone:
           explaining in your own words has moderate support (Dunlosky and others 2013), and a
           grown-up joining in is what makes learning apps work best (McTigue and others 2020). */
        if (!l.do && !nx.again) steps.push({ t: "do", title: "Be the teacher", need: [], pic: "🧑‍🏫", steps: ["Find someone in your family.", "Tell them about " + l.t + " in your own words.", "Then ask them: " + l.qs[0][0], "Were they right? Tell them why."] });
        if (l.do && !nx.again) steps.push({ t: "do", title: l.do.t, need: l.do.need || [], steps: l.do.steps || [], pic: l.do.p || "🧪" });
        return { title: l.t, pic: l.p, steps: steps, minutes: little ? 5 : 8, lesson: l.id, again: nx.again, note: l.note || (nx.reteach ? "Let's look at this one again." : UNIT[l.id] ? "Unit: " + UNIT[l.id] : null) };
      },
      finish: function (r, plan, res, now) {
        const st = SUB.state(r, o.id);
        let ok = 0, of = 0;
        plan.steps.forEach(function (s, i) {
          const x = res[i];
          if (!x || x.ok == null || !s.key) return;
          of++; if (x.ok) ok++;
          if (/^[^:]+:\d+$/.test(s.key)) SUB.bump(st.rev, s.key, x.ok, now);
        });
        const d = st.done[plan.lesson] || { n: 0 };
        d.n++; d.at = now; d.ok = ok; d.of = of;
        const was = st.band ? null : def.bandOf(r);
        st.done[plan.lesson] = d;
        if (o.onFinish) o.onFinish(r, plan, res, now, st);
        /* The day a child moves up is kept, with the count of robot puzzles done by then. */
        if (was === "little" && !st.up && def.bandOf(r) === "big") st.up = { at: now, pz: st.pz || 0 };
        return { ok: ok, of: of };
      },
      status: function (r) {
        const st = SUB.state(r, o.id), all = def.lessons(r), nx = def.next(r);
        const doneN = all.filter(function (l) { return st.done[l.id]; }).length;
        return {
          level: def.bandOf(r) === "little" ? "Little learners" : "Big learners", pic: nx.lesson.p,
          title: nx.lesson.t,
          sub: nx.reteach ? "Every lesson here is done. Today one comes back for another look." : nx.again ? "Every lesson here is done. Today one comes back, so it stays remembered." : (st.up && !st.band && !doneN ? "Every lesson for little learners is done. Moving up! " : "") + "Lesson " + (doneN + 1) + " of " + all.length,
          minutes: def.bandOf(r) === "little" ? 5 : 8,
          trail: all.map(function (l) { return { name: l.t, pic: l.p, state: st.done[l.id] ? (nx.again && l === nx.lesson ? "now" : "done") : l === nx.lesson ? "now" : "next" }; }),
        };
      },
      levels: function () { return [{ id: "little", name: "Little learners (ages 3 to 6): Pip reads everything aloud" }, { id: "big", name: "Big learners (ages 7 and up)" }]; },
      levelOf: function (r) { return def.bandOf(r); },
      setLevel: function (r, id) { SUB.state(r, o.id).band = id === "little" ? "little" : "big"; },
      warm: function (r) { const p = def.plan(r, Date.now(), SUB.rng(1)); return p.steps.slice(0, 2); },
    };
    return SUB.add(def);
  };

  /* What every subject keeps after a lesson, whatever kind it is. */
  SUB.record = function (r, id, plan, res, ms, stars, now) {
    const def = SUB.by[id], st = SUB.state(r, id);
    const out = def.finish(r, plan, res, now) || {};
    st.n++; st.stars += stars || 0;
    st.log.push({ d: now, ms: Math.round(ms || 0), ok: out.ok || 0, of: out.of || 0, stars: stars || 0, t: plan.title || "" });
    if (st.log.length > 80) st.log.splice(0, st.log.length - 80);
    r.stars = (r.stars || 0) + (stars || 0);
    return out;
  };
  SUB.on = function (settings) { const off = (settings && settings.subjectsOff) || {}; return SUB.list.filter(function (d) { return !off[d.id]; }); };
  SUB.current = function (r, settings) {
    const c = r.subj && r.subj.cur, off = (settings && settings.subjectsOff) || {};
    return c && SUB.by[c] && !off[c] ? c : "reading";
  };

  /* ---------- The robot puzzle (STEM): a plan of arrows, run step by step ----------
     level: { w, h, start: [x, y], goal: [x, y], walls: [[x, y]], gems: [[x, y]], max, repeat } */
  const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  SUB.robotRun = function (lv, prog) {
    const wall = {}, gems = {};
    (lv.walls || []).forEach(function (w) { wall[w[0] + "," + w[1]] = 1; });
    (lv.gems || []).forEach(function (g, i) { gems[g[0] + "," + g[1]] = i; });
    let x = lv.start[0], y = lv.start[1];
    const got = {}, path = [];
    for (let i = 0; i < prog.length; i++) {
      for (let k = 0; k < (prog[i].n || 1); k++) {
        const d = DIRS[prog[i].d], nx = x + d[0], ny = y + d[1];
        if (nx < 0 || ny < 0 || nx >= lv.w || ny >= lv.h || wall[nx + "," + ny]) { path.push({ x: x, y: y, bump: true, at: i }); return { ok: false, bump: true, path: path }; }
        x = nx; y = ny;
        if (gems[x + "," + y] != null) got[gems[x + "," + y]] = 1;
        path.push({ x: x, y: y, at: i });
      }
    }
    const all = Object.keys(got).length === (lv.gems || []).length;
    return { ok: x === lv.goal[0] && y === lv.goal[1] && all, path: path, gems: all, there: x === lv.goal[0] && y === lv.goal[1] };
  };
  /* The shortest plan (fewest arrow cards), for hints and for checking every puzzle can be done. */
  SUB.robotSolve = function (lv) {
    const wall = {}, gemAt = {};
    (lv.walls || []).forEach(function (w) { wall[w[0] + "," + w[1]] = 1; });
    (lv.gems || []).forEach(function (g, i) { gemAt[g[0] + "," + g[1]] = i; });
    const full = (1 << (lv.gems || []).length) - 1, seen = {}, start = { x: lv.start[0], y: lv.start[1], m: 0, prog: [] };
    let q = [start];
    seen[start.x + "," + start.y + ",0"] = 1;
    while (q.length) {
      const next = [];
      for (let qi = 0; qi < q.length; qi++) {
        const s = q[qi];
        if (s.x === lv.goal[0] && s.y === lv.goal[1] && s.m === full) return s.prog;
        Object.keys(DIRS).forEach(function (d) {
          let x = s.x, y = s.y, m = s.m;
          for (let n = 1; n <= (lv.repeat ? 3 : 1); n++) {
            x += DIRS[d][0]; y += DIRS[d][1];
            if (x < 0 || y < 0 || x >= lv.w || y >= lv.h || wall[x + "," + y]) break;
            if (gemAt[x + "," + y] != null) m |= 1 << gemAt[x + "," + y];
            const k = x + "," + y + "," + m;
            if (seen[k]) continue;
            seen[k] = 1;
            next.push({ x: x, y: y, m: m, prog: s.prog.concat([{ d: d, n: n }]) });
          }
        });
      }
      q = next;
    }
    return null;
  };

  /* ================= Screens (browser only from here) ================= */
  const P = RR.platform || null;
  if (!P || typeof document === "undefined") return;
  const el = P.el, S = P.S, Voice = P.Voice, Sfx = P.Sfx, Coach = P.Coach, pause = P.pause;
  const L = RR.lessons, kit = L.kit, STEP = SUB.STEP;
  const $ = function (id) { return document.getElementById(id); };
  const cap = function (s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); };
  const low = function (def) { return def.id === "bible" || def.id === "stem" ? def.name : def.name.toLowerCase(); };
  const NS = "http://www.w3.org/2000/svg";
  SUB.svg = function (tag, attrs, kids) {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    (Array.isArray(kids) ? kids : kids != null ? [kids] : []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); });
    return n;
  };
  SUB.draw = function (spec) {
    if (!spec) return null;
    const f = SUB.vis[spec.k];
    try { return f ? f(spec) : null; } catch (e) { return null; }
  };
  /* Things to count: tapping one marks it and shows the count so far. */
  SUB.vis.emoji = function (v) {
    const count = el("span", { class: "tapcount", text: "" });
    let n = 0;
    let at = 0;
    const one = function (e, crossed) {
      /* (version 28) while Pip counts, each one gets its number in turn */
      if (v.tap === false) {
        const s = el("span", { class: "thing" + (crossed ? " gone" : ""), text: e });
        if (!crossed && v.tick && ++at <= v.tick[1]) s.appendChild(el("b", { class: "ticknum tick" + (v.still ? " now" : ""), text: String(at) }));
        return s;
      }
      const b = el("button", { class: "thing" + (crossed ? " gone" : ""), type: "button", text: e, "aria-label": "one" });
      if (!crossed) b.addEventListener("click", function () { if (b.classList.contains("hit")) return; b.classList.add("hit"); n++; count.textContent = String(n); Sfx.wake(); Sfx.tone([[420 + n * 40, 0.08]]); });
      return b;
    };
    const groups = v.groups || [v.n || 0];
    const rows = groups.map(function (g, gi) {
      const e = Array.isArray(v.e) ? v.e[gi % v.e.length] : v.e || "🔵";
      return el("div", { class: "things" }, Array.from({ length: g }, function (_, i) { return one(e, v.cross && gi === 0 && i >= g - v.cross); }));
    });
    return el("div", { class: "vis emojis" + (groups.length > 1 ? " groups" : "") }, rows.concat(v.tap === false ? [] : [count]));
  };
  SUB.vis.text = function (v) { return el("div", { class: "vis mono" }, (v.lines || []).map(function (l) { return el("div", { text: l }); })); };
  SUB.vis.table = function (v) {
    return el("div", { class: "vis" }, [el("table", { class: "vtable" }, (v.rows || []).map(function (row, i) {
      return el("tr", {}, row.map(function (c) { return el(i === 0 && v.head !== false ? "th" : "td", { text: String(c) }); }));
    }))]);
  };
  SUB.vis.big = function (v) { return el("div", { class: "vis bigexpr", text: v.text }); };

  function setBar(run) {
    const mid = $("barMid"), right = $("barRight");
    mid.textContent = ""; right.textContent = "";
    if (!run) return;
    const def = SUB.by[run.subject];
    /* Back: the step before, to see it or do it again (version 21; the reading lessons always had one). */
    mid.appendChild(el("button", { class: "btn quiet small back", id: "subBack", type: "button", text: "◀ Back", "aria-label": "Back", disabled: true, onclick: function () { if (S.run === run && run.canBack) kit.nav(run, kit.BACK); } }));
    mid.appendChild(el("div", { class: "subprog", title: "How far along this lesson is" }, [el("span", { text: def.icon + " " + def.name }), el("span", { class: "subprog-bar" }, [el("span", { id: "subFill", style: "width:0%" })])]));
    right.appendChild(el("span", { class: "who" }, [el("span", { text: run.reader.avatar }), el("span", { text: run.reader.name })]));
    right.appendChild(el("span", { class: "stars", id: "starCount", text: "⭐ " + (run.base + run.cur) }));
    right.appendChild(el("button", { class: "btn quiet small", type: "button", text: "Home", onclick: askStop }));
  }
  function fill(run) { const f = $("subFill"); if (f) f.style.width = Math.round(100 * Math.min(1, run.i / Math.max(1, run.acts.length))) + "%"; }
  function askStop() {
    const run = S.run;
    if (!run) return;
    RR.app.modal([
      el("h2", { text: "Stop for now?" }), el("p", { text: "This lesson starts again from the beginning next time." }),
      el("div", { class: "row" }, [
        el("button", { class: "btn", type: "button", text: "Keep going", onclick: RR.app.closeModal }),
        el("button", { class: "btn quiet", type: "button", text: "Go home", onclick: function () { RR.app.closeModal(); L.stop(); } }),
      ]),
    ]);
  }
  /* What Pip will say on a step, so it can be made while the step before is on screen. */
  function linesOf(st, auto) {
    if (!st) return [];
    if (st.t === "spell") return spellLines(st);
    if (st.t === "verse") return st.echo ? [VERSE_IN].concat(slowly(st.text, SLOW_LISTEN)) : [st.text];
    if (st.t === "show") return [].concat.apply([], st.frames.slice(0, 5).map(function (f) { return f.say; }));
    if (st.t === "guide") return [].concat.apply([], st.frames.map(function (f) { return f.say; })).concat(linesOf(st.ask, auto));
    if (st.t === "pick") return [st.q].concat(st.quietOpts ? [] : st.names.map(function (n) { return cap(n) + "."; }));
    if (st.t === "nameshow") return st.lines;
    if (st.t === "touch") return [st.q].concat(st.items.map(function (x) { return x[2]; }));
    if (st.t === "stack") return [st.q];
    if (st.t === "namebuild") return ["Now you spell it. Tap the letters.", "First, find the " + st.name[0] + "."];
    if (st.t === "trace") return [st.say + " Watch."];
    if (!auto) return [];
    if (st.t === "card") return st.see && !st.say && SUB.sentences ? SUB.sentences(st.text) : [].concat(st.say || st.text);
    if (st.t === "q") return [st.say || SUB.speakable(st.q)].concat(st.quietOpts ? [] : (st.sayC || st.c).map(function (c) { return cap(String(c)) + "."; }));
    if (st.t === "num" || st.t === "order" || st.t === "sort" || st.t === "robot" || st.t === "build" || st.t === "free") return [st.say || SUB.speakable(st.q)];
    return [];
  }
  /* The next step's speech is made while this step is on screen, and the one after it behind
     everything else (version 23: a quick answer left Pip thinking at the top of the next page). */
  function prime(run, j, later) {
    const lines = linesOf(run.acts[j], SUB.speaks(run.reader)).filter(Boolean);
    if (lines.length) kit.ahead(lines, later ? { pri: 1 } : undefined);
    if (!later) prime(run, j + 1, true);
    if (!later && j >= run.acts.length && SUB.speaks(run.reader)) kit.ahead("Great work, " + run.reader.name + "! Pick a sticker for your sticker book.", { pri: 1 });
  }
  function lead(st) { return st.lead ? el("p", { class: "muted sublead", text: st.lead }) : null; }
  function pic(st) { return st.vis ? SUB.draw(st.vis) : st.pic ? el("div", { class: "pic subpic", text: st.pic }) : null; }
  function shake(node) { node.classList.remove("shake"); void node.offsetWidth; node.classList.add("shake"); }
  function keys(run, handler) {
    const on = function (e) {
      if (S.run !== run || !$("overlay").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      if (handler(e.key) !== false) e.preventDefault();
    };
    document.addEventListener("keydown", on);
    run.typing = true;
    return function () { document.removeEventListener("keydown", on); run.typing = false; };
  }
  /* "Read it to me": one button that starts Pip reading, pauses, and carries on.
     - Tap while Pip is reading: Pip stops at once (the button becomes "Keep reading").
     - Tap again: Pip carries on from the sentence that was cut off.
     - Tapping it over and over can never stack voices: each tap is either a stop or one start. */
  function hearBtn(say, label) {
    label = label || "🔊 Read it to me";
    let at = 0, mine = 0, state = "idle";
    const b = el("button", { class: "btn quiet hearbtn", type: "button", text: label });
    function set(st) {
      state = st;
      b.textContent = st === "playing" ? "⏸ Pause" : st === "paused" ? "▶ Keep reading" : label;
      b.classList.toggle("on", st === "playing");
    }
    b.addEventListener("click", function () {
      Sfx.wake();
      if (state === "playing") { mine++; Voice.stop(); set("paused"); return; }
      const my = ++mine, from = state === "paused" ? at : 0;
      set("playing");
      Voice.say(say, { quiet: true, from: from, onPiece: function (i) { if (my === mine) at = i; } }).then(function (whole) {
        if (my !== mine) return;                       /* a later tap has taken over */
        /* Finished: ready to read from the top again. Cut off by something else (the reader moved
           on, or tapped another sound): it can carry on from the same sentence. */
        if (whole !== false) { at = 0; set("idle"); } else set("paused");
      });
    });
    b.hearStop = function () { if (state === "playing") { mine++; Voice.stop(); set("paused"); } };
    return b;
  }
  SUB.hearBtn = hearBtn;
  /* Finishing a step: the cheer for a first-try answer, and a short wait so it can be seen. */
  function cheer(run, node, first) { Sfx.good(); if (first) { kit.star(run); P.burst(node, 12); Coach.cheer(); } }

  STEP.card = async function (run, st) {
    const auto = SUB.speaks(run.reader), text = st.text || "", say = st.say || text;
    const next = el("button", { class: "btn big", type: "button", text: st.btn || "Next", "data-primary": true });
    const hear = !auto && say ? hearBtn(say) : null;
    /* Read aloud to a young child, a card is said a sentence at a time: the sentence is marked and the
       picture turns to what it is about (version 29, see sub-meet.js). */
    const bits = auto && st.see && SUB.sentences && !st.say ? SUB.sentences(text) : null, bitNodes = [];
    const look = bits ? el("div", { class: "pic subpic seepic", text: st.pic || "" }) : null;
    if (bits) bits.forEach(function (b, i) { if (i) bitNodes.push(document.createTextNode(" ")); bitNodes.push(el("span", { class: "vbit", text: b })); });
    /* A word pulled apart while it is talked about: its boxes light as each sound is made. */
    const snd = st.sound ? soundsOf(st.sound) : null, boxes = snd ? snd.gs.map(function (g) { return el("span", { class: "sbox full", text: g.g }); }) : [];
    kit.act([
      lead(st), look || pic(st),
      st.title ? el("h2", { text: st.title }) : null,
      snd ? el("div", { class: "sboxes" }, boxes) : null,
      text ? (bits ? el("p", { class: "subtext" }, bitNodes) : el("p", { class: "subtext", text: text })) : null,
      st.list ? el("ul", { class: "sublist" }, st.list.map(function (x) { return el("li", { text: x }); })) : null,
      el("div", { class: "row center" }, [hear, next]),
    ]);
    if (snd && auto) {
      Voice.lineCb = function (e) { const k = e && /^x(\d+)$/.exec(e.id || ""); boxes.forEach(function (b, i) { b.classList.toggle("lit", !!k && i === +k[1]); }); };
      const mid = Math.floor(snd.gs.length / 2);
      kit.gate(next, Voice.say([{ text: say }].concat(snd.lines, [{ text: cap(st.sound) + "." }, { text: "The middle sound is:", gap: 350 }], snd.lines.slice(mid, mid + 1).map(function (l) { return Object.assign({}, l); })), { quiet: true }).then(function () { Voice.lineCb = null; }), say.length + 60);
    }
    else if (bits) {
      const marks = bitNodes.filter(function (n) { return n.classList; });
      Voice.lineCb = function (e) {
        const k = e && /^b(\d+)$/.exec(e.id || "");
        if (!k || !look.isConnected) return;
        marks.forEach(function (m, i) { m.classList.toggle("saying", i === +k[1]); });
        const p = SUB.picsFor(bits[+k[1]]).join(" ") || st.pic || "";
        if (look.textContent !== p) { look.textContent = p; look.classList.remove("seein"); void look.offsetWidth; look.classList.add("seein"); }
      };
      kit.gate(next, Voice.say(bits.map(function (b, i) { return { text: b, id: "b" + i }; }), { quiet: true }).then(function () { marks.forEach(function (m) { m.classList.remove("saying"); }); Voice.lineCb = null; }), say.length);
    }
    else if (auto && say) kit.gate(next, Voice.say(say, { quiet: true }), String(say).length);
    else { next.disabled = true; setTimeout(function () { next.disabled = false; }, Math.min(2600, 500 + text.length * 14)); }
    try { await kit.click(run, next); } finally { Voice.lineCb = null; }
    return {};
  };

  STEP.q = async function (run, st) {
    const auto = SUB.speaks(run.reader), rng = run.rng;
    const idx = SUB.shuffle(rng, st.c.map(function (_, i) { return i; })), ans = idx.indexOf(st.a || 0);
    const choices = idx.map(function (i) { return { label: String(st.c[i]), emoji: st.e ? st.e[i] : null }; });
    const why = el("p", { class: "hint why", hidden: true });
    const extra = el("div", { class: "qextra" }, [pic(st), why]);
    let armed = false, wrongs = 0;
    const p = kit.ask(run, {
      lead: st.lead, prompt: st.q, extra: extra, choices: choices, answer: ans, kind: st.kind || (st.e ? "pic" : st.c.every(function (c) { return String(c).length <= 6; }) ? "num" : "text"),
      say: auto ? [st.say || SUB.speakable(st.q)] : [],
      options: auto && !st.quietOpts ? idx.map(function (i) { return (st.sayC || st.c)[i]; }) : [],
      onRight: function () {
        if (armed && st.why) { why.textContent = st.why; why.hidden = false; }
        if (!auto) return null;
        return armed && wrongs ? (st.sayWhy || st.why || "Yes!") : (st.sayYes || st.sayWhy || st.why || "Yes!");
      },
      onWrong: function (i, dry) { if (!dry && !wrongs && st.work && auto) st.work.frames.slice(0, 3).forEach(function (f) { kit.ahead([].concat(f.say), { pri: 1 }); }); if (!dry) wrongs++; return st.hint || "Not yet. Try again."; },
    });
    armed = true;
    if (extra.parentNode) extra.parentNode.appendChild(why);
    run.expect = { t: "q" };
    const first = await p;
    if (!auto && st.why) {
      if (first) await kit.until(run, pause(Math.min(3600, 900 + st.why.length * 26)));
      else {
        const go = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
        extra.parentNode.appendChild(go);
        await kit.click(run, go);
      }
    }
    /* A young child's math (version 28): the problem just missed, worked through. */
    if (!first && st.work && STEP.show) await STEP.show(run, st.work);
    return { ok: first, key: st.key };
  };

  /* A number typed on a big number pad (the computer's own number keys work too). */
  /* Facts in a minute (math): one fact after another on the number pad, no clock face, only a bar
     that slowly empties. A wrong answer shows the fact and the child types it in. At the end, the
     child's own count against their own best. Nothing here is marked wrong or loses a star. */
  STEP.sprint = async function (run, st) {
    const auto = SUB.speaks(run.reader), go = el("button", { class: "btn big", type: "button", text: "Start", "data-primary": true }), skip = el("button", { class: "btn quiet", type: "button", text: "Not today" });
    run.expect = null;
    const line = st.best ? "Your best is " + st.best + ". Can you meet it or beat it?" : "See how many you can do. This is your first try.";
    kit.act([el("div", { class: "pic subpic", text: "⏱️" }), el("h2", { text: "Facts in a minute: " + st.title }), el("p", { class: "subtext", text: line + " Being right matters more than being fast." }), el("div", { class: "row center" }, [skip, go])]);
    if (auto) Voice.say("Facts in a minute! " + line, { quiet: true });
    const yes = await kit.until(run, new Promise(function (res) { go.addEventListener("click", function () { res(true); }); skip.addEventListener("click", function () { res(false); }); }));
    if (!yes) return {};
    if (Voice.stop) Voice.stop();
    let off = function () {}, timer = 0, n = 0, i = 0, val = "", fixing = false, over = false;
    const q = el("p", { class: "prompt" }), disp = el("div", { class: "numdisp", text: "\u00a0" }), fb = el("p", { class: "hint why", text: "\u00a0" }), bar = el("span", { style: "width:100%" }), end = el("button", { class: "btn quiet", type: "button", text: "Finish early" });
    const show = function () { q.textContent = st.facts[i][0] + " = ?"; disp.textContent = val || "\u00a0"; };
    const press = function (k) {
      if (over) return;
      val = k === "del" ? val.slice(0, -1) : (val + k).slice(0, 3);
      const want = String(st.facts[i][1]);
      if (val === want) { if (!fixing) { n++; Sfx.tone([[660, 0.05]]); } fixing = false; fb.textContent = "\u00a0"; val = ""; i = (i + 1) % st.facts.length; }
      else if (val.length >= want.length) { fixing = true; fb.textContent = st.facts[i][0] + " = " + want + ". Type " + want + "."; val = ""; shake(disp); }
      show();
    };
    const p = kit.until(run, new Promise(function (res) {
      const fin = function () { if (over) return; over = true; clearInterval(timer); res(); };
      kit.act([el("div", { class: "numlayout" }, [
        el("div", { class: "numleft" }, [q, fb, el("span", { class: "subprog-bar" }, [bar])]),
        el("div", { class: "numright" }, [disp, el("div", { class: "numpad" }, "1234567890".split("").map(function (k) { return el("button", { class: "numkey", type: "button", text: k, onclick: function () { press(k); } }); })),
          el("div", { class: "row center" }, [el("button", { class: "btn quiet", type: "button", text: "⌫ Undo", onclick: function () { press("del"); } }), end])])])]);
      show(); end.addEventListener("click", fin);
      run.expect = { t: "sprint", press: press, ans: function () { return String(st.facts[i][1]); }, end: fin, n: function () { return n; } };
      const t0 = Date.now();
      timer = setInterval(function () { const left = 1 - (Date.now() - t0) / (st.secs * 1000); bar.style.width = Math.max(0, left * 100) + "%"; if (left <= 0) fin(); }, 250);
      off = keys(run, function (k) { if (/^\d$/.test(k)) press(k); else if (k === "Backspace") press("del"); else return false; });
    }));
    try { await p; } finally { off(); clearInterval(timer); }
    run.expect = null;
    const next = el("button", { class: "btn big", type: "button", text: "Next", "data-primary": true }), beat = n > 0 && n >= (st.best || 0);
    const said = "You got " + n + " right." + (beat && st.best ? n > st.best ? " That is a new best!" : " You met your best!" : beat ? " That is your score to beat next time." : " Your best is " + st.best + ". Practice makes it grow.");
    kit.act([el("div", { class: "pic subpic", text: beat ? "🏅" : "👍" }), el("h2", { text: said }), el("div", { class: "row center" }, [next])]);
    if (beat) { kit.star(run); Sfx.good(); }
    if (auto) Voice.say(said, { quiet: true });
    await kit.click(run, next);
    return { sprint: n };
  };

  STEP.num = function (run, st) {
    const auto = SUB.speaks(run.reader);
    let val = "", tries = 0, over = false, off = function () {};
    const disp = el("div", { class: "numdisp", "aria-live": "polite", text: "\u00a0" });
    const fb = el("p", { class: "hint why", hidden: true });
    const layout = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].concat(st.neg ? ["±"] : [], st.dec ? ["."] : []);
    const go = el("button", { class: "btn big", type: "button", text: "Check", "data-primary": true, disabled: true });
    const same = function (a, b) { return a !== "" && a !== "-" && Math.abs(parseFloat(a) - parseFloat(b)) < 1e-9; };
    const show = function () { disp.textContent = val || "\u00a0"; go.disabled = !val || val === "-" || over; };
    const press = function (k) {
      if (over) return;
      Sfx.wake();
      if (k === "del") val = val.slice(0, -1);
      else if (k === "±") val = val[0] === "-" ? val.slice(1) : "-" + val;
      else if (k === ".") { if (val.indexOf(".") < 0) val += val && val !== "-" ? "." : "0."; }
      else if (val.replace(/\D/g, "").length < 9) val += k;
      show();
    };
    run.expect = { t: "num", ans: String(st.ans), press: press };
    const p = kit.until(run, new Promise(function (resolve) {
      const check = function () {
        if (over || !val || val === "-") return;
        if (same(val, st.ans)) {
          over = true; go.disabled = true; disp.classList.add("right");
          cheer(run, disp, tries === 0);
          if (st.why && (tries > 0 || !auto)) { fb.textContent = st.why; fb.hidden = false; }
          const said = auto ? Voice.say(tries === 0 ? (st.sayWhy || "Yes!") : "That is it.", { quiet: true }) : pause(0);
          Promise.race([said, pause(6000)]).then(function () { setTimeout(function () { resolve({ ok: tries === 0, key: st.key }); }, tries === 0 && !st.why ? 500 : auto ? 500 : Math.min(3200, 900 + (st.why || "").length * 22)); });
          return;
        }
        tries++; Sfx.bad(); shake(disp);
        if (tries === 1) { fb.textContent = st.hint || "Not yet. Look again and try once more."; if (auto) Voice.say("Not yet. Try again.", { quiet: true }); }
        else { fb.textContent = (st.why ? st.why + " " : "") + "The answer is " + st.ans + ". Type it in."; if (auto) Voice.say("The answer is " + SUB.words(st.ans) + ". Type it in.", { quiet: true }); }
        fb.hidden = false; val = ""; show();
      };
      go.addEventListener("click", check);
      /* The question and its picture on the left, the answer and the number pad on the right, so
         nothing has to be scrolled to on a laptop screen. */
      kit.act([
        lead(st),
        el("div", { class: "numlayout" }, [
          el("div", { class: "numleft" }, [pic(st), el("p", { class: "prompt", text: st.q }), fb]),
          el("div", { class: "numright" }, [
            el("div", { class: "numrow" }, [st.pre ? el("span", { class: "numunit", text: st.pre }) : null, disp, st.unit ? el("span", { class: "numunit", text: st.unit }) : null]),
            el("div", { class: "numpad" }, layout.map(function (k) { return el("button", { class: "numkey", type: "button", text: k, onclick: function () { press(k); } }); })),
            el("div", { class: "row center" }, [el("button", { class: "btn quiet", type: "button", text: "⌫ Undo", onclick: function () { press("del"); } }), go]),
          ]),
        ]),
      ]);
      if (auto) Voice.say(st.say || SUB.speakable(st.q), { quiet: true });
      off = keys(run, function (k) {
        if (/^\d$/.test(k)) press(k);
        else if (k === "Backspace") press("del");
        else if (k === "." && st.dec) press(".");
        else if (k === "-" && st.neg) press("±");
        else if (k === "Enter") check();
        else return false;
      });
    }));
    p.then(function () { off(); }, function () { off(); });
    return p;
  };

  /* Spelling. boxes: one box for each sound, filled from letter tiles. type: the whole word on a
     keyboard, and a missed word is studied (look, say, cover, write, check) before moving on. */
  /* A word as its letters and teams, each with the sound it makes there (version 29), or null. */
  function soundsOf(w, groups) {
    const E = RR.engine, S = P && P.Sounds;
    if (!S || !S.inWord || !E || !E.graphemes) return null;
    const gs = groups ? groups.map(function (g, i) { return { g: g, silent: g === "e" && i === groups.length - 1 && groups.length > 2 }; }) : E.graphemes(w), said = S.inWord(w, gs);
    return said ? { gs: gs, said: said, lines: gs.map(function (g, k) { return said[k] ? { sound: g.g, ph: said[k], id: "x" + k, gap: 420 } : null; }).filter(Boolean) } : null;
  }
  function spellLines(st) { return st.sentence ? [cap(st.word) + ".", st.sentence, cap(st.word) + "."] : ["Spell " + st.word + "."]; }
  STEP.spell = function (run, st) {
    const word = st.word.toLowerCase(), lines = spellLines(st);
    let off = function () {};
    const voiced = Voice.can();
    const peek = el("div", { class: "studyword peek", text: word, hidden: true });
    const flash = function () { peek.hidden = false; setTimeout(function () { peek.hidden = true; }, 2200); };
    const hear = el("button", { class: "btn quiet", type: "button", text: voiced ? "🔊 Hear it again" : "👀 Show it again", onclick: function () { Sfx.wake(); if (voiced) Voice.say(lines, { quiet: true }); else flash(); } });
    const p = kit.until(run, new Promise(function (resolve) {
      if (st.boxes) {
        let pos = 0, miss = 0, over = false;
        const snd = SUB.speaks(run.reader) ? soundsOf(word, st.boxes) : null;
        const slots = st.boxes.map(function () { return el("span", { class: "sbox", text: "" }); });
        const pool = SUB.shuffle(run.rng, st.boxes.concat(st.more || []));
        const tiles = pool.map(function (g) {
          const b = el("button", { class: "stile2", type: "button", text: g });
          b.addEventListener("click", function () { tap(b, g); });
          return b;
        });
        const tap = function (b, g) {
          if (over || b.disabled) return;
          Sfx.wake();
          if (g !== st.boxes[pos]) { miss++; shake(b); Sfx.bad(); return; }
          slots[pos].textContent = g; slots[pos].classList.add("full"); b.disabled = true; b.classList.add("used"); pos++;
          /* The letter says its sound as it goes in, so the word is heard being built. */
          if (snd && snd.said[pos - 1] && voiced && pos < st.boxes.length) Voice.say([{ sound: g, ph: snd.said[pos - 1] }], { quiet: true });
          else Sfx.tone([[520 + pos * 60, 0.09]]);
          if (pos < st.boxes.length) return;
          over = true;
          cheer(run, slots[slots.length - 1].parentNode, miss === 0);
          { const q = document.querySelector("#stage .act .prompt"); if (q) q.textContent = "Yes! You spelled " + word + "!"; }
          if (snd && voiced) Voice.lineCb = function (e) { const k = e && /^x(\d+)$/.exec(e.id || ""); slots.forEach(function (b, i) { b.classList.toggle("lit", !!k && i === +k[1]); }); };
          Promise.race([Voice.say((snd && voiced ? snd.lines : []).concat([{ text: cap(word) + "." }]), { quiet: true }), pause(snd ? 7000 : 4000)]).then(function () { Voice.lineCb = null; }).then(function () { setTimeout(function () { resolve({ ok: miss === 0, key: st.key }); }, 500); });
        };
        run.expect = { t: "boxes", tap: function () { const g = st.boxes[pos], i = pool.findIndex(function (x, k) { return x === g && !tiles[k].disabled; }); tiles[i].click(); } };
        kit.act([
          lead(st), st.pic ? el("div", { class: "pic subpic", text: st.pic }) : null,
          el("p", { class: "prompt", text: st.q || "Listen. Tap the letters to spell the word." }),
          peek, el("div", { class: "sboxes" }, slots), el("div", { class: "stiles2" }, tiles),
          el("div", { class: "row center" }, [hear]),
        ]);
        if (voiced) Voice.say(lines, { quiet: true }); else flash();
        return;
      }
      let val = "", tries = 0, over = false, covered = false;
      const disp = el("div", { class: "spelldisp", "aria-live": "polite", text: "\u00a0" });
      const study = el("div", { class: "study", hidden: true });
      const go = el("button", { class: "btn big", type: "button", text: "Check", "data-primary": true, disabled: true });
      const show = function () { disp.textContent = val || "\u00a0"; go.disabled = !val || over; };
      const press = function (k) {
        if (over || (tries > 0 && !covered)) return;
        Sfx.wake();
        if (k === "del") val = val.slice(0, -1); else if (val.length < 24) val += k;
        show();
      };
      const board = el("div", { class: "kb" }, ["qwertyuiop", "asdfghjkl", "zxcvbnm'"].map(function (row) {
        return el("div", { class: "kbrow" }, row.split("").map(function (c) { return el("button", { class: "kbkey", type: "button", text: c, onclick: function () { press(c); } }); })
          .concat(row[0] === "z" ? [el("button", { class: "kbkey wide", type: "button", text: "⌫", "aria-label": "Undo", onclick: function () { press("del"); } })] : []));
      }));
      const lookAt = function () {
        covered = false; val = ""; show(); disp.hidden = true; board.hidden = true; go.hidden = true;
        study.textContent = "";
        study.appendChild(el("p", { class: "muted", text: "Look closely. Say each letter out loud." }));
        study.appendChild(el("div", { class: "studyword", text: word }));
        const cover = el("button", { class: "btn", type: "button", text: "Cover it and write it", "data-primary": true, onclick: function () { covered = true; study.hidden = true; study.textContent = ""; disp.hidden = false; board.hidden = false; go.hidden = false; show(); } });
        run.expect = { t: "type", word: word, press: press, cover: cover };
        study.appendChild(cover); study.hidden = false;
        cover.disabled = true; setTimeout(function () { cover.disabled = false; }, 1400);
      };
      const check = function () {
        if (over || !val) return;
        if (val.toLowerCase() === word) {
          over = true; go.disabled = true; disp.classList.add("right");
          cheer(run, disp, tries === 0);
          return setTimeout(function () { resolve({ ok: tries === 0, key: st.key }); }, 900);
        }
        tries++; Sfx.bad(); shake(disp);
        if (tries >= 4) { over = true; disp.textContent = word; return setTimeout(function () { resolve({ ok: false, key: st.key }); }, 1800); }
        lookAt();
      };
      go.addEventListener("click", check);
      run.expect = { t: "type", word: word, press: press };
      const blank = st.sentence ? st.sentence.replace(new RegExp("\\b" + st.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), "_____") : "";
      kit.act([
        lead(st), el("p", { class: "prompt", text: st.q || "Listen, then spell the word." }),
        blank ? el("p", { class: "subtext sentence", text: blank }) : null,
        peek, disp, study, board, el("div", { class: "row center" }, [hear, go]),
      ]);
      if (voiced) Voice.say(lines, { quiet: true }); else flash();
      off = keys(run, function (k) {
        if (/^[a-zA-Z']$/.test(k)) press(k.toLowerCase());
        else if (k === "Backspace") press("del");
        else if (k === "Enter") { if (tries > 0 && !covered) { const c = study.querySelector("button"); if (c && !c.disabled) c.click(); } else check(); }
        else return false;
      });
    }));
    p.then(function () { off(); }, function () { off(); });
    return p;
  };

  /* Put things in order by tapping them first to last. */
  STEP.order = function (run, st) {
    const auto = SUB.speaks(run.reader);
    return kit.until(run, new Promise(function (resolve) {
      let pos = 0, miss = 0;
      const placed = el("ol", { class: "ordered" });
      const why = el("p", { class: "hint why", hidden: true });
      const btns = SUB.shuffle(run.rng, st.items.map(function (_, i) { return i; })).map(function (i) {
        const b = el("button", { class: "choice text", type: "button" }, [el("span", { text: st.items[i] })]);
        b.dataset.i = i;
        b.addEventListener("click", function () {
          if (b.disabled) return;
          Sfx.wake();
          if (i !== pos) { miss++; shake(b); Sfx.bad(); return; }
          b.disabled = true; b.classList.add("gone"); placed.appendChild(el("li", { text: st.items[i] })); pos++;
          Sfx.tone([[480 + pos * 50, 0.09]]);
          if (pos < st.items.length) return;
          cheer(run, placed, miss === 0);
          if (st.why) { why.textContent = st.why; why.hidden = false; }
          const said = auto ? Voice.say(st.why || "Yes! That is the right order.", { quiet: true }) : pause(Math.min(3600, 1200 + (st.why || "").length * 26));
          Promise.race([said, pause(9000)]).then(function () { setTimeout(function () { resolve({ ok: miss === 0, key: st.key }); }, 500); });
        });
        return b;
      });
      run.expect = { t: "order", next: function () { return btns.filter(function (b) { return +b.dataset.i === pos; })[0]; } };
      kit.act([lead(st), pic(st), el("p", { class: "prompt", text: st.q }), placed, el("div", { class: "choices col" }, btns), why]);
      if (auto) Voice.say(st.say || st.q, { quiet: true });
    }));
  };

  /* Sort things into groups, one at a time. */
  STEP.sort = function (run, st) {
    const auto = SUB.speaks(run.reader);
    return kit.until(run, new Promise(function (resolve) {
      const items = SUB.shuffle(run.rng, st.items);
      let i = 0, miss = 0, wrongNow = false, shown = false;
      const card = el("div", { class: "sortcard" });
      const left = el("p", { class: "muted", text: "" });
      const bins = st.bins.map(function (b, bi) {
        const btn = el("button", { class: "btn bin", type: "button", text: b });
        btn.addEventListener("click", function () {
          if (!shown || i >= items.length) return;
          Sfx.wake();
          if (bi !== items[i][1]) { if (!wrongNow) miss++; wrongNow = true; shake(btn); Sfx.bad(); return; }
          cheer(run, card, !wrongNow);
          i++; wrongNow = false;
          if (i < items.length) return setTimeout(draw, 450);
          setTimeout(function () { resolve({ ok: miss === 0, key: st.key }); }, 900);
        });
        return btn;
      });
      const draw = function () {
        if (i >= items.length) return;
        shown = true;
        card.textContent = "";
        if (items[i][2]) card.appendChild(el("span", { class: "emo", text: items[i][2] }));
        card.appendChild(el("span", { text: items[i][0] }));
        left.textContent = (i + 1) + " of " + items.length;
        if (auto) Voice.say(cap(items[i][0]) + ".", { quiet: true });
      };
      run.expect = { t: "sort", next: function () { return i < items.length ? bins[items[i][1]] : null; } };
      kit.act([lead(st), el("p", { class: "prompt", text: st.q }), card, el("div", { class: "row center" }, bins), left]);
      if (auto) Voice.lineCb = function (e) { bins.forEach(function (b, bi) { b.classList.toggle("saying", !!e && e.id === "b" + bi); }); };
      const first = auto ? Voice.say([{ text: st.say || st.q }].concat(st.bins.map(function (b, bi) { return { text: b + ".", id: "b" + bi, exact: true }; })), { quiet: true }) : Promise.resolve();
      Promise.race([first, pause(12000)]).then(function () { bins.forEach(function (b) { b.classList.remove("saying"); }); draw(); });
      card.appendChild(el("span", { text: "…" }));
    }));
  };

  /* Something to do away from the screen, with a grown-up. Never counted right or wrong. */
  STEP.do = async function (run, st) {
    const auto = SUB.speaks(run.reader);
    const did = el("button", { class: "btn green", type: "button", text: "We did it! ⭐" });
    const later = el("button", { class: "btn quiet", type: "button", text: "Maybe later", "data-primary": true });
    kit.act([
      el("div", { class: "pic subpic", text: st.pic || "🧪" }), el("p", { class: "muted", text: "Try it with a grown-up" }), el("h2", { text: st.title }),
      st.need.length ? el("p", { class: "subtext small" }, [el("strong", { text: "You need: " }), st.need.join(", ") + "."]) : null,
      el("ol", { class: "sublist steps" }, st.steps.map(function (x) { return el("li", { text: x }); })),
      el("div", { class: "row center" }, [later, did]),
    ]);
    if (auto) Voice.say(st.say ? st.say : "Here is something to try with a grown-up. " + st.title + ". A grown-up can read the steps to you.", { quiet: true });
    const pick = await kit.until(run, new Promise(function (res) { did.addEventListener("click", function () { res(true); }); later.addEventListener("click", function () { res(false); }); }));
    if (pick) { kit.star(run); Sfx.good(); P.burst(did, 14); await kit.until(run, pause(600)); }
    return {};
  };

  /* A memory verse. Little ones say it with Pip. Readers fill in missing words, and each time
     the verse comes back more of its words are missing, until it is said from memory. */
  const VERSE_IN = "Here is a verse from the Bible. Listen.", SLOW_LISTEN = 0.82, SLOW_SAY = 0.74;
  const slowly = function (text, speed) { return SUB.phrases(text).map(function (p, i) { return { text: p, id: "p" + i, speed: speed }; }); };
  /* Say it with Pip. A father (Dec 31, 2026): "when Pip has the kids say a verse along with her, she
     reads it too fast." It was the whole verse at talking speed. Now: Pip says it slowly; then a little
     bit at a time, with quiet after each bit for the child to say it; then all of it, slowly. */
  async function echoVerse(run, st, marks, live) {
    const each = SUB.sm.sayEach, light = function (k) { marks.forEach(function (m, i) { m.classList.toggle("saying", i === k); }); }, L = slowly(st.text, SLOW_LISTEN), S1 = slowly(st.text, SLOW_SAY);
    const one = function (l) { return [l]; }, talk = function (t) { light(-1); return each(run, [[{ text: t }]], function () { }, 500, live); };
    /* the slower lines are made while the verse is first listened to, so the quiet after each bit is
       the child's turn and not Pip getting ready */
    if (Voice.prime) Voice.prime([{ text: "Now you. I say a little bit, then you say it." }].concat(S1, [{ text: "Now let's say it all together, nice and slow." }]), { pri: 2, max: 40 });
    if (!(await talk(VERSE_IN))) return;
    if (!(await each(run, L.map(one), light, 350, live))) return;
    if (!(await talk("Now you. I say a little bit, then you say it."))) return;
    if (!(await each(run, S1.map(one), light, function (k, took) { return Math.max(1800, took * 1.25); }, live))) return;
    if (!(await talk("Now let's say it all together, nice and slow."))) return;
    if (!(await each(run, S1.map(one), light, 550, live))) return;
    light(-1);
  }

  STEP.verse = function (run, st) {
    const auto = SUB.speaks(run.reader);
    return kit.until(run, new Promise(function (resolve) {
      const refNode = el("p", { class: "verseref", text: st.ref + (st.tr ? " (" + st.tr + ")" : "") });
      if (st.echo) {
        const btn = el("button", { class: "btn big", type: "button", text: "I said it! ⭐", "data-primary": true });
        const marks = SUB.phrases(st.text).map(function (p) { return el("span", { class: "vbit", text: p }); }), line = el("p", { class: "versetext" });
        marks.forEach(function (m, i) { if (i) line.appendChild(document.createTextNode(" ")); line.appendChild(m); });
        kit.act([lead(st), el("div", { class: "pic subpic", text: "📖" }), line, refNode, el("p", { class: "muted", text: "Listen to Pip. Then say it, a little bit at a time." }), btn]);
        let over = false;
        const spoken = echoVerse(run, st, marks, function () { return !run.cancelled && btn.isConnected && !over; });
        kit.gate(btn, spoken, st.text.length * 6 + 200);
        btn.addEventListener("click", function () { over = true; Voice.lineCb = null; Voice.stop(); kit.star(run); Sfx.good(); P.burst(btn, 14); setTimeout(function () { resolve({ ok: null, key: st.key }); }, 600); }, { once: true });
        return;
      }
      const words = st.text.split(/\s+/), level = Math.max(1, Math.min(4, st.level || 1));
      const hide = words.map(function (w, i) { return ((i * 7 + 3) % 4) < level && /[A-Za-z]/.test(w); });
      const bare = function (w) { return w.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ""); };
      const read = el("button", { class: "btn big", type: "button", text: "I read it. Hide some words", "data-primary": true });
      const hear = hearBtn(st.text);
      kit.act([lead(st), el("p", { class: "muted", text: "Read it out loud two times." }), el("p", { class: "versetext", text: st.text }), refNode, el("div", { class: "row center" }, [hear, read])]);
      if (auto) kit.gate(read, Voice.say(st.text, { quiet: true }), st.text.length);
      else { read.disabled = true; setTimeout(function () { read.disabled = false; }, 2500); }
      run.expect = { t: "verse", read: read };
      read.addEventListener("click", function () {
        let pos = 0, miss = 0;
        const order = words.map(function (_, i) { return i; }).filter(function (i) { return hide[i]; });
        const spans = words.map(function (w, i) { return el("span", { class: "vw" + (hide[i] ? " blank" : ""), text: hide[i] ? "____" : w }); });
        const line = el("p", { class: "versetext" });
        spans.forEach(function (s, i) { if (i) line.appendChild(document.createTextNode(" ")); line.appendChild(s); });
        const tiles = SUB.shuffle(run.rng, order).map(function (i) {
          const b = el("button", { class: "stile2 word", type: "button", text: bare(words[i]) });
          b.addEventListener("click", function () {
            if (b.disabled || pos >= order.length) return;
            Sfx.wake();
            if (bare(words[i]).toLowerCase() !== bare(words[order[pos]]).toLowerCase()) { miss++; shake(b); Sfx.bad(); return; }
            spans[order[pos]].textContent = words[order[pos]]; spans[order[pos]].classList.remove("blank"); spans[order[pos]].classList.add("got");
            b.disabled = true; b.classList.add("used"); pos++;
            Sfx.tone([[500 + pos * 30, 0.08]]);
            if (pos < order.length) return;
            cheer(run, line, miss === 0);
            setTimeout(function () { resolve({ ok: miss === 0, key: st.key }); }, 1500);
          });
          return b;
        });
        run.expect = { t: "tiles", next: function () { if (pos >= order.length) return null; const want = bare(words[order[pos]]).toLowerCase(); return tiles.filter(function (b) { return !b.disabled && b.textContent.toLowerCase() === want; })[0]; } };
        kit.act([el("p", { class: "muted", text: "Tap the missing words in order." }), line, refNode, el("div", { class: "stiles2" }, tiles)]);
        if (!order.length) setTimeout(function () { resolve({ ok: null, key: st.key }); }, 400);
      }, { once: true });
    }));
  };

  /* The robot puzzle: make a plan of arrows, press Go, watch it run, fix it if it bumps. */
  const ARROW = { U: "⬆️", D: "⬇️", L: "⬅️", R: "➡️" }, DIRWORD = { U: "up", D: "down", L: "left", R: "right" };
  STEP.robot = function (run, st) {
    const auto = SUB.speaks(run.reader), lv = st.level;
    return kit.until(run, new Promise(function (resolve) {
      let prog = [], runs = 0, busy = false, done = false;
      const cells = [];
      const grid = el("div", { class: "rgrid", style: "grid-template-columns:repeat(" + lv.w + ",1fr)" });
      for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) { const c = el("div", { class: "rcell" }); cells.push(c); grid.appendChild(c); }
      const at = function (x, y) { return cells[y * lv.w + x]; };
      const msg = el("p", { class: "hint why", text: lv.repeat ? "Tap an arrow in your plan to do it 2 or 3 times." : "" });
      const strip = el("div", { class: "rprog" });
      const go = el("button", { class: "btn big green", type: "button", text: "▶ Go", "data-primary": true, disabled: true });
      const paint = function (rx, ry, got) {
        cells.forEach(function (c) { c.textContent = ""; c.className = "rcell"; });
        (lv.walls || []).forEach(function (w) { at(w[0], w[1]).textContent = "🧱"; at(w[0], w[1]).classList.add("wall"); });
        (lv.gems || []).forEach(function (g, i) { if (!got || !got[i]) at(g[0], g[1]).textContent = "💎"; });
        at(lv.goal[0], lv.goal[1]).textContent = "⭐";
        at(rx, ry).textContent = "🤖"; at(rx, ry).classList.add("bot");
      };
      const drawProg = function () {
        strip.textContent = "";
        for (let i = 0; i < lv.max; i++) {
          const p = prog[i];
          const chip = el("button", { class: "rchip" + (p ? "" : " empty"), type: "button", text: p ? ARROW[p.d] + (p.n > 1 ? "×" + p.n : "") : "", disabled: !p || busy });
          if (p && lv.repeat) chip.addEventListener("click", function () { Sfx.wake(); p.n = p.n >= 3 ? 1 : p.n + 1; drawProg(); });
          strip.appendChild(chip);
        }
        go.disabled = !prog.length || busy || done;
      };
      const add = function (d) { if (busy || done || prog.length >= lv.max) return; Sfx.wake(); prog.push({ d: d, n: 1 }); drawProg(); };
      const undo = function () { if (busy || done) return; prog.pop(); drawProg(); };
      const play = async function () {
        if (busy || done || !prog.length) return;
        busy = true; drawProg();
        const out = SUB.robotRun(lv, prog), got = {};
        for (let i = 0; i < out.path.length; i++) {
          const s = out.path[i];
          await pause(330);
          if (S.run !== run) return;
          if (s.bump) { shake(at(s.x, s.y)); Sfx.bad(); break; }
          (lv.gems || []).forEach(function (g, gi) { if (g[0] === s.x && g[1] === s.y) got[gi] = 1; });
          paint(s.x, s.y, got); Sfx.tone([[440, 0.05]]);
        }
        await pause(500);
        if (S.run !== run) return;
        if (out.ok) {
          done = true; busy = false; drawProg();
          cheer(run, grid, runs === 0); if (runs > 0) kit.star(run);
          msg.textContent = "You did it! Your plan worked.";
          if (auto) Voice.say("You did it! Your plan worked.", { quiet: true });
          return setTimeout(function () { resolve({ ok: runs === 0, key: st.key }); }, 1600);
        }
        runs++; busy = false;
        msg.textContent = out.bump ? "Bump! The robot hit something. Change your plan and try again." : out.there ? "The robot must pick up every gem on the way." : "Not at the star yet. Change your plan and try again.";
        if (auto) Voice.say(out.bump ? "Bump! Change your plan and try again." : "Not yet. Change your plan and try again.", { quiet: true });
        paint(lv.start[0], lv.start[1], null);
        const sol = runs >= 3 ? SUB.robotSolve(lv) : null;
        if (sol) {
          msg.textContent += " Hint: start with " + sol.slice(0, 2).map(function (p) { return ARROW[p.d] + (p.n > 1 ? "×" + p.n : ""); }).join(" ");
          if (auto) Voice.say("Here is a hint. Start with " + sol.slice(0, 2).map(function (p) { return DIRWORD[p.d] + (p.n > 1 ? " " + SUB.words(p.n) + " times" : ""); }).join(", then ") + ".", { quiet: true });
          if (runs >= 4 && !showBtn.isConnected) msg.parentNode.insertBefore(showBtn, msg.nextSibling);
        }
        drawProg();
      };
      const showBtn = el("button", { class: "btn quiet small", type: "button", text: "Show me the way", onclick: function () { if (busy || done) return; prog = SUB.robotSolve(lv).map(function (p) { return { d: p.d, n: p.n }; }); drawProg(); msg.textContent = "Here is a plan that works. Press Go and watch each step."; } });
      go.addEventListener("click", play);
      run.expect = { t: "robot", solve: function () { prog = SUB.robotSolve(lv).map(function (p) { return { d: p.d, n: p.n }; }); drawProg(); } };
      /* (robolayout: when the window is short, the board sits beside the plan and the arrows: styles.css) */
      kit.act([
        lead(st), el("p", { class: "prompt", text: st.q || "Help the robot get to the star." }),
        el("div", { class: "robolayout" }, [grid, msg, strip,
          el("div", { class: "row center" }, ["U", "L", "D", "R"].map(function (d) { return el("button", { class: "btn quiet arrow", type: "button", text: ARROW[d], "aria-label": { U: "Up", D: "Down", L: "Left", R: "Right" }[d], onclick: function () { add(d); } }); })
            .concat([el("button", { class: "btn quiet", type: "button", text: "⌫ Undo", onclick: undo }), go]))]),
      ]);
      paint(lv.start[0], lv.start[1], null); drawProg();
      if (auto) Voice.say(st.say || "Help the robot get to the star. Tap the arrows to make a plan. Then tap Go.", { quiet: true });
    }));
  };

  function introLine(def, r, plan) { return cap(def.name) + " time, " + r.name + "! Today: " + (plan.say || plan.title) + "."; }
  SUB.introLine = introLine; SUB.linesOf = linesOf;
  async function intro(run, def, plan) {
    const r = run.reader, auto = SUB.speaks(r);
    const go = el("button", { class: "btn big", type: "button", text: "Let's go", "data-primary": true });
    kit.act([el("div", { class: "pic subpic", text: plan.pic || def.icon }), el("p", { class: "muted", text: def.name }), el("h1", { text: plan.title }), plan.note ? el("p", { class: "subtext small", text: plan.note }) : null, go]);
    Coach.cheer();
    const line = introLine(def, r, plan);
    if (auto) kit.gate(go, Voice.say(line, { quiet: true }), line.length);
    await kit.click(run, go);
  }
  async function wrap(run, def, plan) {
    const r = run.reader, now = Date.now();
    const out = SUB.record(r, run.subject, plan, run.results, now - run.t0, run.cur, now);
    run.finished = true;
    P.saveReader(r);
    /* A sticker to pick at the end of every lesson (version 23; before, only a reading session
       ended with one). The same three-to-choose-from as after reading, and the same sticker book. */
    const choices = !plan.play && RR.engine.stickerChoices ? RR.engine.stickerChoices(r, null) : [];
    let sticker = null;
    if (choices.length > 1) {
      const aloud = SUB.speaks(r);
      const picks = choices.map(function (x) { return el("button", { class: "choice stickpick", type: "button", "aria-label": "Sticker " + x }, [el("span", { class: "emo", text: x })]); });
      const box = el("div", { class: "choices waiting" }, picks);
      kit.act([el("h1", { text: "Great work, " + r.name + "!" }), el("p", { class: "prompt", text: "Pick a sticker for your book" }), box]);
      Sfx.win(); P.burst(null, 36); Coach.cheer();
      const wake = function () { box.classList.remove("waiting"); box.classList.add("ready"); };
      if (aloud) Voice.say("Great work, " + r.name + "! Pick a sticker for your sticker book.", { quiet: true }).then(wake);
      setTimeout(wake, aloud ? 9000 : 500);
      sticker = await kit.until(run, new Promise(function (resolve) {
        picks.forEach(function (b, i) { b.addEventListener("click", function () { if (box.classList.contains("waiting")) return; Sfx.wake(); Sfx.good(); b.classList.add("right"); box.classList.remove("ready"); box.classList.add("solved"); resolve(choices[i]); }, { once: true }); });
      }));
      r.stickers = r.stickers || []; r.stickers.push(sticker);
      P.saveReader(r);
      P.burst(null, 24);
      await kit.until(run, pause(700));
    }
    const more = el("button", { class: "btn quiet", type: "button", text: plan.play ? "Build some more" : "One more " + low(def) + " lesson" });
    const back = el("button", { class: "btn big", type: "button", text: "Back to my trail", "data-primary": true });
    const lines = [];
    if (out.of) lines.push(out.ok + " of " + out.of + " right the first time.");
    if (out.msg) lines.push(out.msg);
    kit.act([
      el("div", { class: "pic subpic", text: sticker || "🎉" }), el("h1", { text: "Great work, " + r.name + "!" }),
      el("p", { class: "bigstars", text: "⭐ " + run.cur + (run.cur === 1 ? " star" : " stars") }),
      lines.length ? el("p", { class: "subtext", text: lines.join(" ") }) : null,
      el("div", { class: "row center" }, [more, back]),
    ]);
    if (!sticker) { Sfx.win(); P.burst(null, 36); Coach.cheer(); }
    if (SUB.speaks(r)) Voice.say((sticker ? "" : "Great work, " + r.name + "! ") + "You earned " + SUB.words(run.cur) + (run.cur === 1 ? " star." : " stars."), { quiet: true });
    return kit.until(run, new Promise(function (res) { more.addEventListener("click", function () { res("more"); }); back.addEventListener("click", function () { res("back"); }); }));
  }

  SUB.start = async function (reader, id) {
    const def = SUB.by[id];
    if (!def || S.run) return;
    S.reader = reader; Sfx.wake();
    document.body.dataset.age = (reader.age || 7) <= 7 ? "young" : "older";
    if (RR.app.setTheme) RR.app.setTheme(id);
    const now = Date.now(), rng = SUB.small(reader) || id === "myname" || (id === "math" && SUB.speaks(reader)) ? SUB.sm.rngFor(reader, id) : SUB.rng(now ^ ((reader.subj && reader.subj[id] && reader.subj[id].n) || 0) * 7919);
    const plan = def.plan(reader, now, rng);
    const run = kit.makeRun(reader, plan.steps, plan.minutes || 8);
    run.subject = id; run.plan = plan; run.base = reader.stars || 0; run.results = []; run.rng = rng; run.askStop = askStop;
    S.run = run;
    let outcome = "back";
    $("stage").classList.add("subrun");
    try {
      setBar(run);
      if (plan.small || plan.shown) SUB.sm.ahead(plan, reader); else prime(run, 0);
      await intro(run, def, plan);
      const starsAt = [];
      for (run.i = 0; run.i < plan.steps.length; run.i++) {
        fill(run);
        const st = plan.steps[run.i];
        prime(run, run.i + 1);
        run.expect = null;
        if (st.t === "branch") {
          /* (decided once: coming through again after Back must not add its steps a second time) */
          if (!st.went) { st.went = true; const more = st.go(run) || []; run.acts.splice.apply(run.acts, [run.i + 1, 0].concat(more)); run.results[run.i] = {}; prime(run, run.i + 1); }
          continue;
        }
        let prev = run.i - 1;
        while (prev >= 0 && plan.steps[prev].t === "branch") prev--;
        run.canBack = prev >= 0;
        const bb = $("subBack"); if (bb) bb.disabled = !run.canBack;
        starsAt[run.i] = run.cur;
        try { run.results[run.i] = STEP[st.t] ? (await STEP[st.t](run, st)) || {} : {}; }
        catch (e) {
          if (e !== kit.BACK) throw e;
          /* Back to the step before. The stars earned on it are handed back first, so doing it
             again cannot earn them twice. */
          kit.navReset(run);
          if (prev < 0) prev = run.i;
          run.cur = starsAt[prev] != null ? starsAt[prev] : run.cur;
          const sc = $("starCount"); if (sc) sc.textContent = "⭐ " + (run.base + run.cur);
          run.results[run.i] = undefined;
          run.i = prev - 1;
        }
      }
      run.canBack = false; { const bb = $("subBack"); if (bb) bb.disabled = true; }
      fill(run);
      outcome = await wrap(run, def, plan);
    } catch (e) {
      if (e !== kit.CANCEL) {
        if (window.console) console.error(e);
        try {
          const ok = el("button", { class: "btn", type: "button", text: "Back to my trail", "data-primary": true });
          kit.act([el("div", { class: "pic subpic", text: "🦊" }), el("p", { class: "prompt", text: "Something went wrong in this lesson. Nothing was lost." }), ok]);
          await new Promise(function (res) { ok.addEventListener("click", res, { once: true }); });
        } catch (e2) { /* go back */ }
      }
      outcome = "stopped";
    }
    Voice.stop(); Voice.lineCb = null; Coach.hide(); setBar(null);
    $("stage").classList.remove("subrun");
    S.run = null;
    if (outcome === "more") return SUB.start(reader, id);
    if (run.goHome) RR.app.showHome(); else RR.app.showReader(reader);
  };

  /* ---------- The switcher and each subject's page ---------- */
  SUB.bar = function (r, onPick) {
    const cur = SUB.current(r, S.settings);
    const items = [{ id: "reading", name: "Reading", icon: "📖" }].concat(SUB.on(S.settings));
    if (items.length < 2) return null;
    return el("div", { class: "subjects", role: "tablist", "aria-label": "Subjects" }, items.map(function (d) {
      return el("button", { class: "subject" + (d.id === cur ? " on" : ""), type: "button", role: "tab", "aria-selected": d.id === cur ? "true" : "false", "data-subject": d.id, onclick: function () { Sfx.wake(); onPick(d.id); } },
        [el("span", { class: "si", text: d.icon }), el("span", { text: d.name })]);
    }));
  };
  SUB.choose = function (r, id) { r.subj = r.subj || {}; if (r.subj.cur === id) return; r.subj.cur = id; P.saveReader(r); };
  function levelPicker(r, def) {
    RR.app.gate(function () {
      const sel = el("select", {}, def.levels(r).map(function (l) { return el("option", { value: l.id, text: l.name, selected: l.id === def.levelOf(r) }); }));
      RR.app.modal([
        el("h2", { text: def.name + " level for " + r.name }),
        el("p", { text: "Pip moves a child up as lessons are passed. Change this only if the work is clearly too easy or too hard." }),
        sel,
        el("div", { class: "row" }, [
          el("button", { class: "btn", type: "button", text: "Save", onclick: function () { if (sel.value !== def.levelOf(r)) def.setLevel(r, sel.value);          /* saving the same level changes nothing (version 27) */ P.saveReader(r); RR.app.closeModal(); RR.app.showReader(r); } }),
          el("button", { class: "btn quiet", type: "button", text: "Cancel", onclick: RR.app.closeModal }),
        ]),
      ]);
    });
  }
  SUB.home = function (r, id) {
    const def = SUB.by[id], st = SUB.state(r, id), info = def.status(r, Date.now());
    const start = el("button", { class: "btn big", type: "button", text: "Start today's " + low(def), "data-primary": true, onclick: function () { SUB.start(r, id); } });
    const last = st.log[st.log.length - 1];
    const trail = (info.trail || []).length ? el("section", { class: "card" }, [
      el("h3", { text: r.name + "'s " + low(def) + " trail" }),
      el("div", { class: "subtrail" }, info.trail.map(function (t) {
        return el("span", { class: "subchip " + t.state, title: t.state === "done" ? "Done" : t.state === "now" ? "Next" : "Coming up" }, [el("span", { text: t.state === "done" ? "✅" : t.pic || (t.state === "now" ? "👉" : "▫️") }), el("span", { text: t.name })]);
      })),
    ]) : null;
    const aloud = SUB.speaks(r);
    if (kit && Voice.prime && (SUB.small(r) || (id === "math" && aloud))) { try { SUB.sm.ahead(def.plan(r, Date.now(), SUB.sm.rngFor(r, id)), r); } catch (e) { /* only a head start */ } }
    else if (kit && Voice.prime) { try { if (aloud) Voice.prime([introLine(def, r, def.plan(r, Date.now(), SUB.rng(1)))], { pri: 2 }); const w = def.warm ? def.warm(r) : []; w.forEach(function (s) { const l = linesOf(s, SUB.speaks(r)); if (l.length) Voice.prime(l, { pri: 1 }); }); } catch (e) { /* only a head start */ } }
    const theme = (SUB.themes || {})[id] || {};
    return [
      el("section", { class: "card subhome" }, [
        /* The subject's name on its own colour, so a child can tell at a glance where they are. */
        el("div", { class: "subbanner" }, [el("span", { class: "si", text: def.icon }), el("span", { class: "subbanner-name", text: def.name }), theme.tag ? el("span", { class: "subbanner-tag", text: theme.tag }) : null,
          theme.props ? el("span", { class: "subbanner-props", "aria-hidden": "true", text: theme.props.filter(function (p) { return p !== def.icon; }).slice(0, 3).join(" ") }) : null]),
        el("div", { class: "row" }, [el("span", { class: "subbig", text: info.pic || def.icon }), el("div", { style: "flex:1;min-width:220px" }, [el("p", { class: "muted", text: def.name + " · " + info.level }), el("h2", { text: info.title }), info.sub ? el("p", { text: info.sub }) : null])]),
        el("div", { class: "row" }, [start, el("span", { class: "muted", text: "About " + (info.minutes || 8) + " minutes" })]),
        el("p", { class: "muted small", text: st.n ? st.n + (st.n === 1 ? " lesson" : " lessons") + " done · ⭐ " + st.stars + " earned here" + (last && last.of ? " · last time " + last.ok + " of " + last.of : "") : "No lessons yet. The first one is ready." }),
      ]),
      def.homeExtra ? def.homeExtra(r) : null,
      trail,
      el("div", { class: "row subfoot" }, [el("button", { class: "ghost", type: "button", text: "Grown-up: change the " + low(def) + " level", onclick: function () { levelPicker(r, def); } })]),
    ];
  };

  /* ---------- Grown-ups: which subjects show, and how each child is doing ---------- */
  SUB.grownCards = function (redraw) {
    const off = S.settings.subjectsOff || {};
    const day = function (ts) { return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" }); };
    const toggles = el("section", { class: "card" }, [
      el("h2", { text: "Subjects" }),
      el("p", { text: "Each child's page has a row of subjects at the top. Untick a subject to hide it from the children. Reading always shows." }),
      el("div", { class: "row" }, SUB.list.map(function (d) {
        const box = el("input", { type: "checkbox", checked: !off[d.id] });
        box.addEventListener("change", function () { const o = Object.assign({}, S.settings.subjectsOff || {}); if (box.checked) delete o[d.id]; else o[d.id] = true; S.settings.subjectsOff = o; P.saveSettings(); });
        return el("label", { class: "chip subtoggle" }, [box, " " + d.icon + " " + d.name]);
      })),
    ]);
    const extras = SUB.list.map(function (d) { return d.grown ? d.grown(redraw) : null; }).filter(Boolean);
    const tables = S.readers.map(function (r) {
      return el("section", { class: "card" }, [
        el("h3", { text: r.avatar + " " + r.name }),
        el("div", { class: "tablebox" }, [el("table", {}, [el("tr", {}, ["Subject", "Now on", "Lessons", "Last lesson"].map(function (h) { return el("th", { text: h }); }))].concat(SUB.list.map(function (d) {
          const st = SUB.state(r, d.id), info = d.status(r, Date.now()), last = st.log[st.log.length - 1];
          return el("tr", {}, [el("td", { text: d.icon + " " + d.name }), el("td", { text: info.level + ": " + info.title }), el("td", { text: String(st.n) }), el("td", { text: last ? day(last.d) + (last.of ? ", " + last.ok + " of " + last.of + " right first time" : "") : "–" })]);
        }), (SUB.small(r) ? ["pre"] : []).concat(SUB.sm && SUB.sm.canName(r) && (r.age || 7) <= 6 ? ["myname"] : []).map(function (id) {
          const d = SUB.by[id], st = SUB.state(r, id), info = d.status(r), last = st.log[st.log.length - 1];
          return el("tr", {}, [el("td", { text: d.icon + " " + d.name }), el("td", { text: info.level + ": " + info.title }), el("td", { text: String(st.n) }), el("td", { text: last ? day(last.d) + (last.of ? ", " + last.ok + " of " + last.of + " right first time" : "") : "–" })]);
        })))]),
      ]);
    });
    const about = el("section", { class: "card" }, [
      el("h3", { text: "How the subjects teach" }),
      el("ul", {}, [
        "Every lesson teaches first, with a short card or a worked example, and then asks. Each answer comes with the reason.",
        "Questions come back later, further apart each time (after 1, 3, 7, 16 and 35 days). Bringing an answer back from memory is what makes it last.",
        "Math and spelling move up only when a skill is solid (two good lessons, or one excellent first try), and old skills are mixed back in.",
        "Children 7 and under hear everything read aloud. Older children read for themselves and can press “Read it to me”.",
        "Ages 3 and 4 get small steps: one short sentence and one moving picture at a time, three examples before any question, two pictures to choose from, and something to do with a grown-up at the end.",
        "Stars from every subject add to the same total as reading.",
      ].map(function (t) { return el("li", { text: t }); })),
    ].concat(SUB.list.filter(function (d) { return d.about; }).map(function (d) { return el("p", { class: "small" }, [el("strong", { text: d.icon + " " + d.name + ": " }), d.about]); })));
    return [toggles].concat(extras, tables, [about]);
  };
})();
