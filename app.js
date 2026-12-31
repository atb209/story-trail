/* Story Trail screens: home, a reader's trail, the add-reader form and the Grown-ups area. */
(function () {
  "use strict";
  const RR = window.RR, C = RR.CURR, E = RR.engine, P = RR.platform, L = RR.lessons;
  const el = P.el, S = P.S, Voice = P.Voice, Mic = P.Mic, Sfx = P.Sfx;
  const app = (RR.app = {});
  let screen = "home", gateAt = 0;
  const $ = function (id) { return document.getElementById(id); };

  function mount(node) { const st = $("stage"); st.textContent = ""; st.appendChild(node); st.scrollTop = 0; return node; }
  function setBar(right) {
    $("barMid").textContent = "";
    const r = $("barRight");
    r.textContent = "";
    (right || []).forEach(function (n) { r.appendChild(n); });
  }
  function option(value, label, selected) { return el("option", { value: String(value), text: label, selected: selected }); }
  function levelLabel(i) { const l = C.levels[i]; return "Stop " + (i + 1) + ": " + l.name + " (" + l.band + ")"; }
  function day(ts) { return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }

  /* ---------- Modal ---------- */
  app.modal = function (kids) {
    const o = $("overlay");
    o.textContent = "";
    o.appendChild(el("div", { class: "modal", role: "dialog", "aria-modal": "true" }, kids));
    o.hidden = false;
  };
  app.closeModal = function () { $("overlay").hidden = true; $("overlay").textContent = ""; };

  /* ---------- Scenes: the backdrop changes with the story or the day ---------- */
  function tint(colour) { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", colour); }
  /* The scene's animals and things, around the edges where the lesson card does not cover them. */
  function setProps(key, props, spots) {
    const layer = $("props");
    if (!layer || layer.dataset.scene === key) return;
    layer.dataset.scene = key; layer.textContent = "";
    (props || []).slice(0, spots.length).forEach(function (p, i) {
      layer.appendChild(el("span", { class: "prop p" + i, style: "left:" + spots[i][0] + "%;top:" + spots[i][1] + "%", text: p }));
    });
  }
  app.setScene = function (name) {
    name = C.scenes.indexOf(name) >= 0 ? name : "meadow";
    /* A reading scene, the home screen or Grown-ups: no subject's look is left behind. */
    if (document.body.dataset.subject) { delete document.body.dataset.subject; tint("#ff7a1a"); const art = $("art"); if (art) { art.textContent = ""; delete art.dataset.subject; } }
    document.body.dataset.scene = name;
    setProps(name, (C.sceneProps || {})[name], [[2, 20], [91, 16], [4, 50], [93, 48], [92, 78], [6, 34]]);
  };
  /* A subject's own look: its colours (styles.css), floating things and ground drawing (sub-themes.js).
     Only the looks change. Pip and Pip's voice are the same everywhere. False when there is no such theme. */
  app.setTheme = function (id) {
    const SUBJ = RR.subjects, t = SUBJ && SUBJ.themes && id !== "reading" ? SUBJ.themes[id] : null;
    if (!t) return false;
    document.body.dataset.subject = id;
    document.body.dataset.scene = "sub-" + id;
    tint(t.color);
    setProps("sub-" + id, t.props, SUBJ.themeSpots);
    const art = $("art");
    if (art && art.dataset.subject !== id) { art.dataset.subject = id; art.innerHTML = SUBJ.themeArt(id); }
    return true;
  };

  /* ---------- Status: the two on-device models, and where progress is kept ---------- */
  function modelChip(state, p, ready, loading, failed) {
    if (state === "ready") return el("span", { class: "chip on", text: ready });
    if (state === "loading") return el("span", { class: "chip", text: loading + " " + Math.round((p || 0) * 100) + "%" });
    if (state === "failed") return el("span", { class: "chip off", text: failed });
    return el("span", { class: "chip off", text: ready.replace("ready", "not set up") });
  }
  function statusRow() {
    const row = el("div", { class: "status" }), m = S.models;
    row.appendChild(modelChip(m.voice, m.voiceP, "Pip's voice ready", "Loading Pip's voice", "Pip's voice did not load"));
    row.appendChild(modelChip(m.ears, m.earsP, "Listening ready", "Loading the listening", "Listening did not load"));
    row.appendChild(el("span", { class: "chip " + (S.save === "unsaved" ? "off" : "on"), text: S.save === "unsaved" ? "Progress is not being saved" : "Progress saved on this device" }));
    return row;
  }
  /* A live view of the two downloads. It stops updating once it leaves the page. */
  function modelBars() {
    const box = el("div", { class: "bars" });
    function bar(label, state, p, err) {
      const pct = state === "ready" ? 100 : Math.round((p || 0) * 100);
      return el("div", { class: "barrow" }, [el("span", { class: "small", text: label }), el("div", { class: "meter" }, [el("span", { style: "width:" + pct + "%" })]),
        el("span", { class: "muted small", text: state === "ready" ? "Ready" : state === "failed" ? "Did not load: " + (err || "unknown error") : state === "loading" ? pct + "%" : "Waiting" })]);
    }
    function draw() {
      if (!box.isConnected && box._drawn) { if (S.onModels === draw) S.onModels = null; return; }
      box._drawn = true;
      const m = S.models;
      box.textContent = "";
      box.appendChild(bar("Pip's voice", m.voice, m.voiceP, m.voiceErr));
      box.appendChild(bar("Listening", m.ears, m.earsP, m.earsErr));
    }
    draw();
    S.onModels = draw;
    return box;
  }
  function setupCard() {
    const go = el("button", { class: "btn big", type: "button", text: "Set up Pip's voice and listening" });
    const bars = el("div");
    go.addEventListener("click", function () { go.disabled = true; go.textContent = "Downloading…"; bars.appendChild(modelBars()); P.downloadModels(); });
    if (S.models.voice === "loading" || S.models.ears === "loading") { go.disabled = true; go.textContent = "Downloading…"; bars.appendChild(modelBars()); }
    return el("section", { class: "card setup" }, [
      el("h2", { text: "One-time setup" }),
      el("p", { text: "Pip's voice and the listening run on this computer, so a child's voice never leaves it. They download once, about 650 megabytes, and the browser keeps them. Use Wi-Fi; it takes a few minutes." }),
      el("p", { class: "muted small", text: "Works best in Chrome or Edge on a computer. Keep this tab open until both bars are full." }),
      go, bars,
    ]);
  }

  /* ---------- Home ---------- */
  /* On the home screen and reader pages, Pip quietly makes the speech lessons use most. */
  let warmT = 0;
  function idleWarm() { clearTimeout(warmT); warmT = setTimeout(function () { if (!S.run && RR.lessons && RR.lessons.idleWarm) RR.lessons.idleWarm(S.readers); }, 2500); }
  app.idleWarm = idleWarm;
  app.showHome = function () {
    stopMicCheck();
    idleWarm();
    screen = "home"; S.reader = null; gateAt = 0;
    document.body.dataset.age = "older";
    app.setScene("meadow");
    P.Coach.hide(); P.Coach.again(false);
    setBar([el("button", { class: "btn quiet", type: "button", text: "Grown-ups", onclick: function () { app.showGrown(); } })]);
    const wrap = el("div", { class: "wrap" });
    if (!S.settings.setup) wrap.appendChild(setupCard());
    if (!S.readers.length) {
      wrap.appendChild(el("section", { class: "card hero" }, [
        el("div", {}, [
          el("h1", { text: "Reading practice that listens." }),
          el("p", { class: "lead", text: "Story Trail hears your child read out loud, finds the words and sounds that trip them up, and builds the next lesson around them. It runs from first letter sounds to eighth-grade passages." }),
          el("div", { class: "row", style: "margin-top:18px" }, [el("button", { class: "btn big", type: "button", text: "Add your first reader", onclick: function () { app.showReaderForm(null); } })]),
        ]),
        el("ul", { class: "steps" }, ["Add each reader. It takes about a minute.", "A short evaluation finds what each child already knows and builds their plan.", "Sessions stay short: about 5 minutes at age three, 8 at five, 15 at nine."].map(function (t) { return el("li", {}, [el("span", { class: "blaze" }), el("span", { text: t })]); })),
      ]));
    } else {
      wrap.appendChild(el("h1", { text: "Who is reading today?" }));
      const grid = el("div", { class: "readers" });
      S.readers.forEach(function (r) {
        const lvl = C.levels[r.level], rw = E.rewards(r), last = (r.stickers || []).slice(-4);
        grid.appendChild(el("button", { class: "reader", type: "button", onclick: function () { app.showReader(r); } }, [
          el("span", { class: "face", text: r.avatar }), el("span", { class: "name", text: r.name }),
          el("span", { class: "mini" }, [el("span", { text: "⭐ " + rw.stars }), rw.streak >= 2 ? el("span", { text: "🔥 " + rw.streak }) : null, rw.prizes.length ? el("span", { class: "st", title: rw.prizes[rw.prizes.length - 1].name, text: rw.prizes[rw.prizes.length - 1].icon }) : null]),
          last.length ? el("span", { class: "mini st", "aria-label": rw.stickers + " stickers", text: last.join(" ") }) : null,
          rw.next ? el("div", { class: "meter", title: (rw.next.at - rw.stars) + " more stars for " + rw.next.name }, [el("span", { style: "width:" + Math.max(4, rw.pct) + "%" })]) : null,
          el("span", { class: "small", text: RR.subjects && RR.subjects.small(r) ? "Getting ready to read" : E.trailOf(r.level).name + ": " + lvl.name }),
          rw.today ? el("span", { class: "small todaydone", text: "✅ Read today" }) : el("span", { class: "muted small", text: r.sessions.length ? "Last read " + day(r.sessions[0].d) : "Ready for a first session" }),
        ]));
      });
      grid.appendChild(el("button", { class: "reader add", type: "button", text: "+ Add a reader", onclick: function () { app.showReaderForm(null); } }));
      wrap.appendChild(grid);
    }
    if (P.preview) wrap.insertBefore(el("section", { class: "card backupnote" }, [
      el("span", { text: "🧪" }),
      el("span", { class: "small", style: "flex:1;min-width:200px", text: "This is a preview of version " + P.version + ". It works on a copy of the readers' progress. Nothing done here changes the real Story Trail, and nothing done here is kept when the preview is taken down." }),
    ]), wrap.firstChild);
    const due = P.backupDue && !P.preview ? P.backupDue() : null;
    if (due) wrap.appendChild(el("section", { class: "card backupnote" }, [
      el("span", { text: "💾" }),
      el("span", { class: "muted small", style: "flex:1;min-width:200px", text: "Grown-ups: " + (due.days == null ? "there is no backup of the readers' progress yet." : "the last backup of the readers' progress was " + due.days + " days ago.") + " Progress lives in this browser; a backup file keeps it safe." }),
      el("button", { class: "btn quiet small", type: "button", text: "Back up now", onclick: function () { app.gate(function () { downloadBackup(); app.showHome(); }); } }),
    ]));
    wrap.appendChild(statusRow());
    mount(wrap);
  };
  function downloadBackup() {
    const blob = new Blob([P.backup()], { type: "application/json" }), url = URL.createObjectURL(blob);
    const a = el("a", { href: url, download: "story-trail-backup-" + new Date().toISOString().slice(0, 10) + ".json" });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  /* ---------- A reader's trail ---------- */
  const NS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }
  const SCENERY = ["🌲", "🌼", "⛺", "🌳", "🦋", "🌲", "🍄", "🏕️", "🌻", "🌳", "⛰️", "🌲", "🚩"];
  /* Everything earned, where the reader sees it every day: stars toward the next prize, the week,
     the sticker albums and the badges. */
  function rewardsCard(r) {
    const rw = E.rewards(r);
    const prize = rw.next ? el("div", { class: "prizebar" }, [
      el("b", { text: "⭐ " + rw.stars }),
      el("div", { class: "meter big" }, [el("span", { style: "width:" + Math.max(3, rw.pct) + "%" })]),
      el("span", { class: "prizeicon", title: rw.next.name, text: rw.next.icon }),
      el("span", { class: "muted", text: (rw.next.at - rw.stars) + " more for " + rw.next.name }),
    ]) : el("p", { text: "⭐ " + rw.stars + ". Every prize won!" });
    const won = rw.prizes.length ? el("div", { class: "row" }, [el("span", { class: "muted small", text: "Prizes:" })].concat(rw.prizes.map(function (p) { return el("span", { class: "prizeicon won", title: p.name + " (" + p.at + " stars)", text: p.icon }); }))) : null;
    const week = el("div", { class: "week", "aria-label": "This week" }, rw.week.map(function (d) { return el("span", { class: "dayd" + (d.done ? " done" : "") + (d.today ? " today" : ""), text: d.done ? "✓" : d.label }); })
      .concat([el("span", { class: "muted", text: rw.streak >= 2 ? "🔥 " + rw.streak + " days in a row" : rw.today ? "Read today" : "Read today to start a streak" })]));
    /* Albums with stickers first, then the next ones to start. */
    const started = rw.albums.filter(function (a) { return a.got.length; }), rest = rw.albums.filter(function (a) { return !a.got.length; });
    const albumNode = function (a) {
      return el("div", { class: "album" + (a.full ? " full" : "") }, [
        el("div", { class: "name" }, [el("span", { text: a.name }), el("span", { class: "muted small", text: a.got.length + " of " + a.items.length })]),
        el("div", { class: "slots" }, a.items.map(function (x) { return el("span", { class: "slot" + (a.got.indexOf(x) >= 0 ? "" : " empty"), text: x }); })),
      ]);
    };
    const albums = el("div", { class: "albums" }, started.concat(rest.slice(0, Math.max(1, 2 - started.length))).map(albumNode));
    const more = rest.length > Math.max(1, 2 - started.length) ? el("button", { class: "ghost", type: "button", text: "Show all " + rw.albums.length + " albums", onclick: function () { albums.textContent = ""; rw.albums.forEach(function (a) { albums.appendChild(albumNode(a)); }); more.remove(); } }) : null;
    const have = rw.badges.filter(function (b) { return b.have; }), next = rw.badges.filter(function (b) { return !b.have; }).slice(0, 3);
    return el("section", { class: "card rewards" }, [
      el("h3", { text: "Stars and prizes" }), prize, won, week,
      el("h3", { text: "Sticker book" }), albums, more,
      rw.extras.length ? el("div", { class: "row" }, [el("span", { class: "muted small", text: "Earlier stickers:" }), el("span", { text: rw.extras.join(" ") })]) : null,
      el("p", { class: "muted small", text: "Finish a lesson to pick a new sticker." }),
      el("h3", { text: "Badges" }),
      el("div", { class: "status" }, have.map(function (b) { return el("span", { class: "chip badge on", text: b.icon + " " + b.name }); })
        .concat(next.map(function (b) { return el("span", { class: "chip badge off", title: "Not yet", text: b.icon + " " + b.name }); }))),
    ]);
  }
  function stickerRow(r) {
    const got = (r.stickers || []).slice(-14), row = el("div", { class: "stickers", role: "img", "aria-label": got.length + " stickers collected" });
    got.forEach(function (st) { row.appendChild(el("span", { class: "sticker", text: st })); });
    for (let k = 0; k < Math.max(1, 5 - got.length); k++) row.appendChild(el("span", { class: "sticker empty", text: "?" }));
    return row;
  }
  /* One trail per grade. It shows the stops inside the current trail only, and the path runs on
     past the last stop with no finish line: the trail ends when the reader is proficient. */
  function trail(r) {
    const t = E.trailOf(r.level), prof = E.proficiency(r), single = t.from === t.to;
    const n = single ? prof.need : t.to - t.from + 1;
    const at = single ? Math.min(prof.passes, n - 1) : r.level - t.from;
    const step = Math.max(124, Math.floor(700 / n)), w = 80 + n * step + 80;
    const pt = function (i) { return [80 + i * step, 112 + 38 * Math.sin(i * 0.95 + t.from)]; };
    const s = svg("svg", { class: "trail", viewBox: "0 0 " + w + " 210", role: "img", "aria-label": t.name + ". " + r.name + " is at stop " + (at + 1) + " of " + n + "." });
    let d = "";
    for (let i = 0; i <= n; i++) {
      const p = pt(i);
      if (!i) d += "M" + p[0] + " " + p[1];
      else { const q = pt(i - 1); d += " C" + (q[0] + step / 2) + " " + q[1] + " " + (p[0] - step / 2) + " " + p[1] + " " + p[0] + " " + p[1]; }
      if (i === n - 1) { s.appendChild(svg("path", { class: "path", d: d })); s.appendChild(svg("path", { class: "dash", d: d })); d = "M" + p[0] + " " + p[1]; }
    }
    s.insertBefore(svg("path", { class: "path fade", d: d }), s.firstChild);
    s.appendChild(svg("text", { class: "band", x: 80, y: 22 }, t.name));
    for (let i = 0; i < n; i++) {
      const p = pt(i), here = i === at, done = single ? i < prof.passes : i < at;
      const lvl = single ? null : C.levels[t.from + i];
      s.appendChild(svg("circle", { class: "stop" + (done ? " done" : here ? " here" : ""), cx: p[0], cy: p[1], r: here ? 19 : 14 }));
      s.appendChild(svg("text", { class: "num" + (done || here ? " light" : ""), x: p[0], y: p[1] + 4.5 }, done ? "✓" : String(i + 1)));
      s.appendChild(svg("text", { x: p[0], y: p[1] + (here ? 40 : 34) }, single ? (C.levels[r.level].kind === "pre" ? "letter " : "strong reading ") + (i + 1) : lvl.sub.split(" ").slice(0, 4).join(" ")));
      if (here) s.appendChild(svg("text", { class: "me", x: p[0], y: p[1] - 28 }, r.avatar));
      else if (i % 2 === 0) s.appendChild(svg("text", { class: "deco", x: p[0] + step / 2 - 14, y: p[1] > 112 ? p[1] - 44 : p[1] + 78 }, SCENERY[(i + t.from) % SCENERY.length]));
    }
    return el("div", { class: "trailbox" }, [s]);
  }
  /* Each of the last stories against the marks it had to meet (E.stories). */
  function storyTable(r) {
    const list = E.stories(r).list;
    if (!list.length) return null;
    const cell = function (m) {
      const v = m.val == null ? (m.k === "read" ? "not marked" : "–") : m.val + (m.k === "pace" ? "" : "%");
      if (m.val == null && m.ok) return el("td", { class: "muted", text: v });
      return el("td", { class: m.ok ? "met" : "unmet" }, [el("span", { class: "mk", text: m.ok ? "✓" : "✗", "aria-label": m.ok ? "met" : "not met" }), " " + v]);
    };
    const n = list[0].marks;
    return el("div", { class: "tablebox" }, [el("table", { class: "stories" }, [
      el("thead", {}, [el("tr", {}, ["Story", "Words right (" + n[0].need + "%)", "Words a minute (" + n[1].need + ")", "Questions (" + n[2].need + "%)", "Strong?"].map(function (h) { return el("th", { text: h, scope: "col" }); }))]),
      el("tbody", {}, list.map(function (x) {
        const tds = x.marks.map(cell);
        if (x.old && x.marks[1].val != null) tds[1].appendChild(document.createTextNode(" *"));
        return el("tr", {}, [el("td", { text: (x.title || "Story") + ", " + new Date(x.d).toLocaleDateString([], { month: "short", day: "numeric" }) })].concat(tds, [el("td", { text: x.strong ? "Yes ⭐" : "Not yet" })]));
      })),
    ]), list.some(function (x) { return x.old && x.marks[1].val != null; }) ? el("p", { class: "muted small", text: "* Timed the old way, which counted long stops and talk in the room, so it could run low." }) : null]);
  }
  /* The same news for the reader: what to work on, said kindly. */
  function nextGoal(r) {
    const st = E.stories(r);
    if (!st.list.length) return null;
    return st.hold === "pace" ? "Working on now: reading smoothly. Reading a story again is great practice."
      : st.hold === "read" ? "Working on now: reading every word carefully."
        : st.hold === "quiz" ? "Working on now: remembering what happened in the story." : "Your last story met every mark. Keep going!";
  }
  function proficiencyCard(r) {
    const t = E.trailOf(r.level), lvl = C.levels[r.level], prof = E.proficiency(r), last = r.level === C.levels.length - 1;
    const multi = t.from !== t.to;
    return el("section", { class: "card", style: "display:grid;gap:10px" }, [
      el("h3", { text: multi ? "To finish this stop" : "To finish the " + t.name }),
      lvl.kind === "grade" && E.stories(r).list.length ? el("p", { class: "muted", text: "Your last story: " + (E.stories(r).list[0].title || "a story") }) : null,
      el("ul", { class: "checks" }, prof.items.map(function (it) {
        return el("li", { class: it.ok ? "ok" : "" }, [el("span", { class: "tick", text: it.ok ? "✓" : "" }), el("span", { text: it.label }), el("span", { class: "muted small", text: it.detail })]);
      })),
      lvl.kind === "pre" ? null : el("p", {}, [el("strong", { text: cap(prof.unit) + ": " + prof.passes + " of " + prof.need + ". " }),
        "A strong " + (lvl.kind === "grade" ? "reading" : "session") + " meets every mark above in the same " + (lvl.kind === "grade" ? "story, read all the way through." : "session.")]),
      lvl.kind === "grade" && nextGoal(r) ? el("p", {}, [el("strong", { text: nextGoal(r) })]) : null,
      el("p", { class: "muted small", text: last ? "This is the last trail. It keeps going with new stories for as long as you like."
        : multi ? "Finish every stop to move on to the " + C.trails[C.trails.indexOf(t) + 1].name + "."
          : "There is no finish line until then. After that, the " + C.trails[C.trails.indexOf(t) + 1].name + " opens." }),
    ]);
  }
  /* Small steps for ages 3 and 4, or the regular lessons: by age unless a grown-up says otherwise. */
  function smallSel(r) {
    const sel = el("select", { id: "g-small-" + r.id }, [option("", "By age (now: " + ((r.age || 7) <= 4 ? "small steps" : "regular") + ")", r.small == null), option("1", "Small steps (ages 3 and 4)", r.small === true), option("0", "Regular lessons", r.small === false)]);
    sel.addEventListener("change", function () { if (sel.value === "") delete r.small; else r.small = sel.value === "1"; P.saveReader(r); app.showGrown(app.grownTab); });
    return sel;
  }
  function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  /* My bookshelf: every little book this reader has read, to read again, read to a grown-up, or
     print as a paper book. */
  function shelfCard(r) {
    const books = (r.books || []).slice(0, 12);
    if (!books.length) return null;
    return el("section", { class: "card shelf" }, [
      el("h2", { text: "📚 My bookshelf" }),
      el("div", { class: "books" }, books.map(function (b) {
        return el("button", { class: "bookcover", type: "button", "aria-label": b.title, onclick: function () { bookMenu(r, b); } }, [
          el("span", { class: "bcart", text: b.emoji || "📖" }), el("span", { class: "bct", text: b.title }), el("span", { class: "bcr", text: "⭐".repeat(Math.min(3, b.reads || 1)) }),
        ]);
      })),
    ]);
  }
  function bookMenu(r, b) {
    app.modal([
      el("div", { class: "covart", text: b.emoji || "📖" }), el("h2", { text: b.title }), el("p", { class: "muted", text: "by " + r.name + " and Pip · read " + (b.reads || 1) + (b.reads === 1 ? " time" : " times") }),
      el("div", { class: "col" }, [
        el("button", { class: "btn", type: "button", text: "🎤 Read it with Pip", onclick: function () { app.closeModal(); L.readBook(r, b, "pip"); } }),
        el("button", { class: "btn quiet", type: "button", text: "👪 Read it to a grown-up", onclick: function () { app.closeModal(); L.readBook(r, b, "grownup"); } }),
        el("button", { class: "btn quiet", type: "button", text: "🖨 Print this book", onclick: function () { if (!L.printBook(r, b)) alertLine.textContent = "Allow pop-ups for this site to print."; } }),
        el("button", { class: "btn quiet small", type: "button", text: "Close", onclick: app.closeModal }),
      ]),
      alertLine,
    ]);
  }
  const alertLine = el("p", { class: "muted small" });

  app.showReader = function (r) {
    stopMicCheck();
    idleWarm();
    screen = "reader"; S.reader = r;
    document.body.dataset.age = (r.age || 7) <= 7 ? "young" : "older";
    /* The row of subjects at the top. Reading is this page; the others have their own (subjects.js),
       each with its own look. Reading keeps the backdrop that changes with the day. */
    const SUBJ = RR.subjects, curSub = SUBJ ? SUBJ.current(r, S.settings) : "reading";
    if (curSub === "reading" || !app.setTheme(curSub)) app.setScene(C.scenes[r.sessionCount % C.scenes.length]);
    P.Coach.hide(); P.Coach.again(false);
    setBar([el("button", { class: "btn quiet", type: "button", text: "Switch reader", onclick: app.showHome })]);
    const subBar = SUBJ ? SUBJ.bar(r, function (id) { SUBJ.choose(r, id); app.showReader(r); }) : null;
    if (curSub !== "reading") {
      const days = E.streak(r);
      mount(el("div", { class: "wrap" }, [
        el("div", { class: "row" }, [el("span", { style: "font-size:3.4rem;line-height:1", text: r.avatar }), el("h1", { text: r.name + "'s trail" }), el("span", { class: "stars", text: "⭐ " + r.stars }),
          days >= 2 ? el("span", { class: "chip streak", text: "🔥 " + days + " days in a row" }) : null]),
        subBar,
      ].concat(SUBJ.home(r, curSub))));
      return;
    }
    /* Ages 3 and 4: getting ready to read (sub-small.js) in place of the letters-and-words trail. */
    if (SUBJ && SUBJ.small(r)) {
      const days = E.streak(r);
      mount(el("div", { class: "wrap" }, [
        el("div", { class: "row" }, [el("span", { style: "font-size:3.4rem;line-height:1", text: r.avatar }), el("h1", { text: r.name + "'s trail" }), el("span", { class: "stars", text: "⭐ " + r.stars }),
          days >= 2 ? el("span", { class: "chip streak", text: "🔥 " + days + " days in a row" }) : null]),
        subBar,
      ].concat(SUBJ.home(r, "pre").slice(0, 1), [SUBJ.sm.nameCard(r), rewardsCard(r)], SUBJ.home(r, "pre").slice(1))));
      return;
    }
    const lvl = C.levels[r.level], mins = E.minutes(r), tricky = Object.keys(r.words).length, t = E.trailOf(r.level);
    const actions = el("div", { class: "row" });
    const needsEval = E.needsEval(r);
    if (needsEval) {
      actions.appendChild(el("button", { class: "btn big", type: "button", text: "Start with a quick check", "data-primary": true, onclick: function () { L.evaluate(r); } }));
      actions.appendChild(el("span", { class: "muted", text: "About " + ((r.age || 7) <= 6 ? "four" : "two") + " minutes. Pip finds out what " + r.name + " already knows and builds the plan from it." }));
      actions.appendChild(el("button", { class: "ghost", type: "button", text: "Grown-up: skip the check", onclick: function () { app.gate(function () { r.placed = true; r.eval = { at: Date.now(), skipped: true }; P.saveReader(r); app.showReader(r); }); } }));
    } else if (L.canResume(r)) {
      actions.appendChild(el("button", { class: "btn big", type: "button", text: "Pick up where you left off", "data-primary": true, onclick: function () { L.start(r, { resume: true }); } }));
      actions.appendChild(el("button", { class: "btn quiet", type: "button", text: "Start a new session", onclick: function () { L.start(r, {}); } }));
    } else {
      actions.appendChild(el("button", { class: "btn big", type: "button", text: "Start today's reading", "data-primary": true, onclick: function () { L.start(r, {}); } }));
      actions.appendChild(el("span", { class: "muted", text: "About " + mins + " minutes" }));
    }
    const memory = [], focus = r.placed ? E.focus(r) : null;
    if (r.last && r.last.title) memory.push("Last time: " + r.last.title + ".");
    if (focus) memory.push("Next lesson: " + (focus.type === "pattern" ? E.patternName[focus.pattern] : focus.type === "pause" ? "stopping at periods" : focus.type === "comp" ? E.compName[focus.kind] : "smooth reading") + ".");
    if (tricky) memory.push(tricky + " tricky word" + (tricky > 1 ? "s" : "") + " on the practice list.");
    if (r.fixed) memory.push(r.fixed + " tricky word" + (r.fixed > 1 ? "s" : "") + " mastered.");
    if (r.next && r.next.level === r.level && r.next.title) memory.push("A new story is waiting: " + r.next.title + ".");
    const streak = E.streak(r);
    /* Free read: the reader picks who, where and what kind; Pip makes the story on this device,
       using only words the reader has been taught. It opens once every letter has been taught. */
    const free = r.placed && !E.needsEval(r) && RR.maker && RR.maker.can(r) ? el("section", { class: "card freeread" }, [
      el("div", { class: "pic", text: "✏️" }),
      el("div", { style: "flex:1;min-width:220px" }, [el("h3", { text: "Make a story" }), el("p", { text: "Pick who the story is about, where it happens, and what kind of story it is. Pip makes it with words you know, then you read it." })]),
      el("button", { class: "btn green", type: "button", text: "Make my own story", onclick: function () { L.freeRead(r); } }),
    ]) : null;
    mount(el("div", { class: "wrap" }, [
      el("div", { class: "row" }, [el("span", { style: "font-size:3.4rem;line-height:1", text: r.avatar }), el("h1", { text: r.name + "'s trail" }), el("span", { class: "stars", text: "⭐ " + r.stars }),
        streak >= 2 ? el("span", { class: "chip streak", text: "🔥 " + streak + " days in a row" }) : null]),
      subBar,
      el("section", { class: "card", style: "display:grid;gap:14px" }, [
        el("div", {}, [el("p", { class: "muted", text: t.name }), el("h2", { text: lvl.name }), el("p", { text: lvl.sub })]),
        memory.length ? el("p", { text: memory.join(" ") }) : null,
        actions,
      ]),
      SUBJ && SUBJ.sm && (r.age || 7) <= 6 && !needsEval ? SUBJ.sm.nameCard(r) : null,
      rewardsCard(r),
      shelfCard(r),
      trail(r),
      free,
      r.placed && !needsEval ? L.planCard(r) : null,
      r.placed && !needsEval ? proficiencyCard(r) : null,
    ]));
    /* Make Pip's first words now, so the session starts talking the moment Start is pressed. */
    if (L.warm) L.warm(r);
  };

  /* ---------- Add or edit a reader ---------- */
  app.showReaderForm = function (existing) {
    screen = "form";
    setBar([]);
    const st = { avatar: existing ? existing.avatar : C.avatars[S.readers.length % C.avatars.length], interests: existing ? existing.interests.slice() : [], touched: false };
    const name = el("input", { type: "text", id: "f-name", maxlength: "20", autocomplete: "off", value: existing ? existing.name : "", placeholder: "First name" });
    const age = el("select", { id: "f-age" }, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(function (a) { return option(a, a === 14 ? "14 or older" : String(a), (existing ? existing.age : 6) === a); }));
    const faces = el("div", { class: "picks", role: "group", "aria-label": "Picture" }, C.avatars.map(function (a) {
      const b = el("button", { class: "pick face", type: "button", text: a, "aria-pressed": String(a === st.avatar) });
      b.addEventListener("click", function () { st.avatar = a; Array.prototype.forEach.call(faces.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
      return b;
    }));
    const likes = el("div", { class: "picks", role: "group", "aria-label": "Interests" }, C.interests.map(function (t) {
      const b = el("button", { class: "pick", type: "button", text: t, "aria-pressed": String(st.interests.indexOf(t) >= 0) });
      b.addEventListener("click", function () {
        const k = st.interests.indexOf(t);
        if (k >= 0) st.interests.splice(k, 1); else st.interests.push(t);
        b.setAttribute("aria-pressed", String(k < 0));
      });
      return b;
    }));
    const level = el("select", { id: "f-level" }, C.levels.map(function (_, i) { return option(i, levelLabel(i), i === 1); }));
    const radios = {};
    function radio(value, title, sub) {
      radios[value] = el("input", { type: "radio", name: "start", id: "f-start-" + value, value: value });
      radios[value].addEventListener("change", function () { st.touched = true; level.hidden = !radios.pick.checked; });
      return el("label", { class: "radio", for: "f-start-" + value }, [radios[value], el("span", {}, [el("strong", { text: title }), el("br"), el("span", { class: "muted small", text: sub })])]);
    }
    const startBox = el("div", { class: "field" }, [
      el("span", { class: "label", text: "Where should the trail start?" }),
      radio("check", "Evaluate first, then build the plan", "Recommended for every age. Letters, sound skills and word reading: about four minutes for a young child, two for an older one."),
      radio("begin", "Start at the beginning", "Sounds and letters. Best for a child who is not reading yet."),
      radio("pick", "I will choose", "Pick a stop yourself. You can change it later."),
      level,
    ]);
    level.hidden = true;
    function defaults() { if (st.touched) return; radios.check.checked = true; }
    age.addEventListener("change", defaults);
    defaults();
    const err = el("p", { style: "color:var(--bad)", role: "alert" });
    function save() {
      const nm = name.value.trim();
      if (!nm) { err.textContent = "Type a first name to continue."; name.focus(); return; }
      const a = parseInt(age.value, 10);
      if (existing) {
        if (existing.age !== a) existing.ageAt = Date.now();
        existing.name = nm; existing.age = a; existing.avatar = st.avatar; existing.interests = st.interests;
        P.saveReader(existing);
        app.showGrown();
        return;
      }
      const r = E.newReader({ name: nm, age: a, avatar: st.avatar, interests: st.interests });
      if (radios.pick.checked) { r.level = parseInt(level.value, 10); r.placed = true; r.eval = { at: Date.now(), skipped: true }; }
      else if (radios.begin.checked) { r.level = a <= 4 ? 0 : 1; r.placed = true; r.eval = { at: Date.now(), skipped: true }; }
      else { r.level = 1; r.placed = false; }
      P.addReader(r);
      app.showReader(r);
    }
    mount(el("div", { class: "wrap", style: "max-width:680px" }, [
      el("section", { class: "card form" }, [
        el("h1", { text: existing ? "Edit reader" : "Add a reader" }),
        el("div", { class: "field" }, [el("label", { for: "f-name", text: "First name" }), name]),
        el("div", { class: "field" }, [el("label", { for: "f-age", text: "Age" }), age, el("span", { class: "muted small", text: "Age sets how long a session lasts and how the app talks. Reading level is set separately." })]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "Picture" }), faces]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "Likes (used to pick story topics)" }), likes]),
        existing ? null : startBox,
        err,
        el("div", { class: "row" }, [
          el("button", { class: "btn", type: "button", text: existing ? "Save" : "Add reader", onclick: save }),
          el("button", { class: "ghost", type: "button", text: "Cancel", onclick: existing ? app.showGrown : app.showHome }),
        ]),
      ]),
    ]));
    name.focus();
  };

  /* ---------- Grown-ups ---------- */
  /* The grown-up check is a PIN. The first time Grown-ups is opened, the grown-up picks one; after
     that only the PIN is asked. A forgotten PIN is replaced after a hard sum no young child can do.
     A pass lasts a minute and a half, so a grown-up is not asked twice in a row. */
  function pinField(id, label) {
    const input = el("input", { type: "password", id: id, inputmode: "numeric", pattern: "[0-9]*", autocomplete: "off", maxlength: "8", class: "pinbox" });
    return { input: input, node: el("div", { class: "field" }, [el("label", { for: id, text: label }), input]) };
  }
  /* Pick a new PIN: typed twice. then() runs once it is saved. */
  function setPin(title, lead, then) {
    const a = pinField("pin-new", "New PIN (4 to 8 numbers)"), b = pinField("pin-again", "Type it again");
    const err = el("p", { style: "color:var(--bad)", role: "alert" });
    function save() {
      const v = a.input.value.trim();
      if (!/^\d{4,8}$/.test(v)) { err.textContent = "Use 4 to 8 numbers."; a.input.focus(); return; }
      if (b.input.value.trim() !== v) { err.textContent = "The two PINs are not the same. Type it again."; b.input.value = ""; b.input.focus(); return; }
      S.settings.pin = v; P.saveSettings(); gateAt = Date.now(); app.closeModal(); then();
    }
    a.input.addEventListener("keydown", function (e) { if (e.key === "Enter") b.input.focus(); });
    b.input.addEventListener("keydown", function (e) { if (e.key === "Enter") save(); });
    app.modal([el("h2", { text: title }), el("p", { text: lead }), a.node, b.node, err,
      el("div", { class: "row" }, [el("button", { class: "btn", type: "button", text: "Save PIN", onclick: save }), el("button", { class: "ghost", type: "button", text: "Cancel", onclick: app.closeModal })])]);
    a.input.focus();
  }
  /* Forgot the PIN: a two-digit times two-digit sum, then a new PIN. */
  function forgotPin(then) {
    const x = 13 + Math.floor(Math.random() * 25), y = 13 + Math.floor(Math.random() * 25);
    const input = el("input", { type: "number", id: "gate-hard", inputmode: "numeric", autocomplete: "off" });
    const err = el("p", { style: "color:var(--bad)", role: "alert" });
    function go() {
      if (parseInt(input.value, 10) === x * y) { app.closeModal(); setPin("Pick a new PIN", "Pick a PIN you will remember. Your child should not see it.", then); }
      else { err.textContent = "That is not it. Try again."; input.value = ""; input.focus(); }
    }
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    app.modal([el("h2", { text: "Forgot the PIN?" }), el("label", { for: "gate-hard", text: "To pick a new PIN, answer this: what is " + x + " × " + y + "?" }), input, err,
      el("div", { class: "row" }, [el("button", { class: "btn", type: "button", text: "Next", onclick: go }), el("button", { class: "ghost", type: "button", text: "Cancel", onclick: app.closeModal })])]);
    input.focus();
  }
  app.setPin = setPin;
  app.gate = function (then) {
    if (Date.now() - gateAt < 90000) { gateAt = Date.now(); return then(); }
    const pin = S.settings.pin || "";
    if (!pin) return setPin("Set a grown-up PIN", "Pick a PIN for the grown-up pages. You only do this once. After this, Grown-ups asks for the PIN.", then);
    const f = pinField("gate-answer", "Enter the grown-up PIN");
    const err = el("p", { style: "color:var(--bad)", role: "alert" });
    function go() {
      if (f.input.value === pin) { gateAt = Date.now(); app.closeModal(); then(); }
      else { err.textContent = "That is not it. Try again."; f.input.value = ""; f.input.focus(); }
    }
    f.input.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    /* Open as soon as the right PIN is typed, without pressing Open. */
    f.input.addEventListener("input", function () { if (f.input.value === pin) go(); });
    app.modal([el("h2", { text: "Grown-ups only" }), f.node, err,
      el("div", { class: "row" }, [el("button", { class: "btn", type: "button", text: "Open", onclick: go }), el("button", { class: "ghost", type: "button", text: "Cancel", onclick: app.closeModal }),
        el("button", { class: "ghost", type: "button", text: "Forgot the PIN?", onclick: function () { forgotPin(then); } })]),
    ]);
    f.input.focus();
  };
  function pct(x) { return x == null ? "–" : x + "%"; }
  function readerCard(r) {
    const lvl = C.levels[r.level];
    const levelSel = el("select", { id: "g-level-" + r.id }, C.levels.map(function (_, i) { return option(i, levelLabel(i), i === r.level); }));
    levelSel.addEventListener("change", function () { E.setLevel(r, parseInt(levelSel.value, 10)); r.placed = true; if (!r.eval) r.eval = { at: Date.now(), skipped: true }; P.saveReader(r); app.showGrown(); });
    const auto = C.minutesForAge(r.age || 7);
    const minSel = el("select", { id: "g-min-" + r.id }, [option("", "Automatic for age " + r.age + " (" + auto + " min)", !r.minutes)].concat([5, 8, 10, 12, 15, 20, 25, 30].map(function (m) { return option(m, m + " minutes", r.minutes === m); })));
    minSel.addEventListener("change", function () { r.minutes = minSel.value ? parseInt(minSel.value, 10) : null; P.saveReader(r); });
    const sp = r.speed || 0;
    const rateSel = el("select", { id: "g-rate-" + r.id }, [option("-2", "Slowest", sp === -2), option("-1", "Slower", sp === -1), option("0", "Usual for age " + r.age, sp === 0), option("1", "Faster", sp === 1), option("2", "Fastest", sp === 2)]);
    rateSel.addEventListener("change", function () {
      r.speed = parseInt(rateSel.value, 10) || 0; r.rate = null; P.saveReader(r);
      const was = S.reader; S.reader = r;
      Voice.say("This is how fast I will talk to " + r.name + ". I stop after each sentence. Then I go on.").then(function () { if (S.reader === r && screen === "grown") S.reader = was; });
    });
    const micBox = el("input", { type: "checkbox", id: "g-mic-" + r.id, checked: !r.noMic });
    micBox.addEventListener("change", function () { r.noMic = !micBox.checked; P.saveReader(r); });
    /* How Pip treats what this reader says (E.earMode). */
    const ear = r.ear || {}, earNow = E.earMode(r), wee = (r.age || 7) <= 4;
    const earAuto = "Let Pip decide (now: " + (earNow === "try" ? "cheers every try" : "marks words right or wrong") + ")";
    const earSel = el("select", { id: "g-ear-" + r.id }, wee ? [option("", "Cheers every try (always, at 4 and under)", true)]
      : [option("", earAuto, !ear.mode), option("try", "Cheer every try; check by tapping", ear.mode === "try"), option("judge", "Mark spoken words right or wrong", ear.mode === "judge")]);
    earSel.disabled = wee;
    earSel.addEventListener("change", function () { r.ear = r.ear || {}; if (earSel.value) r.ear.mode = earSel.value; else delete r.ear.mode; P.saveReader(r); app.showGrown(app.grownTab); });
    const earNote = ear.n >= 4 ? "When Pip said a word and " + r.name + " said it back, Pip's listening made it out " + Math.round(100 * ear.ok / ear.n) + "% of the time." : "";
    /* What Pip's listening made of the last things this reader said: words and numbers only, no sound. */
    const hearLog = (r.hear || []).slice(-24).reverse();
    const hearRows = hearLog.map(function (h) {
      const kind = h.m === "r" ? "reading" : h.m === "t" ? "a try" : h.m === "s" ? "sounding out" : "a word";
      const verdict = h.m === "r" ? (h.w ? h.w + " words made out" : "") : h.ok === 1 ? "✓ matched" : h.ok === 0 ? "✗ not matched" : "";
      return el("tr", {}, [el("td", { text: h.t ? new Date(h.t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "" }), el("td", { text: kind }), el("td", { text: h.m === "r" ? "(the text)" : h.w || "" }), el("td", { text: h.h || (h.y || "") }), el("td", { text: verdict }),
        el("td", { text: h.d != null ? (h.d / 1000).toFixed(1) + " s" : "" }), el("td", { text: h.x != null ? (h.x / 1000).toFixed(1) + " s" : "" })]);
    });
    const rows = r.sessions.slice(0, 8).map(function (s) {
      return el("tr", { class: s.valid === false ? "void" : "" }, [el("td", { text: day(s.d) + (s.valid === false ? " *" : "") }), el("td", { text: String(s.min) }), el("td", { text: String(s.lvl + 1) }), el("td", { text: pct(s.w) }), el("td", { text: s.r == null && s.pc ? "not marked" : pct(s.r) }), el("td", { text: s.tp == null ? "–" : s.tp + "%" }), el("td", { text: s.wcpm == null ? "–" : String(s.wcpm) }), el("td", { text: pct(s.q) }), el("td", { text: s.hr == null ? "–" : s.hr + "%" }), el("td", { text: s.missed && s.missed.length ? s.missed.join(", ") : "–" })]);
    });
    const words = Object.keys(r.words).sort(function (a, b) { return r.words[b].miss - r.words[a].miss; }).slice(0, 30);
    const pats = Object.keys(r.patterns).filter(function (p) { return r.patterns[p][0] >= 4; }).sort(function (a, b) { return E.patternUnit[a] - E.patternUnit[b]; });
    return el("section", { class: "card" }, [
      el("div", { class: "row" }, [el("span", { style: "font-size:2.4rem;line-height:1", text: r.avatar }), el("h2", { text: r.name }), el("span", { class: "muted", text: "Age " + r.age + " · Stop " + (r.level + 1) + " of " + C.levels.length + ": " + lvl.name + " (" + lvl.band + ")" })]),
      el("ul", { class: "plain" }, E.insights(r).map(function (t) { return el("li", { text: t }); })),
      lvl.kind === "grade" && E.stories(r).list.length ? el("div", {}, [el("h3", { text: "The last stories: " + Math.min(r.unit.passes || 0, E.bar.gradePasses) + " of " + E.bar.gradePasses + " strong readings" }),
        el("p", { class: "muted small", text: "Only a story that meets all three marks counts. The marks are not averaged." }), storyTable(r)]) : null,
      L.planCard(r),
      el("div", { class: "grid2" }, [
        el("div", { class: "field" }, [el("label", { for: "g-level-" + r.id, text: "Stop on the trail" }), levelSel]),
        RR.subjects && RR.subjects.sm ? el("div", { class: "field" }, [el("label", { for: "g-small-" + r.id, text: "Kind of lessons" }), smallSel(r)]) : null,
        el("div", { class: "field" }, [el("label", { for: "g-min-" + r.id, text: "Session length" }), minSel]),
        el("div", { class: "field" }, [el("label", { for: "g-rate-" + r.id, text: "Voice speed" }), rateSel]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "Listening" }), el("label", { class: "radio", for: "g-mic-" + r.id }, [micBox, el("span", { text: "Use the microphone for this reader" })])]),
        el("div", { class: "field" }, [el("label", { for: "g-ear-" + r.id, text: "What Pip does with spoken words" }), earSel, earNote ? el("span", { class: "muted small", text: earNote }) : null]),
      ]),
      el("p", { class: "muted small", text: "Pip's listening learned from grown-ups' voices. With a young child it often cannot tell which word was said, so marking words wrong would only teach the child that Pip does not listen. In \"cheer every try\" Pip answers every spoken try warmly, says the word back, and checks what the child knows by having them tap the right letter or word. Pip switches by itself when it finds it can, or cannot, make out a child's words." }),
      rows.length ? el("div", { class: "tablebox" }, [el("table", {}, [
        el("thead", {}, [el("tr", {}, ["Date", "Minutes", "Stop", "Word cards", "Read aloud", "Taps", "Pace (wcpm)", "Questions", "Pip heard", "Missed words"].map(function (h) { return el("th", { text: h, scope: "col" }); }))]),
        el("tbody", {}, rows),
      ]), r.sessions.slice(0, 8).some(function (x) { return x.valid === false; }) ? el("p", { class: "muted small", text: "* The story was not read through, so this session does not count toward finishing the trail." }) : null,
        el("p", { class: "muted small", text: "Taps: letters and words found by tapping when Pip says them. Pip heard: how much of a reading done at the reader's own pace Pip's listening made out, of the part it got to. A low number is the listening, not the reader. \"Not marked\" means it made out too little to mark the words; pace and questions carried that session." })]) : null,
      hearRows.length ? el("details", { class: "hearlog" }, [el("summary", { text: "What Pip heard (the last " + hearRows.length + " things " + r.name + " said)" }),
        el("p", { class: "muted small", text: "No sound is kept: only the word Pip was waiting for, the sounds its listening thought it heard, how long the voice lasted, and how long the listening took." }),
        el("div", { class: "tablebox" }, [el("table", {}, [el("thead", {}, [el("tr", {}, ["When", "What", "Waiting for", "Heard (sounds)", "Result", "Voice", "Took"].map(function (h) { return el("th", { text: h, scope: "col" }); }))]), el("tbody", {}, hearRows)])])]) : null,
      words.length ? el("div", {}, [el("h3", { text: "Practice list" }), el("div", { class: "status", style: "margin-top:8px" }, words.map(function (w) { return el("span", { class: "chip miss", text: w, title: "Missed " + r.words[w].miss + " time(s)" }); }))]) : null,
      pats.length ? el("div", {}, [el("h3", { text: "Accuracy by spelling pattern" }), el("div", { class: "bars", style: "margin-top:8px" }, pats.map(function (p) {
        const s = r.patterns[p], v = Math.round(100 * s[1] / s[0]);
        return el("div", { class: "bar" }, [el("span", { text: E.patternName[p] }), el("div", { class: "track" }, [el("div", { class: "fill" + (v < 85 ? " low" : v < 95 ? " mid" : ""), style: "width:" + v + "%" })]), el("span", { text: v + "%" })]);
      }))]) : null,
      el("div", { class: "row" }, [
        el("button", { class: "btn quiet", type: "button", text: "Edit name, age, interests", onclick: function () { app.showReaderForm(r); } }),
        el("button", { class: "btn quiet", type: "button", text: "Run the evaluation again", onclick: function () { r.eval = null; r.placed = false; P.saveReader(r); app.showReader(r); } }),
        el("button", { class: "ghost", type: "button", text: "Remove reader", onclick: function () {
          app.modal([el("h2", { text: "Remove " + r.name + "?" }), el("p", { text: "This deletes " + r.name + "'s progress. It cannot be undone." }),
            el("div", { class: "row" }, [el("button", { class: "btn quiet", type: "button", text: "Keep", onclick: app.closeModal }), el("button", { class: "btn", type: "button", text: "Remove", onclick: function () { P.removeReader(r); app.closeModal(); app.showGrown(); } })])]);
        } }),
      ]),
    ]);
  }
  function checksCard() {
    let status = statusRow();
    const refresh = function () { const fresh = statusRow(); status.replaceWith(fresh); status = fresh; };

    /* 1. The two models */
    const redo = el("button", { class: "btn quiet small", type: "button", text: S.settings.setup ? "Load again" : "Download now" });
    redo.addEventListener("click", function () { P.downloadModels(true); });

    /* 2. Microphone: say a sentence and see each word as it was judged */
    const heard = el("div", { class: "heardrow" }, [el("span", { class: "muted small", text: "Press the button, then read: the cat sat on the mat." })]);
    const micBtn = el("button", { class: "btn quiet", type: "button", text: "Test the microphone" });
    micBtn.addEventListener("click", async function () {
      if (S.models.ears !== "ready") { heard.textContent = "Set up the listening first (step 1)."; return; }
      micBtn.disabled = true; heard.textContent = "Starting.";
      const words = ["the", "cat", "sat", "on", "the", "mat"];
      Mic.expect(words, "read");
      const draw = function () {
        heard.textContent = "";
        const got = Mic.log.slice(-12).filter(function (x) { return x.info; });
        if (!got.length) { heard.appendChild(el("span", { class: "muted small", text: "Listening… read: the cat sat on the mat." })); return; }
        got.forEach(function (x) { heard.appendChild(el("span", { class: "chip " + (x.info.ok ? "on" : "off"), title: "heard " + x.info.heard, text: x.info.ok ? x.info.word : x.info.word + " → " + x.info.heard })); });
      };
      const off = Mic.on(draw);
      const ok = await Mic.start();
      if (!ok) { off(); micBtn.disabled = false; heard.textContent = Mic.lastError === "not_granted" ? "The microphone was not allowed. Click the icon at the left of the address bar, allow the microphone, then reload." : "The microphone did not start (" + Mic.lastError + ")."; return; }
      draw();
      setTimeout(async function () { await Mic.stop(); off(); micBtn.disabled = false; draw(); }, 9000);
    });

    /* 3. Listening self-test: Pip says right and wrong versions of hard words; the listening must
       accept the right ones and catch the wrong ones. */
    const testOut = el("div");
    const testBtn = el("button", { class: "btn quiet", type: "button", text: "Run the listening self-test" });
    const last = S.settings.selfTest;
    const testNote = el("span", { class: "muted small", text: last ? "Last run " + day(last.at) + ": " + last.passed + " of " + last.of + " correct." : "Takes about a minute. Pip talks; you do not need to." });
    testBtn.addEventListener("click", async function () {
      testBtn.disabled = true; testOut.textContent = ""; testNote.textContent = "Getting the voice and listening ready…";
      const table = el("table", { class: "results" }, [el("tr", {}, ["Word", "Pip said", "Should be", "Marked", "Heard as", ""].map(function (h) { return el("th", { text: h }); }))]);
      testOut.appendChild(table);
      const res = await P.selfTest(function (row, n, of) {
        testNote.textContent = "Testing " + n + " of " + of + "…";
        table.appendChild(el("tr", { class: row.pass ? "pass" : "fail" }, [row.word, row.expect ? "right" : "wrong", row.expect ? "accepted" : "caught", row.ok ? "accepted" : "caught", row.heard || "–", row.pass ? "✓" : "✗"].map(function (t) { return el("td", { text: t }); })));
      });
      testBtn.disabled = false;
      testNote.textContent = res.error ? res.error : res.passed + " of " + res.of + " correct" + (res.rtf ? ". Listening speed: " + (Math.round(1 / res.rtf * 10) / 10) + "× real time" + (res.threads > 1 ? " on " + res.threads + " threads" : "") : "") + "." + (res.earsModel ? " In use: the listening taught on " + (res.earsModel === "kid" ? "children's voices" : "grown-ups' voices (the children's one did not load on this computer)") + ", on the " + (res.earsDevice === "webgpu" ? "graphics chip" : "processor") + "." : "");
    });

    /* 4. How strict the listening is */
    const strictSel = el("select", { id: "g-strict" }, [option("gentle", "Gentle: only clear mistakes", S.settings.strict === "gentle"), option("standard", "Standard (recommended)", S.settings.strict === "standard" || !S.settings.strict), option("strict", "Strict: every sound must be right", S.settings.strict === "strict")]);
    strictSel.addEventListener("change", function () { S.settings.strict = strictSel.value; P.saveSettings(); });
    const youngBox = el("input", { type: "checkbox", id: "g-young", checked: S.settings.young !== false });
    youngBox.addEventListener("change", function () { S.settings.young = youngBox.checked; P.saveSettings(); });

    /* 5. The voice */
    const voiceNote = el("span", { class: "muted small" });
    function testVoice() {
      voiceNote.textContent = Voice.ready() ? "Playing." : "Loading the voice first…";
      Voice.say("Hi! I am Pip. I will be your reading guide. Let's read the word cat. C, a, t. Cat.").then(function () {
        if (!Voice.ready()) { voiceNote.textContent = "That was the browser's own voice. Pip's voice is not set up yet."; return; }
        /* How quickly this computer makes Pip's speech: slower than it is spoken means waits before Pip talks. */
        const x = Voice.rtf ? Math.round(10 / Voice.rtf) / 10 : 0, on = S.models.device === "webgpu" ? "graphics chip" : "processor";
        voiceNote.textContent = "If you heard Pip, the voice works." + (x ? " This computer makes Pip's speech " + x + " times faster than it is spoken (" + on + ")." + (x < 1.3 ? " That is slow, so Pip may wait before talking. Closing other tabs and apps helps." : "") : "");
      });
    }
    const gapBox = el("input", { type: "checkbox", id: "g-gaps", checked: S.settings.gaps !== false });
    gapBox.addEventListener("change", function () { S.settings.gaps = gapBox.checked; P.saveSettings(); });
    const fixWord = el("input", { type: "text", id: "g-fixw", placeholder: "the word, as written", autocomplete: "off" });
    const fixSay = el("input", { type: "text", id: "g-fixs", placeholder: "spell it the way it should sound", autocomplete: "off" });
    const fixList = el("div", { class: "status" }), fixNote = el("span", { class: "muted small" });
    function drawFixes() {
      fixList.textContent = "";
      const mine = S.settings.sayAs || {};
      Object.keys(mine).forEach(function (w) {
        fixList.appendChild(el("button", { class: "chip", type: "button", title: "Remove this fix", text: w + " → " + mine[w] + "  ×", onclick: function () { delete S.settings.sayAs[w]; P.saveSettings(); drawFixes(); } }));
      });
    }
    function tryFix(save) {
      const w = fixWord.value.trim().toLowerCase().replace(/[^a-z']/g, ""), to = fixSay.value.trim().toLowerCase().replace(/[^a-z' -]/g, "");
      if (!w) { fixNote.textContent = "Type the word first."; return; }
      if (save && !to) { fixNote.textContent = "Type how it should sound, then press Hear it to check."; return; }
      if (save) { S.settings.sayAs = S.settings.sayAs || {}; S.settings.sayAs[w] = to; P.saveSettings(); drawFixes(); fixNote.textContent = "Saved. The screen still shows \"" + w + "\"; only the voice changes."; fixWord.value = ""; fixSay.value = ""; return; }
      const was = (S.settings.sayAs || {})[w];
      S.settings.sayAs = S.settings.sayAs || {};
      if (to) S.settings.sayAs[w] = to; else delete S.settings.sayAs[w];
      fixNote.textContent = to ? "Playing it your way." : "Playing it the way the voice says it now.";
      Voice.say("The fox said " + w + " to the bird. " + w.charAt(0).toUpperCase() + w.slice(1) + ".").then(function () { if (was) S.settings.sayAs[w] = was; else delete S.settings.sayAs[w]; });
    }
    drawFixes();

    /* Grown-up PIN: change it here. */
    const pinNote = el("span", { class: "muted small", text: S.settings.pin ? "Grown-ups asks for this PIN." : "You will pick a PIN the next time Grown-ups opens." });
    const pinChange = el("button", { class: "btn quiet small", type: "button", text: S.settings.pin ? "Change the PIN" : "Set a PIN", onclick: function () {
      setPin(S.settings.pin ? "Change the PIN" : "Set a grown-up PIN", "Pick a PIN you will remember. Your child should not see it.", function () { pinNote.textContent = "Saved. Grown-ups asks for this PIN."; pinChange.textContent = "Change the PIN"; });
    } });

    /* 7. Backup */
    const backBtn = el("button", { class: "btn quiet small", type: "button", text: "Download a backup" });
    const backNote = el("span", { class: "muted small", text: S.settings.backupAt ? "Last backup: " + day(S.settings.backupAt) + "." : "No backup yet." });
    backBtn.addEventListener("click", function () { downloadBackup(); backNote.textContent = "Last backup: today."; });
    const restoreIn = el("input", { type: "file", id: "g-restore", accept: ".json,application/json" });
    const restoreNote = el("span", { class: "muted small" });
    restoreIn.addEventListener("change", function () {
      const f = restoreIn.files && restoreIn.files[0];
      if (!f) return;
      f.text().then(function (t) {
        try { const n = P.restore(t); restoreNote.textContent = "Restored: " + n.added + " added, " + n.updated + " updated."; setTimeout(app.showGrown, 900); }
        catch (e) { restoreNote.textContent = e.message || "That file could not be read."; }
      });
    });

    return el("section", { class: "card" }, [
      el("h2", { text: "Setup and settings" }),
      el("p", { class: "muted small", text: "Story Trail version " + (P.version || "?") + ". To get the newest version, reload this page." }),
      status,
      el("div", { class: "grid2" }, [
        el("div", { class: "field" }, [el("span", { class: "label", text: "1. Pip's voice and the listening" }), modelBars(), el("div", { class: "row" }, [redo]),
          el("span", { class: "muted small", text: "Both run on this computer. A child's voice is never sent anywhere." })]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "2. Microphone" }), micBtn, heard]),
        el("div", { class: "field wide" }, [el("span", { class: "label", text: "3. Listening self-test" }), el("div", { class: "row" }, [testBtn, testNote]), testOut]),
        el("div", { class: "field" }, [el("label", { class: "label", for: "g-strict", text: "4. How strict the listening is" }), strictSel,
          el("label", { class: "radio", for: "g-young" }, [youngBox, el("span", { text: "Allow young-child speech (w for r, f for th) for readers 7 and under" })]),
          el("span", { class: "muted small", text: "Standard catches made-up words like shaddy for shady, while accepting normal accents." })]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "5. Pip's voice" }), el("div", { class: "row" }, [el("button", { class: "btn quiet small", type: "button", text: "Hear Pip", onclick: testVoice })]), voiceNote,
          el("label", { class: "radio", for: "g-gaps" }, [gapBox, el("span", { text: "Stop after each sentence (young readers)" })]),
          el("span", { class: "muted small", text: "Speed is set for each reader in their card above." })]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "Fix a word Pip says wrong" }), fixWord, fixSay,
          el("div", { class: "row" }, [el("button", { class: "btn quiet small", type: "button", text: "Hear it", onclick: function () { tryFix(false); } }), el("button", { class: "btn quiet small", type: "button", text: "Save the fix", onclick: function () { tryFix(true); } })]),
          fixNote, fixList]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "6. Grown-up PIN" }), el("div", { class: "row" }, [pinChange]), pinNote]),
        el("div", { class: "field" }, [el("span", { class: "label", text: "7. Backup" }), backBtn, backNote, el("label", { class: "muted small", for: "g-restore", text: "Restore from a backup file" }), restoreIn, restoreNote,
          el("span", { class: "muted small", text: "Progress lives in this browser. Keep a backup, and use it to move readers to another computer. Clearing this browser's site data erases progress; a backup file brings it back." })]),
      ]),
    ]);
  }
  function link(href, text) { return el("a", { href: href, target: "_blank", rel: "noopener", text: text }); }
  /* ---------- Grown-ups: three tabs ---------- */
  function aboutCard() {
    const B = E.bar, pc = function (x) { return Math.round(x * 100) + "%"; };
    const sec = function (title, kids) { return el("section", { class: "card about" }, [el("h2", { text: title })].concat(kids)); };
    const ul = function (items) { return el("ul", { class: "plain" }, items.map(function (t) { return typeof t === "string" ? el("li", { text: t }) : t; })); };
    const item = function (title, body, src) { return el("li", {}, [el("strong", { text: title + " " }), body + " ", src]); };
    return el("div", { class: "aboutgrid" }, [
      sec("What Story Trail is", [
        el("p", { text: "A reading tutor for one child at a time, from first letter sounds to eighth-grade passages. Pip teaches a skill, the child practices it out loud, and the listening hears which sounds and words went wrong. The next session is built from that." }),
        el("p", { text: "Everything runs on this computer. A child's voice is never recorded or sent anywhere." }),
      ]),
      sec("The trails", [
        el("p", { text: "Each grade is a trail, and each trail is a row of stops. A reader works at one stop until it is solid, then moves to the next." }),
        el("div", { class: "tablebox" }, [el("table", {}, [
          el("thead", {}, [el("tr", {}, ["Trail", "Stops", "What is learned"].map(function (h) { return el("th", { text: h, scope: "col" }); }))]),
          el("tbody", {}, C.trails.map(function (t) {
            const names = [];
            for (let i = t.from; i <= t.to; i++) names.push(C.levels[i].name);
            return el("tr", {}, [el("td", { text: t.name }), el("td", { text: String(t.to - t.from + 1) }), el("td", { text: names.join(", ") })]);
          })),
        ])]),
      ]),
      sec("What happens in a session", [
        el("p", { text: "Every lesson has the same five parts, shown at the top of the screen: 🎵 Warm up, 💡 Learn, 🧩 Practice, 📖 Read, 🎉 Celebrate. The same routine every day lets a child put their effort into learning instead of figuring out what comes next." }),
        ul([
          "First time: a short evaluation (letters, sound games, then words) places the reader and builds their plan. It can be run again from the Readers tab.",
          "Pre-K: the alphabet song, a sound game (putting words together, clapping beats, rhymes, first sounds), a new Letter Friend (a letter drawn as a picture of its sound, like s as a snake), writing that letter by hand, a letter game, and story time read by Pip.",
          "Kindergarten to Grade 2: new letters as Letter Friends and writing them, a reading rule when one is due, new words sounded out with letter tiles (Pip shows, then the reader tries), heart words, word building, a word chain (sat, sit, pit, pin), then a little book read out loud. Every book goes on the reader's bookshelf to read again, read to you, or print.",
          "Grade 3 and up: word parts, words from the passage, a passage read out loud, questions, and sometimes a retell or a second read for smoothness.",
          "After reading out loud, missed words are fixed on the spot and come back in later sessions until they stick.",
          "Sessions are short on purpose: about 5 minutes at age three, 8 at five, 15 at nine. Each day's plan is built to fit that time: what must happen today comes first (new letters, word reading, the book), then the lesson that is due, then a game or two that take turns from day to day. You can change the length for each reader.",
          "Every letter is taught as a Letter Friend at its stop, even when the first check showed your child could pick it out: knowing a letter's name is not the same as knowing its sound.",
          "A reader's age moves up by itself, one year for each year since you set it.",
        ]),
      ]),
      sec("How a reader moves forward", [
        ul([
          "Pre-K: moves to the Kindergarten trail once six letters are known.",
          "Kindergarten to Grade 2 stops: a session passes when reading out loud is at least " + pc(B.unitRead) + " right and word reading is at least " + pc(B.unitWords) + " right. " + B.unitPasses + " passes move the reader to the next stop (a near-perfect session counts twice), once all of the stop's letters have been taught.",
          "Readers 4 and under are not judged word by word (see the listening notes). At the letter stops they move on when every letter of the stop has been taught and they tap the right letter for its sound; past the letter stops they stay until they turn five or you move them.",
          "Grade 3 to 8 stops: a session passes at " + pc(B.gradeRead) + " accuracy, " + pc(B.gradeQuiz) + " of questions right, and a pace of at least " + pc(B.gradePace) + " of the usual pace for the grade and season. " + B.gradePasses + " passes move the reader up.",
          "Two low sessions in a row (under 75% at a phonics stop, under 88% at a grade stop) move the reader back one stop for more practice.",
          "A session counts only if the reading was really done. Stopping early still saves the practice, but not a pass or a sticker.",
          "A word Pip had to help with counts as not yet known, and comes back another day.",
          "You can set the stop by hand in the Readers tab at any time.",
        ]),
      ]),
      sec("How the plan changes for each reader", [
        ul([
          "A word marked wrong in a story gets a second chance: the reader reads it once more on its own. Read right, it was a slip (or the listening's mistake) and it counts as read. Only words missed twice go on the practice list.",
          "Words on the practice list come back the next session, then at wider gaps (1, 2, then 4 sessions later). Read right four times in a row, a word counts as fixed.",
          "Two or more different words missed with the same spelling pattern (say, magic e) bring a lesson on that rule next time.",
          "When the listening hears the same two sounds swapped again and again (short a for short e), the next session teaches those two sounds side by side.",
          "Endings left off, stops skipped at periods, slow pace, and kinds of questions missed each bring their own practice.",
          "The game plan on each reader's page, and in the Readers tab, shows what is being worked on now, what comes next, and what to watch.",
        ]),
      ]),
      sec("How the listening works", [
        ul([
          "It listens for sounds, not for dictionary words, so a made-up word like shaddy for shady is caught, and the review shows what was heard.",
          "Sounding out is welcome. Sounds said one at a time light the letter tiles and are never marked wrong; the word counts once it is said together.",
          "Beginners are never skipped ahead: the highlight stays on the word they are working on.",
          "Readers past the early stops are not marked down for little words like \"the\", \"of\" and \"it\" inside a story. Those run together in fluent speech, and no listening program hears them reliably.",
          "The listening was taught on children's voices: about 1,700 children, from age three up. It hears young readers far better than listening taught on grown-ups, and it still makes mistakes, most of them with children under five.",
          "It needs to hear the child, not the room: a quiet room, and the child close to the computer, help more than any setting.",
          "If a word is marked wrong that was read right, use \"Grown-up: change what was marked\" on the results screen, or choose Gentle in Settings.",
          "Pause stops the listening during a story. The listening also goes quiet while Pip is talking.",
        ]),
      ]),
      sec("Stars, stickers and prizes", [
        ul([
          "A star for each right answer and each word read right.",
          "Star prizes at " + C.prizes.slice(0, 6).map(function (p) { return p.at; }).join(", ") + " stars and beyond.",
          "One sticker for each finished lesson. The reader picks it from three, and stickers fill themed albums.",
          "Days in a row are counted, and there are badges for streaks, finished trails, fixed words and full albums.",
        ]),
      ]),
      sec("What you can change", [
        ul([
          "Readers tab: name, age and interests; the stop on the trail; session length; how fast Pip talks; whether the microphone is used; run the evaluation again; remove a reader.",
          "Settings tab: Pip's voice; stops after sentences; how strict the listening is; allowances for young children's speech; a fix for any word Pip says wrong; a grown-up PIN; backup and restore.",
        ]),
      ]),
      sec("What it is built on", [
        el("ul", { class: "plain" }, [
          item("Five strands, taught on purpose.", "Sound awareness, phonics, fluency, vocabulary and comprehension each get direct practice.", link("https://www.nichd.nih.gov/research/supported/nrp", "National Reading Panel")),
          item("Sounds and spellings in a fixed order,", "taught explicitly: shown first, done together, then tried alone.", link("https://ies.ed.gov/ncee/wwc/PracticeGuide/21", "IES foundational skills guide")),
          item("Heart words,", "learned by matching letters to sounds and marking the part that breaks the rules.", link("https://www.readingrockets.org/reading-101/reading-and-writing-basics/sight-words-and-orthographic-mapping", "Orthographic mapping")),
          item("Reading out loud with feedback,", "with pace compared to published norms.", link("https://www.readingrockets.org/article/fluency-norms-chart-2017-update", "Hasbrouck and Tindal fluency norms")),
          item("Older readers:", "long words, word parts and meaning.", link("https://ies.ed.gov/ncee/wwc/PracticeGuide/29", "IES grades 4 to 9 guide")),
          item("Short and often.", "Five-to-ten-minute tutoring bursts showed real gains for young children.", link("https://ed.stanford.edu/news/short-bursts-tutoring-improves-young-readers-skills-only-minutes-day-stanford-study-finds", "Stanford short-burst tutoring study")),
        ]),
        el("p", { class: "muted small" }, [
          "The listening model is ", link("https://huggingface.co/drivendata/pasketti-phonetic", "pasketti-phonetic by DrivenData"), ", made for children's speech and converted here to run in a browser. It is used under the ",
          link("https://github.com/atb209/story-trail/blob/7023576a784c148fe8bc748b16ae7a3f3922b2e1/models/pasketti-phonetic/LICENSE.md", "BigCode Open RAIL-M licence"), ", whose use restrictions apply to any copy of it. Pip's voice is ",
          link("https://huggingface.co/hexgrad/Kokoro-82M", "Kokoro"), ". Both run on this computer.",
        ]),
        el("p", { class: "muted small", text: "Letter sounds: a speech voice adds a vowel when it says a sound alone (\"suh\" for s), so Pip cuts each sound out of a word it says well and holds it the way a teacher would (\"sss\", \"mmm\"). Pip only uses a letter's sound where the word really has it: the y in \"my\" and the s in \"is\" are named instead. You can hear every sound, and record your own if you prefer, in Grown-ups, Letter sounds." }),
      ]),
    ]);
  }
  /* ---------- Grown-ups: progress ----------
     What each child knows, what comes next, and a few things to do together. Adult involvement is
     what makes reading software work: in one meta-analysis a phonics game alone did little, but
     with an adult involved the effect was solid (McTigue et al. 2020). */
  function homeTips(r) {
    const lvl = C.levels[r.level];
    if (lvl.kind === "pre") return [
      "Sing the alphabet song together and point to each letter as you sing it.",
      "Play \"I spy\" with first sounds: \"I spy something that starts with mmm\" (say the sound, not the letter's name).",
      "Point out letters on signs and boxes. Say the sound together, and draw the letter in the air.",
      "Read a picture book every day. Stop on a page and ask, \"What do you think happens next?\"",
    ];
    if (lvl.kind === "unit" && lvl.unit < 8) return [
      "Ask your child to read today's little book to you. It is on their page, under My bookshelf.",
      "Make words with fridge magnets or paper letters, then change one letter: sat, sit, pit, pin.",
      "Write a word together: say it slowly, and write one letter for each sound you hear.",
      "Praise the effort, not the child: \"You sounded out every letter!\" works better than \"You're so smart.\"",
    ];
    if (lvl.kind === "unit") return [
      "Read a favorite book three times this week. Rereading is one of the best ways to build smooth reading.",
      "When your child gets stuck on a word, point to the letters and ask, \"What sounds do you see?\" instead of guessing from the picture.",
      "Talk about new words: ask your child to use one in a sentence of their own.",
    ];
    return [
      "Ask your child to retell a chapter in their own words: who, what happened, and how it ended.",
      "Read the same short passage twice and notice together how much smoother the second time is.",
      "Talk about word parts in everyday words: un- (not), re- (again), -ful (full of), -less (without).",
    ];
  }
  function progressCards() {
    if (!S.readers.length) return [el("section", { class: "card" }, [el("p", { text: "No readers yet." })])];
    return S.readers.map(function (r) {
      const lvl = C.levels[r.level], trail = C.trails.filter(function (t) { return r.level >= t.from && r.level <= t.to; })[0];
      const rw = E.rewards(r), sessions = (r.sessions || []).filter(function (x) { return x.valid !== false; });
      const week = (r.sessions || []).filter(function (x) { return Date.now() - x.d < 7 * 86400000; });
      const mins = Math.round(week.reduce(function (m, x) { return m + (x.min || 0); }, 0));
      const words = Object.keys(r.words || {}), mastered = words.filter(function (w) { return (r.words[w].box || 0) >= 3; }).length;
      const books = (r.books || []).length;
      const stat = function (big, small) { return el("div", { class: "pstat" }, [el("b", { text: big }), el("span", { text: small })]); };
      const parts = [
        el("div", { class: "phead" }, [el("span", { class: "pav", text: r.avatar }), el("div", {}, [el("h2", { text: r.name }), el("p", { class: "muted", text: (trail ? trail.name + ": " : "") + lvl.name + " (" + lvl.sub + ")" })])]),
        el("div", { class: "pstats" }, [stat(String(rw.stars), "stars"), stat(String(week.length), "sessions this week"), stat(mins + " min", "reading this week"), stat(String(rw.streak), "days in a row"), stat(String(books), "books read"), stat(String(mastered), "words mastered")]),
      ];
      /* Letters and their sounds */
      if (lvl.kind === "pre" || (lvl.kind === "unit" && lvl.unit < 4) || Object.keys(r.letters || {}).length) {
        const known = E.knownLetters(r).length;
        const grid = el("div", { class: "lettergrid" }, C.letterOrder.slice().sort().map(function (l) {
          const e = r.letters[l], st = E.letterKnown(r, l) ? "known" : e && e[0] ? "learning" : "new";
          const cell = el("div", { class: "lcell " + st, title: l + ": " + (st === "known" ? "knows it" : st === "learning" ? "learning" : "not yet") });
          cell.appendChild(RR.art && RR.art.letters[l] ? RR.art.svg(l, { picture: st === "known" ? 0 : 1 }) : document.createTextNode(l));
          return cell;
        }));
        parts.push(el("h3", { text: "Letter sounds: " + known + " of 26" }), grid, el("p", { class: "muted small", text: "Green: knows the sound. Yellow: learning. White: not yet. The picture inside a letter fades once it is known." }));
      }
      /* Sound games */
      if (lvl.kind === "pre" || (r.age || 7) <= 6) {
        const names = { blend: "Putting two words together", syll: "Clapping beats", rhyme: "Rhyming", first: "First sounds" };
        parts.push(el("h3", { text: "Hearing sounds in words" }), el("div", { class: "pskills" }, C.paOrder.map(function (k) {
          const st = E.paStatus(r, k);
          return el("span", { class: "chip " + (st === "strong" ? "on" : ""), text: (st === "strong" ? "✓ " : st === "new" ? "○ " : "◐ ") + names[k] + (st === "strong" ? "" : st === "new" ? " (not yet)" : " (learning)") });
        })));
      }
      /* Phonics patterns */
      const pats = Object.keys(r.patterns || {}).filter(function (p) { return r.patterns[p][0] >= 3; });
      if (pats.length) {
        parts.push(el("h3", { text: "Reading patterns" }), el("div", { class: "pbars" }, pats.map(function (p) {
          const e = r.patterns[p], pc = Math.round(100 * e[1] / e[0]);
          return el("div", { class: "pbar" }, [el("span", { class: "pl", text: E.patternName[p] || p }), el("span", { class: "meter" }, [el("span", { style: "width:" + pc + "%" })]), el("span", { class: "pv", text: pc + "%" })]);
        })));
      }
      /* Heart words */
      const sight = Object.keys(r.sight || {}).filter(function (w) { return E.sightKnown(r, w); });
      if (sight.length) parts.push(el("h3", { text: "Heart words known: " + sight.length }), el("p", { class: "muted", text: sight.slice(0, 40).join(", ") }));
      /* Fluency */
      const fl = sessions.filter(function (x) { return x.wcpm; }).slice(0, 8).reverse();
      if (lvl.kind === "grade" || fl.length >= 2) {
        const target = lvl.kind === "grade" ? E.wcpmTarget(lvl.grade) : null;
        const max = Math.max.apply(null, fl.map(function (x) { return x.wcpm; }).concat([target || 0, 40]));
        const bars = el("div", { class: "fluency" }, fl.map(function (x) { return el("div", { class: "fb", title: x.wcpm + " words a minute", style: "height:" + Math.round(100 * x.wcpm / max) + "%" }, [el("span", { text: String(x.wcpm) })]); }));
        if (target) bars.appendChild(el("div", { class: "ftarget", style: "bottom:" + Math.round(100 * target / max) + "%" }, [el("span", { text: "typical for grade " + lvl.grade + ": " + target })]));
        parts.push(el("h3", { text: "Reading speed (words correct per minute)" }), fl.length ? bars : el("p", { class: "muted", text: "Shows up after a few timed readings." }));
      }
      /* Words to practice */
      const tricky = (r.misw || []).slice(0, 6).map(function (m) { return m.w + " (read as " + m.h + ")"; });
      if (tricky.length) parts.push(el("h3", { text: "Words that tripped them up lately" }), el("p", { class: "muted", text: tricky.join(", ") }));
      parts.push(el("h3", { text: "Try this at home" }), el("ul", { class: "tips" }, homeTips(r).map(function (t) { return el("li", { text: t }); })));
      return el("section", { class: "card progress", style: "display:grid;gap:10px" }, parts);
    });
  }

  /* ---------- Grown-ups: the sound studio ----------
     Pip's computer voice can say words but not a bare letter sound. A grown-up records each sound
     once; Pip then uses those recordings everywhere. Children also attend well to a familiar
     voice. Kept only on this device. */
  const SOUND_CODE = { a: "@", e: "E", i: "I", o: "A", u: "x", c: "k", q: "k", x: "k", j: "J", y: "y", sh: "S", ch: "C", th: "T", ng: "G" };
  function soundExample(g) {
    const art = RR.art, one = C.letters[g], team = art && art.teams[g];
    const key = one ? one.key : team ? team.key : g;
    const end = (one && one.end) || g === "ng";
    const hold = { a: "a", e: "e", i: "i", o: "o", u: "u", f: "fff", l: "lll", m: "mmm", n: "nnn", r: "rrr", s: "sss", v: "vvv", z: "zzz", sh: "shhh", th: "thhh", ng: "nnng" }[g];
    const vowel = "aeiou".indexOf(g) >= 0;
    return { key: key, emoji: one ? one.emoji : team ? team.emoji : "", text: (end ? "the last sound in " : "the first sound in ") + key + (vowel ? " (the short sound; hold it)" : hold && hold.length > 1 ? " (hold it: " + hold + ")" : g === "x" ? " (k-s)" : g === "q" ? " (kw)" : " (short and crisp)") };
  }
  /* ---------- Pip's pace: listen and adjust, per age group ----------
     Changes are saved at once and used from the next thing Pip says, so the pace can be tuned
     by ear here instead of waiting for an update. */
  let paceBand = null;
  function paceCard() {
    const bands = [["3-4", "Ages 3–4", 3], ["5-6", "Ages 5–6", 5], ["7-8", "Ages 7–8", 7], ["9+", "Ages 9 and up", 9]];
    const who = function (b) { return S.readers.filter(function (r) { return P.paceBand(r.age || 8) === b; }).map(function (r) { return r.name; }); };
    if (!paceBand) { const first = S.readers.length ? P.paceBand(S.readers.slice().sort(function (a, b) { return (a.age || 8) - (b.age || 8); })[0].age || 8) : "3-4"; paceBand = first; }
    const band = bands.filter(function (b) { return b[0] === paceBand; })[0], age = band[2], d = P.PACE_DEFAULT[band[0]];
    const cur = function () { return Object.assign({}, d, (S.settings.pace || {})[band[0]] || {}); };
    const note = el("p", { class: "pacenote", role: "status", "aria-live": "polite" });
    /* After a change, the last sample plays again by itself so the difference can be heard at once. */
    let last = null, again = 0;
    function replay() { if (!last) return; clearTimeout(again); again = setTimeout(function () { play(last); }, 200); }
    function save(k, v) {
      S.settings.pace = S.settings.pace || {};
      const o = Object.assign({}, cur()); o[k] = v;
      S.settings.pace[band[0]] = o; P.saveSettings();
    }
    /* one slider: what it is, its value in plain words, and the two ends */
    function slider(k, label, min, max, step, show, left, right) {
      const input = el("input", { type: "range", min: String(min), max: String(max), step: String(step), value: String(cur()[k]), id: "pace-" + k, "aria-label": label });
      const val = el("span", { class: "paceval", text: show(cur()[k]) });
      input.addEventListener("input", function () { const v = parseFloat(input.value); val.textContent = show(v); save(k, v); });
      input.addEventListener("change", replay);
      return el("div", { class: "paceslider" }, [
        el("label", { for: "pace-" + k }, [el("strong", { text: label }), " ", val]),
        input,
        el("div", { class: "paceends" }, [el("span", { text: left }), el("span", { text: right })]),
      ]);
    }
    const secs = function (ms) { return (ms / 1000).toFixed(2).replace(/0$/, "") + " seconds"; };
    const kid = who(band[0])[0] || "friend";
    /* Samples like the real lessons for this age. */
    const young = age <= 4, older = age >= 7;
    const ex = function () { return cur().ex; };
    const samples = {
      talk: function () {
        if (older) return [{ text: "The frog sat on a log by the pond." }, { text: "A big fish swam up and said hello." }, { text: "The frog was so surprised that he fell in with a splash!" }];
        if (young) return [{ text: "Hi " + kid + "! Let's play a sound game." }, { text: "I will say two little words." }, { text: "You put them together to make a big word." }];
        return [{ text: "This letter is m. It says mmm, like moon." }, { text: "Let's read some words that start with m." }, { text: "Look at each letter, then say the sounds." }];
      },
      choices: function () {
        const q = older ? "Why did the frog fall in?" : young ? "Put them together. Which picture is it?" : "Which word starts like map?";
        const o = older ? ["He was surprised", "He was hungry", "He wanted to swim"] : young ? ["Basketball", "Duck", "Sun"] : ["Moon", "Sun", "Pig"];
        return [{ text: q }].concat(o.map(function (t) { return { text: t + ".", gap: cur().opt, exact: true }; }));
      },
      example: function () {
        /* the same stops as a worked example in a sound game (see paFrames) */
        const X = function (g) { return Math.round(g * ex()); }, hold = X(young ? 800 : 650);
        return [{ text: "Listen.", gap: hold }, { text: "Basket.", gap: hold }, { text: "Ball.", gap: young ? X(450) : X(300) }, { text: "Together they make basketball.", gap: young ? X(900) : hold },
          { text: "Listen again.", gap: young ? X(1100) : hold }, { text: "Cup.", gap: hold }, { text: "Cake.", gap: young ? X(450) : X(300) }, { text: "Together they make cupcake.", gap: young ? X(900) : hold }];
      },
    };
    /* The whole sample is made before it plays. Otherwise the time this computer takes to make each
       sentence becomes part of the stops, and a change to the sliders gets lost in those waits. */
    let tok = 0;
    async function play(which) {
      if (S.settings.mute) { note.textContent = "Pip is muted. Turn sound on in Settings first."; return; }
      if (!Voice.can()) { note.textContent = "Pip's voice is not set up on this computer yet."; return; }
      last = which;
      const my = ++tok;
      Voice.stop();
      const lines = samples[which]().map(function (l, i) { return Object.assign({ id: "pace" + i }, l); });
      const words = lines.map(function (l) { return l.text; }).join(" ").split(/\s+/).filter(Boolean).length;
      note.textContent = "Getting it ready…";
      await Voice.primeAll(lines, { age: age });
      if (my !== tok || !document.body.contains(note)) return;
      let t0 = 0;
      const was = Voice.lineCb;
      Voice.lineCb = function (e) { if (!t0 && e && e.id === "pace0") t0 = performance.now(); if (was) { try { was(e); } catch (x) { /* display */ } } };
      const p = cur();
      note.textContent = "Playing at " + Math.round(p.rate * 100) + "% speed…";
      await Voice.say(lines, { age: age, quiet: true });
      Voice.lineCb = was;
      if (my !== tok) return;
      if (!t0) { note.textContent = ""; return; }
      const wpm = Math.round(words / ((performance.now() - t0) / 60000));
      note.textContent = "That was about " + wpm + " words a minute, counting the stops." + (which === "talk" ? " Guide for preschool to 3rd grade: about 120 to 130." : "");
    }
    const btn = function (text, which) { return el("button", { class: "btn quiet small", type: "button", text: text, onclick: function () { play(which); } }); };
    return el("section", { class: "card pace" }, [
      el("h2", { text: "Pip's pace" }),
      el("p", { text: "Change how fast Pip talks and how long Pip stops, for each age, and listen right away. Every change is saved at once and used the next time Pip talks. You do not need an update." }),
      el("p", { class: "muted small", text: "A guide: children from preschool to about 3rd grade follow speech best at around 120 to 130 words a minute (Fred Rogers spoke at about 124); most adults talk at 160 to 180. Talking slower than normal did not help 5- and 6-year-olds understand more in one study, but fast talk made it harder. New words and worked examples deserve a little extra time." }),
      el("div", { class: "row pacebands", role: "tablist" }, bands.map(function (b) {
        const names = who(b[0]);
        return el("button", { class: "tab" + (b[0] === band[0] ? " on" : ""), type: "button", role: "tab", "aria-selected": b[0] === band[0] ? "true" : "false", text: b[1] + (names.length ? " (" + names.join(", ") + ")" : ""), onclick: function () { paceBand = b[0]; app.showGrown("pace"); } });
      })),
      slider("rate", "Talking speed:", 0.7, 1.3, 0.01, function (v) { return Math.round(v * 100) + "%"; }, "slower", "faster"),
      slider("gap", "Stop after each sentence:", 0, 1500, 50, secs, "shorter", "longer"),
      slider("opt", "Stop between answer choices:", 100, 1500, 25, secs, "shorter", "longer"),
      slider("ex", "Worked examples (basket … ball):", 0.5, 2, 0.05, function (v) { return v.toFixed(2).replace(/0$/, "") + "×"; }, "quicker", "slower"),
      el("div", { class: "row" }, [btn("▶ Hear Pip talk", "talk"), btn("▶ Hear answer choices", "choices"), btn("▶ Hear a worked example", "example"),
        el("button", { class: "ghost small", type: "button", text: "■ Stop", onclick: function () { tok++; last = null; Voice.stop(); note.textContent = ""; } })]),
      note,
      el("p", { class: "muted small", text: "Play a sample, then move a slider: the sample plays again with the change. At a new speed Pip first makes the speech, so there is a short wait before it plays. Each reader can still be nudged slower or faster under Readers > Edit." }),
      el("div", { class: "row" }, [el("button", { class: "ghost small", type: "button", text: "Back to the starting point for " + band[1].toLowerCase(), onclick: function () {
        if (S.settings.pace) { delete S.settings.pace[band[0]]; P.saveSettings(); }
        app.showGrown("pace");
      } })]),
    ]);
  }
  /* Microphone check: see whether Pip hears a reader's voice, and what Pip makes of it. */
  let micCheck = null;
  function stopMicCheck() { if (micCheck) { const m = micCheck; micCheck = null; m.stop(); } }
  function micCard() {
    stopMicCheck();
    const word = "cat";
    let who = S.readers[0] || null;
    const bar = el("span", { style: "width:0%" }), mark = el("i", { class: "micmark" });
    const meter = el("div", { class: "meter micmeter", "aria-hidden": "true" }, [bar, mark]);
    const state = el("p", { class: "pacenote", role: "status", "aria-live": "polite", text: "" });
    const heardList = el("ul", { class: "michear" });
    const go = el("button", { class: "btn small", type: "button", text: "🎤 Start the check" });
    const stop = el("button", { class: "ghost small", type: "button", text: "■ Stop", hidden: true });
    const filter = el("input", { type: "checkbox", id: "mic-filter" });
    filter.checked = S.settings.micFilter === true;
    filter.addEventListener("change", function () { S.settings.micFilter = filter.checked; P.saveSettings(); if (micCheck) { stopMicCheck(); state.textContent = "Changed. Start the check again."; } });
    const littleNote = el("p", { class: "muted small", text: "" });
    const showLittle = function () {
      const try_ = who && E.earMode(who) === "try";
      littleNote.textContent = !try_ ? "" : ((who.age || 7) <= 4 ? who.name + " is 4 or under. " : "Pip counts what " + who.name + " says as tries. ")
        + "Listening programs learn from grown-ups' voices and often can't make out what a young child says, so Pip doesn't judge " + who.name + "'s words sound by sound. Pip listens for a voice, counts it as a try, and says the word back. Here you'll see ✓ each time Pip hears " + who.name + "'s voice, and Pip also notes (under Readers, \"What Pip heard\") what its listening made of it.";
      littleNote.hidden = !littleNote.textContent;
    };
    const pick = el("div", { class: "row pacebands" }, S.readers.map(function (r) {
      return el("button", { class: "tab" + (r === who ? " on" : ""), type: "button", text: r.name, onclick: function () { who = r; showLittle(); if (micCheck) begin(); Array.prototype.forEach.call(pick.children, function (b) { b.classList.toggle("on", b.textContent === r.name); }); } });
    }));
    showLittle();
    function begin() {
      stopMicCheck();
      const was = S.reader;
      S.reader = who;
      heardList.textContent = "";
      Mic.expect([word], "word");
      let timer = null, off = null, segs0 = P.VAD.segs, heard0 = P.VAD.heardSegs;
      micCheck = { stop: function () { clearInterval(timer); if (off) off(); Mic.stop({ drop: true }); if (who) P.saveReader(who); S.reader = was; go.hidden = false; stop.hidden = true; } };
      go.hidden = true; stop.hidden = false;
      state.textContent = "Starting the microphone…";
      Mic.start().then(function (ok) {
        if (!ok) { state.textContent = Mic.lastError === "not_granted" ? "The browser is not allowing the microphone. Allow it in the address bar, then try again." : "The microphone did not start."; stopMicCheck(); return; }
        off = Mic.on(function (kind) {
          if (kind !== "text") return;
          const e = Mic.log[Mic.log.length - 1];
          if (!e || !e.info) return;
          const li = el("li", { text: e.info.effort ? "✓ Heard " + (who ? who.name : "your child") + "'s voice. That counts as a try." : (e.info.ok ? "✓ Heard \"" + word + "\"" : "✗ Heard something else") + (e.info.heard ? " (sounds: " + e.info.heard + ")" : "") });
          heardList.insertBefore(li, heardList.firstChild);
          while (heardList.children.length > 6) heardList.removeChild(heardList.lastChild);
        });
        timer = setInterval(function () {
          const V = P.VAD, pct = function (db) { return Math.max(0, Math.min(100, (db + 80) / 60 * 100)); };
          const kid = !who || (who.age || 9) <= 12, need = Math.max(V.noise + (kid ? 8 : 11), kid ? -62 : -55);
          bar.style.width = pct(V.level) + "%"; mark.style.left = pct(need) + "%";
          const missed = (V.segs - segs0) - (V.heardSegs - heard0);
          state.textContent = V.on ? "🟢 Hearing a voice…" : (V.segs > segs0 && missed > 0 && V.heardSegs === heard0 ? "Pip heard a voice but could not make out the sounds yet. Try once more, a little closer." : "Listening. Have " + (who ? who.name : "your child") + " say \"" + word + "\".");
        }, 100);
      });
    }
    go.addEventListener("click", begin);
    stop.addEventListener("click", function () { stopMicCheck(); state.textContent = ""; });
    return el("section", { class: "card pace" }, [
      el("h2", { text: "Microphone check" }),
      el("p", { text: "If Pip does not seem to hear your child, test it here. Pick who is talking, press Start, and have them say the word \"" + word + "\" a few times in their normal reading voice." }),
      S.readers.length ? pick : null,
      littleNote,
      el("div", { class: "pic big", text: word }),
      meter,
      el("p", { class: "muted small", text: "The bar is how loud the microphone hears the room. The line is how loud a voice must be for Pip to listen. When your child talks, the bar should go past the line." }),
      el("div", { class: "row" }, [go, stop]),
      state, heardList,
      el("label", { class: "check", for: "mic-filter" }, [filter, " Use the browser's noise filter (leave this off unless the room is very noisy)"]),
      el("p", { class: "muted small", text: "Since version 21 Pip listens to the microphone as it is. Measured on this family's laptop, the browser's noise filter and automatic loudness blurred words together and made clear words harder to make out, so they are off unless you turn them on here." }),
    ]);
  }
  function soundsCard() {
    const Snd = P.Sounds, list = Snd.LIST;
    const count = el("b", { text: Snd.count() + " of " + list.length });
    const grid = el("div", { class: "soundgrid" });
    let busy = false;
    function card(g) {
      const ex = soundExample(g), status = el("span", { class: "sstat" }), heard = el("span", { class: "muted small sheard" });
      const rec = el("button", { class: "btn small", type: "button", text: "● Record" });
      const play = el("button", { class: "btn quiet small", type: "button", text: "▶ Play" });
      const del = el("button", { class: "btn quiet small", type: "button", text: "Delete", title: "Delete this recording" });
      const meter = el("div", { class: "smeter" }, [el("span")]);
      const keep = el("button", { class: "btn small", type: "button", text: "Keep" }), redo = el("button", { class: "btn quiet small", type: "button", text: "Again" });
      const pick = el("div", { class: "row center" }, [keep, redo]);
      meter.hidden = true; pick.hidden = true;
      const pic = RR.art && RR.art.letters[g] ? RR.art.svg(g, { picture: 1 }) : el("span", { class: "sbig", text: g });
      const c = el("div", { class: "scard" + (Snd.mine(g) ? " has" : "") }, [
        el("div", { class: "shead" }, [pic, el("div", {}, [el("div", { class: "sg", text: g }), el("div", { class: "muted small", text: ex.text })])]),
        status, meter, heard, el("div", { class: "row" }, [rec, play, del]), pick,
      ]);
      function refresh() {
        const mine = Snd.mine(g), own = Snd.own(g);
        c.classList.toggle("has", mine);
        status.textContent = mine ? "✓ Your recording" : own ? "Pip's own sound" : "Pip is still making this sound";
        play.hidden = !mine && !own; del.hidden = !mine; rec.textContent = mine ? "● Record again" : "● Record my own";
        del.textContent = "Use Pip's sound";
        count.textContent = Snd.count() + " of " + list.length;
      }
      play.addEventListener("click", function () { Sfx.wake(); Voice.say([{ sound: g }], { quiet: true }); });
      del.addEventListener("click", function () { Snd.remove(g).then(refresh); heard.textContent = ""; });
      rec.addEventListener("click", async function () {
        if (busy) return;
        busy = true; Sfx.wake(); Voice.stop();
        heard.textContent = ""; pick.hidden = true;
        status.textContent = "Get ready…";
        await P.pause(500);
        status.textContent = "🎙 Say it now!";
        meter.hidden = false;
        const bar = meter.firstChild;
        const clip = await P.recordSound(1900, function (lv) { bar.style.width = Math.round(lv * 100) + "%"; });
        meter.hidden = true;
        if (!clip || clip.error) {
          status.textContent = clip && clip.error === "mic" ? "The microphone is not available. Allow it in the browser and try again." : clip && clip.error === "quiet" ? "That was too quiet. Try again a little closer to the microphone." : "That did not record. Try again.";
          busy = false; return;
        }
        status.textContent = "Listen back. Keep it?";
        Voice.stop();
        P.Voice.play(clip, P.Voice.seq);
        pick.hidden = false;
        P.hearCodes(clip).then(function (codes) {
          if (codes == null) return;
          const want = SOUND_CODE[g] || g;
          heard.textContent = codes.indexOf(want) >= 0 ? "Pip can hear it ✓" : "Pip heard something a little different. If it sounds right to you, keep it.";
        });
        const choice = await new Promise(function (res) { keep.onclick = function () { res(true); }; redo.onclick = function () { res(false); }; });
        pick.hidden = true;
        if (choice) { await Snd.save(g, clip); status.textContent = "✓ Saved"; setTimeout(refresh, 900); }
        else refresh();
        busy = false;
        if (!choice) rec.click();
      });
      refresh();
      return c;
    }
    list.forEach(function (g) { grid.appendChild(card(g)); });
    return el("section", { class: "card", style: "display:grid;gap:14px" }, [
      el("h2", { text: "Letter sounds" }),
      el("p", { text: "Pip says each letter's sound (\"sss\", not \"ess\"): when a new letter is taught, whenever your child taps a letter, and to slide sounds together into a word (\"sssaaat\"). Pip makes these sounds on this computer from words it says well. Press Play to hear each one." }),
      el("p", { text: "If one does not sound right to you, record your own and Pip will use yours instead. You do not need to record any." }),
      el("ul", { class: "tips" }, [
        el("li", { text: "Say just the sound, not the letter's name: for s, say \"sss\", not \"ess\"." }),
        el("li", { text: "Hold the sounds you can hold: mmm, sss, fff, lll, nnn, vvv, zzz, and the vowels." }),
        el("li", { text: "Keep the quick sounds short and crisp, with no \"uh\" after them: b, not \"buh\"; t, not \"tuh\"." }),
        el("li", { text: "Vowels are the short sounds: a as in apple, e as in egg, i as in insect, o as in octopus, u as in umbrella." }),
        el("li", { text: "A quiet room helps. The recordings stay on this computer and are not in the backup file." }),
      ]),
      el("p", {}, ["Your recordings: ", count]),
      grid,
    ]);
  }
  app.showGrown = function (tab) {
    if (S.run) return;
    if (typeof tab !== "string") tab = app.grownTab || "readers";
    if (Date.now() - gateAt >= 90000 && screen !== "grown" && screen !== "form") return app.gate(function () { app.showGrown(tab); });
    gateAt = Date.now();
    screen = "grown"; S.reader = null; app.grownTab = tab;
    document.body.dataset.age = "older";
    app.setScene("meadow");
    P.Coach.hide(); P.Coach.again(false);
    setBar([el("button", { class: "btn quiet", type: "button", text: "Done", onclick: app.showHome })]);
    stopMicCheck();
    const tabs = [["readers", "Readers"], ["progress", "Progress"], ["subjects", "Subjects"], ["pace", "Tune Pip"], ["sounds", "Letter sounds"], ["settings", "Settings"], ["about", "About"]];
    const bar = el("div", { class: "tabs", role: "tablist" }, tabs.map(function (t) {
      return el("button", { class: "tab" + (t[0] === tab ? " on" : ""), type: "button", role: "tab", "aria-selected": t[0] === tab ? "true" : "false", text: t[1], onclick: function () { app.showGrown(t[0]); } });
    }));
    let body;
    if (tab === "settings") body = [checksCard()];
    else if (tab === "sounds") body = [soundsCard()];
    else if (tab === "pace") body = [paceCard(), micCard()];
    else if (tab === "progress") body = progressCards();
    else if (tab === "subjects") body = RR.subjects ? RR.subjects.grownCards(function () { app.showGrown("subjects"); }) : [];
    else if (tab === "about") body = [aboutCard()];
    else body = (S.readers.length ? S.readers.map(readerCard) : [el("section", { class: "card" }, [el("p", { text: "No readers yet." })])])
      .concat([el("div", { class: "row" }, [el("button", { class: "btn", type: "button", text: "Add a reader", onclick: function () { app.showReaderForm(null); } })])]);
    mount(el("div", { class: "wrap grown" }, [el("h1", { text: "Grown-ups" }), bar].concat(body)));
  };

  /* ---------- Boot ---------- */
  document.addEventListener("pointerdown", function () { Sfx.wake(); }, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("overlay").hidden) { e.preventDefault(); app.closeModal(); return; }
    if (e.code !== "Space" || e.repeat) return;
    if (S.run && S.run.typing) return;   /* a subject step is taking typed answers: Space must not press Check */
    const t = document.activeElement, tag = t && t.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
    if (!$("overlay").hidden) return;
    const b = document.querySelector("#stage [data-primary]:not([disabled])");
    if (b) { e.preventDefault(); b.click(); }
  });
  /* Home: in the middle of a session it asks first; once the session is finished and saved (the
     sticker and stars screens) it just goes home. */
  $("homeBtn").addEventListener("click", function () {
    if (S.run && S.run.finished) { S.run.goHome = true; L.stop(); }
    else if (S.run) L.askStop();
    else app.showHome();
  });
  /* The browser's own Back button (also Alt+Left, a mouse's back button, a tablet's back swipe)
     used to do nothing, or to leave Story Trail altogether. Now it goes back inside the app: out of
     a dialog, out of Grown-ups or a reader's page to the home screen, and in the middle of a lesson
     it asks first, the same as Home. On the home screen it leaves, as it should. */
  app.back = function () {
    if (!$("overlay").hidden) { app.closeModal(); return true; }
    if (S.run) { $("homeBtn").click(); return true; }
    if (screen !== "home") { stopMicCheck(); app.showHome(); return true; }
    return false;
  };
  try {
    history.replaceState({ st: "base" }, "");
    history.pushState({ st: "app" }, "");
    window.addEventListener("popstate", function () {
      if (app.back()) { try { history.pushState({ st: "app" }, ""); } catch (e) { /* not allowed here */ } }
      else { try { history.back(); } catch (e) { /* nowhere to go */ } }
    });
  } catch (e) { /* history is not available (an embedded page): the buttons on the page still work */ }
  $("coachAgain").addEventListener("click", function () { Sfx.wake(); if (Voice.last) Voice.say(Voice.last, { quiet: Voice.lastQuiet }); });
  S.onChange = function () { if (screen === "home" && !S.run) app.showHome(); };
  P.loadLocal();
  /* If the page was reloaded in the middle of a session, come straight back to that reader, where
     "Pick up where you left off" is waiting. */
  const mid = S.readers.filter(function (r) { return r.resume && Date.now() - (r.resume.at || 0) < 20 * 60000 && L.canResume(r); });
  if (mid.length === 1) app.showReader(mid[0]); else app.showHome();
  P.init();
})();
