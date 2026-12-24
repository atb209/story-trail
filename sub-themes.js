/* Story Trail subject themes (version 20): every subject has its own colour, its own backdrop and
   its own tab. The colours themselves live in styles.css (one line per subject, keyed by
   data-subject); this file holds what the stylesheet cannot: the floating things, the tag line,
   and the paper-cut ground drawn along the bottom of the page.

   Nothing here speaks or plays a sound. Pip and Pip's voice are the same in every subject.
   The drawings are built from plain shapes, with no outlines: in Story Trail only things that
   can be pressed have an outline. */
(function () {
  "use strict";
  const RR = (window.RR = window.RR || {});
  const SUB = RR.subjects;
  if (!SUB) return;

  const n = function (v) { return Math.round(v * 10) / 10; };
  const rect = function (x, y, w, h, fill, rx, extra) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '"' + (rx ? ' rx="' + rx + '"' : "") + ' fill="' + fill + '"' + (extra || "") + "/>"; };
  const circle = function (cx, cy, r, fill, extra) { return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + fill + '"' + (extra || "") + "/>"; };
  const ellipse = function (cx, cy, rx, ry, fill, extra) { return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + fill + '"' + (extra || "") + "/>"; };
  const poly = function (pts, fill, extra) { return '<polygon points="' + pts.map(function (p) { return n(p[0]) + "," + n(p[1]); }).join(" ") + '" fill="' + fill + '"' + (extra || "") + "/>"; };
  const path = function (d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || "") + "/>"; };
  /* The strip along the bottom: 1600 wide, 240 tall, the ground at the bottom edge. The middle is
     mostly behind the lesson card, so the big pieces stand at the two ends. */
  const ground = function (inner) { return '<svg class="ground" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' + inner + "</svg>"; };
  /* A repeating pattern over the whole backdrop (it fades out toward the ground in the stylesheet). */
  const sky = function (id, w, h, inner) {
    return '<svg class="sky" width="100%" height="100%" aria-hidden="true" focusable="false"><defs><pattern id="' + id + '" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse">' + inner + '</pattern></defs><rect width="100%" height="100%" fill="url(#' + id + ')"/></svg>';
  };

  /* ---------- Math: counting cubes on a number line ---------- */
  function mathArt() {
    const cols = ["#ffd23f", "#ff8fab", "#58d6b8", "#ff9f43", "#b197fc"], S = 40, STEP = 44, BASE = 218;
    const stack = function (x, count, c) {
      let s = "";
      for (let k = 0; k < count; k++) { const y = BASE - (k + 1) * STEP + 4; s += rect(x, y, S, S, c, 7) + rect(x + 5, y + 5, S - 10, 8, "rgba(255,255,255,0.45)", 4); }
      return s;
    };
    let s = "";
    [1, 2, 3, 4].forEach(function (h, i) { s += stack(118 + i * STEP, h, cols[i]); });
    [5, 3, 4, 2, 1].forEach(function (h, i) { s += stack(1318 + i * STEP, h, cols[(i + 2) % 5]); });
    [[430, 1, 0], [650, 2, 2], [880, 1, 1], [1100, 2, 3]].forEach(function (c) { s += stack(c[0], c[1], cols[c[2]]); });
    /* The ground is a ruler: a tick every 40, a taller one every fifth. */
    s += rect(0, BASE, 1600, 22, "#2f5fd0");
    for (let x = 20, k = 0; x < 1600; x += 40, k++) s += rect(x - 1.5, BASE, 3, k % 5 === 0 ? 14 : 8, "rgba(255,255,255,0.85)");
    return ground(s);
  }

  /* ---------- Spelling: a bee garden with letter blocks ---------- */
  function spellingArt() {
    const flower = function (cx, cy, r) {
      let s = rect(cx - 4, cy, 8, 240 - cy, "#3f9b3a", 4) + ellipse(cx + 16, cy + (240 - cy) * 0.55, 16, 7, "#4fb04a", ' transform="rotate(-28 ' + n(cx + 16) + " " + n(cy + (240 - cy) * 0.55) + ')"');
      for (let k = 0; k < 12; k++) s += ellipse(cx, cy - r * 0.92, r * 0.27, r * 0.6, "#ffcf33", ' transform="rotate(' + k * 30 + " " + n(cx) + " " + n(cy) + ')"');
      return s + circle(cx, cy, r * 0.56, "#8a5a1c") + circle(cx - r * 0.14, cy - r * 0.14, r * 0.2, "#a06a22");
    };
    const block = function (x, y, c, letter, turn) {
      const mid = (x + 32) + " " + (y + 32);
      return '<g transform="rotate(' + turn + " " + mid + ')">' + rect(x, y, 64, 64, c, 10) + rect(x + 7, y + 7, 50, 50, "none", 6, ' stroke="rgba(255,255,255,0.75)" stroke-width="3"') +
        '<text x="' + (x + 32) + '" y="' + (y + 48) + '" text-anchor="middle" font-family="Grandstander, Trebuchet MS, sans-serif" font-weight="900" font-size="44" fill="#ffffff">' + letter + "</text></g>";
    };
    const daisy = function (cx, cy) { let s = rect(cx - 2, cy, 4, 240 - cy, "#3f9b3a", 2); for (let k = 0; k < 6; k++) s += ellipse(cx, cy - 8, 4, 7, "#ffffff", ' transform="rotate(' + k * 60 + " " + cx + " " + cy + ')"'); return s + circle(cx, cy, 4.5, "#ffb400"); };
    let s = flower(160, 96, 34) + flower(244, 138, 27);
    [420, 470, 700, 930, 1140, 1190].forEach(function (x, i) { s += daisy(x, 206 + (i % 2) * 8); });
    /* The hive, then the blocks in front of it. */
    [[224, 54], [200, 52], [177, 46], [156, 36], [139, 22]].forEach(function (l) { s += ellipse(1516, l[0], l[1], 15, "#f0b429") + ellipse(1516, l[0] + 9, l[1] - 4, 4, "#d9981a"); });
    s += ellipse(1516, 216, 11, 13, "#6b4a12");
    s += block(1318, 172, "#ff7a59", "A", 0) + block(1388, 172, "#4aa3ff", "B", 0) + block(1353, 106, "#6cc04a", "C", -7);
    return sky("pat-spelling", 84, 146, '<path d="M42 3 L81 25.5 L81 70.5 L42 93 L3 70.5 L3 25.5 Z M42 93 L42 146 M3 25.5 L0 23.8 M81 25.5 L84 23.8 M0 120.2 L3 121.9 M84 120.2 L81 121.9" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="3"/>') + ground(s);
  }

  /* ---------- Science: glassware and a seedling ---------- */
  function scienceArt() {
    const flask = function (cx) {
      const body = "L" + (cx + 60) + ",212 Q" + (cx + 66) + ",226 " + (cx + 52) + ",226 L" + (cx - 52) + ",226 Q" + (cx - 66) + ",226 " + (cx - 60) + ",212";
      return path("M" + (cx - 14) + ",72 L" + (cx + 14) + ",72 L" + (cx + 14) + ",116 " + body + " L" + (cx - 14) + ",116 Z", "rgba(255,255,255,0.6)") +
        path("M" + (cx - 40) + ",170 L" + (cx + 40) + ",170 " + body + " Z", "#3fcf7c") + ellipse(cx, 170, 40, 5, "#7be3a6") +
        rect(cx - 20, 64, 40, 10, "#ffffff", 5) + circle(cx - 12, 196, 6, "rgba(255,255,255,0.7)") + circle(cx + 14, 206, 4, "rgba(255,255,255,0.7)") +
        circle(cx - 4, 46, 7, "rgba(255,255,255,0.85)") + circle(cx + 12, 26, 5, "rgba(255,255,255,0.8)") + circle(cx - 14, 14, 4, "rgba(255,255,255,0.7)");
    };
    const beaker = function (x) {
      let s = rect(x, 128, 86, 98, "rgba(255,255,255,0.6)", 8) + rect(x, 172, 86, 54, "#57b4ff", 8) + rect(x, 172, 86, 10, "#8fd0ff") + rect(x - 5, 122, 96, 10, "#ffffff", 5);
      [150, 164, 190, 206].forEach(function (y) { s += rect(x + 58, y, 20, 3, "rgba(255,255,255,0.9)"); });
      return s;
    };
    const tube = function (x, c) { return rect(x, 150, 22, 76, "rgba(255,255,255,0.6)", 11) + rect(x, 190, 22, 36, c, 11) + rect(x, 190, 22, 11, c) + rect(x - 3, 146, 28, 8, "#ffffff", 4); };
    const leaf = function (cx, cy, turn, c) { return ellipse(cx, cy, 24, 11, c, ' transform="rotate(' + turn + " " + cx + " " + cy + ')"'); };
    let s = "";
    /* Left: a seedling in a pot, and a small sprout. */
    s += rect(197, 106, 6, 70, "#2f9a52", 3) + leaf(180, 124, 28, "#47b35f") + leaf(220, 112, -30, "#5cc473") + leaf(184, 96, 40, "#5cc473") + circle(200, 100, 7, "#47b35f");
    s += poly([[166, 182], [234, 182], [224, 228], [176, 228]], "#d9774a") + rect(160, 172, 80, 14, "#c5633a", 5);
    s += rect(282, 196, 4, 32, "#2f9a52", 2) + leaf(274, 198, 30, "#5cc473") + leaf(294, 192, -32, "#47b35f");
    [470, 720, 960, 1150].forEach(function (x, i) { s += rect(x, 206, 4, 26, "#2f9a52", 2) + ellipse(x - 8, 208, 11, 5, "#5cc473", ' transform="rotate(30 ' + (x - 8) + ' 208)"') + ellipse(x + 12, 204 - (i % 2) * 4, 11, 5, "#47b35f", ' transform="rotate(-32 ' + (x + 12) + " " + (204 - (i % 2) * 4) + ')"'); });
    /* Right: a rack of tubes, a beaker and a bubbling flask. */
    s += tube(1300, "#ff8fab") + tube(1332, "#ffd23f") + beaker(1378) + flask(1530);
    return ground(s);
  }

  /* ---------- History: a temple, palms and pyramids ---------- */
  function historyArt() {
    const palm = function (x, h) {
      let s = path("M" + (x - 5) + ",232 Q" + (x + 8) + "," + (232 - h / 2) + " " + (x - 2) + "," + (232 - h) + " L" + (x + 8) + "," + (232 - h) + " Q" + (x + 18) + "," + (232 - h / 2) + " " + (x + 7) + ",232 Z", "#9a6a3a");
      [-64, -30, 0, 30, 64].forEach(function (a) { s += ellipse(x + 3, 232 - h - 22, 8, 30, a % 60 ? "#4c9a52" : "#5fb065", ' transform="rotate(' + a + " " + (x + 3) + " " + (232 - h) + ')"'); });
      return s;
    };
    let s = "";
    /* Left: a temple of pale stone. */
    s += poly([[116, 104], [210, 60], [304, 104]], "#f6eedc") + rect(122, 102, 176, 14, "#e8dcc2");
    for (let i = 0; i < 5; i++) { const x = 136 + i * 35; s += rect(x, 122, 16, 78, "#f6eedc") + rect(x + 11, 122, 5, 78, "#e3d6ba") + rect(x - 3, 116, 22, 8, "#efe3cc", 2) + rect(x - 3, 196, 22, 6, "#efe3cc", 2); }
    s += rect(124, 202, 172, 12, "#efe3cc") + rect(114, 214, 192, 14, "#e3d6ba");
    s += palm(94, 124);
    /* Right: two pyramids, the far one first. */
    s += poly([[1456, 232], [1540, 122], [1624, 232]], "#dfa957") + poly([[1540, 122], [1624, 232], [1566, 232]], "#c48b3c");
    s += poly([[1280, 232], [1404, 66], [1528, 232]], "#ecbb6b") + poly([[1404, 66], [1528, 232], [1444, 232]], "#cf9744");
    for (let k = 1; k < 5; k++) { const y = 66 + k * 33, half = (y - 66) * (124 / 166); s += rect(1404 - half, y, half + (y - 66) * (40 / 166), 2, "rgba(120,72,20,0.18)"); }
    s += palm(1574, 78);
    return sky("pat-history", 260, 200, '<path d="M10 150 Q60 90 120 120 T250 60" fill="none" stroke="rgba(140,84,30,0.2)" stroke-width="3" stroke-dasharray="3 13" stroke-linecap="round"/><path d="M196 138 l16 16 m0 -16 l-16 16" stroke="rgba(140,84,30,0.22)" stroke-width="4" stroke-linecap="round" fill="none"/>') + ground(s);
  }

  /* ---------- Bible: a rainbow over green pastures ---------- */
  function bibleArt() {
    const sheep = function (x, y, flip) {
      const d = flip ? -1 : 1;
      let s = rect(x - 12, y + 10, 5, 16, "#4a4458", 2) + rect(x + 8, y + 10, 5, 16, "#4a4458", 2);
      [[-16, 0, 13], [-4, -8, 14], [10, -6, 13], [16, 4, 12], [0, 6, 15], [-12, 6, 12]].forEach(function (c) { s += circle(x + c[0], y + c[1], c[2], "#ffffff"); });
      return s + ellipse(x + d * 26, y - 4, 9, 11, "#4a4458") + ellipse(x + d * 20, y - 13, 4, 6, "#4a4458", ' transform="rotate(' + d * -30 + " " + (x + d * 20) + " " + (y - 13) + ')"');
    };
    let s = "";
    ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"].forEach(function (c, i) { s += '<circle cx="150" cy="262" r="' + (214 - i * 15) + '" fill="none" stroke="' + c + '" stroke-width="15" opacity="0.85"/>'; });
    /* An olive tree, with sheep grazing on both sides of it. */
    s += path("M1436,232 Q1444,196 1432,160 L1452,160 Q1462,198 1458,232 Z", "#8a5a2b");
    [[1404, 150, 34, "#5fa869"], [1474, 146, 38, "#5fa869"], [1440, 116, 42, "#79bd7f"], [1412, 122, 26, "#79bd7f"], [1470, 114, 24, "#8fcb92"]].forEach(function (c) { s += circle(c[0], c[1], c[2], c[3]); });
    s += sheep(1320, 204, true) + sheep(1548, 208, false) + sheep(700, 212, false) + sheep(1010, 214, true);
    return ground(s);
  }

  /* ---------- STEM: a workshop with turning gears ---------- */
  function stemArt() {
    /* Each gear is its own small picture, so turning it costs the computer next to nothing
       (the browser turns the finished picture; nothing is drawn again). --cx, --cy and --d place
       it on the same 1600 by 240 strip as the ground (see #art svg.gear in styles.css). */
    const gear = function (cx, cy, r, teeth, fill, hub, cls) {
      const pts = [], inner = r * 0.8, step = Math.PI / teeth;
      for (let k = 0; k < teeth * 2; k++) {
        const a0 = k * step - step * 0.32, a1 = k * step + step * 0.32, rr = k % 2 ? inner : r;
        pts.push([rr * Math.cos(a0), rr * Math.sin(a0)], [rr * Math.cos(a1), rr * Math.sin(a1)]);
      }
      return '<svg class="gear ' + cls + '" style="--cx:' + cx + ";--cy:" + cy + ";--d:" + r * 2 + '" viewBox="' + -r + " " + -r + " " + r * 2 + " " + r * 2 + '" aria-hidden="true" focusable="false">' +
        poly(pts, fill) + circle(0, 0, r * 0.34, hub) + circle(0, 0, r * 0.12, fill) + "</svg>";
    };
    let s = "";
    /* Left: the workshop, its windows lit, a light on the mast. */
    s += rect(118, 108, 60, 124, "#3d5596", 6) + rect(174, 150, 112, 82, "#33477f", 6) + rect(146, 70, 4, 40, "#9fb3e6") + circle(148, 66, 7, "#ff7b7b");
    [[130, 122], [154, 122], [130, 150], [154, 150], [130, 178], [154, 178]].forEach(function (w, i) { s += rect(w[0], w[1], 14, 16, i % 3 ? "#7df9ff" : "#ffd23f", 3); });
    [[190, 166], [220, 166], [250, 166], [190, 196], [250, 196]].forEach(function (w) { s += rect(w[0], w[1], 20, 18, "#7df9ff", 3); });
    s += rect(218, 204, 24, 28, "#1b2850", 4);
    /* The floor is a pipe with a joint every so often. */
    s += rect(0, 224, 1600, 16, "#33477f");
    for (let x = 60; x < 1600; x += 170) s += rect(x, 220, 16, 20, "#4a61a6", 3);
    /* Right: two gears that turn together, behind the floor. */
    return sky("pat-stem", 200, 200, '<path d="M0 50 H70 V120 H140 V200 M140 120 H200 M110 0 V50 H200 M0 160 H40" fill="none" stroke="rgba(92,225,245,0.2)" stroke-width="3"/><circle cx="70" cy="50" r="6" fill="rgba(92,225,245,0.3)"/><circle cx="140" cy="120" r="6" fill="rgba(92,225,245,0.3)"/><circle cx="110" cy="50" r="6" fill="rgba(92,225,245,0.3)"/><circle cx="40" cy="160" r="6" fill="rgba(255,201,60,0.35)"/>') +
      gear(1474, 246, 118, 14, "#22b8cf", "#16264f", "spin") + gear(1322, 188, 60, 9, "#ffc93c", "#16264f", "spin rev") + ground(s);
  }

  /* color must match --sub for that subject in styles.css (the tests compare them). */
  SUB.themes = {
    reading: { color: "#ff7a1a" },
    math: { color: "#2f6bea", tag: "Numbers, shapes and puzzles", props: ["🧮", "📐", "🔢", "📏", "🎲", "➕"], art: mathArt },
    spelling: { color: "#ffc42e", tag: "Sounds, letters and words", props: ["🐝", "✏️", "🍯", "🔤", "🌼", "📝"], art: spellingArt },
    science: { color: "#2a8530", tag: "How the world works", props: ["🔬", "🧪", "🌱", "🧲", "🔭", "🦋"], art: scienceArt },
    history: { color: "#a8532b", tag: "People and times long ago", props: ["🏛️", "🏺", "📜", "🗿", "👑", "🧭"], art: historyArt },
    bible: { color: "#6a3fc4", tag: "Stories and verses from the Holy Bible", props: ["🕊️", "🌈", "⭐", "🐑", "🌿", "✨"], art: bibleArt },
    stem: { color: "#087889", tag: "Build, test and invent", props: ["🤖", "⚙️", "🚀", "🔧", "💡", "🔩"], art: stemArt },
  };
  /* Where the floating things sit: down the two edges, clear of Pip (bottom left) and of the
     big drawing at the bottom right. */
  SUB.themeSpots = [[2, 20], [91, 16], [5, 39], [93, 35], [3, 58], [91, 54]];
  SUB.themeArt = function (id) { const t = SUB.themes[id]; return t && t.art ? t.art() : ""; };
})();
