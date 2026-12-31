/* Story Trail lessons: every activity a reader meets, and the runner that strings them into a session.
   Two rules run through the whole file:
   1. Nothing can be tapped through. Steps that teach wait for the voice; steps that test wait for a
      real answer; skipping and "count it as right" sit behind the grown-up question.
   2. The voice never talks over a new screen: every screen change stops it first. */
(function () {
  "use strict";
  const RR = window.RR, C = RR.CURR, E = RR.engine, P = RR.platform, K = window.EarsCore;
  const el = P.el, S = P.S, Voice = P.Voice, Mic = P.Mic, Sfx = P.Sfx, Coach = P.Coach, pause = P.pause;
  const L = (RR.lessons = {});
  const CANCEL = { cancel: true }, BACK = { nav: "back" }, SKIP = { nav: "skip" };
  const A = {};
  const NAMES = { pa: "sound games", letter: "letters", soundtap: "letter sounds", wordtap: "finding words", rule: "a reading rule", contrast: "two sounds", words: "word reading", build: "word building", read: "reading out loud", fixup: "tricky words", pausing: "stopping at periods", listen: "story time", quiz: "questions", wordpart: "word parts", retell: "retelling", reread: "smooth reading" };

  /* ---------- small helpers ---------- */
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /* Whose turn is it? (version 25). Pip reads some pages and is quiet on others, and a reader could
     not tell whether to wait. Every screen carries a sign in its corner that follows the voice
     itself: "Listen" from the moment Pip is asked to speak (also while the speech is being made)
     until she has finished, and "Your turn" at once on a page she is not going to read. */
  const Turn = (function () {
    let node = null, n = 0, off = 0;
    function set(talk) {
      if (!node || !node.isConnected) return;
      node.className = "turn " + (talk ? "listen" : "you");
      node.textContent = talk ? "🔊 Listen to Pip" : "👉 Your turn";
    }
    function wrap(o, k) {
      const f = o && o[k];
      if (!f || f._turn) return;
      o[k] = function () {
        const my = ++n; clearTimeout(off); set(true);
        const p = f.apply(this, arguments), end = function () { if (my !== n) return; clearTimeout(off); off = setTimeout(function () { if (my === n) set(false); }, 300); };
        if (p && p.then) p.then(end, end); else end();
        return p;
      };
      o[k]._turn = true;
    }
    return {
      put: function (act) {
        wrap(Voice, "say"); wrap(Voice, "word");
        n++; clearTimeout(off);
        node = el("div", { class: "turn you", "aria-live": "off", text: "👉 Your turn" });
        act.classList.add("hasturn"); act.appendChild(node);
        return act;
      },
      idle: function () { n++; clearTimeout(off); set(false); },
    };
  })();
  L.turn = Turn;
  function mount(node) { const st = document.getElementById("stage"); st.classList.remove("tall"); st.textContent = ""; st.appendChild(node); st.scrollTop = 0; Fit.watch(node); return node; }
  /* ---------- Every lesson screen fits the window: nobody has to scroll ----------
     After a screen is put up, and whenever what is on it changes, it is measured against the room
     there is. Too tall: it is tightened (less padding, smaller pictures), then tightened again,
     and if it is still too tall the whole card is scaled down until it fits. A screen only ever
     gets tighter while it is up, so nothing jumps back and forth. */
  const Fit = (function () {
    let node = null, ro = null, mo = null, raf = 0, level = 0, zoom = 1;
    const stage = function () { return document.getElementById("stage"); };
    const over = function (st) { return st.scrollHeight - st.clientHeight; };
    function setLevel(n) { node.classList.toggle("fit1", n >= 1); node.classList.toggle("fit2", n >= 2); }
    function apply() {
      raf = 0;
      const st = stage();
      if (!st || !node || !node.isConnected || node.parentNode !== st) return;
      setLevel(level); node.style.zoom = zoom < 1 ? String(zoom) : "";
      while (over(st) > 1 && level < 2) { level++; setLevel(level); }
      for (let k = 0; k < 8 && over(st) > 1 && zoom > 0.46; k++) {
        const cs = getComputedStyle(st), room = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const tall = node.getBoundingClientRect().height;                 /* as it is drawn now, zoom and all */
        zoom = Math.max(0.45, Math.floor(zoom * Math.min(0.985, (room - 2) / Math.max(1, tall)) * 1000) / 1000);
        node.style.zoom = String(zoom);
      }
      st.scrollTop = 0;
    }
    function plan() { if (!raf) raf = requestAnimationFrame(apply); }
    function stop() { if (ro) ro.disconnect(); if (mo) mo.disconnect(); ro = mo = null; node = null; }
    function watch(n) {
      stop();
      if (!n || !n.classList || !(n.classList.contains("act") || n.classList.contains("fits"))) return;
      node = n; level = 0; zoom = 1;
      if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(plan); ro.observe(n); ro.observe(stage()); }
      /* What is on the screen changed: measured straight away, before the change is drawn, so a
         screen that has grown too tall is never seen that way, not even for a moment. */
      if (typeof MutationObserver !== "undefined") { mo = new MutationObserver(function () { if (node) apply(); }); mo.observe(n, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] }); }
      apply();
    }
    /* Start again from full size (the window changed, or the screen was laid out afresh). */
    function reset() { if (!node) return; level = 0; zoom = 1; apply(); }
    if (typeof window !== "undefined") window.addEventListener("resize", function () { if (node) reset(); });
    return { watch: watch, now: apply, reset: reset, state: function () { return { level: level, zoom: zoom }; } };
  })();
  L.fit = Fit;
  /* A new screen: the voice stops, the speech bubble clears. */
  function act(kids) { Voice.stop(); if (P.Music) P.Music.stop(); Voice.lineCb = null; Coach.hide(); return mount(Turn.put(el("div", { class: "act" }, kids))); }
  function until(run, p) { return run.cancelled ? Promise.reject(CANCEL) : Promise.race([p, run._gone, run._nav.p]); }
  function click(run, node) { return until(run, new Promise(function (res) { node.addEventListener("click", function () { res(); }, { once: true }); })); }
  function elapsed(run) { return run.spent + (Date.now() - run.t0); }
  function young(r) { return (r.age || 7) <= 7; }
  /* A reader Pip cannot judge by ear (E.earMode: everyone 4 and under, and by default 5 and 6):
     Pip listens for a try, not for exact sounds (see Mic.little). */
  function little(r) { return E.earMode(r) === "try"; }
  function tried(w) { const d = (Mic.details || {})[K ? K.clean(w) : String(w).toLowerCase()]; return !!(d && d.effort); }
  function star(run, n) {
    run.cur += n || 1;
    const s = document.getElementById("starCount");
    if (s) { s.textContent = "⭐ " + (run.base + run.cur); s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump"); }
  }
  /* A button that stays off until the voice has finished saying what the child needs to hear. */
  function gate(btn, spoken, chars) {
    btn.disabled = true;
    const pace = Voice.pace();
    const max = Voice.can() ? Math.min(45000, 3000 + (chars || 60) * 95 / pace.rate + Math.ceil((chars || 60) / 45) * pace.gap) : 1200;
    /* Never instant, even when the voice is resting: long enough that it cannot be tapped straight through. */
    Promise.all([Promise.race([spoken, pause(max)]), pause(900)]).then(function () { btn.disabled = false; });
  }
  const NS = "http://www.w3.org/2000/svg";
  function micButton() {
    const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); path.setAttribute("fill", "currentColor");
    path.setAttribute("d", "M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a1 1 0 0 0-2 0 4 4 0 0 1-8 0 1 1 0 0 0-2 0 6 6 0 0 0 5 5.9V20H8.5a1 1 0 0 0 0 2h7a1 1 0 0 0 0-2H13v-2.6a6 6 0 0 0 5-5.9z");
    svg.appendChild(path);
    return el("button", { class: "mic", type: "button", "aria-label": "Start the microphone", "data-primary": true }, [svg]);
  }
  function micLabel(text) { return el("p", { class: "miclabel" }, [text + " ", el("span", { class: "muted small" }, ["or press ", el("kbd", { text: "Space" })])]); }
  /* Wait for a press on the mic button, then start listening. The start call sits directly in the
     click handler. If nobody taps, the voice asks again. */
  function micGo(run, btn, nudge) {
    btn.classList.add("ask");
    return until(run, new Promise(function (res) {
      const again = setTimeout(function () { if (!run.cancelled && btn.isConnected && !btn.disabled) Voice.say(nudge || "Tap the orange microphone first. Then read out loud."); }, 9000);
      btn.addEventListener("click", function () {
        clearTimeout(again);
        /* The reminder to tap the microphone is done with: clear it from Pip's bubble. */
        Coach.hide();
        btn.disabled = true; btn.classList.remove("ask"); btn.classList.add("wait"); Sfx.wake();
        Mic.start().then(function (ok) { btn.classList.remove("wait"); if (ok) btn.classList.add("live"); res(ok); });
      }, { once: true });
    }));
  }
  function wordNode(w, o) {
    o = o || {};
    const node = el("div", { class: "word" + (o.sm ? " sm" : "") });
    const syl = o.chunks ? E.chunks(w, o.marked) : [w];
    if (syl.length > 1) {
      syl.forEach(function (s, i) { if (i) node.appendChild(el("span", { class: "sep", text: "·" })); node.appendChild(document.createTextNode(s)); });
      return node;
    }
    const heart = E.heartPart(w), k = heart ? w.toLowerCase().indexOf(heart.toLowerCase()) : -1;
    if (k >= 0) {
      node.appendChild(document.createTextNode(w.slice(0, k)));
      node.appendChild(el("span", { class: "heart", text: w.slice(k, k + heart.length) }));
      node.appendChild(document.createTextNode(w.slice(k + heart.length)));
    } else node.textContent = w;
    return node;
  }
  function storyText(story) { return story.pages.map(function (p) { return p.t; }).join("\n\n"); }
  function showStory(story) {
    RR.app.modal([
      el("h2", { text: story.title || "The story" }),
      el("div", { class: "lookback" }, story.pages.map(function (p) { return el("p", { text: p.t }); })),
      el("div", { class: "row" }, [el("button", { class: "btn", type: "button", text: "Back to the question", onclick: RR.app.closeModal })]),
    ]);
  }

  /* One multiple-choice step. There is no way past it except the right answer. A wrong tap locks
     the choices for a moment; fast wrong taps in a row lock them for longer. Resolves true when the
     first pick was right.
       o.say       the question, a string or a list of lines
       o.options   the choices to read out, one at a time, each lit up as it is said
       o.guide     "we do": the right answer glows once the question has been read; no star
       o.assess    evaluation: one tap, no hints, no penalty, and on to the next
       o.onRight() what to say when it is right (it is said before moving on)
       o.onWrong(i) what to say for a wrong pick */
  /* Speech for what comes next is made while the child is busy with what is on screen now, so Pip
     starts at once when its turn comes. (On many computers speech takes as long to make as to say.) */
  function ahead(lines, opt) { if (Voice.prime && lines) { try { Voice.prime(lines, opt); } catch (e) { /* only a head start */ } } }
  function aheadAsk(o) {
    if (!o) return;
    const say = Array.isArray(o.say) ? o.say : o.say ? [o.say] : [];
    ahead(say.concat((o.options || []).map(function (t) { return cap(String(t)) + "."; })));
  }
  /* A question with the thing it is about picked out, so a child who cannot read the question
     still sees which letter or word Pip means. */
  function promptNode(text, target, kind) {
    const i = target ? String(text).lastIndexOf(target) : -1;
    if (i < 0) return el("p", { class: "prompt", text: text });
    return el("p", { class: "prompt" }, [text.slice(0, i), el("span", { class: "target" + (kind ? " " + kind : ""), text: target }), text.slice(i + target.length)]);
  }
  function ask(run, o) {
    return until(run, new Promise(function (resolve) {
      const r = run.reader, age = r.age || 7, little = age <= 6;
      let tries = 0, over = false, locked = false, lastWrong = 0;
      const shown = Date.now();
      run.answerIdx = o.answer;
      const buttons = o.choices.map(function (c, i) {
        return el("button", { class: "choice " + (o.kind || "pic"), type: "button", onclick: function () { pick(i); } },
          c.node ? [c.node] : [c.emoji ? el("span", { class: "emo", text: c.emoji }) : null, el("span", { text: c.label })]);
      });
      if (o.choices[0] && o.choices[0].node) buttons.forEach(function (b, i) { b.setAttribute("aria-label", o.choices[i].label); });
      const box = el("div", { class: "choices" + (o.kind === "text" ? " col" : "") }, buttons);
      /* The small words being talked about ("straw" + "berry"), each lit while it is said. */
      const partCards = (o.parts || []).map(function (w) { return partCard(w); });
      const partRow = partCards.length ? el("div", { class: "demo partrow" }, partCards.reduce(function (m, c, i) { if (i) m.push(el("span", { class: "op", text: "+" })); m.push(c); return m; }, [])) : null;
      act([
        o.lead ? el("p", { class: "muted", text: o.lead }) : null,
        o.show ? el("div", { class: "pic" }, [o.show.emoji, o.show.word ? el("small", { text: o.show.word }) : null]) : null,
        partRow, o.extra || null,
        o.context ? el("p", { class: "hint", text: o.context }) : null,
        promptNode(o.prompt, o.target, o.targetKind), box,
        o.story ? el("button", { class: "btn quiet", type: "button", text: "Look back at the story", onclick: function () { showStory(o.story); } }) : null,
      ]);
      function lock(ms) {
        locked = true; box.classList.add("locked");
        setTimeout(function () { locked = false; box.classList.remove("locked"); ready(); }, ms);
      }
      /* Read the question, then each choice on its own with a pause, lighting it up as it is said. */
      const lines = (Array.isArray(o.say) ? o.say : o.say ? [o.say] : []).map(function (x) { return typeof x === "string" ? { text: x } : x; });
      const optGap = Voice.pace().opt, nOpt = (o.options || []).length;
      (o.options || []).forEach(function (t, i) { lines.push({ text: cap(String(t)) + ".", id: "c" + i, gap: optGap, exact: true }); });
      let heard = Promise.resolve();
      /* A child who cannot read yet hears everything before anything can be tapped. When the voice
         stops, the choices start to bounce so it is clear they can be tapped now. */
      const hold = little && Voice.can();
      const ready = function () { if (!over && !locked && o.guide == null) box.classList.add("ready"); };
      if (lines.length) {
        if (hold) { locked = true; box.classList.add("waiting"); }
        const wake = function () { if (hold && !over) { locked = false; box.classList.remove("waiting"); } ready(); };
        const chars = lines.reduce(function (m, l) { return m + String(l.text || "").length; }, 0);
        Voice.lineCb = function (e) {
          buttons.forEach(function (b, i) { b.classList.toggle("saying", !!e && e.id === "c" + i); });
          partCards.forEach(function (c, i) { c.classList.toggle("lit", !!e && (e.id === "p" + i || e.id === "pall")); });
          if (o.onLine) { try { o.onLine(e); } catch (err) { /* display hook */ } }
        };
        heard = Voice.say(lines, { quiet: true }).then(function () {
          buttons.forEach(function (b) { b.classList.remove("saying"); });
          wake();
          if (o.guide != null && !over) buttons[o.answer].classList.add("glow");
        });
        if (Voice.prime && o.onRight && !o.assess) { try { const yes = o.onRight(); if (yes) Voice.prime(yes, { pri: 3 }); } catch (e) { /* only a head start */ } }
        /* What Pip says after a wrong pick is made ready too, so there is no wait when a child gets
           one wrong (dry: work out the words only, change nothing on the screen). */
        if (Voice.prime && !o.assess && o.guide == null) {
          try {
            const seen = {};
            o.choices.forEach(function (c, i) {
              if (i === o.answer) return;
              const w = o.onWrong ? o.onWrong(i, true) : "Not yet. Try again.", k = JSON.stringify(w);
              if (w && !seen[k]) { seen[k] = 1; Voice.prime(w, { pri: 1 }); }
            });
          } catch (e) { /* only a head start */ }
        }
        /* Only if the voice never finishes (it always should): a long, length-based safety net. */
        setTimeout(wake, Math.min(90000, 8000 + chars * 160 + lines.length * 1200));
      } else { if (o.guide != null) buttons[o.answer].classList.add("glow"); ready(); }
      function done(first) {
        over = true;
        const line = o.onRight ? o.onRight() : null;
        if (!line) return setTimeout(function () { resolve(first); }, 800);
        /* Say why it is right before moving on: that sentence is the teaching. */
        Promise.race([Voice.say(line, { quiet: true }), pause(7000)]).then(function () { setTimeout(function () { resolve(first); }, 350); });
      }
      function pick(i) {
        if (over || locked || buttons[i].disabled) return;
        Sfx.wake();
        const now = Date.now();
        box.classList.remove("ready");
        if (o.assess) {
          const ok = i === o.answer;
          buttons[i].classList.add("picked");
          if (ok) { star(run); Sfx.good(); }
          over = true;
          return setTimeout(function () { resolve(ok); }, 450);
        }
        if (i === o.answer) {
          buttons[i].classList.remove("glow"); buttons[i].classList.add("right"); Sfx.good();
          /* The others go away, so the right one is all that is left to look at. */
          box.classList.add("solved"); setTimeout(function () { box.classList.add("solved2"); }, 260);
          if (tries === 0 && o.guide == null) { star(run); P.burst(buttons[i], 12); Coach.cheer(); run.fast = 0; }
          return done(tries === 0);
        }
        const fast = now - shown < 1500 || (lastWrong && now - lastWrong < 1500);
        tries++; lastWrong = now;
        buttons[i].classList.add("wrong"); buttons[i].disabled = true; Sfx.bad();
        run.fast = fast ? (run.fast || 0) + 1 : 0;
        if (o.showRight) buttons[o.answer].classList.add("glow");          /* small steps: the right one shows itself while Pip says why */
        const again = o.onWrong ? o.onWrong(i) : "Not yet. Try again.";
        const said = run.fast >= 2 ? ["Slow down. Take your time and think."].concat(again) : o.guide != null ? "Tap the one that is glowing." : again;
        run.fast = run.fast >= 2 ? 0 : run.fast;
        if (hold) {
          /* Young readers: the answers sleep again until Pip has finished explaining. */
          locked = true; box.classList.add("waiting", "locked");
          Promise.all([Voice.say(said, { quiet: true }), pause(1200)]).then(function () { if (!over) { locked = false; box.classList.remove("waiting", "locked"); ready(); } });
        } else { lock(o.guide != null ? 900 : said === again ? 1600 : 4500); Voice.say(said, { quiet: true }).then(ready); }
      }
    }));
  }
  /* A choice with no wrong answer, for the free-read picker. */
  function pickOne(run, prompt, options) {
    return until(run, new Promise(function (resolve) {
      act([el("p", { class: "prompt", text: prompt }), el("div", { class: "choices" }, options.map(function (c) {
        return el("button", { class: "choice wish", type: "button", onclick: function () { Sfx.wake(); Sfx.good(); resolve(c); } }, [el("span", { class: "emo", text: c.emoji }), el("span", { text: c.label })]);
      }))]);
      Voice.say(prompt);
    }));
  }

  /* ================= Sound games ================= */
  function picOf(w) { return C.pics[w] || C.morePics[w] || "🔤"; }
  function demoCard(w, tag) { return el("div", { class: "democard" }, [el("span", { class: "emo", text: picOf(w) }), el("span", { text: w }), tag ? el("small", { text: tag }) : null]); }
  /* A lesson told as a short picture show: each spoken line lights up the picture it is about.
     frames: [{ text, show(), gap }]. If the voice is not there, the pictures still step through. */
  async function pictureShow(run, title, frames, button) {
    const stage = el("div", { class: "demo" });
    const go = el("button", { class: "btn", type: "button", text: button || "Next", "data-primary": true });
    act([el("div", { class: "teach card" }, [el("p", { class: "muted", text: "Lesson" }), el("h2", { text: title }), stage]), go]);
    let at = -1;
    const run1 = function (k) { if (k > at && frames[k]) { at = k; if (frames[k].show) frames[k].show(stage); } };
    Voice.lineCb = function (e) { if (e && e.id && e.id.charAt(0) === "f") { const k = parseInt(e.id.slice(1), 10); for (let j = at + 1; j <= k; j++) run1(j); } };
    run1(0);
    const chars = frames.reduce(function (m, f) { return m + f.text.length; }, 0);
    const spoken = Voice.say(frames.map(function (f, k) { return { text: f.text, id: "f" + k, gap: f.gap, ipa: f.ipa, follow: f.follow, weights: f.weights, speed: f.speed, short: f.short }; })).then(async function () {
      /* Anything the voice did not reach (it may be resting) is still shown, a step at a time. */
      for (let k = at + 1; k < frames.length; k++) { run1(k); await pause(1300); }
    });
    gate(go, spoken, chars);
    await click(run, go);
    Voice.lineCb = null;
  }
  function lit(node) { return function () { Array.prototype.forEach.call(node.parentNode.children, function (c) { c.classList.remove("lit"); }); node.classList.add("lit"); }; }
  /* A small word on a card, with its picture. Every compound-word part has one (checked by the tests). */
  function partCard(w) { const pic = C.pics[w] || C.morePics[w]; return el("div", { class: "democard" }, [pic ? el("span", { class: "emo", text: pic }) : null, el("span", { text: w })]); }
  function clapSound() { Sfx.wake(); if (Sfx.clap) Sfx.clap(); else Sfx.tone([[1250, 0.045, "square"], [760, 0.06, "square"]]); }
  /* The two halves of a word like rainbow, said the way they sound inside it ("bow" as in rainbow,
     not as in take a bow). */
  function partIpa(part, whole, last) {
    if (!K || !Voice.ready || !Voice.ready() || !K.lookup) return null;
    const pw = K.lookup(whole), pp = K.lookup(part);
    if (!pw || !pp) return null;
    const W = pw[0].ph;
    for (let i = 0; i < pp.length; i++) { const ph = pp[i].ph; if (last ? W.slice(-ph.length) === ph : W.slice(0, ph.length) === ph) return K.wordVoice(K.voicePron(part, pp[i])); }
    return null;
  }
  /* One half, as its own short piece, so the stop between the halves is exact. */
  function partLine(part, whole, last, extra) {
    const ipa = partIpa(part, whole, last);
    return Object.assign(ipa ? { ipa: ipa, text: cap(part) + ".", short: true } : { text: cap(part) + "." }, extra || {});
  }
  /* The beats of a word as lines for the voice, one per clap: exact sounds where they are known. */
  /* A word said one beat at a time: one short piece per beat. onBeat(i) is called as each beat
     starts (that is when the hands clap). */
  function beatLines(w, onBeat, gap) {
    const said = C.beats[w] || [w], n = C.syllableWords[w] || said.length;
    if (Voice.sylLines && Voice.ready && Voice.ready()) {
      const sl = Voice.sylLines(w, null, onBeat, gap);
      if (sl && sl.length === n) return sl.map(function (l, i) { return Object.assign(l, { text: cap(said[i] || "") + "." }); });
    }
    return said.map(function (t, i) { return { text: cap(t) + ".", gap: gap, short: true, weights: [1], follow: onBeat ? function () { onBeat(i); } : null }; });
  }
  function beatCount(w) { return C.syllableWords[w] || (C.beats[w] || [w]).length; }
  function padRow(n) { return el("div", { class: "pads" }, Array.from({ length: n }, function () { return el("div", { class: "pad", text: "👏" }); })); }
  /* We do, then you do: nothing to tap. Pip claps a word one beat at a time while the child claps
     their own hands along; then the hands on screen keep the beat silently while the child claps
     it alone. */
  async function clapAlong(run, w, first) {
    const n = beatCount(w), pads = padRow(n), hold = (run.reader.age || 5) <= 4 ? 900 : 700;
    const hands = el("div", { class: "bighands", "aria-hidden": "true", text: "👏" });
    const label = el("p", { class: "muted", text: "Clap with me" });
    act([label, el("div", { class: "pic", text: picOf(w) }), pads, hands]);
    const beat = function (i) {
      Array.prototype.forEach.call(pads.children, function (p, k) { p.classList.toggle("lit", k <= i); });
      hands.classList.remove("hit"); void hands.offsetWidth; hands.classList.add("hit");
    };
    const clear = function () { Array.prototype.forEach.call(pads.children, function (p) { p.classList.remove("lit"); }); };
    await until(run, Voice.say([first ? "Now clap with me. Get your hands ready." : "Clap with me again."].concat(beatLines(w, function (i) { beat(i); clapSound(); }, hold), [{ text: cap(w) + ".", gap: hold }]), { quiet: true }));
    await pause(500);
    /* Your turn: the hands keep the beat without a sound. */
    label.textContent = "Your turn";
    clear();
    await until(run, Voice.say(["Your turn. Clap " + w + "."], { quiet: true }));
    for (let i = 0; i < n; i++) { await pause(i ? 750 : 500); beat(i); }
    await pause(900);
    star(run); P.burst(hands, 10);
    await until(run, Voice.say([n === 1 ? "One clap. Great clapping!" : n + " claps. Great clapping!"], { quiet: true }));
    await pause(400);
  }
  /* I do: what a beat is, then one-, two- and three-beat words clapped slowly, then a body trick. */
  function clapFrames(run) {
    const hold = (run.reader.age || 5) <= 4 ? 950 : 750, frames = [];
    const scene = function (nodes) { return function (stage) { stage.textContent = ""; nodes.forEach(function (n) { stage.appendChild(n); }); }; };
    const drum = el("div", { class: "pic", text: "🥁" }), hands = el("div", { class: "pic", text: "👏" });
    frames.push({ text: "Words have beats, like a drum.", show: scene([drum]) });
    frames.push({ text: "When we say a word slowly, we clap our hands one time for each beat.", gap: hold, show: scene([hands]) });
    ["cat", "rainbow", "butterfly"].forEach(function (w, k) {
      const n = beatCount(w), pads = padRow(n), pic = el("div", { class: "pic", text: picOf(w) }), label = el("p", { class: "prompt", text: w });
      frames.push({ text: (k ? "Now a longer word. " : "Watch me. ") + cap(w) + ".", gap: hold, show: scene([pic, label, pads]) });
      beatLines(w, function (i) { if (pads.children[i]) pads.children[i].classList.add("lit"); clapSound(); }, hold).forEach(function (l) { frames.push(Object.assign(l, { show: function () {} })); });
      frames.push({ text: cap(w) + " has " + (n === 1 ? "one beat. One clap." : n + " beats. " + (n === 2 ? "Two" : "Three") + " claps."), gap: hold });
    });
    frames.push({ text: "Here is a trick. Put your hand under your chin, and say the word slowly. Each time your chin drops down, that is a beat.", gap: hold, show: scene([el("div", { class: "pic", text: "✋🙂" })]) });
    return frames;
  }
  async function clapLesson(run) {
    await pictureShow(run, "Words have beats", clapFrames(run), "Let's clap together");
    await clapAlong(run, "snowman", true);
    await clapAlong(run, "banana", false);
  }
  /* The lesson for one sound game: the idea, worked examples, then one done together. */
  async function paLesson(run, kind) {
    if (kind === "syll") return clapLesson(run);
    const Lz = C.paLessons[kind], few = (run.reader.age || 7) <= 4, hold = few ? 800 : 650;
    await pictureShow(run, Lz.title, paFrames(run, kind), "Let's do one together");
    return paTogether(run, kind);
  }
  function paFrames(run, kind) {
    /* ex: how slowly worked examples go (Grown-ups > Pip's pace) */
    const Lz = C.paLessons[kind], few = (run.reader.age || 7) <= 4, frames = [], ex = Voice.pace().ex, hold = Math.round((few ? 800 : 650) * ex);
    const X = function (g) { return Math.round(g * ex); };
    const scene = function (nodes) { return function (stage) { stage.textContent = ""; nodes.forEach(function (n) { stage.appendChild(n); }); }; };
    frames.push({ text: Lz.idea, show: function (stage) { stage.textContent = ""; } });
    if (kind === "blend") {
      Lz.yes.forEach(function (ex, n) {
        const a = demoCard(ex[0]), plus = el("span", { class: "op", text: "+" }), b = demoCard(ex[1]), eq = el("span", { class: "op", text: "=" }), c = demoCard(ex[2]);
        c.hidden = true; eq.hidden = true;
        frames.push({ text: n ? "Listen again." : "Listen.", gap: hold, show: function (stage) { scene([a, plus, b, eq, c])(stage); } });
        /* The examples are where a young child learns the game: a clear stop between the two
           halves, and a longer one before they are put together. */
        frames.push(partLine(ex[0], ex[2], false, { gap: X(few ? 450 : 300), show: function () { a.classList.add("lit"); } }));
        frames.push(partLine(ex[1], ex[2], true, { gap: few ? X(900) : hold, show: lit(b) }));
        frames.push({ text: "Together they make " + ex[2] + ".", gap: few ? X(1100) : hold, show: function () { c.hidden = false; eq.hidden = false; lit(c)(); } });
      });
    } else if (kind === "syll") {
      Lz.yes.forEach(function (ex, n) {
        const whole = ex[ex.length - 1], parts = ex.length > 1 ? ex.slice(0, -1) : ex;
        const pic = el("div", { class: "pic", text: picOf(whole) }), pads = parts.map(function (t) { return el("div", { class: "pad", text: "👏" }); });
        const row = el("div", { class: "pads" }, pads), label = el("p", { class: "prompt", text: whole });
        frames.push({ text: (n ? "Listen again. " : "Listen and clap. ") + cap(parts[0]) + ".", gap: hold, show: function (stage) { scene([pic, label, row])(stage); pads[0].classList.add("lit"); } });
        parts.slice(1).forEach(function (t, k) { frames.push({ text: cap(t) + ".", gap: hold, show: lit(pads[k + 1]) }); });
        frames.push({ text: cap(whole) + " has " + (parts.length === 1 ? "one beat." : parts.length + " beats."), gap: hold, show: function () { pads.forEach(function (x) { x.classList.add("lit"); }); } });
      });
    } else {
      const same = kind === "rhyme" ? " rhyme." : " start the same.", diff = kind === "rhyme" ? " do not rhyme." : " do not start the same.";
      const pairs = Lz.yes.map(function (x) { return { w: x, ok: true }; });
      pairs.splice(1, 0, { w: Lz.no[0], ok: false });        /* fits, does not fit, fits: the contrast teaches it */
      pairs.forEach(function (pr, n) {
        const a = demoCard(pr.w[0]), b = demoCard(pr.w[1]), v = el("div", { class: "verdict " + (pr.ok ? "yes" : "no"), text: pr.ok ? "✓" : "✗" });
        v.hidden = true;
        frames.push({ text: (n ? "Now listen. " : "Listen. ") + cap(pr.w[0]) + ".", gap: hold, show: function (stage) { scene([a, b, v])(stage); a.classList.add("lit"); } });
        frames.push({ text: cap(pr.w[1]) + ".", gap: few ? X(950) : hold, show: lit(b) });
        frames.push({ text: cap(pr.w[0]) + " and " + pr.w[1] + (pr.ok ? same : diff), gap: few ? X(1100) : hold, show: function () { v.hidden = false; a.classList.add("lit"); b.classList.add("lit"); } });
      });
    }
    return frames;
  }
  /* We do: the same kind of question, with the answer glowing once it has been read out. */
  async function paTogether(run, kind) {
    const Lz = C.paLessons[kind], few = (run.reader.age || 7) <= 4, hold = few ? 800 : 650;
    const T = Lz.together;
    if (kind === "blend") {
      const others = E.shuffle(Object.keys(C.pics).filter(function (w) { return w !== T[2] && w.indexOf(T[0]) < 0 && w.indexOf(T[1]) < 0; })).slice(0, few ? 1 : 2);
      const ch = E.shuffle([T[2]].concat(others));
      await ask(run, { lead: "Together", prompt: "Which picture is it?", parts: [T[0], T[1]], guide: true, say: ["Let's do one together.", partLine(T[0], T[2], false, { id: "p0", gap: hold }), partLine(T[1], T[2], true, { id: "p1", gap: hold }), { text: "Put them together. Which picture is it?", id: "pall", gap: hold }],
        choices: ch.map(function (w) { return { label: w, emoji: picOf(w) }; }), answer: ch.indexOf(T[2]), onRight: function () { return "Yes! " + cap(T[0]) + " and " + T[1] + " make " + T[2] + "."; } });
    } else if (kind === "syll") {
      const whole = T[T.length - 1], n = T.length - 1, nums = few ? [1, 2, 3] : [1, 2, 3, 4];
      await ask(run, { lead: "Together", prompt: "How many beats in " + whole + "?", show: { emoji: picOf(whole), word: whole }, guide: true,
        say: ["Let's do one together. Clap with me."].concat(beatLines(whole, function () { clapSound(); }, hold), [{ text: "How many beats in " + whole + "?", gap: hold }]),
        choices: nums.map(function (k) { return { label: String(k), emoji: "👏".repeat(k) }; }), answer: n - 1, onRight: function () { return "Yes! " + cap(whole) + " has " + n + " beats."; } });
    } else {
      const ch = E.shuffle([T.right, T.wrong]), q = kind === "rhyme" ? "Which one rhymes with " + T.ask + "?" : "Which one starts like " + T.ask + "?";
      await ask(run, { lead: "Together", prompt: q, show: { emoji: picOf(T.ask), word: T.ask }, guide: true, say: ["Let's do one together.", q], options: ch,
        choices: ch.map(function (w) { return { label: w, emoji: picOf(w) }; }), answer: ch.indexOf(T.right),
        onRight: function () { return "Yes! " + cap(T.ask) + " and " + T.right + (kind === "rhyme" ? " rhyme." : " start the same."); } });
    }
  }
  /* How a sound-game lesson begins, for making its speech ahead of time. */
  function paOpening(kind, run) {
    const frames = kind === "syll" ? clapFrames(run) : paFrames(run, kind);
    return frames.map(function (f) { return { text: f.text, ipa: f.ipa, short: f.short, speed: f.speed }; });
  }
  /* One item of a sound game, with the choices read slowly and feedback that says why. */
  function paAsk(it, remind) {
    const o = { prompt: it.prompt, show: it.show ? { emoji: it.show.emoji, word: it.kind === "syll" ? null : it.show.word } : null,
      choices: it.choices.map(function (c) { return { label: c.word, emoji: c.emoji }; }), answer: it.answer };
    const lead = remind ? [remind] : [];
    if (it.kind === "rhyme" || it.kind === "first") {
      const fits = it.kind === "rhyme" ? " rhyme." : " start the same.", not = it.kind === "rhyme" ? " They do not rhyme." : " They do not start the same.";
      o.target = it.ask;
      o.say = lead.concat([it.q]); o.options = it.choices.map(function (c) { return c.word; });
      o.onWrong = function (i) { return cap(it.ask) + ". " + cap(it.choices[i].word) + "." + not + " Try again."; };
      o.onRight = function () { return "Yes! " + cap(it.ask) + " and " + it.right + fits; };
    } else if (it.kind === "blend") {
      o.prompt = "Which picture is it?"; o.parts = it.parts.slice(0, 2);
      o.say = lead.concat([it.q, partLine(it.parts[0], it.right, false, { id: "p0", gap: 750 }), partLine(it.parts[1], it.right, true, { id: "p1", gap: 750 }), { text: "Put them together. Which picture is it?", id: "pall", gap: 750 }]);
      o.onWrong = function () { return [{ text: "Not yet. Listen again." }, partLine(it.parts[0], it.right, false, { id: "p0", gap: 600 }), partLine(it.parts[1], it.right, true, { id: "p1", gap: 600 }), { text: "Put them together.", id: "pall", gap: 600 }]; };
      o.onRight = function () { return "Yes! " + cap(it.right) + "."; };
    } else {
      const n = it.count, model = padRow(n), little = ((S.reader && S.reader.age) || 7) <= 4;
      o.extra = el("div", { class: "clapzone" }, [model]);
      o.prompt = "How many claps in " + it.ask + "?"; o.target = it.ask;
      const clapOut = function () { return beatLines(it.ask, function (i) { model.hidden = false; if (model.children[i]) model.children[i].classList.add("lit"); clapSound(); }, 800); };
      /* Three- and four-year-olds count the claps they hear. Older readers clap the word themselves. */
      o.say = little ? lead.concat([{ text: "Listen, and count the claps." }], clapOut(), [{ text: "How many claps?", gap: 800 }])
        : lead.concat(["Clap the beats in " + it.ask + ".", { text: cap(it.ask) + ".", gap: 800 }, { text: "How many claps?", gap: 800 }]);
      model.hidden = !little;
      o.onWrong = function (i, dry) { if (!dry) Array.prototype.forEach.call(model.children, function (p) { p.classList.remove("lit"); }); return [{ text: "Not yet. Listen, and count the claps." }].concat(clapOut(), [{ text: "How many claps?", gap: 700 }]); };
      o.onRight = function () { return "Yes! " + cap(it.ask) + " has " + (it.count === 1 ? "one beat." : it.count + " beats."); };
    }
    return o;
  }
  A.pa = async function (a, run) {
    const r = run.reader, few = (r.age || 7) <= 4, out = { n: 0, c: 0 }, queue = a.kinds.slice(), met = {};
    let extra = 0, made = a._first || null;
    a._first = null;
    /* While one question is being answered, the next one is chosen and its speech is made. */
    const lookAhead = function () {
      made = null;
      const kind = queue[0];
      if (!kind || !Voice.prime) return;
      if (!met[kind] && E.paNeedsLesson(r, kind)) { ahead(paOpening(kind, run), { max: 24 }); return; }
      made = { kind: kind, it: E.makePA(kind, null, few) };
      aheadAsk(paAsk(made.it, met[kind] ? null : "Remember. " + C.paLessons[kind].idea));
    };
    while (queue.length) {
      const kind = queue.shift();
      let remind = null;
      if (!met[kind]) {
        met[kind] = 1;
        /* Teach it before asking. Once it has been taught and is going well, one sentence is enough. */
        if (E.paNeedsLesson(r, kind)) {
          await paLesson(run, kind); E.paTaught(r, kind);
          /* The lesson already included one done together, so one fewer on their own keeps it short. */
          const k2 = queue.lastIndexOf(kind);
          if (k2 >= 1) queue.splice(k2, 1);
        }
        else remind = "Remember. " + C.paLessons[kind].idea;
      }
      const it = made && made.kind === kind ? made.it : E.makePA(kind, null, few);
      const asked = ask(run, paAsk(it, remind));
      lookAhead();
      const first = await asked;
      E.notePA(r, kind, first);
      out.n++;
      if (first) out.c++; else if (extra < 2) { extra++; queue.push(kind); }   /* a guess earns another go */
    }
    return out;
  };

  /* ================= Letters: meet a Letter Friend =================
     Each letter is drawn so its shape is a picture of its key word (s is a snake), which helps
     children learn letter sounds about twice as well as a picture beside the letter. The picture
     fades as the letter becomes familiar. Then: how the mouth makes the sound, a body action to
     do while saying it, the letter's name, and the child says the sound (choral response). When a
     grown-up has recorded the real sounds, Pip plays the sound itself. */
  const ART = function () { return RR.art || null; };
  function letterLines(l) { return meetLines(l, true, 1).map(function (x) { return x.text ? x : null; }).filter(Boolean); }
  function hasSound(g) { return !!(P.Sounds && P.Sounds.has(g)); }
  /* A recorded sound, with words to say instead when it has not been recorded. */
  function soundOrWords(g, words, extra) { return Object.assign({ sound: g, alt: words || keyLine(g) }, extra || {}); }
  function meetLines(l, intro, pic) {
    const info = C.letters[l], art = ART() && ART().letters[l], U = l.toUpperCase(), lines = [];
    const key = info.key, rec = hasSound(l);
    lines.push({ text: intro ? "Meet a new letter friend!" : "Here is a letter friend you know.", id: "hello" });
    if (pic > 0 && art) lines.push({ text: "This letter looks like " + (/^[aeiou]/.test(key) ? "an " : "a ") + key + ".", id: "pic", gap: 500 });
    lines.push({ text: cap(key) + (info.end ? " ends with this letter's sound." : " starts with this letter's sound."), id: "starts", gap: 450 });
    if (rec) lines.push({ text: "Listen.", id: "listen", gap: 400 }, { sound: l, id: "snd", gap: 350 }, { sound: l, id: "snd2", gap: 600 });
    else lines.push({ text: "Say " + key + " slowly, and listen for the " + (info.end ? "last" : "first") + " sound.", id: "listen", gap: 450 });
    if (intro && art) lines.push({ text: "Here is how to make the sound. " + art.tip, id: "mouth", gap: 600 });
    if (art) lines.push({ text: (intro ? "Let's move! " : "") + art.act + " Say the sound while you do it.", id: "act", gap: 600 });
    lines.push({ text: "This letter's name is " + U + ".", id: "name", gap: 600 });
    if (pic > 0 && art && intro) lines.push({ text: "Here it is all by itself.", id: "plain", gap: 600 });
    lines.push(rec ? { text: "Your turn. Say the sound with me.", id: "you", gap: 600 } : { text: "Your turn. Say the " + (info.end ? "last" : "first") + " sound in " + key + ".", id: "you", gap: 600 });
    if (rec) lines.push({ sound: l, id: "snd3", gap: 300 });
    return lines;
  }
  A.letter = async function (a, run) {
    const r = run.reader;
    for (let k = 0; k < a.letters.length; k++) {
      const l = a.letters[k], info = C.letters[l], art = ART() && ART().letters[l];
      const intro = !!a.introduce || !r.letters[l] || (r.letters[l][0] || 0) < 1;
      const pic = art ? (intro ? 1 : ART().pictureFor(r.letters[l])) : 0;
      const lines = meetLines(l, intro, pic);
      const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
      const big = art ? ART().svg(l, { picture: pic }) : el("div", { class: "glyph", text: l });
      const friend = el("button", { class: "friend" + (pic > 0 ? " picture" : " plain"), type: "button", "aria-label": "Hear " + l + " again" }, [big]);
      const pair = el("div", { class: "upper", text: l.toUpperCase() + " " + l });
      const keyCard = el("div", { class: "mcard keycard hidden" }, [el("span", { class: "emo", text: info.emoji }), el("b", { text: info.key })]);
      const actCard = art ? el("div", { class: "mcard actcard hidden" }, [el("span", { class: "emo", text: "🙌" }), el("span", { text: art.act })]) : null;
      const sayCard = el("div", { class: "mcard saycard hidden" }, [el("span", { class: "emo", text: "🗣️" }), el("b", { text: "Say it!" })]);
      const soundBtn = el("button", { class: "btn quiet", type: "button", text: hasSound(l) ? "🔊 Hear the sound" : "🔊 Hear it again" });
      act([
        el("div", { class: "meet" }, [
          el("div", { class: "meetleft" }, [friend, pair]),
          el("div", { class: "meetright" }, [keyCard, actCard, sayCard]),
        ]),
        el("div", { class: "row center" }, [soundBtn, next]),
        !hasSound(l) ? el("p", { class: "hint small", text: "Grown-ups: say the sound together. It is the " + (info.end ? "last" : "first") + " sound in \"" + info.key + "\", not the letter's name." }) : null,
      ]);
      const show = function (node) { if (node) node.classList.remove("hidden"); };
      Voice.lineCb = function (e) {
        if (!e) return;
        if (e.id === "pic" || e.id === "starts") show(keyCard);
        if (e.id === "snd" || e.id === "snd2" || e.id === "snd3") { friend.classList.remove("pulse"); void friend.offsetWidth; friend.classList.add("pulse"); }
        if (e.id === "act") { show(actCard); actCard.classList.add("wiggle"); }
        if (e.id === "plain") { friend.classList.remove("picture"); friend.classList.add("plain"); }
        if (e.id === "you") show(sayCard);
      };
      const replay = function () { Sfx.wake(); Voice.say(hasSound(l) ? [{ sound: l }, { sound: l, gap: 450 }] : keyLine(l), { quiet: true }); };
      friend.addEventListener("click", replay);
      soundBtn.addEventListener("click", replay);
      const spoken = Voice.say(lines, { quiet: true }).then(function () { show(keyCard); show(actCard); show(sayCard); });
      gate(next, spoken, lines.reduce(function (m, x) { return m + (x.text || "").length + (x.sound ? 12 : 0); }, 0));
      if (a.letters[k + 1]) { const nl = a.letters[k + 1]; ahead(meetLines(nl, !!a.introduce || !r.letters[nl], 1)); }
      await click(run, next);
      Voice.lineCb = null;
      if (a.introduce && run.reader.unit.intro && run.reader.unit.intro.indexOf(l) < 0) run.reader.unit.intro.push(l);
    }
    return null;
  };
  /* ================= Write it: watch, trace, then write by hand =================
     Writing letters by hand helps children recognise them, and writing freehand helps more than
     tracing alone (Longcamp et al. 2005; James & Engelhardt 2012). Stroke order is not enforced:
     for the youngest it gets in the way (Merritt et al. 2020). Nothing here can be failed. */
  const SVGNS = "http://www.w3.org/2000/svg";
  function sv(tag, attrs) { const n = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }
  function writePad(l) {
    /* (a capital has its strokes in art.caps and takes its colour from the small letter) */
    const art = ART(), up = art.caps && art.caps[l], d = up ? { strokes: up, color: art.letters[l.toLowerCase()].color } : art.letters[l], pts = art.points(l, 2.5);
    const wrap = el("div", { class: "wpad" });
    const g = sv("svg", { viewBox: "0 0 100 124", class: "padsvg" });
    [[12, "4 4", "#c5cee0"], [48, "4 4", "#9fb0d0"], [96, "", "#6b7fae"], [116, "4 4", "#dfe5ef"]].forEach(function (ln) {
      g.appendChild(sv("line", { x1: 4, x2: 96, y1: ln[0], y2: ln[0], stroke: ln[2], "stroke-width": ln[0] === 96 ? 1.4 : 0.9, "stroke-dasharray": ln[1] }));
    });
    const model = sv("g", { class: "model" }), starts = sv("g", { class: "starts" }), anim = sv("g", { class: "anim" });
    d.strokes.forEach(function (p, i) {
      model.appendChild(sv("path", { d: p, fill: "none", stroke: "#e3e8f2", "stroke-width": 15, "stroke-linecap": "round", "stroke-linejoin": "round", "data-i": i }));
      const st = pts[i].pts[0], nx = pts[i].pts[Math.min(4, pts[i].pts.length - 1)];
      starts.appendChild(sv("circle", { cx: st.x, cy: st.y, r: 5.5, fill: "#2e9e5b", stroke: "#fff", "stroke-width": 1.5 }));
      const num = sv("text", { x: st.x, y: st.y + 2.4, "text-anchor": "middle", "font-size": 6.5, "font-weight": 700, fill: "#fff", "font-family": "sans-serif" });
      num.textContent = String(i + 1);
      starts.appendChild(num);
      const ang = Math.atan2(nx.y - st.y, nx.x - st.x);
      starts.appendChild(sv("path", { d: "M" + (st.x + Math.cos(ang) * 9) + "," + (st.y + Math.sin(ang) * 9) + " l" + (Math.cos(ang + 2.6) * 4) + "," + (Math.sin(ang + 2.6) * 4) + " M" + (st.x + Math.cos(ang) * 9) + "," + (st.y + Math.sin(ang) * 9) + " l" + (Math.cos(ang - 2.6) * 4) + "," + (Math.sin(ang - 2.6) * 4), stroke: "#2e9e5b", "stroke-width": 1.8, "stroke-linecap": "round", fill: "none" }));
      anim.appendChild(sv("path", { d: p, fill: "none", stroke: d.color === "#ffffff" ? INKC : d.color, "stroke-width": 11, "stroke-linecap": "round", "stroke-linejoin": "round", "data-i": i, "stroke-dasharray": pts[i].len + 1, "stroke-dashoffset": pts[i].len + 1 }));
    });
    g.appendChild(model); g.appendChild(anim); g.appendChild(starts);
    const cv = el("canvas", { class: "padink" });
    wrap.appendChild(g); wrap.appendChild(cv);
    const P2 = { wrap: wrap, ink: [], mode: "watch", onLift: null, color: d.color === "#ffffff" ? INKC : d.color };
    let drawing = null;
    function size() {
      const rc = wrap.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = Math.max(1, Math.round(rc.width * dpr)); cv.height = Math.max(1, Math.round(rc.height * dpr));
      redraw();
    }
    function toLocal(e) { const rc = cv.getBoundingClientRect(); return { x: (e.clientX - rc.left) / rc.width * 100, y: (e.clientY - rc.top) / rc.height * 124 }; }
    function redraw() {
      const c = cv.getContext("2d"), sx = cv.width / 100, sy = cv.height / 124;
      c.clearRect(0, 0, cv.width, cv.height);
      c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#ff7a1a"; c.lineWidth = 8 * sx;
      P2.ink.forEach(function (st) {
        if (!st.length) return;
        c.beginPath(); c.moveTo(st[0].x * sx, st[0].y * sy);
        if (st.length === 1) c.lineTo(st[0].x * sx + 0.1, st[0].y * sy);
        for (let i = 1; i < st.length; i++) c.lineTo(st[i].x * sx, st[i].y * sy);
        c.stroke();
      });
    }
    cv.addEventListener("pointerdown", function (e) {
      if (P2.mode !== "trace" && P2.mode !== "write") return;
      e.preventDefault(); Sfx.wake();
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      drawing = [toLocal(e)]; P2.ink.push(drawing); redraw();
    });
    cv.addEventListener("pointermove", function (e) { if (!drawing) return; e.preventDefault(); drawing.push(toLocal(e)); redraw(); });
    const lift = function () { if (!drawing) return; drawing = null; if (P2.onLift) P2.onLift(); };
    cv.addEventListener("pointerup", lift); cv.addEventListener("pointercancel", lift); cv.addEventListener("pointerleave", lift);
    P2.size = size;
    P2.clear = function () { P2.ink = []; redraw(); Array.prototype.forEach.call(model.children, function (m) { m.setAttribute("stroke", "#e3e8f2"); }); };
    P2.setMode = function (m) {
      P2.mode = m; wrap.dataset.mode = m;
      model.style.display = m === "write" ? "none" : "";
      starts.style.display = m === "trace" ? "" : "none";
      anim.style.display = m === "watch" ? "" : "none";
    };
    /* Draw the letter stroke by stroke. Resolves when done. */
    P2.watch = function () {
      P2.setMode("watch");
      const paths = Array.prototype.slice.call(anim.children);
      paths.forEach(function (p, i) { p.style.transition = "none"; p.setAttribute("stroke-dashoffset", pts[i].len + 1); });
      void wrap.offsetWidth;
      let t = 250;
      paths.forEach(function (p, i) {
        const ms = Math.max(650, pts[i].len * 14);
        setTimeout(function () { p.style.transition = "stroke-dashoffset " + ms + "ms ease-in-out"; p.setAttribute("stroke-dashoffset", 0); }, t);
        t += ms + 250;
      });
      return pause(t + 200);
    };
    /* How much of each stroke has ink near it (0..1 each). */
    P2.coverage = function (tol) {
      const flat = [].concat.apply([], P2.ink), t2 = tol * tol;
      return pts.map(function (st) {
        if (!flat.length) return 0;
        let hit = 0;
        st.pts.forEach(function (p) { for (let i = 0; i < flat.length; i++) { const dx = flat[i].x - p.x, dy = flat[i].y - p.y; if (dx * dx + dy * dy <= t2) { hit++; break; } } });
        return hit / st.pts.length;
      });
    };
    P2.markDone = function (cov, need) { Array.prototype.forEach.call(model.children, function (m, i) { m.setAttribute("stroke", cov[i] >= need ? "#bfe8cf" : "#e3e8f2"); }); };
    /* For freehand writing: how close the drawing is to the letter, after moving and sizing the
       drawing onto the letter's box (children write at any size and place). 0..1. */
    P2.likeness = function () {
      const flat = [].concat.apply([], P2.ink);
      if (flat.length < 6) return 0;
      const all = [].concat.apply([], pts.map(function (s2) { return s2.pts; }));
      const box = function (a) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; a.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); return { x0: x0, y0: y0, w: Math.max(4, x1 - x0), h: Math.max(4, y1 - y0) }; };
      const bi = box(flat), bm = box(all);
      const sc = Math.min(bm.w / bi.w, bm.h / bi.h) || 1;
      const ink = flat.map(function (p) { return { x: bm.x0 + (p.x - bi.x0) * sc + (bm.w - bi.w * sc) / 2, y: bm.y0 + (p.y - bi.y0) * sc + (bm.h - bi.h * sc) / 2 }; });
      const t2 = 13 * 13;
      const near = function (a, b) { let hit = 0; a.forEach(function (p) { for (let i = 0; i < b.length; i++) { const dx = b[i].x - p.x, dy = b[i].y - p.y; if (dx * dx + dy * dy <= t2) { hit++; break; } } }); return hit / a.length; };
      return Math.min(near(all, ink), near(ink, all));
    };
    return P2;
  }
  const INKC = "#1f2a4d";
  A.write = async function (a, run) {
    const r = run.reader, little = (r.age || 6) <= 4, out = { n: 0, c: 0 };
    if (!ART()) return null;
    for (let k = 0; k < a.letters.length; k++) {
      const l = a.letters[k], d = ART().letters[l], U = l.toUpperCase();
      if (!d) continue;
      const pad = writePad(l);
      const side = el("div", { class: "padside" }, [ART().svg(l, { picture: 0 }), el("span", { class: "muted small", text: "Look here" })]);
      side.hidden = true;
      const label = el("p", { class: "prompt", text: "Watch how to write " + l + "." });
      const again = el("button", { class: "btn quiet", type: "button", text: "Watch again" });
      const clear = el("button", { class: "btn quiet", type: "button", text: "Clear" });
      const done = el("button", { class: "btn", type: "button", text: "Done", "data-primary": true });
      const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
      clear.hidden = true; done.hidden = true; next.hidden = true;
      act([label, el("div", { class: "padrow" }, [pad.wrap, side]), el("div", { class: "row center" }, [again, clear, done, next])]);
      requestAnimationFrame(pad.size);
      window.addEventListener("resize", pad.size);
      const watch = function () { Sfx.wake(); return Promise.all([pad.watch(), Voice.say([{ text: "Let's write the letter " + U + ". Watch." }, { text: d.dir, gap: 300 }], { quiet: true })]); };
      again.addEventListener("click", function () { if (pad.mode === "watch") watch(); else { const m = pad.mode; watch().then(function () { pad.setMode(m); }); } });
      await until(run, watch());
      /* Trace */
      const need = little ? 0.45 : 0.6;
      label.textContent = "Trace " + l + " with your finger.";
      pad.setMode("trace"); clear.hidden = false; next.hidden = false; next.textContent = "Skip";
      Voice.say("Now trace it with your finger. Start at the green dot.", { quiet: true });
      const traced = await until(run, new Promise(function (res) {
        pad.onLift = function () {
          const cov = pad.coverage(10);
          pad.markDone(cov, need);
          if (cov.every(function (c) { return c >= need; })) res(true);
        };
        clear.onclick = function () { pad.clear(); };
        next.onclick = function () { res(false); };
      }));
      pad.onLift = null;
      out.n++;
      if (traced) { out.c++; star(run); Sfx.good(); P.burst(pad.wrap, 14); Coach.cheer(); await until(run, Promise.race([Voice.say("You traced it! Nice and careful.", { quiet: true }), pause(3500)])); }
      /* Write it freehand */
      pad.clear(); pad.setMode("write"); side.hidden = false;
      label.textContent = "Now write " + l + " all by yourself.";
      next.hidden = true; done.hidden = false; done.disabled = true;
      Voice.say("Now write it all by yourself. Look at the little one if you need help. Then tap Done.", { quiet: true });
      pad.onLift = function () { done.disabled = pad.ink.length === 0; };
      clear.onclick = function () { pad.clear(); done.disabled = true; };
      await click(run, done);
      pad.onLift = null;
      const like = pad.likeness();
      out.n++;
      done.hidden = true; clear.hidden = true; again.hidden = true;
      let say;
      if (like >= 0.5) { out.c++; star(run); Sfx.win(); P.burst(pad.wrap, 24); Coach.cheer(); say = "Wow! That looks just like " + U + ". You took your time."; label.textContent = "⭐ Beautiful " + l + "!"; }
      else if (like >= 0.25) { star(run); Sfx.good(); say = "Nice work! You wrote " + U + ". Next time, start at the top."; label.textContent = "Nice " + l + "!"; }
      else { say = "Good try! Writing letters takes practice. We will do it again soon."; label.textContent = "Good try!"; }
      next.hidden = false; next.textContent = "Next";
      window.removeEventListener("resize", pad.size);
      const spoken = Voice.say(say, { quiet: true });
      gate(next, spoken, say.length);
      await click(run, next);
    }
    return out;
  };
  /* ================= Sing the alphabet =================
     The traditional alphabet song (the tune is centuries old and free to use), played on a music
     box while each letter lights up, so the child sings along and links each name to its shape.
     Singing and rhythm give a small boost to hearing the sounds in words (Gordon et al. 2015). */
  const ABC_SONG = (function () {
    const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81;
    /* [letter or word, midi, beats] */
    const words = [["A", C5, 1], ["B", C5, 1], ["C", G5, 1], ["D", G5, 1], ["E", A5, 1], ["F", A5, 1], ["G", G5, 2],
      ["H", F5, 1], ["I", F5, 1], ["J", E5, 1], ["K", E5, 1], ["L", D5, 0.5], ["M", D5, 0.5], ["N", D5, 0.5], ["O", D5, 0.5], ["P", C5, 2],
      ["Q", G5, 1], ["R", G5, 1], ["S", F5, 2], ["T", E5, 1], ["U", E5, 1], ["V", D5, 2],
      ["W", G5, 2], ["X", F5, 2], ["Y", E5, 1], ["and", E5, 1], ["Z", D5, 2],
      ["Now", C5, 1], ["I", C5, 1], ["know", G5, 1], ["my", G5, 1], ["A", A5, 1], ["B", A5, 1], ["C's.", G5, 2],
      ["Next", F5, 1], ["time", F5, 1], ["won't", E5, 1], ["you", E5, 1], ["sing", D5, 1], ["with", D5, 1], ["me?", C5, 2]];
    const C3 = 48, F3 = 53, G3 = 55;
    const line = [[C3, 2], [C3, 2], [F3, 2], [C3, 2]], line2 = [[F3, 2], [C3, 2], [G3, 2], [C3, 2]], line3 = [[C3, 2], [F3, 2], [C3, 2], [G3, 2]];
    return { words: words, notes: words.map(function (w) { return [w[1], w[2]]; }), bass: [].concat(line, line2, line3, line3, line, line2) };
  })();
  A.song = async function (a, run) {
    if (S.settings.mute) return null;
    const W = ABC_SONG.words, tiles = [], extra = [];
    const rows = [[0, 7], [7, 16], [16, 22], [22, 27]].map(function (rg) {
      return el("div", { class: "abcrow" }, W.slice(rg[0], rg[1]).map(function (w, i) {
        const idx = rg[0] + i, isL = w[0].length === 1;
        const t = el("span", { class: isL ? "abc" : "abcword", text: isL ? w[0] + w[0].toLowerCase() : w[0] });
        tiles[idx] = t;
        return t;
      }));
    });
    const tail = el("div", { class: "abclines" }, [el("p", {}, W.slice(27, 34).map(function (w, i) { const t = el("span", { class: "abcword", text: w[0] + " " }); tiles[27 + i] = t; return t; })),
      el("p", {}, W.slice(34).map(function (w, i) { const t = el("span", { class: "abcword", text: w[0] + " " }); tiles[34 + i] = t; return t; }))]);
    const again = el("button", { class: "btn quiet", type: "button", text: "🎵 Sing again" });
    const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
    again.hidden = true;
    act([el("h2", { text: "🎵 The alphabet song" }), el("div", { class: "abcboard" }, rows.concat([tail])), el("div", { class: "row center" }, [again, next])]);
    const light = function (i) { tiles.forEach(function (t, k) { if (t) { t.classList.toggle("now", k === i); if (k < i) t.classList.add("sung"); } }); };
    const sing = async function () {
      tiles.forEach(function (t) { if (t) t.classList.remove("now", "sung"); });
      again.hidden = true;
      const full = await P.Music.play(ABC_SONG, { bpm: (run.reader.age || 5) <= 4 ? 80 : 90, onNote: light });
      tiles.forEach(function (t) { if (t) t.classList.remove("now"); });
      again.hidden = false;
      return full;
    };
    again.addEventListener("click", function () { Voice.stop(); sing(); });
    next.disabled = true;
    await until(run, Voice.say([{ text: "Let's sing the alphabet song!" }, { text: "Sing along, and watch each letter light up.", gap: 300 }], { quiet: true }));
    /* The song plays to the end, but a grown-up can move on after a little while. */
    let sang = false;
    const early = setTimeout(function () { next.disabled = false; }, 12000);
    sing().then(function (full) {
      if (!full || run.cancelled || !next.isConnected) return;
      sang = true; star(run); Coach.cheer(); next.disabled = false;
      Voice.say("Great singing!", { quiet: true });
    });
    await click(run, next);
    clearTimeout(early);
    P.Music.stop();
    return { n: 1, c: sang ? 1 : 0 };
  };
  /* ================= Word chains: change one sound =================
     sat → sit → pit → pin. The child hears the new word, finds the sound that changed, and picks
     the letter for it. Hearing which sound changed is phonemic awareness; choosing the letter is
     spelling; reading the new word is decoding (UFLI Foundations; Blevins). */
  A.chain = async function (a, run) {
    const words = a.words || [], out = { n: 0, c: 0 };
    if (words.length < 3) return null;
    const pool = {};
    words.forEach(function (w) { E.graphemes(w).forEach(function (g) { pool[g.g] = 1; }); });
    (a.letters || []).forEach(function (l) { pool[l] = 1; });
    let cur = E.graphemes(words[0]).map(function (g) { return g.g; });
    const tiles = cur.map(function (g) { return el("button", { class: "stile chaintile", type: "button" }, [el("span", { class: "ltr", text: g })]); });
    const row = el("div", { class: "stiles" }, tiles);
    const trail = el("div", { class: "chaintrail" }, [el("span", { class: "chip", text: words[0] })]);
    const choiceBox = el("div", { class: "choices" });
    const prompt = el("p", { class: "prompt", text: "This word is " + words[0] + "." });
    act([el("h2", { text: "🔗 Word chain" }), trail, row, prompt, choiceBox]);
    const refresh = function () { tiles.forEach(function (t, i) { t.querySelector(".ltr").textContent = cur[i]; }); };
    const sayWord = function (w, lead) { return Voice.say([{ text: (lead || "The word is ") + w + "." }], { quiet: true }); };
    tiles.forEach(function (t, i) { t.addEventListener("click", function () { if (t.dataset.pick !== "1") { Sfx.wake(); Voice.say([soundOrWords(cur[i])], { quiet: true }); } }); });
    await until(run, Voice.say([{ text: "Let's make a word chain! We change one sound at a time." }, { text: "This word is " + words[0] + ".", gap: 400 }], { quiet: true }));
    for (let k = 1; k < words.length; k++) {
      const next = E.graphemes(words[k]).map(function (g) { return g.g; });
      let at = -1;
      for (let i = 0; i < next.length; i++) if (next[i] !== cur[i]) at = i;
      if (at < 0 || next.length !== cur.length) break;
      const from = words[k - 1], to = words[k];
      out.n++;
      let clean = true;
      /* 1. Which sound changed? */
      prompt.textContent = "Change " + from + " to " + to + ". Which sound changes? Tap it.";
      tiles.forEach(function (t) { t.dataset.pick = "1"; t.classList.add("pickable"); t.classList.remove("lit", "wrong", "said"); });
      choiceBox.textContent = "";
      const ask1 = Voice.say([{ text: "Change " + from + " to " + to + "." }, { text: "Which sound changes? Tap it.", gap: 400 }], { quiet: true });
      ahead(["Yes! Now, which letter makes " + to + "?"]);
      await until(run, new Promise(function (res) {
        let wrong = 0;
        tiles.forEach(function (t, i) {
          t.onclick = function () {
            if (t.dataset.pick !== "1") return;
            Sfx.wake();
            if (i === at) { Sfx.good(); tiles.forEach(function (x) { x.onclick = null; x.dataset.pick = "0"; x.classList.remove("pickable"); }); res(); return; }
            wrong++; clean = false; Sfx.bad(); t.classList.remove("wrong"); void t.offsetWidth; t.classList.add("wrong");
            const where = at === 0 ? "first" : at === cur.length - 1 ? "last" : "middle";
            Voice.say([{ text: "Listen. " + cap(from) + ". " + cap(to) + "." }, { text: "The " + where + " sound changes.", gap: 400 }], { quiet: true });
            if (wrong >= 2) { tiles[at].classList.add("glow"); }
          };
        });
        void ask1;
      }));
      tiles[at].classList.remove("glow");
      tiles[at].classList.add("empty");
      tiles[at].querySelector(".ltr").textContent = "?";
      /* 2. Which letter? */
      const others = Object.keys(pool).filter(function (g) { return g !== next[at] && g !== cur[at] && g.length <= next[at].length + 1; });
      const pick = E.shuffle([next[at], cur[at]].concat(E.shuffle(others).slice(0, 1))).filter(function (g, i, arr) { return arr.indexOf(g) === i; });
      prompt.textContent = "Which letter makes " + to + "?";
      choiceBox.textContent = "";
      const btns = pick.map(function (g) { return el("button", { class: "choice letter", type: "button", "aria-label": g }, [el("span", { text: g })]); });
      btns.forEach(function (b) { choiceBox.appendChild(b); });
      Voice.say("Yes! Now, which letter makes " + to + "?", { quiet: true });
      await until(run, new Promise(function (res) {
        btns.forEach(function (b, i) {
          b.addEventListener("click", function () {
            Sfx.wake();
            if (pick[i] === next[at]) { Sfx.good(); b.classList.add("right"); res(); return; }
            clean = false; Sfx.bad(); b.classList.add("wrong"); b.disabled = true;
            Voice.say([{ text: "That would not make " + to + "." }, soundOrWords(next[at], "Listen for the sound in " + to + ".", { gap: 300 })], { quiet: true });
          });
        });
      }));
      cur = next; refresh();
      tiles[at].classList.remove("empty");
      tiles.forEach(function (t) { t.classList.add("lit"); });
      if (clean) { out.c++; star(run); }
      trail.appendChild(el("span", { class: "link", text: "→" }));
      trail.appendChild(el("span", { class: "chip on", text: to }));
      choiceBox.textContent = "";
      prompt.textContent = "Now it says " + to + "!";
      await until(run, Promise.race([sayWord(to, "Now it says "), pause(4000)]));
    }
    P.burst(row, 20); Coach.cheer(); Sfx.win();
    prompt.textContent = "You made " + words.length + " words!";
    const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
    choiceBox.appendChild(next);
    gate(next, Voice.say("You made " + words.length + " words, one sound at a time!", { quiet: true }), 50);
    await click(run, next);
    return out;
  };
  function tapLine(l) { const info = C.letters[l]; return info.end ? "Tap the letter at the end of " + info.key + "." : "Tap the letter that starts " + info.key + "."; }
  A.soundtap = async function (a, run) {
    const items = a._items || E.soundTapItems(a.pool, a.focus, a.n), out = { n: 0, c: 0 };
    a._items = null;
    let extra = 0;
    for (let k = 0; k < items.length; k++) {
      const it = items[k], info = C.letters[it.target];
      const q = tapLine(it.target);
      const asked = ask(run, {
        prompt: "Which letter?", say: q, show: { emoji: info.emoji, word: null }, kind: "letter",
        choices: it.choices.map(function (l) { return { label: l }; }), answer: it.choices.indexOf(it.target),
        onWrong: function (i) { const w = it.choices[i]; return "That is " + w.toUpperCase() + ", like " + C.letters[w].key + ". " + q; },
        onRight: function () { const yes = "Yes! " + it.target.toUpperCase() + ", " + (info.end ? "as in " : "like ") + info.key + "."; return hasSound(it.target) ? [yes, { sound: it.target, gap: 350 }] : yes; },
      });
      if (items[k + 1]) ahead(tapLine(items[k + 1].target));
      const first = await asked;
      E.noteLetter(run.reader, it.target, first);
      out.n++;
      if (first) out.c++; else if (extra < 2) { extra++; items.push({ target: it.target, choices: E.shuffle(it.choices) }); }
    }
    return out;
  };

  /* ================= Tap the word Pip says =================
     A reader whose spoken words are tries (E.earMode) shows which words they can read by finding
     the one Pip says among words that look like it. The choices are not read out: that would give
     the answer away. */
  function wordTapLine(w) { return "Tap the word: " + w + "."; }
  A.wordtap = async function (a, run) {
    const items = a._items || E.wordTapItems(a.words, a.pool, a.n), out = { n: 0, c: 0 };
    a._items = null;
    let extra = 0;
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      const asked = ask(run, {
        lead: k === 0 ? "Find the word" : null, prompt: "Which word did Pip say?", say: wordTapLine(it.target), kind: "wordpick",
        choices: it.choices.map(function (w) { return { label: w }; }), answer: it.choices.indexOf(it.target),
        onWrong: function (i) { return "That word is " + it.choices[i] + ". " + wordTapLine(it.target); },
        onRight: function () { return "Yes! " + cap(it.target) + "."; },
      });
      if (items[k + 1]) ahead(wordTapLine(items[k + 1].target));
      const first = await asked;
      /* This is the judged evidence for the word: wrong brings it back another day. */
      if (!first) E.noteWord(run.reader, it.target, false); else if (run.reader.words[it.target]) E.noteWord(run.reader, it.target, true);
      E.notePattern(run.reader, it.target, first);
      out.n++;
      if (first) out.c++; else if (extra < 1) { extra++; items.push({ target: it.target, choices: E.shuffle(it.choices) }); }
    }
    return out;
  };

  /* ================= Word building (spelling supports reading) ================= */
  A.build = async function (a, run) {
    const out = { n: 0, c: 0 };
    for (let k = 0; k < a.words.length; k++) {
      const w = a.words[k], b = E.buildTiles(w), line = "Build the word " + w + ".";
      let pos = 0, errs = 0, finish;
      const done = new Promise(function (res) { finish = res; });
      const slots = b.parts.map(function () { return el("div", { class: "box empty", text: "·" }); });
      const tiles = b.tiles.map(function (t) {
        const btn = el("button", { class: "tile", type: "button", text: t });
        btn.addEventListener("click", function () {
          Sfx.wake();
          if (t === b.parts[pos]) {
            slots[pos].textContent = t; slots[pos].classList.remove("empty"); btn.disabled = true; pos++; Sfx.good();
            if (pos === b.parts.length) finish();
          } else { errs++; btn.classList.remove("wrong"); void btn.offsetWidth; btn.classList.add("wrong"); Sfx.bad(); }
        });
        return btn;
      });
      const askLine = el("p", { class: "prompt", text: "Build the word you hear." }), under = el("div", { class: "tiles" }, tiles);
      act([
        C.pics[w] ? el("div", { class: "pic", text: C.pics[w] }) : null,
        askLine,
        el("div", { class: "boxes" }, slots), under,
        el("button", { class: "btn quiet", type: "button", text: "Hear the word", onclick: function () { Voice.say(line, { quiet: true }); } }),
      ]);
      Coach.show("Build the word you hear. Tap the letters in order.");
      Voice.say(line, { quiet: true });
      ahead("You built " + w + ".", { pri: 2 });
      if (a.words[k + 1]) ahead("Build the word " + a.words[k + 1] + ".", { pri: 1 });
      await until(run, done);
      out.n++; if (!errs) { out.c++; star(run); }
      P.burst(slots[0].parentNode, 12); Coach.hide(); Coach.cheer(); Sfx.win();
      /* The screen itself says it is right, at once, and a button leads on (version 25: a
         five-year-old spelled "sit" and nothing seemed to happen; the praise was still being made). */
      slots.forEach(function (x) { x.classList.add("good"); });
      askLine.textContent = "Yes! You spelled " + w + "!";
      const next = el("button", { class: "btn green big", type: "button", text: "Next ▶", "data-primary": true });
      under.textContent = ""; under.appendChild(next);
      const on = new Promise(function (res) { next.addEventListener("click", res, { once: true }); });
      await until(run, Promise.race([on, Voice.say("You built " + w + ".", { quiet: true }).then(function () { return pause(1500); }), pause(9000)]));
    }
    return out;
  };

  /* ================= Reading single words ================= */
  /* Listen for one word after the mic button is pressed. Exact match only. ctl.stop ends it early. */
  function heardWord(run, btn, w, ctl) {
    const target = E.tokens(w)[0];
    /* (Pip has just said this word, so how the listening takes the reader's turn is evidence of how well it hears them.) */
    if (Mic.expect) Mic.expect([w], "word", { known: true });
    return micGo(run, btn, "Tap the microphone, then say the word.").then(function (ok) {
      if (!ok) return false;
      return until(run, new Promise(function (res) {
        const t0 = Date.now(), off = Mic.on(check), timer = setInterval(check, 250);
        function done(v) { off(); clearInterval(timer); Mic.stop(); res(v); }
        function check() {
          if (run.cancelled || ctl.stop) return done(false);
          if (E.heardWord(target, E.tokens(Mic.text()))) return done(true);
          if (Mic.busy) return;                         /* still checking what was said */
          if (Date.now() - t0 > 8000 || (Mic.state === "idle" && Date.now() - t0 > 1500)) return done(false);
        }
      }));
    });
  }
  /* Sound a word out the way a tutor does: one syllable at a time for a long word, stretched sound by
     sound for a short one, lighting each part as Pip says it, then the whole word. boxes are the
     word's parts on screen, in order. */
  function partBoxes(w, marked) {
    const syl = E.chunks(w, marked);
    const bits = syl.length > 1 ? syl : E.graphemes(w).map(function (g) { return g.g; });
    return { bits: bits, syl: syl, boxes: bits.map(function (t) { return el("div", { class: "box syl", text: t }); }) };
  }
  /* The lines for sounding a word out. A long word is said one syllable at a time (onPart(i) as
     each starts); a short word is taken a letter at a time, each named with its key word. Then
     the whole word, inside a sentence, where the voice says it best. */
  function soundLines(w, parts, lead, onPart) {
    const lines = [];
    const sl = parts.syl.length > 1 && Voice.sylLines && Voice.ready && Voice.ready() ? Voice.sylLines(w, parts.syl, onPart || null, 450) : null;
    if (sl) sl.forEach(function (l) { lines.push(l); });
    else if (parts.syl.length > 1) parts.bits.forEach(function (b2, i) { lines.push({ text: b2 + ".", id: "s" + i, gap: 450 }); });
    else parts.bits.forEach(function (b2, i) { lines.push({ text: keyLine(b2), id: "s" + i, gap: 450 }); });
    lines.push({ text: "The word is " + w + ".", id: "whole", gap: 550 });
    if (lead) lines.unshift({ text: lead });
    return lines;
  }
  async function soundOut(run, w, parts, opt) {
    opt = opt || {};
    const boxes = parts.boxes, light = function (k) { boxes.forEach(function (b, i) { b.classList.toggle("lit", i === k); if (i < k) b.classList.add("done"); }); };
    const lines = soundLines(w, parts, null, function (i) { light(i); });
    let sweepT = null;
    Voice.lineCb = function (e) {
      if (!e || !e.id) return;
      clearTimeout(sweepT);
      if (e.id === "whole") { boxes.forEach(function (b) { b.classList.remove("done"); b.classList.add("lit"); }); return; }
      if (e.id[0] === "s") light(parseInt(e.id.slice(1), 10));
    };
    /* Every part is ready before the first is said (version 23: going back over "vibration", the
       parts were still being made as Pip spoke, and the stops between them ran long). The parts
       are asked for when the word comes up (see drill), so this seldom has anything to wait for. */
    /* What Pip says first ("I heard ... The word is ... Let's sound it out.") is said while the
       parts are made. */
    if (opt.lead) { ahead(lines, { pri: 3, max: 24 }); await until(run, Voice.say(opt.lead, { quiet: true })); }
    if (Voice.primeAll) {
      /* (Only the parts are waited for: the whole word comes after them, and is ready by then.
         In a check tab on the family's laptop one new piece of speech took 2.5 to 4.5 seconds to
         make, whatever its length, about twice what the app assumes, so a three-part word can
         need nine.) */
      const partsOnly = lines.filter(function (l) { return l && typeof l !== "string" && l.id !== "whole" && (l.ipa || (l.id && /^s\d+$/.test(l.id))); });
      const think = setTimeout(function () { if (Coach.think) Coach.think(true); }, 350);
      try { if (partsOnly.length) await until(run, Promise.race([Voice.primeAll(partsOnly), pause(opt.wait || 9000)])); }
      finally { clearTimeout(think); if (Coach.think) Coach.think(false); }
    }
    await until(run, Voice.say(lines, { quiet: true }));
    clearTimeout(sweepT);
    Voice.lineCb = null;
    boxes.forEach(function (b) { b.classList.remove("done"); b.classList.add("lit"); });
  }
  /* Going back over a word: say it, light up each part in turn so the reader can read along,
     say it whole, then the reader says it. Two tries, no skipping. */
  /* Where two spellings differ: [from, to) in the target's letters, after the shared start and end. */
  function diffSpan(target, heard) {
    const t = target.toLowerCase(), h = String(heard || "").toLowerCase();
    if (!h || t === h) return null;
    let a = 0, b = 0;
    while (a < t.length && a < h.length && t[a] === h[a]) a++;
    while (b < t.length - a && b < h.length - a && t[t.length - 1 - b] === h[h.length - 1 - b]) b++;
    return a >= t.length - b ? [Math.max(0, t.length - b - 1), Math.max(1, t.length - b)] : [a, t.length - b];
  }
  /* The words of a review, made while the reader is doing something else. */
  function aheadWords(list) { list.slice(0, 4).forEach(function (w, i) { ahead(soundLines(w, partBoxes(w, null), null, null), { pri: i ? 1 : 2, max: 24 }); }); }
  const GO_OVER = "Let's go over a few words. Read each one out loud.";
  /* Going back over a word with an older reader (version 25). The reader goes first: the word is on
     the screen in its parts and the microphone is already on. Read right, that is all, and the next
     word comes. If not, Pip says the parts and the word once (they were being made meanwhile), and
     the reader says it back. Before, Pip introduced each word, sounded it out, said it again, gave
     its meaning and only then gave the reader a turn, about half a minute for each. */
  async function quickDrill(run, item, lead) {
    const w = item.w, pb = partBoxes(w, item.marked), parts = pb.boxes, target = E.tokens(w)[0], heardIt = item.heard && item.heard !== w;
    const note = el("p", { class: "hint", text: "\u00a0" }), holder = el("div", { class: "row center" });
    const hear = el("button", { class: "btn quiet", type: "button", text: "🔊 I need help" });
    act([
      el("p", { class: "prompt", text: "Read this word out loud." }), el("div", { class: "boxes" }, parts),
      heardIt ? el("p", { class: "hint", text: "Last time it sounded like \"" + item.heard + "\"." }) : null,
      item.meaning ? el("p", { class: "hint", text: cap(w) + ": " + item.meaning }) : null,
      note, holder, el("div", { class: "row center" }, [hear]),
    ]);
    ahead(soundLines(w, pb, null, null), { pri: 2, max: 24 });
    if (lead) await until(run, Promise.race([Voice.say(GO_OVER, { quiet: true }), pause(6000)]));
    async function turn(ms, known) {
      if (Mic.expect) Mic.expect([w], "word", known ? { known: true } : undefined);
      let on = await until(run, Mic.start());
      if (!on) { const mb = micButton(); holder.textContent = ""; holder.appendChild(mb); on = await micGo(run, mb, "Tap the microphone, then say the word."); holder.textContent = ""; }
      if (!on) return false;
      note.textContent = "Pip is listening.";
      const got = await until(run, Promise.race([waitWord(run, target, ms), new Promise(function (res) { hear.onclick = function () { res(false); }; })]));
      await Mic.stop({ wait: 1500 });
      note.textContent = "\u00a0";
      return got;
    }
    const guess = little(run.reader);            /* spoken words are tries for this reader: Pip goes first */
    let ok = !guess && await turn(7000, false), first = ok;
    hear.disabled = true;
    if (!ok) {
      await soundOut(run, w, pb, { wait: 5000 });
      note.textContent = "Now you say it.";
      ok = await turn(5000, true);
    }
    if (ok) { Sfx.good(); Coach.cheer(); parts.forEach(function (p) { p.classList.add("lit", "good"); }); if (first) star(run); note.textContent = "Yes! " + cap(w) + "."; }
    else note.textContent = "That one is tricky. You will see it again another day.";
    await until(run, pause(ok ? 900 : 1600));
    return ok && !guess;
  }
  async function drill(run, item, lead) {
    if ((run.reader.age || 7) >= 8 && Mic.ok()) return quickDrill(run, item, lead);
    const w = item.w, heart = E.heartPart(w), pb = partBoxes(w, item.marked);
    const syl = pb.syl, bits = pb.bits, parts = pb.boxes;
    /* Mark the part of the word where what was said went wrong. */
    const kind = item.heard ? E.miscue(w, item.heard) : null, span = kind && kind !== "other" ? diffSpan(w, item.heard) : null;
    if (span) { let at = 0; bits.forEach(function (t, k) { const end = at + t.length; if (at < span[1] && end > span[0]) parts[k].classList.add("diff"); at = end; }); }
    const heardLine = !item.heard || !kind || kind === "other" ? "" : kind === "ending" ? "I heard " + item.heard + ". Look at the end of the word. "
      : kind === "vowel" ? "I heard " + item.heard + ". Look at the vowel in the middle. " : "I heard " + item.heard + ". Look at every letter, all the way through. ";
    const note = el("p", { class: "hint", text: "Listen first." }), holder = el("div", { class: "row center" });
    const again = el("button", { class: "btn quiet", type: "button", text: "🔊 Sound it out again", disabled: true });
    act([
      el("p", { class: "prompt", text: "Let's look at this word." }),
      el("div", { class: "boxes" }, parts),
      heardLine ? el("p", { class: "hint", text: "You said \"" + item.heard + "\". The red part is where it changed." }) : null,
      item.meaning ? el("p", { class: "hint", text: cap(w) + ": " + item.meaning })
        : heart && heart.toLowerCase() !== w.toLowerCase() ? el("p", { class: "hint", text: "Heart word. Learn the part \"" + heart + "\" by heart." }) : null,
      note, holder, el("div", { class: "row center" }, [again]),
    ]);
    async function model(first) {
      parts.forEach(function (p) { p.classList.remove("lit", "done", "good"); });
      note.textContent = "Listen first.";
      ahead(soundLines(w, pb, null, null), { pri: 3, max: 24 });      /* made while Pip introduces the word */
      /* Pip begins with words it has said before (they are kept, so there is nothing to wait
         for) while the new ones are made. "The word is ..." is the same sentence that ends the
         sounding out, so it is made once. */
      const intro = [first && !lead ? "Let's look at this word." : "", (first && lead ? lead + " " : "") + (first ? heardLine : "")];
      /* A vowel mix-up: name the vowel with its key word (and its real sound when recorded). */
      if (first && kind === "vowel" && span) {
        const v = w.slice(span[0], span[1]).toLowerCase().split("").filter(function (ch) { return "aeiou".indexOf(ch) >= 0; })[0];
        const tm = v && E.graphemes(w).filter(function (g) { return g.g.length === 1 && g.g === v; })[0];
        if (tm && C.letters[v]) intro.push({ text: "This vowel is " + v.toUpperCase() + ", like " + C.letters[v].key + ".", gap: 350 }, { sound: v, gap: 300 });
      }
      intro.push({ text: "The word is " + w + ". Let's sound it out.", gap: 350 });
      ahead("Say it with me: " + w + "." + (item.meaning ? " It means " + item.meaning + "." : ""), { pri: 1 });
      await until(run, Voice.say(intro.filter(function (x) { return x && (typeof x !== "string" || x.trim()); })));
      note.textContent = syl.length > 1 ? "Read each part as it lights up." : "Say each sound as it lights up.";
      await soundOut(run, w, pb);
      note.textContent = "Now the whole word.";
      await until(run, Voice.say("Say it with me: " + w + "." + (item.meaning ? " It means " + item.meaning + "." : "")));
    }
    await model(true);
    let ok = false;
    for (let attempt = 0; attempt < 2 && !ok; attempt++) {
      holder.textContent = ""; again.disabled = false; note.textContent = "";
      const replay = new Promise(function (res) { again.onclick = function () { res("again"); }; });
      let got;
      if (Mic.ok()) {
        const mb = micButton(), ctl = { stop: false };
        holder.appendChild(mb);
        holder.appendChild(micLabel(attempt ? "Try once more. Tap the mic, then say the word," : "Your turn. Tap the mic, then say the word,"));
        Voice.say(attempt ? "Try once more. Tap the microphone, then say the word." : "Your turn. Tap the microphone, then say the word.");
        got = await until(run, Promise.race([heardWord(run, mb, w, ctl), replay]));
        ctl.stop = true;
        if (Mic.state !== "idle") await Mic.stop();
      } else {
        const yes = el("button", { class: "btn", type: "button", text: "I said it", "data-primary": true });
        holder.appendChild(yes);
        Voice.say("Now you say it.");
        got = await until(run, Promise.race([new Promise(function (res) { yes.addEventListener("click", function () { res(true); }, { once: true }); }), replay]));
      }
      if (got === "again") { again.disabled = true; holder.textContent = ""; await model(false); attempt--; continue; }
      ok = got === true;
    }
    again.disabled = true; holder.textContent = "";
    if (ok) { Sfx.good(); Coach.cheer(); parts.forEach(function (p) { p.classList.add("good"); }); }
    const justTried = ok && Mic.ok() && tried(w);
    await until(run, Promise.race([Voice.say(justTried ? "Good try! " + cap(w) + "." : ok ? "Yes! You read " + w + "." : "Good try. We will see that word again soon."), pause(5000)]));
    return ok && !justTried;
  }

  /* A run of word cards. With the mic it listens the whole time and moves on by itself.
     There is nothing to tap: a word is read, or it times out and comes back another day. */
  /* Wait for one word in what the microphone is hearing now. A one-letter word ("I", "a") is too
     short to catch reliably, so any speech counts for it. */
  /* Wait for a child's voice (any words), then a short quiet. True if heard within ms. */
  function waitVoice(run, ms) {
    const t0 = Date.now();
    return new Promise(function (res) {
      const timer = setInterval(function () {
        const v = Mic.voiceAt || 0, V = P.VAD;
        if (run.cancelled || Mic.state === "idle") { clearInterval(timer); return res(false); }
        if (v > t0 && !(V && V.on) && Date.now() - v > 300) { clearInterval(timer); return res(true); }
        if (v <= t0 && !(V && V.on) && Date.now() - t0 > ms) { clearInterval(timer); return res(false); }
      }, 150);
    });
  }
  /* A reader's turn at a whole sentence: true once a voice has been heard and has then been quiet
     for a moment (quietMs), false if nothing was said in firstMs. */
  function waitSaid(run, firstMs, quietMs) {
    const t0 = Date.now();
    return new Promise(function (res) {
      const timer = setInterval(function () {
        const v = Mic.voiceAt || 0, V = P.VAD, now = Date.now();
        if (run.cancelled || Mic.state === "idle") { clearInterval(timer); return res(false); }
        if (v > t0 && now - t0 > firstMs + 12000) { clearInterval(timer); return res(true); }     /* still talking after a long while: on we go */
        if (Mic.hush || (V && V.on)) return;                      /* Pip is talking, or the reader is */
        if (v > t0 && now - v > quietMs) { clearInterval(timer); return res(true); }
        if (v <= t0 && now - t0 > firstMs) { clearInterval(timer); return res(false); }
      }, 150);
    });
  }
  function waitWord(run, target, ms) {
    return new Promise(function (resolve) {
      const cut = E.tokens(Mic.text()).length;
      let t0 = Date.now();
      const off = Mic.on(function (kind) { if (kind === "state" && Mic.state === "idle") return end(false); check(); });
      const timer = setInterval(check, 250);
      function end(v) { off(); clearInterval(timer); resolve(v); }
      function check() {
        if (run.cancelled) return end(false);
        const fresh = E.tokens(Mic.text()).slice(cut);
        if (E.heardWord(target, fresh)) return end(true);
        if (Mic.busy || (P.Ears && P.Ears.hold)) { t0 = Math.max(t0, Date.now() - ms + 1500); return; }          /* (still working on it) */
        if (Date.now() - t0 > ms) return end(false);
      }
    });
  }
  function sweep(boxes, ms) {
    boxes.forEach(function (b, k) {
      setTimeout(function () { boxes.forEach(function (x) { x.classList.remove("lit"); }); b.classList.add("lit"); }, k * (ms || 450));
    });
  }
  /* I do: the voice reads the new words first, a part at a time, while the reader watches. The very
     first word of a letter stop is taken one letter at a time, each tied to its key word. */
  async function modelWords(run, list, unit) {
    const frames = [{ text: "Watch me read first. Then it is your turn.", show: function (stage) { stage.textContent = ""; } }];
    list.forEach(function (x, n) {
      const gs = E.graphemes(x.w).map(function (g) { return g.g; });
      const boxes = gs.map(function (t) { return el("div", { class: "box syl", text: t }); });
      const row = el("div", { class: "boxes" }, boxes), pic = C.pics[x.w] ? el("div", { class: "pic", text: C.pics[x.w] }) : null;
      const showRow = function (stage) { stage.textContent = ""; if (pic) { pic.hidden = true; stage.appendChild(pic); } stage.appendChild(row); };
      const whole = function () { boxes.forEach(function (b) { b.classList.add("lit"); }); if (pic) pic.hidden = false; };
      const byLetter = n === 0 && unit < 4 && gs.length <= 4 && gs.every(function (g) { return g.length === 1 && C.letters[g] && !C.letters[g].end; });
      if (byLetter) {
        gs.forEach(function (g, k) {
          frames.push({ text: g.toUpperCase() + ", like " + C.letters[g].key + ".", gap: 650, show: function (stage) { if (k === 0) showRow(stage); lit(boxes[k])(); } });
        });
        frames.push({ text: "Put them together. The word is " + x.w + ".", gap: 750, show: whole });
      } else {
        frames.push({ text: n ? "Here is the next word." : "Look at each part of the word.", gap: 650, show: function (stage) { showRow(stage); sweep(boxes); } });
        frames.push({ text: "The word is " + x.w + ".", gap: 750, show: whole });
      }
    });
    await pictureShow(run, "Watch me read", frames, "My turn");
  }
  async function flash(run, items, o) {
    o = o || {};
    const coached = [], heard = {};
    const results = items.map(function () { return false; }), triedK = [];
    const dots = items.map(function () { return el("div", { class: "dot" }); });
    const slot = el("div"), foot = el("div", { class: "row center" }), note = el("p", { class: "hint" });
    act([el("div", { class: "dots" }, dots), slot, note, foot]);
    function show(k) {
      slot.textContent = "";
      dots.forEach(function (d, i) { d.classList.toggle("now", i === k); });
      const node = wordNode(items[k].w, { chunks: false });
      slot.appendChild(node);
      return node;
    }
    function mark(k, ok, node) {
      results[k] = ok; dots[k].classList.add(ok ? "ok" : "no"); dots[k].classList.remove("now");
      if (node) node.classList.add(ok ? "ok" : "no");
      if (ok) { Sfx.good(); if (!o.placement && !o.noStars) star(run); }
    }
    let useMic = Mic.ok();
    if (Mic.expect && items.length) Mic.expect([items[0].w], "word");
    if (useMic && Mic.state !== "listening") {
      const mb = micButton();
      slot.appendChild(mb);
      foot.appendChild(micLabel("Tap the mic first, then read each word out loud,"));
      Voice.say(o.say || "Tap the microphone first. Then read each word out loud.");
      useMic = await micGo(run, mb);
      if (!useMic) note.textContent = "The microphone is not available right now, so use the buttons instead.";
    }
    const calm = young(run.reader);
    for (let k = 0; k < items.length; k++) {
      const node = show(k), target = E.tokens(items[k].w)[0];
      if (Mic.expect) Mic.expect([items[k].w], "word", { sounding: calm });
      if (o.coach && useMic) ahead(soundLines(items[k].w, partBoxes(items[k].w, items[k].marked), "The word is " + items[k].w + ". Let's sound it out.").concat(["Now you. Tap the microphone and say " + items[k].w + "."]));
      let said = null;
      foot.textContent = "";
      if (useMic) {
        note.textContent = "Listening. Read the word out loud.";
        const res = await until(run, new Promise(function (resolve) {
          let cut = E.tokens(Mic.text()).length, tries = 0, shown = Date.now(), lastLen = cut, lastChange = Date.now();
          const off = Mic.on(function (kind) { if (kind === "state" && Mic.state === "idle") return end("stopped"); check(); });
          const timer = setInterval(check, 250);
          function end(v) { off(); clearInterval(timer); resolve(v); }
          function check() {
            if (run.cancelled) return end(false);
            const toks = E.tokens(Mic.text()), now = Date.now();
            if (toks.length !== lastLen) { lastLen = toks.length; lastChange = now; }
            const fresh = toks.slice(cut);
            if (E.heardWord(target, fresh)) return end(true);
            if (fresh.length) said = fresh[fresh.length - 1];
            if (Mic.busy) { lastChange = now; shown = Math.max(shown, now - 2000); note.textContent = "Checking."; return; }
            /* Someone sounding the word out is given time: the clock runs only while it is quiet. */
            const spoke = Mic.heardAt || 0;
            if (calm && P.Ears && P.Ears.hold) { note.textContent = "Take your time."; return; }
            if (calm && spoke > shown && !fresh.length) {
              if (Mic.snd && Mic.snd.sounded && now - spoke > 6000) return end(false);      /* every sound, but not the word */
              if (now - spoke < 9000) { note.textContent = Mic.snd && Mic.snd.n ? "Good sounds. Keep going, then say the word." : "Listening."; return; }
            }
            if (fresh.length && now - lastChange > 1800 && now - shown > 2500) {
              if (++tries >= 2) return end(false);
              cut = toks.length; shown = now;
              node.classList.remove("no"); void node.offsetWidth; node.classList.add("no");
              note.textContent = "Try that one once more.";
            } else if (!fresh.length && now - shown > (calm ? 13000 : o.coach ? 6500 : 9000)) return end(false);
          }
        }));
        if (res === "stopped") {
          const mb = micButton();
          slot.textContent = ""; slot.appendChild(mb);
          note.textContent = "The microphone stopped. Tap it to keep going.";
          Voice.say("Tap the microphone to keep going.");
          useMic = await micGo(run, mb, "Tap the microphone to keep going.");
          k--; continue;
        }
        mark(k, res === true, node);
        if (res === true && tried(items[k].w)) {
          /* A little reader's try: cheered like any other, but not counted as read. */
          results[k] = false; triedK.push(k); coached.push(k);
          await until(run, Promise.race([Voice.say("Good try! " + cap(items[k].w) + ".", { quiet: true }), pause(4000)]));
        }
        if (res !== true && said) heard[k] = said;
        if (res !== true && o.coach) {
          /* Help on the spot: say the word, then the reader says it back. Nothing is left to guess. */
          await Mic.stop();
          /* Sound it out together: the word splits into its parts and Pip says each one as it lights up. */
          const pb = partBoxes(items[k].w, items[k].marked);
          slot.textContent = ""; slot.appendChild(el("div", { class: "boxes" }, pb.boxes));
          note.textContent = "The word is " + items[k].w + ". Let's sound it out.";
          await soundOut(run, items[k].w, pb, { lead: (said ? "I heard " + said + ". " : "") + "The word is " + items[k].w + ". Let's sound it out." });
          await until(run, Promise.race([Voice.say("Now you. Tap the microphone and say " + items[k].w + ".", { quiet: true }), pause(9000)]));
          const mb = micButton();
          foot.textContent = ""; foot.appendChild(mb);
          useMic = await micGo(run, mb, "Tap the microphone, then say " + items[k].w + ".");
          foot.textContent = "";
          if (useMic) {
            note.textContent = "Say it: " + items[k].w;
            if (Mic.expect) Mic.expect([items[k].w], "word", { known: true });
            if (await until(run, waitWord(run, target, 6000))) { Sfx.good(); pb.boxes.forEach(function (b) { b.classList.add("good"); }); }
          }
          coached.push(k);
          await until(run, pause(450));
          continue;
        }
        await until(run, pause(res ? 500 : 350));
      } else {
        const check = el("button", { class: "btn", type: "button", text: "Check", "data-primary": true });
        note.textContent = "Read the word out loud, then tap Check.";
        foot.appendChild(check);
        await click(run, check);
        Voice.word(items[k].w);
        foot.textContent = "";
        const got = el("button", { class: "btn green", type: "button", text: "I got it" }), not = el("button", { class: "btn quiet", type: "button", text: "Not yet" });
        foot.appendChild(got); foot.appendChild(not);
        note.textContent = "Did you read it the same way?";
        const ok = await until(run, new Promise(function (res) { got.addEventListener("click", function () { res(true); }, { once: true }); not.addEventListener("click", function () { res(false); }, { once: true }); }));
        mark(k, ok, node);
        await until(run, pause(350));
      }
      if (o.stopAfterMisses && results.slice(0, k + 1).filter(function (x) { return !x; }).length >= o.stopAfterMisses) break;
    }
    if (useMic && !o.keepMic) await Mic.stop();
    results.coached = coached; results.heard = heard; results.tried = triedK;
    return results;
  }

  /* A teaching card. The button waits until the voice has finished. */
  /* A few words to look at before they are used. Pip does not leave the reader guessing what the
     page is for: after the idea, each word lights up in turn and is said aloud. Then a pointing
     hand says what can be done next: tap a word to hear it again, then the button. For a young
     reader nothing can be tapped until Pip has been through every word. */
  async function showCards(run, title, sub, cards, sayLine, button) {
    const little = (run.reader.age || 7) <= 6, label = button || "Let's try";
    const go = el("button", { class: "btn", type: "button", text: label, "data-primary": true });
    let walking = true;
    const btns = cards.map(function (c) {
      const b = el("button", { type: "button", title: "Hear this word", onclick: function () {
        if (walking && little) return;
        walking = false; Voice.lineCb = null; light(-1); b.classList.add("saying");
        Voice.word(c.w).then(function () { b.classList.remove("saying"); });
      } });
      b.appendChild(c.node || document.createTextNode(c.w));
      return b;
    });
    const light = function (i) { btns.forEach(function (b, k) { b.classList.toggle("saying", k === i); }); };
    const box = el("div", { class: "examples" + (little ? " waiting" : "") }, btns);
    const hint = el("p", { class: "taphint", hidden: true }, [el("span", { class: "finger", "aria-hidden": "true", text: "👆" }), el("span", { text: "Tap a word to hear it again. Then tap “" + label + "”." })]);
    act([el("div", { class: "teach card" }, [
      el("h2", { text: title }), sub ? el("p", { text: sub }) : null, box,
      cards.some(function (c) { return c.note; }) ? el("dl", { class: "defs" }, [].concat.apply([], cards.filter(function (c) { return c.note; }).map(function (c) { return [el("dt", { text: c.w }), el("dd", { text: c.note })]; }))) : null,
      hint,
    ]), go]);
    const lines = [{ text: sayLine, id: "idea" }].concat(cards.map(function (c, i) {
      return { text: (i ? "This one is " : "This word is ") + c.w + "." + (c.note ? " It means " + c.note + "." : ""), id: "k" + i, gap: 500 };
    }), [{ text: "Tap a word to hear it again. When you are ready, tap " + label + ".", id: "end", gap: 500 }]);
    let ideaDone;
    const idea = new Promise(function (res) { ideaDone = res; });
    Voice.lineCb = function (e) {
      if (!walking) return;
      const k = e && /^k\d+$/.test(e.id) ? +e.id.slice(1) : -1;
      light(k);
      if (e && e.id !== "idea") ideaDone();
      if (e && e.id === "end") { hint.hidden = false; box.classList.remove("waiting"); box.classList.add("ready"); }
    };
    /* From eight up the page is the reader's own (version 25): the words and what they mean are
       there to read, and a tap says any of them. Pip used to read the whole page out, half a
       minute of it, after a long wait while all of it was made. */
    if ((run.reader.age || 7) >= 8) {
      walking = false; Voice.lineCb = null; hint.hidden = false; box.classList.add("ready");
      hint.lastChild.textContent = "Read each word and what it means. Tap a word to hear it. Then tap “" + label + "”.";
      await click(run, go);
      return;
    }
    const chars = lines.reduce(function (m, l) { return m + l.text.length; }, 0);
    const all = Voice.say(lines, { quiet: true }).then(function () {
      ideaDone();
      if (walking) { walking = false; Voice.lineCb = null; light(-1); }
      hint.hidden = false; box.classList.remove("waiting"); box.classList.add("ready");
      go.classList.add("glow");
    });
    /* An older reader may move on once the idea has been said; a young one hears every word first. */
    gate(go, little ? all : idea, little ? chars : String(sayLine).length);
    await click(run, go);
    Voice.lineCb = null;
  }
  function heartSpan(w) {
    const heart = E.heartPart(w), k = heart ? w.toLowerCase().indexOf(heart.toLowerCase()) : -1, span = el("span");
    if (k < 0) { span.textContent = w; return span; }
    span.appendChild(document.createTextNode(w.slice(0, k)));
    span.appendChild(el("span", { class: "hearted", text: w.slice(k, k + heart.length) }));
    span.appendChild(document.createTextNode(w.slice(k + heart.length)));
    return span;
  }
  function chunkText(x) { return document.createTextNode(E.chunks(x.w, x.marked).join("·")); }
  function noteWords(r, items, results) {
    items.forEach(function (x, i) {
      if (results.tried && results.tried.indexOf(i) >= 0) return;       /* a little reader's try: not judged either way */
      E.notePattern(r, x.w, results[i]);
      if (!results[i]) E.noteWord(r, x.w, false);
      else if (r.words[x.w.toLowerCase()]) E.noteWord(r, x.w, true);
    });
  }

  /* ================= Reading new words: taught first, then tried, with help on hand =================
     Each word is shown as sound tiles, one per letter or letter team. Pip shows how to sound it out
     (I do), the reader says the sounds and then the word while the tiles light up to their voice
     (you do), and Pip steps back in whenever the reader is stuck (we do). Nothing times out as a
     miss: a quiet reader gets a nudge, then a hand. */
  const TEAM_KEYS = { sh: ["ship", "🚢"], ch: ["cheese", "🧀"], th: ["thumb", "👍"], wh: ["whale", "🐋"], ck: ["duck", "🦆"], ng: ["ring", "💍"], qu: ["queen", "👑"],
    ee: ["bee", "🐝"], ea: ["leaf", "🍃"], ai: ["rain", "🌧️"], ay: ["play", "🛝"], oa: ["boat", "⛵"], ow: ["snow", "❄️"], oo: ["moon", "🌙"], ar: ["car", "🚗"], or: ["fork", "🍴"],
    er: ["tiger", "🐯"], ir: ["bird", "🐦"], ur: ["turtle", "🐢"], ou: ["house", "🏠"], oy: ["toy", "🧸"], oi: ["coin", "🪙"], igh: ["light", "💡"], aw: ["saw", "🪚"],
    ll: ["bell", "🔔"], ss: ["dress", "👗"], ff: ["puff", "💨"], zz: ["buzz", "🐝"], tch: ["catch", "🧤"], nk: ["pink", "🌸"] };
  function keyOf(g) {
    const one = C.letters[g];
    if (one) return { key: one.key, emoji: one.emoji, end: !!one.end };
    const t = TEAM_KEYS[g];
    return t ? { key: t[0], emoji: t[1] } : null;
  }
  /* Which sound each letter makes in this word, so a letter's own sound is only played where the
     word really uses it: the y in "my", the s in "is" and the th in "that" do not make the sounds
     taught for those letters, so Pip names them instead. */
  const SOUND_OF = { a: "@", e: "E", i: "I", o: "A", u: "x", c: "k", q: "kw", x: "ks", j: "J", y: "y", sh: "S", ch: "C", th: "T", ng: "G" };
  function wordSounds(w, gs) {
    const prons = K && K.lookup ? K.lookup(w) : null;
    if (!prons || !K.letterSounds) return null;
    const ph = prons[0].ph.replace(/[',]/g, ""), counts = K.letterSounds(gs.map(function (g) { return g.g; }), prons[0].ph, gs.map(function (g) { return g.silent; }));
    if (!counts) return null;
    const out = [];
    let at = 0;
    gs.forEach(function (g, k) { out.push(ph.slice(at, at + counts[k])); at += counts[k]; });
    return out;
  }
  function letterFits(g, said) {
    if (!P.Sounds || !P.Sounds.has(g) || said == null) return false;
    const k = P.Sounds.key(g);
    return (SOUND_OF[k] || k) === said;
  }
  function spellOut(g) { return g.toUpperCase().split("").join(" "); }
  function keyLine(g) { const k = keyOf(g); return k ? spellOut(g) + ", " + (k.end ? "as in " : "like ") + k.key + "." : spellOut(g) + "."; }
  /* The word as tiles. lit(n) lights the tiles for the first n sounds of the word. */
  function soundTiles(w) {
    const gs = E.graphemes(w), prons = K && K.lookup ? K.lookup(w) : null;
    const counts = prons && K.letterSounds ? K.letterSounds(gs.map(function (g) { return g.g; }), prons[0].ph, gs.map(function (g) { return g.silent; })) : null;
    const tiles = gs.map(function (g) {
      const k = keyOf(g.g);
      return el("button", { class: "stile" + (g.silent ? " silent" : ""), type: "button", "aria-label": g.g + (k ? ", like " + k.key : "") },
        [el("span", { class: "keypic", text: k && !g.silent ? k.emoji : "" }), el("span", { class: "ltr", text: g.g }), el("span", { class: "dot" })]);
    });
    const pic = C.pics[w] || C.morePics[w];
    const picNode = el("div", { class: "pic wordpic", text: pic || "", hidden: true });
    const row = el("div", { class: "stiles" }, tiles);
    const upTo = [];
    let acc = 0;
    gs.forEach(function (g, k) { acc += counts ? counts[k] : 1; upTo.push(acc); });
    const said = wordSounds(w, gs);
    const T = { w: w, gs: gs, tiles: tiles, row: row, pic: picNode, counts: counts,
      fits: function (k) { return !!said && !gs[k].silent && letterFits(gs[k].g, said[k]); },
      clear: function () { tiles.forEach(function (t) { t.classList.remove("lit", "said", "point", "show"); }); },
      point: function (k) { tiles.forEach(function (t, i) { t.classList.toggle("point", i === k); if (i === k) t.classList.add("show"); }); },
      lit: function (n) { tiles.forEach(function (t, i) { t.classList.toggle("said", n > 0 && (upTo[i] <= n || (gs[i].silent && n >= acc))); }); },
      all: function (on) { tiles.forEach(function (t) { t.classList.remove("point"); t.classList.toggle("lit", on !== false); }); if (pic) picNode.hidden = on === false; },
      sweep: function (ms) { tiles.forEach(function (t, i) { setTimeout(function () { T.point(i); }, i * (ms || 900) / tiles.length); }); },
      /* Which tile holds the sound at place i in the word. */
      tileOf: function (i) { for (let k = 0; k < upTo.length; k++) if (i < upTo[k]) return k; return tiles.length - 1; },
    };
    tiles.forEach(function (t, k) { t.addEventListener("click", function () { if (gs[k].silent || T.busy) return; Sfx.wake(); T.point(k); Voice.say([T.fits(k) ? soundOrWords(gs[k].g) : { text: keyLine(gs[k].g) }], { quiet: true }); }); });
    return T;
  }
  function modelLines(T, lead) {
    const real = T.gs.filter(function (g) { return !g.silent; }).map(function (g) { return g.g; });
    const said = wordSounds(T.w, T.gs);
    if (P.Sounds && said && real.length === T.gs.length && T.gs.every(function (g, k) { return letterFits(g.g, said[k]); })) {
      /* Real sounds: each sound on its tile, then the sounds held and slid together ("sssaaat"),
         then faster, then the word (continuous blending: Gonzalez-Frey & Ehri 2021). */
      const out = [{ text: lead || "Watch me sound it out.", id: "lead" }];
      real.forEach(function (g, k) { out.push({ sound: g, id: "t" + k, gap: 450 }); });
      out.push({ text: "Now I slide the sounds together.", id: "sweep0", gap: 500 });
      /* Said in one go by the voice (version 23), the slow slide is followed by the word itself:
         a second, faster slide would be one more thing for the voice to make while the child
         waits. Put together from separate sounds (a word the voice has no sounds for), both
         passes are kept, as before. */
      const oneGo = !!(Voice.ipaOf && Voice.ipaOf(T.w));
      out.push({ blend: real, word: T.w, slow: true, id: "blend", gap: oneGo ? 450 : 350, follow: function (k) { T.point(k); } });
      if (!oneGo) out.push({ blend: real, word: T.w, slow: false, id: "blend2", gap: 450, follow: function (k) { T.point(k); } });
      out.push({ text: "The word is " + T.w + ".", id: "whole", gap: 400 });
      return out;
    }
    const lines = [{ text: lead || "Watch me sound it out.", id: "lead" }];
    T.gs.forEach(function (g, k) { lines.push(g.silent ? { text: "This E is quiet.", id: "t" + k, gap: 500 } : { text: keyLine(g.g), id: "t" + k, gap: 550 }); });
    lines.push({ text: "Put the sounds together.", id: "sweep", gap: 500 });
    lines.push({ text: "The word is " + T.w + ".", id: "whole", gap: 400 });
    return lines;
  }
  /* I do: Pip touches each letter, names its sound with a key word, then puts the word together. */
  async function modelWord(run, T, lead) {
    T.busy = true; T.clear(); T.all(false);
    Voice.lineCb = function (e) {
      if (!e || !e.id) return;
      if (e.id[0] === "t") T.point(+e.id.slice(1));
      else if (e.id === "sweep") T.sweep(1100);
      else if (e.id === "whole") T.all(true);
    };
    const shown = modelLines(T, lead);
    ahead(shown, { pri: 3, max: 24 });                     /* the sounds are made while the first line is said */
    try { await until(run, Voice.say(shown, { quiet: true })); }
    finally { Voice.lineCb = null; T.busy = false; }
    await pause(500);
  }
  /* You do: listen while the reader works on the word. Returns "read", "helped", "missed", or "tried"
     (a reader 4 or under said something: a try, not judged). */
  async function tryWord(run, x, T, note, justShown) {
    const w = x.w, target = E.tokens(w)[0];
    let tries = 0, nudges = 0, saidFast = false, modelled = false;
    const t0 = Date.now();
    Mic.expect([w], "word", { sounding: true, known: !!justShown });
    let cut = E.tokens(Mic.text()).length, lastActive = Date.now();
    const waitFor = function (quietMs) {
      return until(run, new Promise(function (res) {
        const off = Mic.on(function (kind) { if (kind === "state" && Mic.state === "idle") return done("stopped"); check(); });
        const timer = setInterval(check, 250);
        function done(v) { off(); clearInterval(timer); res(v); }
        function check() {
          if (run.cancelled) return done("stopped");
          if (T.wantHelp) { T.wantHelp = false; return done("help"); }
          const toks = E.tokens(Mic.text()), fresh = toks.slice(cut);
          if (E.heardWord(target, fresh)) { cut = toks.length; return done("read"); }
          if (fresh.length) { cut = toks.length; return done("wrong:" + fresh[fresh.length - 1]); }
          T.lit(Mic.snd.n);
          /* (not in the middle of a sound: Pip says "now say it fast" once there is a moment of quiet) */
          if (Mic.snd.sounded && !saidFast && Date.now() - (Mic.heardAt || 0) > 1200 && !(P.VAD && P.VAD.talking && P.VAD.talking())) return done("sounded");
          if ((Mic.heardAt || 0) > lastActive) lastActive = Mic.heardAt;
          if (Mic.busy || Mic.hush || (P.Ears && P.Ears.hold)) { lastActive = Date.now(); return; }
          if (Date.now() - lastActive > quietMs) return done("quiet");
        }
      }));
    };
    const echo = async function () {
      /* After Pip has shown the word: the reader says it back. This one is not counted as read alone. */
      T.clear(); T.all(false);
      note.textContent = "Your turn. Say the word.";
      await until(run, Voice.say("Your turn. Say " + w + ".", { quiet: true }));
      Mic.expect([w], "word", { sounding: true, known: true }); cut = E.tokens(Mic.text()).length; lastActive = Date.now(); saidFast = true;
      for (let k = 0; k < 2; k++) {
        const ev = await waitFor(9000);
        if (ev === "read") return tried(w) ? "tried" : "helped";
        if (ev === "stopped") return "missed";
        if (ev.indexOf("wrong") === 0 && k === 0) { await until(run, Voice.say("Almost. The word is " + w + ". Say " + w + ".", { quiet: true })); lastActive = Date.now(); continue; }
        break;
      }
      return "missed";
    };
    for (;;) {
      const ev = await waitFor(nudges ? 11000 : 8000);
      if (ev === "read") return tried(w) ? "tried" : tries || modelled ? "helped" : "read";
      if (ev === "stopped") return "stopped";
      if (ev === "sounded") {
        saidFast = true; T.lit(99);
        note.textContent = "You said every sound. Now say it fast.";
        await until(run, Voice.say("You said every sound! Now say it fast.", { quiet: true }));
        lastActive = Date.now();
        continue;
      }
      if (ev === "help") { /* asked to be shown: straight to doing it together */ }
      else if (ev.indexOf("wrong") === 0) {
        tries++;
        const info = (Mic.details || {})[K ? K.clean(w) : w.toLowerCase()], d = info && info.diffs && info.diffs[0];
        if (tries < 2 && Date.now() - t0 < 70000) {
          /* Point at the part that went wrong, and name that letter's sound. */
          const at = d && d.i >= 0 ? T.tileOf(d.i) : -1;
          note.textContent = "Not quite. Look at each letter and try again.";
          if (at >= 0 && !T.gs[at].silent) { T.clear(); T.point(at); await until(run, Voice.say(["Not quite. Look at this one.", T.fits(at) ? soundOrWords(T.gs[at].g, null, { gap: 300 }) : { text: keyLine(T.gs[at].g), gap: 300 }, { text: "Try again.", gap: 400 }], { quiet: true })); }
          else await until(run, Voice.say("Not quite. Look at each letter, and try again.", { quiet: true }));
          T.clear(); lastActive = Date.now();
          continue;
        }
      } else if (ev === "quiet" && nudges === 0 && Date.now() - t0 < 70000) {
        /* A quiet reader gets a nudge: where to start. */
        nudges++;
        const k0 = Math.min(T.tiles.length - 1, T.tileOf(Mic.snd.n || 0));
        T.point(k0);
        note.textContent = "Start with this letter. Say its sound.";
        await until(run, Voice.say([Mic.snd.n ? "Keep going. What sound comes next?" : "Start here. What sound does it make?", T.fits(k0) ? soundOrWords(T.gs[k0].g, null, { gap: 400 }) : { text: keyLine(T.gs[k0].g), gap: 400 }], { quiet: true }));
        lastActive = Date.now();
        continue;
      }
      /* Two wrong tries, or still stuck after a nudge: Pip shows it, and the reader says it back. */
      modelled = true;
      note.textContent = "Let's do it together.";
      await modelWord(run, T, "Let's do it together.");
      return echo();
    }
  }
  /* A heart word cannot be sounded out all the way: Pip says it, shows the part to learn by heart,
     and the reader says it back. */
  async function heartWord(run, x, slot, note, isNew) {
    const w = x.w, target = E.tokens(w)[0];
    slot.textContent = "";
    const card = el("div", { class: "word heartcard" }, [heartSpan(w)]);
    slot.appendChild(el("div", { class: "muted", text: "Heart word ❤️" })); slot.appendChild(card);
    note.textContent = isNew ? "A heart word: the red part does not follow the rules, so we learn it by heart." : "A heart word. Say it.";
    if (isNew) await until(run, Voice.say(["This is a heart word. We learn it by heart.", { text: "This word is " + w + ".", gap: 400 }, { text: "Your turn. Say " + w + ".", gap: 500 }], { quiet: true }));
    else await until(run, Voice.say("Read this heart word.", { quiet: true }));
    Mic.expect([w], "word", { known: !!isNew });
    let cut = E.tokens(Mic.text()).length;
    for (let k = 0; k < 3; k++) {
      let lastActive = Date.now();
      const ev = await until(run, new Promise(function (res) {
        const off = Mic.on(function (kind) { if (kind === "state" && Mic.state === "idle") return done("stopped"); check(); });
        const timer = setInterval(check, 250);
        function done(v) { off(); clearInterval(timer); res(v); }
        function check() {
          const toks = E.tokens(Mic.text()), fresh = toks.slice(cut);
          if (E.heardWord(target, fresh)) { cut = toks.length; return done("read"); }
          if (fresh.length) { cut = toks.length; return done("wrong"); }
          if ((Mic.heardAt || 0) > lastActive) lastActive = Mic.heardAt;
          if (Mic.busy || Mic.hush || (P.Ears && P.Ears.hold)) { lastActive = Date.now(); return; }
          if (Date.now() - lastActive > 10000) return done("quiet");
        }
      }));
      if (ev === "read") return tried(w) ? "tried" : k === 0 ? "read" : "helped";
      if (ev === "stopped") return "stopped";
      if (k < 2) { await until(run, Voice.say(["This word is " + w + ".", { text: "Say " + w + ".", gap: 400 }], { quiet: true })); Mic.expect([w], "word", { known: true }); cut = E.tokens(Mic.text()).length; }
    }
    return "missed";
  }
  /* The whole activity: one tap on the microphone, then word after word. */
  async function soundWords(run, items, a) {
    const r = run.reader, lvl = C.levels[r.level], st = r.unit || {};
    const results = items.map(function () { return false; }), heard = {}, coached = [], triedK = [];
    const dots = items.map(function () { return el("div", { class: "dot" }); });
    const slot = el("div", { class: "wordslot" }), note = el("p", { class: "hint" }), foot = el("div", { class: "row center" });
    act([el("div", { class: "dots" }, dots), slot, note, foot]);
    /* How many new words Pip shows first: every new word while the letters are new, then fewer. */
    const early = lvl.unit < 4 || (st.n || 0) < 2;
    let shown = 0;
    const showMax = early ? 3 : 1;
    /* The first word is shown before the microphone is asked for, so the lesson starts with teaching. */
    const first = items[0], firstNew = first && first.kind !== "sight" && first.kind === "new";
    let T0 = null;
    if (firstNew && Voice.can()) {
      T0 = soundTiles(first.w);
      slot.appendChild(T0.pic); slot.appendChild(T0.row);
      dots[0].classList.add("now");
      note.textContent = "Watch Pip read the first word.";
      await until(run, Voice.say(items.length > 1 ? "Time to read " + items.length + " words. Watch me do the first one." : "Time to read a word. Watch me first.", { quiet: true }));
      await modelWord(run, T0);
      shown++;
    }
    const mb = micButton();
    foot.appendChild(mb); foot.appendChild(micLabel("Tap the microphone. Then it is your turn,"));
    note.textContent = "";
    Voice.say(T0 ? "Now you. Tap the microphone." : "Time to read words. Tap the microphone first.", { quiet: true });
    let live = await micGo(run, mb);
    foot.textContent = "";
    if (!live) return null;                                   /* no microphone: the caller falls back to cards with buttons */
    const helpBtn = el("button", { class: "btn quiet", type: "button", text: "🔊 Show me" });
    foot.appendChild(helpBtn);
    for (let k = 0; k < items.length; k++) {
      const x = items[k];
      dots.forEach(function (d, i) { d.classList.toggle("now", i === k); });
      if (items[k + 1] && items[k + 1].kind !== "sight") ahead(modelLines({ w: items[k + 1].w, gs: E.graphemes(items[k + 1].w) }));
      let out;
      if (x.kind === "sight" || E.heartPart(x.w)) {
        helpBtn.hidden = true;
        out = await heartWord(run, x, slot, note, x.kind === "sight" && !r.sight[x.w.toLowerCase()]);
      } else {
        const T = k === 0 && T0 ? T0 : soundTiles(x.w);
        if (T !== T0) { slot.textContent = ""; slot.appendChild(T.pic); slot.appendChild(T.row); }
        T.clear(); T.all(false);
        helpBtn.hidden = false;
        helpBtn.onclick = function () { if (!T.busy) { Sfx.wake(); T.wantHelp = true; } };
        let justShown = k === 0 && !!T0;
        if (x.kind === "new" && shown < showMax && !(k === 0 && T0) && Voice.can()) { await modelWord(run, T, "Here is a new word. Watch me."); shown++; T.clear(); T.all(false); justShown = true; }
        note.textContent = "Say each sound. Then say the word.";
        await until(run, Voice.say(k === 0 && T0 ? "Your turn. Say each sound. Then say the word." : k < 2 ? "Say each sound. Then say the word." : "Your turn.", { quiet: true }));
        out = await tryWord(run, x, T, note, justShown);
        if (out === "stopped") {
          /* The microphone stopped: ask for it again and give the word another go. */
          const again = micButton();
          foot.insertBefore(again, foot.firstChild);
          note.textContent = "The microphone stopped. Tap it to keep going.";
          Voice.say("Tap the microphone to keep going.", { quiet: true });
          live = await micGo(run, again);
          again.remove();
          if (!live) break;
          k--; continue;
        }
        if (out === "read" || out === "helped" || out === "tried") { T.all(true); }
      }
      if (out === "stopped") break;
      results[k] = out === "read";
      if (out !== "read") coached.push(k);
      if (out === "tried") triedK.push(k);
      dots[k].classList.add(out === "read" || out === "tried" ? "ok" : "no");
      const tok = E.tokens(Mic.text());
      if (out !== "read") { const info = (Mic.details || {})[K ? K.clean(x.w) : x.w.toLowerCase()]; if (info && info.heard && !info.ok) heard[k] = info.heard; else if (tok.length) heard[k] = heard[k] || null; }
      if (out === "read") { Sfx.good(); star(run); P.burst(slot, 12); Coach.cheer(); await until(run, Voice.say(["Yes! " + cap(x.w) + "."], { quiet: true })); }
      else if (out === "tried") { Sfx.good(); star(run); Coach.cheer(); await until(run, Voice.say(["Good try! " + cap(x.w) + "."], { quiet: true })); }
      else if (out === "helped") { star(run); await until(run, Voice.say(["Good. " + cap(x.w) + "."], { quiet: true })); }
      else await until(run, Voice.say(["The word is " + x.w + ". We will try it again another day."], { quiet: true }));
      await pause(450);
    }
    if (Mic.state !== "idle") await Mic.stop();
    results.heard = heard; results.coached = coached; results.tried = triedK;
    return results;
  }

  A.words = async function (a, run) {
    const r = run.reader, lvl = C.levels[r.level];
    let items = a.items.slice();
    if (a.focusFromPassage && run.story && run.story.focus && run.story.focus.length) {
      items = run.story.focus.map(function (f) { return { w: E.plain(f[0]), marked: f[0], meaning: f[1], kind: "focus" }; }).concat(items);
    }
    const seen = {};
    items = items.filter(function (x) { const k = x.w.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 12);
    if (!items.length) return null;
    /* Phonics stops: every word is taught and tried with sound tiles, with the microphone on throughout. */
    let results = null;
    const taught = lvl.kind === "unit" && Mic.ok() && !!Mic.expect && !!K;
    if (taught) {
      /* New words first (they are taught), then heart words, then review. */
      const order = { "new": 0, sight: 1 };
      items = items.map(function (x, i) { return { x: x, i: i }; }).sort(function (p, q) { return (order[p.x.kind] == null ? 2 : order[p.x.kind]) - (order[q.x.kind] == null ? 2 : order[q.x.kind]) || p.i - q.i; }).map(function (p) { return p.x; });
      results = await soundWords(run, items, a);
    }
    const newSight = results ? [] : items.filter(function (x) { return x.kind === "sight" && !r.sight[x.w.toLowerCase()]; });
    if (newSight.length) {
      await showCards(run, "Heart words", "Most of each word follows the rules. The red part is the part to learn by heart.",
        newSight.map(function (x) { return { w: x.w, node: heartSpan(x.w) }; }),
        "Here " + (newSight.length > 1 ? "are new heart words: " : "is a new heart word: ") + newSight.map(function (x) { return x.w; }).join(", and ") + ". The red part is the part to learn by heart.");
    }
    const focus = results ? [] : items.filter(function (x) { return x.kind === "focus"; });
    if (focus.length) {
      await showCards(run, "Words to know", "These words are in today's reading.",
        focus.map(function (x) { return { w: x.w, note: x.meaning, node: chunkText(x) }; }),
        "Here are some words from today's reading.", "I'm ready");
    }
    /* A beginner is shown how to read the new words before being asked to read them. */
    const coach = lvl.kind === "unit";
    const fresh = coach && !results ? items.filter(function (x) { return x.kind === "new"; }).slice(0, 3) : [];
    if (fresh.length && Voice.can()) await modelWords(run, fresh, lvl.unit);
    if (!results) results = await flash(run, items, { coach: coach, say: fresh.length ? "Your turn. Tap the microphone first. Then read each word out loud." : null });
    const triedSet = results.tried || [];
    const missed = items.filter(function (x, i) { return !results[i] && triedSet.indexOf(i) < 0; });
    noteWords(r, items, results);
    items.forEach(function (x, i) { if (!results[i] && results.heard[i]) E.noteMiscue(r, x.w.toLowerCase(), results.heard[i]); });
    if (lvl.kind === "unit") r.unit.ptrW += a.newCount || 0;      /* move on to fresh words next time, finished or not */
    /* Words already helped on the spot do not need a second round now; they come back another day. */
    const toDrill = missed.filter(function (x) { return results.coached.indexOf(items.indexOf(x)) < 0; });
    if ((r.age || 7) >= 8) aheadWords(toDrill.slice(0, 3).map(function (x) { return x.w; }));
    for (let k = 0; k < Math.min(3, toDrill.length); k++) {
      const x = toDrill[k];
      await drill(run, Object.assign({ heard: results.heard[items.indexOf(x)] }, x), k === 0 ? "Let's fix " + (toDrill.length > 1 ? "a few tricky words." : "one tricky word.") : null);
    }
    return { n: items.length - triedSet.length, c: results.filter(Boolean).length, missed: missed.map(function (x) { return x.w; }) };
  };

  /* ================= A reading rule: a real lesson, one idea per screen ================= */
  /* A word drawn as its parts, with the letters the rule is about picked out (hl: letter positions). */
  function ruleFill(a) {
    const own = a.words.map(function (x) { return x.w; }).filter(function (w) { return E.tokens(w).length === 1; });
    return function (t) { return String(t).replace(/\{(\d)\}/g, function (_, d) { return own[+d - 1] || own[0] || "cat"; }); };
  }
  function ruleWord(w, hl) {
    const pb = partBoxes(w);
    let at = 0;
    const total = pb.bits.join("").length === w.length;
    pb.bits.forEach(function (t, k) {
      const box = pb.boxes[k];
      box.textContent = "";
      for (let i = 0; i < t.length; i++) box.appendChild(el("span", { class: total && hl && hl.indexOf(at + i) >= 0 ? "hl" : null, text: t[i] }));
      at += t.length;
    });
    return pb;
  }
  function drawRule(stage, show, fill) {
    stage.textContent = "";
    if (!show) return {};
    if (show.from) {
      const a = ruleWord(fill(show.from), []), b = ruleWord(fill(show.to), show.hl);
      stage.appendChild(el("div", { class: "fromto" }, [el("div", { class: "boxes was" }, a.boxes), el("span", { class: "op", text: "→" }), el("div", { class: "boxes" }, b.boxes)]));
      return { word: fill(show.to), parts: b };
    }
    const w = fill(show.w), pb = ruleWord(w, show.hl), pic = C.pics[w] || C.morePics[w];
    if (pic) stage.appendChild(el("div", { class: "pic", text: pic }));
    stage.appendChild(el("div", { class: "boxes big" }, pb.boxes));
    return { word: w, parts: pb };
  }
  /* The screens of a rule. Back goes to the screen before, Again says it again, Next stays off
     until the screen has been said and shown in full the first time. */
  async function ruleScreens(run, rule, screens, fill) {
    const count = el("p", { class: "muted" }), stage = el("div", { class: "demo rulestage" }), said = el("p", { class: "rulesay" });
    const back = el("button", { class: "btn quiet", type: "button", text: "◀ Back" });
    const again = el("button", { class: "btn quiet", type: "button", text: "🔊 Again" });
    const next = el("button", { class: "btn", type: "button", text: "Next ▶", "data-primary": true });
    act([el("div", { class: "teach card rule" }, [el("p", { class: "muted", text: "Reading rule" }), el("h2", { text: rule.title }), count, stage, said]), el("div", { class: "row center" }, [back, again, next])]);
    const seen = [];
    let k = 0, seq = 0;
    while (k < screens.length) {
      const sc = screens[k], my = ++seq, line = fill(sc.say);
      count.textContent = "Part " + (k + 1) + " of " + screens.length;
      back.disabled = k === 0;
      next.textContent = k === screens.length - 1 ? "Got it ▶" : "Next ▶";
      const view = drawRule(stage, sc.show, fill);
      said.textContent = line;
      const nx = screens[k + 1];
      if (nx) { ahead(fill(nx.say)); if (nx.out) { const nw = fill(nx.out); ahead(soundLines(nw, partBoxes(nw))); } }
      const spoken = (async function () {
        await Voice.say(line, { quiet: true });
        if (my !== seq || run.cancelled) return;
        if (sc.out && view.parts) { await pause(300); if (my === seq) await soundOut(run, fill(sc.out), view.parts); }
        else if (sc.show && sc.show.sweep && view.parts) sweep(view.parts.boxes, 500);
      })().catch(function () {});
      if (seen[k]) next.disabled = false; else gate(next, spoken, line.length + (sc.out ? 50 : 0));
      const step = await until(run, new Promise(function (res) {
        back.onclick = function () { res(-1); }; again.onclick = function () { res(0); }; next.onclick = function () { res(1); };
      }));
      seq++; Voice.stop(); Voice.lineCb = null;
      if (step === 1) seen[k] = true;
      k = Math.max(0, k + step);
    }
  }
  /* Hear and tap: Pip says one of two words that differ only by the rule. Reading both words and
     choosing is the rule put to work. */
  async function hearWhich(run, pairs, n, lead) {
    let right = 0;
    for (let i = 0; i < Math.min(n, pairs.length); i++) {
      const pr = pairs[i], w = pr[Math.random() < 0.5 ? 0 : 1], order = Math.random() < 0.5 ? pr : [pr[1], pr[0]];
      const prompt = el("p", { class: "prompt", text: "Which word did I say?" });
      const btns = order.map(function (x) { return el("button", { class: "choice wordpick", type: "button", text: x, "data-w": x }); });
      const again = el("button", { class: "btn quiet", type: "button", text: "🔊 Say it again" });
      const note = el("p", { class: "hint" });
      const box = el("div", { class: "choices waiting" }, btns);
      act([i === 0 && lead ? el("p", { class: "muted", text: lead }) : null, prompt, box, note, el("div", { class: "row center" }, [again])]);
      const sayIt = function (first) {
        return Voice.say((first ? [{ text: i === 0 ? "Listen carefully. I will say one of these words." : "Listen.", gap: 300 }] : []).concat([{ text: "The word is " + w + ".", gap: 600 }, { text: "Which word did I say?", gap: 600 }]), { quiet: true });
      };
      /* The words wake up, and bounce, once Pip has said which one to find. */
      const wake = function () { box.classList.remove("waiting"); box.classList.add("ready"); };
      sayIt(true).then(wake);
      setTimeout(wake, 15000);
      if (pairs[i + 1] && i + 1 < n) ahead(pairs[i + 1].map(function (x) { return "The word is " + x + "."; }).concat(["Listen.", "Which word did I say?"]));
      again.onclick = function () { sayIt(false); };
      const got = await until(run, new Promise(function (res) { btns.forEach(function (b) { b.onclick = function () { if (box.classList.contains("waiting")) return; Sfx.wake(); res(b.getAttribute("data-w")); }; }); }));
      box.classList.remove("ready");
      Voice.stop();
      btns.forEach(function (b) { b.disabled = true; b.classList.add(b.getAttribute("data-w") === w ? "right" : "wrongpick"); });
      again.disabled = true;
      if (got === w) {
        right++; star(run); Sfx.good();
        await until(run, Voice.say(["Yes! I said " + w + "."], { quiet: true }));
      } else {
        Sfx.bad();
        note.textContent = "I said " + w + ".";
        await until(run, Voice.say([{ text: "Close. I said " + w + "." }, { text: "This one says " + got + ".", gap: 600 }, { text: "Look at the letters that are different.", gap: 600 }], { quiet: true }));
      }
      await pause(600);
    }
    return right;
  }
  function realPair(pr) { return pr && K && K.lookup(pr[0]) && K.lookup(pr[1]); }
  /* Words this reader has been taught to decode. A letter stop counts only the stops before it, since
     its own letters are still being introduced. Older readers can decode anything here. */
  function canDecode(r) {
    const lvl = C.levels[r.level];
    if (!lvl || lvl.kind !== "unit") return lvl && lvl.kind === "pre" ? function () { return false; } : function () { return true; };
    const at = C.units[lvl.unit] && C.units[lvl.unit].letters ? lvl.unit - 1 : lvl.unit;
    if (at < 0) return function () { return false; };
    const al = E.allowed(at);
    return function (w) { return al.has(String(w).toLowerCase()); };
  }
  A.rule = async function (a, run) {
    const r = run.reader, u = C.units[a.unit] || {}, rule = C.rules && C.rules[a.pattern];
    if (run.ruleDone[a.pattern]) return null;
    run.ruleDone[a.pattern] = 1;
    r.rules = r.rules || {};
    const full = a.full || r.rules[a.pattern] == null;
    let checked = 0, checkN = 0;
    if (rule) {
      /* {1} {2} {3} in the lesson are filled with this lesson's own words that fit the pattern. */
      const fill = ruleFill(a);
      let screens = rule.steps;
      if (!full) {
        const ex = rule.steps.filter(function (s) { return s.out; })[0] || rule.steps[0];
        screens = [{ say: "Let's remember a reading rule. " + rule.idea, show: (rule.steps[0] || {}).show }, ex];
      }
      await ruleScreens(run, rule, screens, fill);
      const dec = canDecode(r);
      const pairs = E.shuffle((rule.check || []).filter(function (pr) { return realPair(pr) && dec(pr[0]) && dec(pr[1]); })).slice(0, full ? 3 : 2);
      if (pairs.length) { checkN = pairs.length; checked = await hearWhich(run, pairs, pairs.length, "Now you try. Use the rule to read both words."); }
    } else {
      await showCards(run, "Reading rule: " + u.name, u.teach, a.words.slice(0, 4).map(function (x) { return { w: x.w, node: chunkText(x) }; }), "Let's go over a reading rule. " + u.teach, "Let's practice");
    }
    /* For a young reader the lesson ends here: the word reading and the book that follow in the
       same session are its practice (and the session stays short). */
    if (a.lean) { r.rules[a.pattern] = r.sessionCount; return { n: checkN, c: checked, taps: true }; }
    /* We do, then you do: read words that follow the rule, with help on any that are hard. */
    const results = await flash(run, a.words, { coach: true, say: "Now read these words. Use the rule. Tap the microphone first." });
    noteWords(r, a.words, results);
    const missed = a.words.filter(function (x, i) { return !results[i]; });
    for (let k = 0; k < Math.min(2, missed.length); k++) await drill(run, missed[k], null);
    /* And once in a sentence, the way the rule turns up in a book. */
    const words = a.words.map(function (x) { return x.w.toLowerCase(); });
    const sent = (u.sentences || []).filter(function (t) { return E.plainWords(t).some(function (w) { return words.indexOf(w.toLowerCase()) >= 0; }); })[0];
    if (sent && full) {
      await readAloud(run, { story: { title: "", pages: [{ t: sent }], names: [] }, paged: true, timed: false, mini: true, heading: "Now read a sentence that uses the rule.", say: "Now read this sentence. It uses the rule. Tap the microphone first, then read." });
    }
    r.rules[a.pattern] = r.sessionCount;
    return { n: a.words.length + checkN, c: results.filter(Boolean).length + checked };
  };

  /* ================= Two sounds this reader mixes up ================= */
  /* Minimal pairs: words that differ by just the two vowels the reader has been swapping, heard,
     seen side by side with the vowel lit, chosen by ear, then read. */
  function vowelAt(w) { const m = /[aeiouy]+/.exec(w.slice(1)); return m ? [m.index + 1] : []; }
  A.contrast = async function (a, run) {
    const r = run.reader, c = E.contrastFor(a.key);
    if (!c) return null;
    const dec = canDecode(r);
    const pairs = E.shuffle(c.set.filter(function (pr) { return realPair(pr) && dec(pr[0]) && dec(pr[1]); }));
    if (pairs.length < 2) return null;
    const sa = c.key.charAt(0), sb = c.key.charAt(1), na = E.soundName(sa), nb = E.soundName(sb);
    const p0 = pairs[0];
    /* I do: both sounds, each in its word, with the letter that makes it lit. */
    const cardA = el("div", { class: "pairword" }, [el("div", { class: "boxes big" }, ruleWord(p0[0], vowelAt(p0[0])).boxes)]);
    const cardB = el("div", { class: "pairword" }, [el("div", { class: "boxes big" }, ruleWord(p0[1], vowelAt(p0[1])).boxes)]);
    const ia = Voice.ipaOf(p0[0]), ib = Voice.ipaOf(p0[1]);
    const frames = [
      { text: "Some sounds are close, and easy to mix up. Let's listen to two of them.", show: function (stage) { stage.textContent = ""; } },
      { text: "This is " + na + ". " + cap(p0[0]) + ".", gap: 700, show: function (stage) { stage.textContent = ""; stage.appendChild(el("div", { class: "pairrow" }, [cardA, cardB])); cardB.classList.add("dim"); cardA.classList.add("lit"); } },
      { text: "And this is " + nb + ". " + cap(p0[1]) + ".", gap: 800, show: function () { cardA.classList.remove("lit"); cardB.classList.remove("dim"); cardB.classList.add("lit"); } },
      { text: "Listen to them side by side. " + cap(p0[0]) + ". " + cap(p0[1]) + ".", gap: 800, show: function () { cardA.classList.add("lit"); } },
      { text: "Only the middle sound changes. Watch the letter, and say the sound it makes.", gap: 700 },
    ];
    void ia; void ib;
    await pictureShow(run, "Listen for the difference", frames, "Let's try");
    /* We do: hear one, pick it. */
    const right = await hearWhich(run, pairs.slice(0, 4), 4, null);
    /* You do: read both words of a pair, and the words this reader mixed up before. */
    const items = [];
    pairs.slice(0, 2).forEach(function (pr) { items.push({ w: pr[0], kind: "contrast" }, { w: pr[1], kind: "contrast" }); });
    ((r.sndw || {})[a.exp + ">" + a.got] || []).forEach(function (w) { if (items.length < 6 && !items.some(function (x) { return x.w === w; }) && E.tokens(w).length === 1) items.push({ w: w, kind: "gap" }); });
    const results = await flash(run, items, { coach: true, say: "Now you read them. Look closely at the vowel. Tap the microphone first." });
    noteWords(r, items, results);
    const ok = results.filter(Boolean).length;
    /* Getting them right eases the mix-up off the plan; getting them wrong keeps it there. */
    if (r.snd) {
      const key = a.exp + ">" + a.got;
      if (r.snd[key] != null) r.snd[key] = Math.max(0, r.snd[key] - (ok + right >= items.length + 2 ? 2 : ok >= items.length / 2 ? 1 : 0));
    }
    r.contrasts = r.contrasts || {}; r.contrasts[c.key] = r.sessionCount;
    return { n: items.length + 4, c: ok + right };
  };

  /* ================= Reading connected text out loud ================= */
  /* ================= Little books =================
     Every story a child reads becomes a little book on their bookshelf: a cover with their name on
     it, a picture on each page, and they can read it again (rereading builds smooth reading:
     Therrien 2004), read it to a grown-up, or print it as a paper book. */
  const WORD_ART = { sat: "🪑", sit: "🪑", nap: "😴", naps: "😴", sun: "☀️", hat: "🎩", pan: "🍳", pin: "📌", tin: "🥫", map: "🗺️", cat: "🐱", dog: "🐶", pig: "🐷", hen: "🐔", bed: "🛏️", bug: "🐛", cup: "☕", bus: "🚌", fox: "🦊", box: "📦", jam: "🍓", van: "🚐", web: "🕸️", net: "🥅", log: "🪵", fish: "🐟", ship: "🚢", shop: "🏪", duck: "🦆", sock: "🧦", kick: "⚽", bell: "🔔", frog: "🐸", ring: "💍", king: "👑", cake: "🎂", bike: "🚲", kite: "🪁", rain: "🌧️", tree: "🌳", boat: "⛵", moon: "🌙", star: "⭐", car: "🚗", bird: "🐦", cow: "🐄", book: "📖", ball: "⚽", tap: "🚰", tip: "👆", pit: "🕳️", ant: "🐜", ants: "🐜", mat: "🟫", rat: "🐀", top: "🔝", pot: "🍲", mop: "🧹", hug: "🤗", run: "🏃", dig: "⛏️", wet: "💧", mud: "🟤", nut: "🥜", bun: "🍞", egg: "🥚", rock: "🪨", milk: "🥛", lunch: "🥪", snack: "🍪" };
  function pageArt(text) {
    const out = [];
    E.tokens(text).forEach(function (w) {
      const e = WORD_ART[w] || C.pics[w] || (C.morePics && C.morePics[w]);
      if (e && out.indexOf(e) < 0 && out.length < 3) out.push(e);
    });
    return out.join(" ");
  }
  function bookTitle(story, r) {
    if (story.title) return story.title;
    const first = (story.pages[0] && story.pages[0].t || "").replace(/[.!?]+$/, "");
    return first ? first.split(" ").map(cap).join(" ") : r.name + "'s little book";
  }
  function coverArt(story) {
    if (story.emoji) return story.emoji;
    const all = story.pages.map(function (p) { return p.e || pageArt(p.t); }).join(" ").split(" ").filter(Boolean);
    return all.filter(function (e, i) { return all.indexOf(e) === i; }).slice(0, 3).join(" ") || "📖";
  }
  /* The cover: the title, a picture, and the child as an author. */
  async function bookCover(run, story) {
    const r = run.reader, title = bookTitle(story, r);
    const open = el("button", { class: "btn big", type: "button", text: "📖 Open the book", "data-primary": true });
    act([el("div", { class: "cover" }, [el("div", { class: "covart", text: coverArt(story) }), el("h1", { text: title }), el("p", { class: "byline", text: "by " + r.name + " and Pip" })]), open]);
    gate(open, Voice.say([{ text: "Here is your book." }, { text: "It is called " + title + ".", gap: 300 }, { text: "By " + r.name + " and Pip!", gap: 300 }], { quiet: true }), 60);
    await click(run, open);
  }
  /* Keep the book on the reader's shelf (newest first, at most 40). */
  L.shelve = function (r, story, res) {
    if (!story || !story.pages || story.pages.length < 2) return null;
    r.books = r.books || [];
    const title = bookTitle(story, r), key = story.id || title;
    let b = r.books.filter(function (x) { return x.key === key; })[0];
    const acc = res && res.att ? Math.round(100 * res.c / res.att) : null;
    if (!b) {
      b = { key: key, title: title, emoji: coverArt(story), pages: story.pages.map(function (p) { return { t: p.t, e: p.e || pageArt(p.t) }; }), names: story.names || [], level: r.level, at: Date.now(), reads: 0, best: null, scene: story.scene || null };
      r.books.unshift(b);
    } else { r.books = [b].concat(r.books.filter(function (x) { return x !== b; })); }
    b.reads++; b.last = Date.now();
    if (acc != null && (b.best == null || acc > b.best)) b.best = acc;
    r.books = r.books.slice(0, 40);
    return b;
  };
  function bookStory(b) { return { id: b.key, title: b.title, emoji: b.emoji, scene: b.scene, pages: b.pages.map(function (p) { return { t: p.t, e: p.e }; }), names: b.names || [], questions: [], focus: [], points: [], bank: "shelf" }; }
  /* Read a book from the shelf again. mode: "pip" (Pip listens) or "grownup" (read to a grown-up,
     who turns the pages). */
  L.readBook = async function (reader, b, mode) {
    await getReady(reader);
    const run = makeRun(reader, [], 10, false);
    run.free = true; S.run = run;
    try {
      setBar(run);
      const story = bookStory(b);
      RR.app.setScene(sceneFor(reader, story));
      await bookCover(run, story);
      if (mode === "grownup") {
        let k = 0;
        const pic = el("div", { class: "pic" }), text = el("p", { class: "bigread" }), no = el("div", { class: "pageno" });
        const next = el("button", { class: "btn big", type: "button", text: "Next page ▶", "data-primary": true });
        act([el("p", { class: "prompt", text: "Read it to your grown-up!" }), el("div", { class: "book paged" }, [pic, text, no]), next, el("p", { class: "hint small", text: "Grown-ups: listen, and help with any word that is hard. Tap Next page when a page is read." })]);
        Voice.say("Read your book to your grown-up. They will turn the pages.", { quiet: true });
        for (k = 0; k < story.pages.length; k++) {
          pic.textContent = story.pages[k].e || ""; text.textContent = story.pages[k].t; no.textContent = (k + 1) + " / " + story.pages.length;
          next.textContent = k === story.pages.length - 1 ? "The end ✓" : "Next page ▶";
          await click(run, next);
          star(run);
        }
        reader.stars += run.cur; b.reads++; b.last = Date.now(); b.grownup = (b.grownup || 0) + 1;
        P.saveReader(reader);
      } else {
        run.story = story; run.readStarted = true;
        const res = await readAloud(run, { story: story, paged: true, timed: false });
        remember(reader, res);
        reader.stars += run.cur;
        L.shelve(reader, story, res);
        P.saveReader(reader);
      }
      const done = el("button", { class: "btn big", type: "button", text: "All done", "data-primary": true });
      act([el("div", { class: "pic", text: "📚" }), el("h1", { text: "The end!" }), el("div", { class: "result" }, [el("div", { class: "stat" }, [el("b", { text: "⭐ " + run.cur }), "stars"])]), done]);
      Sfx.win(); P.burst(null, 24); Coach.cheer();
      Voice.say(mode === "grownup" ? "You read the whole book to your grown-up. Great reading!" : "The end! Every time you read a book again, it gets smoother.", { quiet: true });
      await click(run, done);
    } catch (e) {
      if (e !== CANCEL && e !== BACK && e !== SKIP) await errorScreen(e);
    }
    Voice.stop(); Voice.lineCb = null; Coach.hide(); setBar(null);
    S.run = null;
    RR.app.showReader(reader);
  };
  /* A certificate for finishing a stop on the trail. */
  L.printCertificate = function (reader, lvl, trail) {
    const w = window.open("", "_blank");
    if (!w) return false;
    const esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    const what = trail ? "finished the whole " + esc(trail.name.replace(/ trail$/, "")) + " trail" : "finished the stop \u201c" + esc(lvl.name) + "\u201d (" + esc(lvl.sub) + ")";
    const date = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Certificate</title><link href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Grandstander:wght@800&display=swap" rel="stylesheet"><style>' +
      '@page{size:letter landscape;margin:0.5in}body{margin:0;font-family:Andika,Verdana,sans-serif;color:#1f2a4d}.c{height:7.3in;border:10px solid #ff7a1a;border-radius:36px;outline:4px solid #1f2a4d;outline-offset:-22px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0.5in;box-sizing:border-box}' +
      'h1{font-family:Grandstander,Andika,sans-serif;font-size:42pt;margin:0}.n{font-family:Grandstander,Andika,sans-serif;font-size:56pt;margin:0.15in 0;color:#ff7a1a}.w{font-size:22pt;max-width:8in}.s{font-size:48pt;margin:0.2in 0}.d{font-size:14pt;color:#4a567f;margin-top:0.2in}' +
      '@media screen{body{background:#eef2f8;padding:20px}.c{background:#fff;max-width:10in;margin:0 auto}}</style></head><body><div class="c"><div class="s">⭐ 🦊 ⭐</div><h1>Reading Star</h1><div class="n">' + esc(reader.name) + '</div><div class="w">' + what + ' on Story Trail.</div><div class="d">' + esc(date) + ' · signed, Pip the fox</div></div>' +
      '<script>setTimeout(function(){window.print()},700)<\/script></body></html>');
    w.document.close();
    return true;
  };
  /* A paper copy: a cover and one page per sheet, big print and the picture, ready to print. */
  L.printBook = function (reader, b) {
    const w = window.open("", "_blank");
    if (!w) return false;
    const esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    const pages = b.pages.map(function (p, i) { return '<section class="pg"><div class="art">' + esc(p.e || "") + '</div><p>' + esc(p.t) + '</p><div class="no">' + (i + 1) + '</div></section>'; }).join("");
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(b.title) + '</title><link href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Grandstander:wght@800&display=swap" rel="stylesheet"><style>' +
      '@page{size:letter;margin:0.6in}body{font-family:Andika,Verdana,sans-serif;color:#1f2a4d;margin:0}.pg,.cv{page-break-after:always;height:9.2in;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:3px solid #1f2a4d;border-radius:28px;box-sizing:border-box;padding:0.5in}' +
      '.cv h1{font-family:Grandstander,Andika,sans-serif;font-size:44pt;margin:0.3in 0 0.1in}.cv .by{font-size:22pt}.art{font-size:110pt;line-height:1.1}.pg p{font-size:36pt;line-height:1.5;margin:0.4in 0 0}.no{margin-top:auto;font-size:14pt;color:#6b7fae}.tip{font-size:12pt;color:#4a567f;margin-top:0.4in}' +
      '@media screen{body{background:#eef2f8;padding:20px}.pg,.cv{background:#fff;max-width:7.5in;margin:0 auto 20px}}</style></head><body>' +
      '<section class="cv"><div class="art">' + esc(b.emoji || "📖") + '</div><h1>' + esc(b.title) + '</h1><div class="by">by ' + esc(reader.name) + ' and Pip</div><div class="tip">Made with Story Trail. Read it together, then let your reader read it to you.</div></section>' + pages +
      '<script>setTimeout(function(){window.print()},700)<\/script></body></html>');
    w.document.close();
    return true;
  };

  /* The next unread built-in book for this stop, using only letters already introduced. */
  function pickBook(run) {
    const r = run.reader, lvl = C.levels[r.level];
    if (!lvl || lvl.kind !== "unit" || !C.books || !C.books[lvl.unit]) return null;
    const u = C.units[lvl.unit], have = {}, heart = {};
    if (u.letters) {
      for (let k = 0; k < lvl.unit; k++) (C.units[k].letters || []).forEach(function (l) { have[l] = 1; });
      ((r.unit && r.unit.intro) || []).forEach(function (l) { have[l] = 1; });
      run.acts.forEach(function (a) { if (a.type === "letter" && a.introduce) a.letters.forEach(function (l) { have[l] = 1; }); });
    }
    for (let k = 0; k <= lvl.unit; k++) C.units[k].sight.forEach(function (w) { heart[w.toLowerCase()] = 1; });
    const fits = function (b) {
      if (!u.letters) return true;
      return E.plainWords(b.pages.map(function (p) { return p.t; }).join(" ")).every(function (w) { return heart[w] || w.split("").every(function (ch) { return have[ch]; }); });
    };
    r.seen.books = r.seen.books || [];
    const b = C.books[lvl.unit].filter(function (x) { return r.seen.books.indexOf(x.id) < 0 && fits(x); })[0];
    if (!b) return null;
    const text = b.pages.map(function (p) { return p.t; }).join(" ");
    return { id: b.id, title: b.title, emoji: b.emoji, pages: b.pages.map(function (p) { return { t: p.t, e: p.e }; }), questions: b.questions.map(function (q) { return { q: q.q, c: q.c.slice(), a: q.a, k: q.k }; }),
      focus: [], points: [], bank: "book", names: E.plainWords(text).filter(function (w) { return C.names.indexOf(w) >= 0; }) };
  }
  function unitStory(a) { return { id: null, title: "", pages: a.sentences.map(function (t) { return { t: t }; }), questions: [], focus: [], names: [], points: [], bank: "unit", count: a.count }; }
  function passageStory(p) {
    return { id: p.id, title: p.title, emoji: p.emoji, scene: p.scene, pages: p.text.map(function (t) { return { t: t }; }), questions: p.questions.map(function (q) { return { q: q.q, c: q.c, a: q.a, k: q.k }; }), focus: p.focus, names: p.names || [], points: p.points || [], bank: "passage" };
  }
  L.needsFresh = function (r) {
    const lvl = C.levels[r.level];
    if (lvl.kind === "unit") return r.unit.ptrS >= C.units[lvl.unit].sentences.length;
    if (lvl.kind === "grade") return !E.pickPassage(r, lvl.grade);
    return false;
  };
  /* Stories are made on this device at once (storymaker.js), so nothing is written ahead. */
  L.writeAhead = function () {};
  function prepareStory(run) {
    const r = run.reader, lvl = C.levels[r.level];
    const a = run.acts.filter(function (x) { return x.type === "read"; })[0];
    if (!a || run.story) return;
    if (r.next && r.next.level === r.level && Array.isArray(r.next.pages) && L.needsFresh(r)) { run.story = r.next; run.usedNext = true; return; }
    if (lvl.kind === "unit") {
      /* A built-in little book whose letters have all been taught, if one is unread. */
      const bk = pickBook(run);
      if (bk) { run.story = bk; return; }
      /* Once the stop's own sentences have all been read, Pip makes a new story from the words
         the reader knows instead of repeating them. */
      if (L.needsFresh(r) && RR.maker && RR.maker.can(r)) { run.story = RR.maker.make(r, {}); return; }
      run.story = unitStory(a);
    }
    else if (lvl.kind === "grade") {
      const p = a.passage ? C.passages.filter(function (x) { return x.id === a.passage; })[0] : null;
      if (p) run.story = passageStory(p);
      else {
        /* Every passage for this grade has been read: a story Pip makes takes turns with a second
           reading of the passage read longest ago (repeated reading builds smoothness). */
        const again = E.oldestPassage(r, lvl.grade);
        if (again && (r.sessionCount % 2 === 0 || !RR.maker)) { run.story = passageStory(again); run.again = true; }
        else if (RR.maker) run.story = RR.maker.make(r, {});
      }
    }
  }

  /* The core listening activity. Shows the text, follows along as the child reads, then goes over
     how it went. o: { story, paged, timed, heading, say, mini, stops } */
  async function readAloud(run, o) {
    const r = run.reader, story = o.story, pages = story.pages.map(function (p) { return p.t; });
    /* A reader past the early stops is not marked down for the little words ("the", "of") that run
       together in fluent speech: the listening misses them too often to be fair. */
    const lvlNow = C.levels[r.level], fluent = !!lvlNow && (lvlNow.kind === "grade" || (lvlNow.kind === "unit" && lvlNow.unit >= 10));
    const Lay = E.layout(pages, story.names, { fluent: fluent }), spans = [], n = Lay.T.length;
    const paras = pages.map(function (txt, p) {
      const para = el("p");
      Lay.words.forEach(function (w, i) {
        if (w.page !== p) return;
        const m = o.stops && w.n ? /^(.*?)([.!?]+["”’')]*)$/.exec(w.text) : null;
        spans[i] = m ? el("span", { class: "w" }, [m[1], el("span", { class: "stopdot", text: m[2] })]) : el("span", { class: "w", text: w.text });
        para.appendChild(spans[i]); para.appendChild(document.createTextNode(" "));
      });
      return para;
    });
    const base = function () { return "w"; };
    const pageEnd = pages.map(function (_, p) { let end = 0; Lay.words.forEach(function (w) { if (w.page === p) end = w.t0 + w.n; }); return end; });
    const book = el("div", { class: "book" + (o.paged ? " paged" : " scroll") });
    const head = el("p", { class: "prompt", text: o.heading || "Read this out loud." });
    const ctl = el("div", { class: "row center" }), note = el("div", { class: "hint" }), help = el("div");
    let page = 0, marking = false;
    function showPage(k) {
      page = k; book.textContent = "";
      const art = story.pages[k].e || (o.mini ? "" : pageArt(story.pages[k].t));
      if (art) book.appendChild(el("div", { class: "pic", text: art }));
      book.appendChild(paras[k]);
      if (pages.length > 1) book.appendChild(el("div", { class: "pageno", text: (k + 1) + " / " + pages.length }));
    }
    function showAll() {
      book.className = "book scroll"; book.textContent = "";
      if (story.title) book.appendChild(el("h2", { text: story.title }));
      paras.forEach(function (p) { book.appendChild(p); });
    }
    if (o.paged) showPage(0); else showAll();
    act([head, book, help, note, ctl]);

    /* Reading with a reader Pip cannot judge by ear (E.earMode). A listening model cannot follow a
       young child word by word, so Pip listens only for a voice, and nothing is marked right or wrong.
       - 4 and under: echo reading. Pip reads a sentence while pointing to each word, then the child
         says it back.
       - 5 and up: the child reads the sentence first, on their own, and then hears Pip read it while
         the words light up: their own try, then the model straight away (assisted reading). If
         nothing is said, Pip reads it and the child says it back. */
    if (little(r) && !fluent && Mic.ok()) {
      const t0 = Date.now(), pipFirst = (r.age || 7) <= 4;
      head.textContent = pipFirst ? "I read it. Then you say it." : "You read it. Then I read it.";
      const mb = micButton();
      ctl.textContent = ""; ctl.appendChild(mb);
      Voice.say(pipFirst ? "Tap the microphone. I will read, then you say it after me." : "Tap the microphone. You read each sentence out loud. Then I will read it.");
      const live = await micGo(run, mb);
      ctl.textContent = "";
      if (live) {
        Mic.expect([], "voice");              /* only a voice is listened for: no word is judged */
        let first = true;
        for (let p = 0; p < pages.length; p++) {
          if (o.paged) showPage(p);
          const sents = [];
          let cur = [];
          Lay.words.forEach(function (w, i) { if (w.page !== p) return; cur.push(i); if (/[.!?]["”’')]*$/.test(w.text)) { sents.push(cur); cur = []; } });
          if (cur.length) sents.push(cur);
          for (let k = 0; k < sents.length; k++) {
            const sw = sents[k], line = sw.map(function (i) { return Lay.words[i].text; }).join(" ");
            const point = function (j) { spans.forEach(function (sp) { sp.classList.remove("saying"); }); if (sw[j] != null) spans[sw[j]].classList.add("saying"); };
            /* Slowly, about two words a second, so a beginner can follow each word as it lights up
               (version 25; it was read at Pip's talking speed, three words a second). It is made
               while the child reads. */
            const slowLine = [{ text: line, follow: point, speed: 0.64 }];
            ahead(slowLine, { pri: 3 });
            const pipReads = async function () {
              note.textContent = "Listen.";
              await until(run, Promise.race([Voice.say(slowLine, { quiet: true }), pause(40000)]));
              spans.forEach(function (sp) { sp.classList.remove("saying"); });
            };
            const echo = async function () {
              sw.forEach(function (i) { spans[i].classList.add("echo"); });
              note.textContent = "Your turn. Say it.";
              await until(run, Promise.race([Voice.say("Your turn.", { quiet: true }), pause(4000)]));
              const said = await until(run, waitVoice(run, 9000));
              sw.forEach(function (i) { spans[i].classList.remove("echo"); });
              return said;
            };
            let said;
            if (pipFirst) { await pipReads(); said = await echo(); }
            else {
              sw.forEach(function (i) { spans[i].classList.add("echo"); });
              note.textContent = "Your turn. Read it out loud.";
              /* The child takes as long as it takes, and says so: "I read it". Pip goes on alone only
                 after twelve seconds of quiet, or a minute with nothing said. (It was 2.2 seconds: a
                 beginner working out the next word was cut off. Version 25.) */
              const readBtn = el("button", { class: "btn green big", type: "button", text: "I read it ✓", "data-primary": true });
              ctl.textContent = ""; ctl.appendChild(readBtn);
              const tapped = new Promise(function (res) { readBtn.addEventListener("click", function () { res(true); }, { once: true }); });
              if (first) await until(run, Promise.race([Voice.say("Your turn. Read it out loud. Then tap the green button.", { quiet: true }), pause(7000), tapped]));
              said = await until(run, Promise.race([waitSaid(run, 60000, 12000), tapped]));
              ctl.textContent = "";
              sw.forEach(function (i) { spans[i].classList.remove("echo"); });
              await pipReads();
              if (!said) said = await echo();
            }
            first = false;
            sw.forEach(function (i) { if (said) spans[i].classList.add("ok"); });
            if (said) Sfx.good();
            await pause(350);
          }
        }
        if (Mic.state !== "idle") await Mic.stop({ drop: true });
        note.textContent = "";
        showAll();
        star(run); Coach.cheer();
        await until(run, Promise.race([Voice.say(pipFirst ? "You said the whole thing with me. Great job!" : "You read the whole thing. Great job!", { quiet: true }), pause(6000)]));
        const total = Lay.words.filter(function (w) { return w.n; }).length;
        return { att: 0, c: 0, wcpm: null, missed: [], helped: [], ms: Date.now() - t0, total: total, frac: 1, pauses: null, lay: Lay, status: Lay.words.map(function () { return "none"; }), heardAs: {}, details: {}, fixed: 0, echo: true };
      }
    }

    let score = null, ms = 0, helped = [], pauses = null, empty = 0, byHand = !Mic.ok(), modelled = false, lastDetails = {};
    const tAt = new Array(n), suspect = {}, seenFor = {}, toldAt = {};
    /* ----- A fluent reader reads at their own pace (version 21) -----
       Until now the page followed the listening word by word: words lit up as Pip made them out,
       the text moved to where the listening was, and "I'm done" woke only once most of the words
       had been heard. On the family laptop the listening takes longer than the reading itself, so a
       fluent reader was held back to its speed, and a word it missed held everything up.
       Now the reader is in charge. The text is laid out in pages that fit the window, the reader
       turns them, and nothing waits for the listening. Pip listens in the background to as much as
       it can keep up with. Afterwards the reader is asked to find, by tapping, up to six of the
       words Pip was not sure it heard: a word found counts as read (it was the listening's slip),
       and only a word that cannot be found is a miss. The pace is taken from the clock.
       Returns the score, or null when no reading was heard. */
    /* (A fluent reader whose spoken words are tries reads the same way; the words are simply not marked.) */
    const paced = fluent, marked = !little(r);
    async function pacedRead() {
      const stage = document.getElementById("stage"), words = Lay.words, total = words.filter(function (w) { return w.n; }).length;
      const sentEnd = function (i) { return /[.!?]["”’')]*$/.test(words[i].text); };
      const titleNode = story.title ? el("h2", { text: story.title }) : null;
      stage.classList.add("tall");
      book.className = "book flow" + (lvlNow.kind === "grade" ? " dense" : ""); book.textContent = "";
      if (titleNode) book.appendChild(titleNode);
      paras.forEach(function (p) { book.appendChild(p); });
      const nextBtn = el("button", { class: "btn big", type: "button", text: "Next page ▶", "data-primary": true });
      const backBtn = el("button", { class: "btn quiet", type: "button", text: "◀ Page back" });
      const doneBtn = el("button", { class: "btn green big", type: "button", text: "I'm done ✓", "data-primary": true });
      const pauseBtn = el("button", { class: "btn quiet", type: "button", text: "⏸ Pause" });
      const pageNo = el("span", { class: "pageno2" });
      head.textContent = o.heading || "Read this out loud.";
      note.textContent = "Pip is listening. Read at your own pace.";
      help.textContent = "";
      let screens = [], scr = 0;
      /* Which words go on which page: as many lines as fit, ending on a full sentence where one does. */
      function layOut() {
        const first = screens[scr] ? screens[scr][0] : 0;
        spans.forEach(function (sp) { sp.hidden = false; });
        paras.forEach(function (p) { p.hidden = false; });
        if (titleNode) titleNode.hidden = false;
        ctl.textContent = ""; [backBtn, pauseBtn, pageNo, nextBtn].forEach(function (b) { ctl.appendChild(b); });
        const actEl = book.parentNode;
        /* The text box takes all the room the window has left over. (It is made small first, so the
           rest of the screen is measured, and fitted, without it.) */
        book.style.height = "150px";
        if (L.fit) L.fit.reset();
        const cs = getComputedStyle(stage), z = parseFloat(actEl.style.zoom) || 1;
        const room = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const rest = actEl.getBoundingClientRect().height - book.getBoundingClientRect().height;
        book.style.height = Math.max(150, Math.floor((room - rest - 4) / z)) + "px";
        const bs = getComputedStyle(book), padTop = parseFloat(bs.paddingTop), H = book.clientHeight - padTop - parseFloat(bs.paddingBottom);
        const out = [];
        let a = 0;
        while (a < words.length) {
          for (let k = 0; k < words.length; k++) spans[k].hidden = k < a;
          paras.forEach(function (p, pi) { p.hidden = !words.some(function (w, k) { return w.page === pi && k >= a; }); });
          if (titleNode) titleNode.hidden = a > 0;
          const top = book.getBoundingClientRect().top + book.clientTop + padTop * z;
          let b = a, lastSent = -1;
          for (let k = a; k < words.length; k++) {
            if ((spans[k].getBoundingClientRect().bottom - top) / z > H + 1) break;
            b = k;
            if (sentEnd(k)) lastSent = k;
          }
          if (b < words.length - 1 && lastSent >= a && lastSent - a + 1 >= (b - a + 1) * 0.6) b = lastSent;
          out.push([a, b]); a = b + 1;
        }
        screens = out;
        if (screens.length === 1) book.style.height = "";            /* a short text: the box is as tall as the text */
        scr = 0;
        for (let k = 0; k < screens.length; k++) if (first >= screens[k][0] && first <= screens[k][1]) scr = k;
        show(scr);
      }
      function show(k) {
        scr = k;
        const a = screens[k][0], b = screens[k][1], last = k === screens.length - 1;
        spans.forEach(function (sp, i) { sp.hidden = i < a || i > b; });
        paras.forEach(function (p, pi) { p.hidden = !words.some(function (w, i) { return w.page === pi && i >= a && i <= b; }); });
        if (titleNode) titleNode.hidden = k > 0;
        pageNo.textContent = screens.length > 1 ? "Page " + (k + 1) + " of " + screens.length : "";
        ctl.textContent = "";
        if (k > 0) ctl.appendChild(backBtn);
        ctl.appendChild(pauseBtn);
        if (screens.length > 1) ctl.appendChild(pageNo);
        ctl.appendChild(last ? doneBtn : nextBtn);
        book.scrollTop = 0;
      }
      layOut();
      const V = P.VAD || {}, v0 = V.voicedMs || 0, t0 = Date.now(), seq = run.navSeq;
      let firstAt = 0, pausedAt = 0, lost = 0, reached = 0, lastVoice = Date.now(), resume = null, ended = false;
      let lastSaid = 0, lostThen = 0;          /* the last moment a voice was heard, and the time out of play up to then */
      /* For the clock (E.readClock): when someone was plainly speaking, when any sound was taken for a voice, and when nothing counts. */
      const talk = [], sound = [], outs = [], zero = Date.now() - performance.now();
      const mark = function (list, now) { const z = list[list.length - 1]; if (z && now - z[1] <= 600) z[1] = now; else list.push([now - 150, now]); };
      const onResize = function () { if (!ended) layOut(); };
      window.addEventListener("resize", onResize);
      const gone = function () { return run.cancelled || run.navSeq !== seq; };
      try {
        await until(run, new Promise(function (resolve) {
          const off = Mic.on(function (kind) { if (kind === "state" && Mic.state === "idle" && !gone() && !ended) dropped(); });
          const timer = setInterval(tick, 150);
          function end() { if (ended) return; ended = true; off(); clearInterval(timer); if (resume) resume.remove(); resolve(); }
          function tick() {
            if (gone()) return end();
            if (resume || pausedAt) return;
            const now = Date.now();
            if (V.talking && V.talking()) mark(talk, now);
            if (V.on || (Mic.voiceAt || 0) > lastVoice) mark(sound, now);
            if (V.on || (Mic.voiceAt || 0) > lastVoice) { lastVoice = now; lastSaid = now; lostThen = lost; if (!firstAt) firstAt = now - 300; }
            /* Nothing for a long while: the reading is over, or was never begun. */
            if (now - lastVoice > 90000) return end();
            note.textContent = now - lastVoice > 20000 ? "Still there? Tap " + (scr === screens.length - 1 ? "I'm done when you finish." : "Next page to keep going.") : "Pip is listening. Read at your own pace.";
          }
          nextBtn.addEventListener("click", function () { if (scr < screens.length - 1) { reached = Math.max(reached, scr + 1); show(scr + 1); } });
          backBtn.addEventListener("click", function () { if (scr > 0) show(scr - 1); });
          doneBtn.addEventListener("click", end);
          pauseBtn.addEventListener("click", function () {
            if (resume) return;
            if (!pausedAt) {
              pausedAt = Date.now(); if (Mic.pause) Mic.pause();
              pauseBtn.textContent = "▶ Keep reading"; pauseBtn.classList.remove("quiet");
              book.classList.add("paused"); note.textContent = "Paused. Pip is not listening. Tap Keep reading when you are ready.";
            } else {
              lost += Date.now() - pausedAt; outs.push([pausedAt, Date.now()]); lastVoice = Date.now(); pausedAt = 0; if (Mic.resume) Mic.resume();
              pauseBtn.textContent = "⏸ Pause"; pauseBtn.classList.add("quiet");
              book.classList.remove("paused"); note.textContent = "Pip is listening. Read at your own pace.";
            }
          });
          /* The microphone switched itself off part-way: one tap carries on from the same place. */
          function dropped() {
            if (resume) return;
            const at = Date.now();
            resume = micButton(); resume.classList.add("ask");
            ctl.insertBefore(resume, ctl.firstChild);
            note.textContent = "The microphone stopped. Tap it and keep reading.";
            Voice.say("The microphone stopped. Tap it and keep reading.");
            resume.addEventListener("click", function () {
              resume.disabled = true;
              Mic.start(true).then(function (ok) {
                if (resume) resume.remove();
                resume = null;
                if (!ok) return end();
                lost += Date.now() - at; outs.push([at, Date.now()]); lastVoice = Date.now(); Coach.hide();
                note.textContent = "Pip is listening. Read at your own pace.";
              });
            }, { once: true });
          }
        }));
      } finally { ended = true; window.removeEventListener("resize", onResize); }
      const doneAt = Date.now() - (pausedAt ? Date.now() - pausedAt : 0);
      reached = Math.max(reached, scr);
      /* The words on the pages the reader got to. */
      const lastWord = screens[reached][1];
      let readN = 0;
      words.forEach(function (w, i) { if (w.n && i <= lastWord) readN++; });
      const voiced = (V.voicedMs || 0) - v0 + (V.on ? 600 : 0);
      ctl.textContent = "";
      note.textContent = "One moment. Pip is checking your reading.";
      if (pausedAt && Mic.resume) Mic.resume();
      /* The listening is given a few seconds to finish what it has; what it has not reached by then
         is simply not checked. Nobody waits for it. */
      await Mic.stop({ wait: 6000 });
      spans.forEach(function (sp) { sp.hidden = false; });
      paras.forEach(function (p) { p.hidden = false; });
      if (titleNode) titleNode.hidden = false;
      book.style.height = "";
      stage.classList.remove("tall");
      /* Was anything read? A voice for at least a sixteenth of a second for each word (reading
         aloud takes six or eight times that; a soft voice is only partly counted). */
      if (!firstAt || voiced < Math.max(600, readN * 60)) return null;
      lastDetails = Object.assign({}, Mic.details || {});
      /* The clock stops with the reader's last word, not with the press on "I'm done" (version 23:
         a nine-year-old sat for a minute before pressing it, and a reading at about 51 words a
         minute was written down as 35). */
      ms = lastSaid && lastSaid + 1200 < doneAt ? Math.max(0, lastSaid + 1200 - firstAt - lostThen) : Math.max(0, doneAt - firstAt - lost);
      const sc = E.score(Lay, Mic.text(), 0);
      /* Version 26: only the time spent on the story counts (E.readClock). */
      const byVoice = ms, marks = [];
      { let k = 0;
        words.forEach(function (w, i) { if (!w.n) return; const t = (Mic.times || {})[k]; if (t != null && sc.wordStatus[i] === "ok") marks.push({ i: k, t: t + zero }); k++; });
        const heardFor = talk.reduce(function (a, v) { return a + v[1] - v[0]; }, 0);
        const endAt = lastSaid && lastSaid + 1200 < doneAt ? lastSaid + 1200 : doneAt;
        if (pausedAt) outs.push([pausedAt, Date.now()]);
        ms = E.readClock({ n: readN, start: firstAt, end: endAt, voice: heardFor >= readN * 100 ? talk : sound, marks: marks, out: outs }).ms; }
      /* When each word was said, for the stops at periods. */
      let ti = 0;
      words.forEach(function (w) { if (!w.n) return; const t = (Mic.times || {})[ti++]; if (t != null) for (let k = w.t0; k < w.t0 + w.n; k++) tAt[k] = t; });
      pauses = sc.attempted > 0 ? E.pauses(Lay, tAt, sc.reached) : null;
      /* What the listening made of its sample: the words it was not sure of, longest first. */
      const flaggedAt = [];
      words.forEach(function (w, i) { if (w.n && sc.wordStatus[i] === "miss" && !Lay.lenient.has(E.tokens(E.clean(w.text))[0])) flaggedAt.push(i); });
      const cand = [];
      flaggedAt.forEach(function (i) { const cw = E.clean(words[i].text).toLowerCase(); if (cw.length >= 3 && cand.indexOf(cw) < 0) cand.push(cw); });
      cand.sort(function (x, y) { return y.length - x.length; });
      /* Version 23. A word Pip plainly heard as something else ("puppy" for "puffy", "table" for
         "label") is gone over at the end: finding it by tapping would only show that the reader
         knows the word, not that it was read. Four at most. The words Pip was merely unsure of are
         still put to the reader to find, as before. (Version 25: "plainly" means the sounds are
         those of another real word near it, K.otherWord. In versions 23 and 24 a wide gap was
         enough, and easy words that ran into the next one were gone over: stopped, slipped.) */
      const plain = o.mini || !marked ? [] : cand.filter(function (cw) { const d = lastDetails[cw]; return d && d.ok === false && d.real; }).slice(0, 4);
      plain.forEach(function (cw) { cand.splice(cand.indexOf(cw), 1); });
      const items = o.mini || !marked ? [] : E.tapCheckItems(cand, 6, words.map(function (w) { return E.clean(w.text); }));
      const wrong = plain.slice();
      if (marked && !o.mini) aheadWords(plain.concat(cand));       /* what is gone over next is made while words are being found */
      for (let k = 0; k < items.length; k++) {
        const it = items[k];
        const asked = ask(run, {
          lead: k === 0 ? "Pip was not sure it heard these. Find each word." : null, prompt: "Which word did Pip say?", say: (k === 0 ? "Nice reading! Now find a few words for me. " : "") + wordTapLine(it.target), kind: "wordpick",
          choices: it.choices.map(function (w) { return { label: w }; }), answer: it.choices.indexOf(it.target),
          onWrong: function (i) { return "That word is " + it.choices[i] + ". " + wordTapLine(it.target); },
          onRight: function () { return "Yes! " + cap(it.target) + "."; },
        });
        if (items[k + 1]) ahead(wordTapLine(items[k + 1].target));
        if (!(await asked)) wrong.push(it.target);
      }
      const acc = marked ? E.pacedAccuracy(sc.attempted, flaggedAt.length, items.length + plain.length, wrong.length) : null;
      const status = words.map(function (w, i) {
        if (!w.n) return "skip";
        if (i > lastWord) return "none";
        const cw = E.clean(w.text).toLowerCase();
        if (wrong.indexOf(cw) >= 0) return "miss";
        /* A flagged word that was not put to the reader is not known either way. */
        if (sc.wordStatus[i] === "miss" && flaggedAt.indexOf(i) >= 0 && !items.some(function (it) { return it.target === cw; })) return "none";
        return "ok";
      });
      const correct = acc == null ? 0 : Math.round(readN * acc);
      const mins = ms / 60000;
      let wcpm = o.timed && readN >= 30 && ms >= 12000 ? Math.round((acc == null ? readN : correct) / mins) : null;
      if (wcpm != null && wcpm > 230) wcpm = null;
      const was = wcpm != null && byVoice > 0 ? Math.round((acc == null ? readN : correct) / (byVoice / 60000)) : null;
      const heardAs = {};
      wrong.forEach(function (w) { if (sc.heardAs[w]) heardAs[w] = sc.heardAs[w]; });
      return {
        paced: true, judged: acc != null, heard: sc.attempted ? Math.round(100 * sc.correct / sc.attempted) : null, sample: sc.attempted,
        reached: n, total: total, read: readN, attempted: acc == null ? 0 : readN, correct: correct, accuracy: acc == null ? 0 : acc, wcpm: wcpm, was: was,
        missed: wrong, heardAs: heardAs, wordStatus: status, fixed: [],
      };
    }
    const wordAt = function (pos) { return Lay.words.findIndex(function (w) { return w.n && w.t0 <= pos && pos < w.t0 + w.n; }); };
    for (;;) {
      ctl.textContent = ""; note.textContent = ""; help.textContent = "";
      spans.forEach(function (s, i) { s.className = base(i); });
      if (o.paged) showPage(0);
      if (!byHand) {
        if (o.model && !modelled && Voice.can()) {
          /* I read, you read: a beginner hears the first sentence before being asked to read it. */
          modelled = true;
          head.textContent = "Listen first. Watch each word.";
          const pw = [];
          Lay.words.forEach(function (w, i) { if (w.page === 0) pw.push(i); });
          const point = function (k) { spans.forEach(function (sp) { sp.classList.remove("saying"); }); if (pw[k] != null) spans[pw[k]].classList.add("saying"); };
          await until(run, Promise.race([Voice.say([{ text: "Listen first. Watch each word as I read it." }, { text: pages[0], follow: point, gap: 700 }], { quiet: true }), pause(25000)]));
          await pause(500);
          spans.forEach(function (sp) { sp.classList.remove("saying"); });
          head.textContent = o.heading || "Now you read it out loud.";
        }
        const mb = micButton();
        book.classList.add("wait");
        /* Tell the listening which words to expect, in order. */
        if (Mic.expect) Mic.expect(Lay.words.filter(function (w) { return w.n; }).map(function (w) { return w.text; }), "read");
        ctl.appendChild(mb); ctl.appendChild(micLabel("Tap the mic first, then read out loud,"));
        Voice.say(o.say || (modelled ? "Your turn. Tap the microphone first. Then read it out loud." : "Tap the microphone first. Then read out loud."));
        const live = await micGo(run, mb);
        book.classList.remove("wait");
        if (!live) { byHand = true; note.textContent = "The microphone is not available right now, so we will do this one by hand."; continue; }
        Coach.hide();
        ctl.textContent = "";
        if (paced) {
          const pr = await pacedRead();
          if (pr) { score = pr; break; }
          showAll();
        } else {
        const doneBtn = el("button", { class: "btn green", type: "button", text: "I'm done", "data-primary": true, disabled: true });
        const stuckBtn = el("button", { class: "btn quiet", type: "button", text: "I'm stuck", hidden: true });
        const nextBtn = el("button", { class: "btn quiet", type: "button", text: "Next page" });
        const tellBtn = el("button", { class: "btn quiet", type: "button", text: "🔊 Help me sound it out", hidden: true });
        /* Pause: stop listening while something else is going on in the room, then carry on from the same place. */
        const pauseBtn = el("button", { class: "btn quiet", type: "button", text: "⏸ Pause" });
        ctl.appendChild(doneBtn); ctl.appendChild(pauseBtn); ctl.appendChild(tellBtn); ctl.appendChild(stuckBtn);
        if (o.paged && pages.length > 1) ctl.appendChild(nextBtn);
        note.textContent = "Listening. I will follow along as you read.";
        let pointer = 0, firstAt = 0, lastAt = Date.now(), lastRun = 0, hinted = -1, resume = null, telling = false, pausedAt = 0, lost = 0;
        const seq = run.navSeq;
        const textIdx = [];
        let ti = 0;
        Lay.words.forEach(function (w, i) { if (w.n) textIdx[i] = ti++; });
        await until(run, new Promise(function (resolve) {
          const off = Mic.on(function (kind) { if (kind === "state" && Mic.state === "idle") return micDropped(); if (!gone()) upd(false); });
          const timer = setInterval(tick, 300);
          doneBtn.addEventListener("click", end, { once: true });
          stuckBtn.addEventListener("click", end, { once: true });
          /* A tutor tells you the word when you are stuck. The microphone has to let go first, so the
             voice can speak; one tap on the microphone carries the reading on. */
          tellBtn.addEventListener("click", async function () {
            if (resume || telling || pointer >= n || pausedAt) return;
            telling = true; tellBtn.hidden = true;
            const wi = wordAt(pointer), cw = wi >= 0 ? E.clean(Lay.words[wi].text) : "";
            if (wi >= 0) toldAt[wi] = true;
            if (cw) {
              const pb = partBoxes(cw.toLowerCase());
              help.textContent = ""; help.appendChild(el("div", { class: "boxes sm" }, pb.boxes));
              note.textContent = "Let's sound out \"" + cw + "\" together.";
              try { await soundOut(run, cw.toLowerCase(), pb, { lead: "Let's sound it out." }); } catch (e) { /* moved on */ }
              if (!gone()) note.textContent = "Now you say it, and keep reading.";
            }
            telling = false; lastAt = Date.now();
          });
          pauseBtn.addEventListener("click", function () {
            if (resume || telling) return;
            if (!pausedAt) {
              pausedAt = Date.now(); Mic.pause && Mic.pause();
              pauseBtn.textContent = "▶ Keep reading"; pauseBtn.classList.remove("quiet");
              book.classList.add("paused"); note.textContent = "Paused. I am not listening. Tap Keep reading when you are ready.";
            } else {
              const away = Date.now() - pausedAt;
              pausedAt = 0; Mic.resume && Mic.resume();
              lastAt += away; if (firstAt) firstAt += away; lost += away;
              pauseBtn.textContent = "⏸ Pause"; pauseBtn.classList.add("quiet");
              book.classList.remove("paused"); note.textContent = "Listening. I will follow along as you read.";
            }
          });
          nextBtn.addEventListener("click", function () { if (page < pages.length - 1 && pointer >= pageEnd[page] - 1) showPage(page + 1); });
          function end() { off(); clearInterval(timer); if (resume) resume.remove(); resolve(); }
          function gone() { return run.cancelled || run.navSeq !== seq; }
          /* The microphone can switch itself off part-way through a long reading. Offer to carry on
             from the same place, keeping everything heard so far. */
          function micDropped() {
            if (gone()) return end();          /* stopped, skipped or gone back: not a dropped microphone */
            if (resume) return;
            const told = telling;
            telling = false;
            upd(true);
            if (pointer >= n || (!told && pointer >= n - 1)) return end();
            const droppedAt = Date.now();
            resume = micButton(); resume.classList.add("ask");
            ctl.insertBefore(resume, ctl.firstChild);
            if (told) {
              const wi = wordAt(pointer), cw = wi >= 0 ? E.clean(Lay.words[wi].text) : "";
              if (wi >= 0) toldAt[wi] = true;
              help.textContent = "";
              note.textContent = "Let's sound out \"" + cw + "\" together.";
              resume.disabled = true;
              if (cw) {
                /* Sound the word out part by part, the way a tutor would, then hand the reading back. */
                const pb = partBoxes(cw.toLowerCase());
                help.appendChild(el("div", { class: "boxes sm" }, pb.boxes));
                soundOut(run, cw.toLowerCase(), pb, { lead: "Let's sound it out." }).catch(function () {}).then(function () {
                  if (!resume) return;
                  resume.disabled = false;
                  note.textContent = "This word is \"" + cw + "\". Tap the microphone and keep reading.";
                  Voice.say("Now tap the microphone and keep reading.");
                });
              } else resume.disabled = false;
            } else {
              stuckBtn.hidden = false;
              note.textContent = "The microphone stopped. Tap it to keep going.";
              Voice.say("The microphone stopped. Tap it to keep going.");
            }
            resume.addEventListener("click", function () {
              resume.disabled = true;
              Mic.start(true).then(function (ok) {
                if (resume) resume.remove();
                resume = null;
                if (!ok) return end();
                if (firstAt) firstAt += Date.now() - droppedAt;
                lost += Date.now() - droppedAt;
                lastAt = Date.now(); stuckBtn.hidden = true; Coach.hide();
                note.textContent = "Listening. I will follow along as you read.";
              });
            }, { once: true });
          }
          function upd(force) {
            const now = Date.now();
            if (!force && now - lastRun < 160) return;
            lastRun = now;
            const text = Mic.text();
            if (text && !firstAt) firstAt = now - 500;
            /* Follow word by word: green only for words heard right, and never ahead of the reader. */
            const f = E.follow(Lay.T, E.heard(Lay, text), Lay.lenient);
            /* A word that is heard as a look-alike for a moment, and then as the right word, gets a
               second listen on its own after the reading. */
            if (f.pos < n && f.loose.length) {
              const cand = f.loose[f.loose.length - 1], want = Lay.T[f.pos];
              if (E.near(want, cand) && want.indexOf(cand) !== 0) { seenFor[f.pos] = (seenFor[f.pos] || 0) + 1; if (seenFor[f.pos] >= 2) suspect[f.pos] = cand; }
            }
            Lay.words.forEach(function (w, i) {
              if (!w.n) return;
              const e2 = w.t0 + w.n, passed = e2 <= f.pos;
              let good = passed;
              for (let k = w.t0; good && k < e2; k++) if (f.st[k] !== "ok") good = false;
              spans[i].classList.toggle("read", passed && good);
              spans[i].classList.toggle("skip", passed && !good);
              spans[i].classList.toggle("now", w.t0 <= f.pos && f.pos < e2);
              if (f.sc && f.sc[w.t0]) spans[i].classList.add("fixed");
            });
            if (f.pos > pointer) {
              for (let k = pointer; k < f.pos; k++) tAt[k] = now;
              /* When the listening knows when each word was said, use that, so stops at periods can be measured. */
              if (Mic.times) Lay.words.forEach(function (w, i) { if (w.n && textIdx[i] != null && Mic.times[textIdx[i]] != null && w.t0 >= pointer && w.t0 < f.pos) { for (let k = w.t0; k < w.t0 + w.n; k++) tAt[k] = Mic.times[textIdx[i]]; } });
              pointer = f.pos; lastAt = now; help.textContent = ""; stuckBtn.hidden = true; tellBtn.hidden = true;
              if (pointer >= n * 0.85) { doneBtn.disabled = false; doneBtn.textContent = "I'm done"; }
              if (o.paged) { while (page < pages.length - 1 && pointer >= pageEnd[page]) showPage(page + 1); }
              else {
                /* Keep the current line about a third of the way down, so the next lines stay in view. */
                const cur = book.querySelector(".w.now");
                if (cur) {
                  const want = cur.offsetTop - book.clientHeight * 0.3;
                  if (Math.abs(book.scrollTop - want) > 24) book.scrollTo({ top: Math.max(0, want), behavior: "smooth" });
                }
              }
            }
          }
          function tick() {
            if (gone()) return end();
            if (resume || pausedAt) return;
            if (Mic.busy > 1) note.textContent = "Listening. Checking what I heard.";
            upd(true);
            const now = Date.now();
            /* Finished: stop listening. One word from the end and quiet: give the last word a few seconds. */
            if (pointer >= n && now - lastAt > 700) return end();
            if (pointer >= n - 1 && now - lastAt > 4000) return end();
            const active = Math.max(lastAt, Mic.heardAt || 0), quiet = now - active, slow = now - lastAt;
            if (telling) return;
            if (quiet > 90000) return end();
            if (quiet < 2500 && slow > 5000) note.textContent = "Take your time. I am listening.";
            /* Quiet for a while, or a long time on one word: show the word broken into parts, the way a tutor would point. */
            if (firstAt && (quiet > 7000 || slow > 16000) && hinted !== pointer && pointer < n) {
              hinted = pointer;
              const wi = Lay.words.findIndex(function (w) { return w.n && w.t0 <= pointer && pointer < w.t0 + w.n; });
              if (wi >= 0) {
                const cw = E.clean(Lay.words[wi].text);
                if (cw.length > 2 && !Lay.lenient.has(E.tokens(cw)[0])) {
                  help.textContent = ""; help.appendChild(wordNode(cw.toLowerCase(), { chunks: true, sm: true }));
                  helped.push(cw.toLowerCase());
                }
                if (cw.length > 1 && Voice.can()) tellBtn.hidden = false;
              }
            }
            /* Stuck for a long while: offer a way out. It ends the reading where it stands. */
            if (quiet > 22000 || slow > 45000) stuckBtn.hidden = false;
          }
        }));
        note.textContent = Mic.busy ? "One moment. Checking the last words." : "One moment.";
        if (pausedAt && Mic.resume) Mic.resume();
        await Mic.stop();
        await until(run, pause(250));
        lastDetails = Object.assign({}, Mic.details || {});
        ms = firstAt ? Math.max(0, lastAt - firstAt) + 400 : 0;
        /* Pace is measured from when the words were said, not from when Pip finished checking them
           (on a slower computer the checking runs behind the reader). */
        const said = Object.keys(Mic.times || {}).map(function (k) { return Mic.times[k]; }).filter(function (t) { return isFinite(t); }).sort(function (x, y) { return x - y; });
        if (said.length >= 8) {
          const span = said[said.length - 1] - said[0], spoken = Math.round(span + span / (said.length - 1) - lost);
          if (spoken > ms * 0.4 && spoken < ms) ms = spoken;
        }
        score = E.score(Lay, Mic.text(), o.timed ? ms : 0);
        if (score.attempted > 0) {
          pauses = E.pauses(Lay, tAt, score.reached);
          /* A word the reader had to be told counts as a miss, the way a tutor would mark it. */
          Object.keys(toldAt).forEach(function (wi) {
            const cw = E.clean(Lay.words[wi].text).toLowerCase();
            if (score.wordStatus[wi] === "ok") { score.wordStatus[wi] = "miss"; score.correct--; }
            if (score.missed.indexOf(cw) < 0) score.missed.push(cw);
          });
          /* Second listen: doubtful words, one at a time, with no sentence around them to lean on. */
          const doubt = [];
          Lay.words.forEach(function (w, i) {
            const cw = E.clean(w.text).toLowerCase();
            if (w.n === 1 && suspect[w.t0] && score.wordStatus[i] === "ok" && doubt.length < 4 && !doubt.some(function (d) { return d.w === cw; })) doubt.push({ w: cw, as: suspect[w.t0] });
          });
          /* And a second chance: a word marked wrong in the reading is read once more, alone. Read
             right, it was a slip of the tongue or of the listening, and it counts as read. Words Pip
             had to tell the reader stay marked. */
          const toldWords = {};
          Object.keys(toldAt).forEach(function (wi) { toldWords[E.clean(Lay.words[wi].text).toLowerCase()] = 1; });
          const retry = o.mini ? [] : score.missed.filter(function (w) { return !toldWords[w] && helped.indexOf(w) < 0 && E.tokens(w).length === 1 && !doubt.some(function (d) { return d.w === w; }); }).slice(0, young(r) ? 3 : 6);
          const checkList = (o.mini ? [] : doubt.map(function (d) { return { w: d.w, as: d.as, doubt: true }; })).concat(retry.map(function (w) { return { w: w }; }));
          if (checkList.length && Mic.ok()) {
            const again = await flash(run, checkList, { noStars: true, say: "Let me hear a few words once more. Tap the microphone first, then read each one." });
            checkList.forEach(function (d, k) {
              if (d.doubt) {
                if (again[k]) return;
                Lay.words.forEach(function (w, i) { if (score.wordStatus[i] === "ok" && E.clean(w.text).toLowerCase() === d.w) { score.wordStatus[i] = "miss"; score.correct--; } });
                if (score.missed.indexOf(d.w) < 0) score.missed.push(d.w);
                score.heardAs[d.w] = again.heard[k] || d.as;
              } else if (again[k]) {
                Lay.words.forEach(function (w, i) { if (score.wordStatus[i] === "miss" && E.clean(w.text).toLowerCase() === d.w) { score.wordStatus[i] = "ok"; score.correct++; } });
                score.missed = score.missed.filter(function (x) { return x !== d.w; });
                delete score.heardAs[d.w];
              }
            });
            score.accuracy = score.attempted ? score.correct / score.attempted : 0;
            showAll();
          }
          break;
        }
        }
        /* Nothing heard. Try again; only a grown-up can switch to marking by hand. */
        empty++;
        help.textContent = ""; ctl.textContent = "";
        const again = el("button", { class: "btn", type: "button", text: "Try again", "data-primary": true });
        ctl.appendChild(again);
        note.textContent = "I could not hear any reading that time.";
        Voice.say("I could not hear you that time. Let's try again. Tap the microphone first, then read out loud.");
        const choice = [new Promise(function (res) { again.addEventListener("click", function () { res(false); }, { once: true }); })];
        if (empty >= 2) {
          const manual = el("button", { class: "ghost", type: "button", text: "Grown-up: mark it by hand" });
          ctl.appendChild(manual);
          choice.push(new Promise(function (res) { manual.addEventListener("click", function () { RR.app.gate(function () { res(true); }); }); }));
        }
        byHand = await until(run, Promise.race(choice));
        continue;
      }
      /* No microphone: the reader reads, then marks the words that were hard. */
      ctl.textContent = "";
      const start = el("button", { class: "btn", type: "button", text: "Start reading", "data-primary": true });
      ctl.appendChild(start);
      Voice.say("Read this out loud. Tap start when you begin.");
      await click(run, start);
      const t0 = Date.now();
      ctl.textContent = "";
      const fin = el("button", { class: "btn green", type: "button", text: "I'm done", "data-primary": true }), nx = el("button", { class: "btn quiet", type: "button", text: "Next page" });
      if (o.paged && pages.length > 1) { ctl.appendChild(nx); nx.addEventListener("click", function () { if (page < pages.length - 1) showPage(page + 1); }); }
      ctl.appendChild(fin);
      /* Without a microphone, time is the only check: the button wakes after a plausible reading time. */
      fin.disabled = true;
      setTimeout(function () { fin.disabled = false; }, Math.min(60000, Math.max(2500, Lay.words.length * 220)));
      await click(run, fin);
      ms = Date.now() - t0;
      showAll();
      const picked = {};
      marking = true;
      spans.forEach(function (s, i) { if (!Lay.words[i].n) return; s.classList.add("tap"); s.addEventListener("click", function () { if (!marking) return; picked[i] = !picked[i]; s.classList.toggle("missed", !!picked[i]); }); });
      ctl.textContent = "";
      const ok = el("button", { class: "btn", type: "button", text: "Done marking", "data-primary": true });
      ctl.appendChild(ok);
      head.textContent = "Tap any words that were tricky.";
      Voice.say("Tap any words that were tricky. Then tap done.");
      await click(run, ok);
      marking = false;
      const status = Lay.words.map(function (w, i) { return !w.n ? "skip" : picked[i] ? "miss" : "ok"; });
      const total = status.filter(function (x) { return x !== "skip"; }).length, missN = status.filter(function (x) { return x === "miss"; }).length;
      const missedWords = Lay.words.filter(function (w, i) { return picked[i]; }).map(function (w) { return E.clean(w.text).toLowerCase(); });
      let pace = o.timed && total >= 30 && ms >= 12000 ? Math.round((total - missN) / (ms / 60000)) : null;
      if (pace != null && pace > 230) pace = null;
      score = { heard: total, reached: n, total: total, attempted: total, correct: total - missN, accuracy: total ? (total - missN) / total : 0, wcpm: pace, missed: missedWords.filter(function (w, i) { return missedWords.indexOf(w) === i; }), wordStatus: status };
      break;
    }

    /* ----- How it went: stars, the words to practice read aloud, and grown-up corrections ----- */
    showAll();
    const heardAs = score.heardAs || {};
    const missed = score.missed.filter(function (w) { return !Lay.lenient.has(E.tokens(w)[0]); });
    let correct = score.correct, fixMode = false;
    const acc = function () { return score.attempted ? correct / score.attempted : 0; };
    /* Read at the reader's own pace: how much was read is what the reader got to, and the words
       are marked only when the listening heard enough of the reading to say (score.judged). */
    const unjudged = !!score.paced && !score.judged;
    const frac = score.paced ? (score.total ? score.read / score.total : 0) : score.total ? score.attempted / score.total : 0;
    const starsN = frac < 0.8 ? 1 : unjudged ? 2 : acc() >= 0.97 ? 3 : acc() >= 0.9 ? 2 : 1;
    const starRow = el("div", { class: "bigstars" }, [0, 1, 2].map(function (i) { return el("span", { class: i < starsN ? "" : "off", text: "⭐" }); }));
    const accTile = el("b", { text: Math.round(acc() * 100) + "%" });
    const tiles = el("div", { class: "result" }, [
      el("div", { class: "stat" }, [el("b", { text: String(score.paced ? score.read : score.attempted) }), "words read"]),
      unjudged ? null : el("div", { class: "stat" }, [accTile, "read correctly"]),
      score.wcpm != null && !young(r) ? el("div", { class: "stat" }, [el("b", { text: String(score.wcpm) }), "words per minute"]) : null,
    ]);
    const list = el("div", { class: "wordcards" }), cards = {}, overridden = {};
    function addCard(w) {
      const card = el("button", { class: "wordcard", type: "button", title: "Hear this word", onclick: function () { Voice.word(w); } }, [el("span", { text: w }), heardAs[w] ? el("small", { text: "heard: " + heardAs[w] }) : null]);
      cards[w] = card; list.appendChild(card);
    }
    missed.forEach(addCard);
    function refresh() { accTile.textContent = Math.round(acc() * 100) + "%"; }
    const markLabel = "Grown-up: change what was marked";
    const markBtn = el("button", { class: "ghost", type: "button", text: markLabel });
    markBtn.addEventListener("click", function () {
      if (fixMode) { fixMode = false; markBtn.textContent = markLabel; book.classList.remove("marking"); return; }
      RR.app.gate(function () { fixMode = true; markBtn.textContent = "Tap a word in the text to flip it between right and wrong. Tap here when finished."; book.classList.add("marking"); });
    });
    spans.forEach(function (s, i) {
      s.className = base(i) + " tap" + (score.wordStatus[i] === "miss" ? " missed" : "") + ((score.fixed || []).indexOf(i) >= 0 ? " fixed" : "");
      s.addEventListener("click", function () {
        const cw = E.clean(Lay.words[i].text).toLowerCase();
        if (!fixMode || !cw || (score.wordStatus[i] !== "ok" && score.wordStatus[i] !== "miss")) { if (cw) Voice.word(E.clean(Lay.words[i].text)); return; }
        if (score.wordStatus[i] === "ok") {
          score.wordStatus[i] = "miss"; correct--; s.classList.add("missed");
          delete overridden[cw];
          if (missed.indexOf(cw) < 0) missed.push(cw);
          if (!cards[cw]) addCard(cw); else cards[cw].classList.remove("fine");
        } else {
          score.wordStatus[i] = "ok"; correct++; s.classList.remove("missed");
          const still = Lay.words.some(function (lw, k) { return score.wordStatus[k] === "miss" && E.clean(lw.text).toLowerCase() === cw; });
          if (!still) { overridden[cw] = 1; if (cards[cw]) cards[cw].classList.add("fine"); }
        }
        refresh();
      });
    });
    const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
    book.classList.add("after");
    const good = !unjudged && acc() >= 0.97 && frac >= 0.8;
    const praise = frac < 0.8 ? "You read part of it. Next time, let's read all the way to the end."
      : good ? "Wonderful reading, " + r.name + "!" : unjudged || acc() >= 0.9 ? "Nice reading, " + r.name + "!" : "Good effort, " + r.name + ". That was a tough one.";
    act([
      el("p", { class: "prompt", text: praise }), starRow, tiles,
      missed.length ? el("p", { class: "hint", text: missed.length > 1 ? "Words to practice. Tap one to hear it." : "A word to practice. Tap it to hear it." }) : null,
      list, el("div", { class: "row center" }, [next]),
      el("p", { class: "hint", text: "Tap any word in the text to hear it." }), book, markBtn,
    ]);
    star(run, starsN);
    if ((unjudged || acc() >= 0.9) && frac >= 0.8) Sfx.win();
    if (starsN === 3) { P.burst(starRow, 26); Coach.cheer(); }
    const shown = missed.slice(0, 6);
    if (o.mini || !shown.length) Voice.say(praise);
    else {
      /* Go over the list aloud, lighting each card as its word is spoken. */
      Voice.lineCb = function (e) { shown.forEach(function (w, k) { cards[w].classList.toggle("lit", !!e && e.id === "w" + k); }); };
      const spoken = Voice.say([{ text: praise + " Here are the words to practice." }].concat(shown.map(function (w, k) { return { text: cap(w) + ".", id: "w" + k }; })))
        .then(function () { shown.forEach(function (w) { cards[w].classList.remove("lit"); }); });
      gate(next, spoken, 60 + shown.length * 25);
    }
    await click(run, next);
    Voice.lineCb = null;
    const finalMissed = missed.filter(function (w) { return !overridden[w]; });
    return { paced: !!score.paced, heardPct: score.heard, att: score.attempted, c: correct, wcpm: score.wcpm, was: score.was, missed: finalMissed, helped: helped.filter(function (w, i) { return helped.indexOf(w) === i && finalMissed.indexOf(w) < 0; }), ms: ms, total: score.total, frac: frac, pauses: pauses, lay: Lay, status: score.wordStatus, heardAs: heardAs, details: lastDetails, fixed: (score.fixed || []).length };
  }

  function remember(r, res) {
    const done = {}, missed = {};
    res.missed.forEach(function (w) { missed[w] = 1; });
    res.lay.words.forEach(function (w, i) {
      const st = res.status[i];
      if (!w.n || st === "none" || st === "skip") return;
      const cw = E.clean(w.text).toLowerCase();
      if (!cw || done[cw] || res.lay.lenient.has(E.tokens(cw)[0])) return;
      done[cw] = 1;
      const ok = !missed[cw];
      E.notePattern(r, cw, ok);
      if (ok && r.words[cw] && res.helped.indexOf(cw) < 0) E.noteWord(r, cw, true);
    });
    res.missed.concat(res.helped).forEach(function (w) { E.noteWord(r, w, false); });
    res.missed.forEach(function (w) {
      E.noteMiscue(r, w, (res.heardAs || {})[w] || "");
      const d = (res.details || {})[w];
      if (d && !d.ok && d.diffs) E.noteSound(r, w, d.diffs.filter(function (x) { return x.exp && x.got && K.isVowel(x.exp) && K.isVowel(x.got); }));
    });
  }
  /* The background follows what is being read: a story about a whale is read by the sea. */
  function sceneFor(r, story) {
    const text = story ? (story.title || "") + " " + (story.pages || []).map(function (p) { return p.t; }).join(" ") : "";
    return (text.trim() && E.themeOf(text)) || (story && story.scene) || C.scenes[r.sessionCount % C.scenes.length];
  }

  A.read = async function (a, run) {
    const r = run.reader, lvl = C.levels[r.level];
    let repeat = null;
    if (!run.story) {
      const pool = C.passages.filter(function (p) { return p.grade === lvl.grade; });
      pool.sort(function (x, y) { return r.seen.passages.indexOf(x.id) - r.seen.passages.indexOf(y.id); });
      run.story = passageStory(pool[0]);
      if (r.seen.passages.indexOf(pool[0].id) >= 0) repeat = "\"" + pool[0].title + "\"";
    } else if (run.again && !run.readStarted) repeat = "\"" + run.story.title + "\"";
    else if (run.story.bank === "unit" && L.needsFresh(r)) repeat = "these sentences";
    if (repeat) {
      /* Be straight about it: this is a second reading, not a new story. */
      const ok = el("button", { class: "btn", type: "button", text: "Read it again", "data-primary": true });
      act([el("div", { class: "pic", text: "📖" }), el("p", { class: "prompt", text: "Today we read " + repeat + " again." }),
        el("p", { class: "hint", text: "Reading something a second time makes it smoother." }), ok]);
      gate(ok, Voice.say("Today we will read " + repeat.replace(/"/g, "") + " again. A second reading makes it smoother. See if you can beat your last reading."), 90);
      await click(run, ok);
    }
    run.readStarted = true;
    const story = run.story, paged = lvl.kind === "unit" && lvl.unit < 8;
    RR.app.setScene(sceneFor(r, story));
    if (paged && story.pages.length > 1) await bookCover(run, story);
    const res = await readAloud(run, { story: story, paged: paged, timed: lvl.kind === "grade" || (lvl.kind === "unit" && lvl.unit >= 10), stops: !!a.stops, model: !!a.model && (story.bank === "unit" || story.bank === "book") });
    remember(r, res);
    L.shelve(r, story, res);
    if (story.bank === "passage" && story.id) { r.seen.passages = r.seen.passages.filter(function (x) { return x !== story.id; }).concat([story.id]); }
    if (story.bank === "unit") r.unit.ptrS += story.count || 0;
    if (story.bank === "book") { r.seen.books = (r.seen.books || []).filter(function (x) { return x !== story.id; }).concat([story.id]); }
    if (run.usedNext) { r.next = null; run.usedNext = false; }
    /* Stopping at periods: two low readings in a row raise the flag; a good one lowers it. */
    if (res.pauses && res.pauses.n >= 4) {
      const rate = res.pauses.p / res.pauses.n, prev = r.pause;
      r.pause = { n: res.pauses.n, p: res.pauses.p, low: rate < 0.3, flag: (rate < 0.3 && !!(prev && prev.low)) || (!!(prev && prev.flag) && rate < 0.6) };
    }
    run.lastRead = { story: story, wcpm: res.wcpm, acc: res.att ? res.c / res.att : res.paced ? null : 0 };
    return { paced: !!res.paced, heardPct: res.heardPct, att: res.att, c: res.c, wcpm: res.wcpm, was: res.was, missed: res.missed, helped: res.helped, heard: res.heardAs, total: res.total, title: story.title || null, frac: res.frac, pauses: res.pauses && res.pauses.n >= 4 ? [res.pauses.p, res.pauses.n] : null };
  };

  /* ================= After the reading: fix the words, then teach the rule behind them ================= */
  function sentencesOf(story) {
    const text = story.pages.map(function (p) { return p.t; }).join(" ");
    return (text.match(/[^.!?]+[.!?]+["”']?/g) || [text]).map(function (s) { return s.trim(); }).filter(function (s) { return E.tokens(s).length >= 3; });
  }
  function sentencesWith(story, words) {
    const want = words.map(function (w) { return E.tokens(w)[0]; });
    return sentencesOf(story).filter(function (s) { const t = E.tokens(s); return want.some(function (w) { return t.indexOf(w) >= 0; }); }).slice(0, 3);
  }
  A.fixup = async function (a, run) {
    const r = run.reader, story = run.lastRead ? run.lastRead.story : null, lvl = C.levels[r.level];
    const meaning = {};
    ((story && story.focus) || []).forEach(function (f) { meaning[E.plain(f[0]).toLowerCase()] = { marked: f[0], meaning: f[1] }; });
    let fixed = 0;
    const first = a.words.slice(0, 4);
    if ((r.age || 7) >= 8) aheadWords(first);
    for (let k = 0; k < first.length; k++) {
      const w = first[k], m = meaning[w] || {};
      if (await drill(run, { w: w, marked: m.marked, meaning: m.meaning, heard: (a.heard || {})[w] }, k === 0 ? "Let's go over " + (first.length > 1 ? "these words together." : "this word together.") : null)) fixed++;
    }
    /* Is there a rule behind the misses? Two or more missed words with one spelling pattern earn a
       short lesson on that pattern now, and the next lesson is built around it. */
    const groups = {};
    a.words.forEach(function (w) { const t = E.tagWord(w); if (t && t !== "sight" && t in E.patternUnit) (groups[t] = groups[t] || []).push(w); });
    const here = lvl.kind === "grade" ? 99 : lvl.unit;
    const pat = Object.keys(groups).filter(function (p) { return groups[p].length >= 2 && E.patternUnit[p] <= here; }).sort(function (x, y) { return groups[y].length - groups[x].length; })[0];
    if (pat && !run.ruleDone[pat]) {
      const ra = E.ruleAct(pat, r);
      await A.rule(ra, run);
      r.pm = r.pm || {}; r.pm[pat] = Math.max(r.pm[pat] || 0, 2);
    }
    const sents = story ? sentencesWith(story, a.words) : null;
    if (sents && sents.length) {
      await readAloud(run, {
        story: { title: "", pages: sents.map(function (t) { return { t: t }; }), names: story ? story.names : [] },
        paged: lvl.kind === "unit" && lvl.unit < 8, timed: false, mini: true,
        heading: "Now read these. They use your tricky words.", say: "Now read these sentences. They use your tricky words. Tap the microphone first, then read.",
      });
    }
    return { fixed: fixed, n: a.words.length };
  };

  /* ================= Stopping at periods ================= */
  A.pausing = async function (a, run) {
    const r = run.reader, story = run.lastRead && run.lastRead.story;
    if (!story) return null;
    const sents = sentencesOf(story).slice(0, 3);
    if (sents.length < 2) return null;
    const go = el("button", { class: "btn", type: "button", text: "My turn", "data-primary": true });
    act([el("div", { class: "teach card" }, [
      el("h2", { text: "Periods are stop signs" }),
      el("p", { text: "A period means stop. Take a tiny breath, then start the next sentence. It helps the story make sense." }),
      el("div", { class: "lookback" }, [el("p", {}, [].concat.apply([], sents.map(function (s) { return [document.createTextNode(s.replace(/[.!?]+["”']?$/, "")), el("span", { class: "stopdot", text: "." }), document.createTextNode(" ")]; })))]),
    ]), go]);
    const line = "A period is a stop sign. Stop, take a tiny breath, then start the next sentence. Listen to how I do it. " + sents.join(" ");
    gate(go, Voice.say(line), line.length);
    await click(run, go);
    const res = await readAloud(run, {
      /* (Until version 21 this page was handed over as bare text, and the reader was shown the word "undefined" to read.) */
      story: { title: "", pages: [{ t: sents.join(" ") }], names: story.names }, paged: false, timed: false, mini: true, stops: true,
      heading: "Your turn. Stop at every red period.", say: "Your turn. Stop at every red period. Tap the microphone first, then read.",
    });
    if (res.pauses && res.pauses.n >= 2) {
      const rate = res.pauses.p / res.pauses.n, next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
      act([el("div", { class: "pic", text: rate >= 0.6 ? "🛑" : "💪" }), el("p", { class: "prompt", text: "It sounded like you stopped at " + res.pauses.p + " of " + res.pauses.n + " periods." }), next]);
      Voice.say(rate >= 0.6 ? "Nice stopping! That made it easy to follow." : "Keep practicing those stops. We will try again another day.");
      if (rate >= 0.6) star(run, 1);
      await click(run, next);
    }
    run.pausingDone = true;
    return null;
  };

  /* The choices of a question in a fresh order each time, so the right answer is never always in
     the same place (in the built-in books it is written first). */
  function mixQ(q) {
    const order = E.shuffle(q.c.map(function (_, i) { return i; }));
    return { q: q.q, k: q.k, c: order.map(function (i) { return q.c[i]; }), e: q.e ? order.map(function (i) { return q.e[i]; }) : [], a: order.indexOf(q.a) };
  }
  L._mixQ = mixQ;
  /* ================= Story time: the app reads, the child listens and answers ================= */
  A.listen = async function (a, run) {
    const r = run.reader, story = E.pickListen(r), n = story.pages.length;
    const pic = el("div", { class: "pic" }), text = el("p"), book = el("div", { class: "book paged" }, [pic, text]);
    const next = el("button", { class: "btn", type: "button", text: "Next page", hidden: true });
    let page = -1, finishRead;
    const readDone = new Promise(function (res) { finishRead = res; });
    let wordSpans = [];
    function show(k) {
      if (k < 0 || k >= n) return;
      page = k; pic.textContent = story.pages[k].e; next.textContent = k >= n - 1 ? "The end" : "Next page";
      text.textContent = "";
      wordSpans = story.pages[k].t.split(/\s+/).filter(Boolean).map(function (t) { return el("span", { class: "w", text: t }); });
      wordSpans.forEach(function (sp) { text.appendChild(sp); text.appendChild(document.createTextNode(" ")); });
    }
    const pointer = function (k) { return function (i) { if (page !== k) show(k); wordSpans.forEach(function (sp, j) { sp.classList.toggle("saying", j === i); }); }; };
    next.addEventListener("click", function () { if (page >= n - 1) finishRead(); else show(page + 1); });
    act([el("p", { class: "prompt", text: story.title }), book, el("div", { class: "row center" }, [next])]);
    show(0);
    if (Voice.can()) {
      /* While the voice is reading, pages turn by themselves. Page buttons appear only if it cannot read. */
      Voice.lineCb = function (e) { const k = e && e.id ? parseInt(String(e.id).slice(1), 10) : -1; if (k >= 0) show(k); };
      const t0 = Date.now(), chars = story.pages.reduce(function (m, p) { return m + p.t.length; }, 0);
      const spoken = Voice.say(listenLines(story).map(function (l) { return l.id ? Object.assign({ follow: pointer(parseInt(l.id.slice(1), 10)) }, l) : l; }), { quiet: true });
      await until(run, Promise.race([spoken.then(function () {
        if (Date.now() - t0 >= chars * 25) return pause(700);
        next.hidden = false; return readDone;
      }), readDone]));
      Voice.lineCb = null;
    } else { next.hidden = false; await until(run, readDone); }
    const out = { n: 0, c: 0 };
    for (let k = 0; k < story.questions.length; k++) {
      const q = mixQ(story.questions[k]);
      const first = await ask(run, { prompt: q.q, say: q.q, options: q.c, choices: q.c.map(function (c, i) { return { label: c, emoji: q.e[i] }; }), answer: q.a,
        onWrong: function () { return "Not yet. Think about the story. " + q.q; } });
      out.n++; if (first) out.c++;
    }
    /* Talk about it: one open question that links the story to the child's own life (the
       "distancing" prompt of dialogic reading, which builds language: Whitehurst et al.). Nothing
       is judged; the point is a conversation with a grown-up. */
    const talk = TALK[story.id] || "What was your favorite part of the story? Tell your grown-up.";
    const talked = el("button", { class: "btn", type: "button", text: "We talked about it!", "data-primary": true });
    act([el("div", { class: "pic", text: "💬" }), el("p", { class: "prompt", text: "Let's talk" }), el("p", { class: "bigtalk", text: talk }), talked,
      el("p", { class: "hint small", text: "Grown-ups: listen, then add a little more to what your child says, and ask them to say it again." })]);
    gate(talked, Voice.say([{ text: "Let's talk about the story." }, { text: talk, gap: 400 }], { quiet: true }), talk.length + 30);
    await click(run, talked);
    star(run);
    if (r.seen.listen.indexOf(story.id) < 0) r.seen.listen.push(story.id);
    return out;
  };
  const TALK = {
    l1: "Have you ever jumped in a puddle? What happened? Tell your grown-up.",
    l2: "What do you like to eat when you are very hungry? Tell your grown-up.",
    l3: "Do you have clothes that got too small for you? Tell your grown-up about them.",
    l4: "Have you ever looked at the moon at night? What did it look like? Tell your grown-up.",
    l5: "What would you like to grow in a garden? Tell your grown-up.",
    l6: "Is there something that takes you a long time, but you keep trying? Tell your grown-up.",
    l7: "What do you like to sleep with at night? Tell your grown-up.",
    l8: "What would you put on a snowman? Tell your grown-up.",
    l9: "What is something you were scared to try, and then you did it? Tell your grown-up.",
    l10: "What kind of cake would you bake for someone you love? Tell your grown-up.",
  };

  /* ================= Questions about what was read ================= */
  const TIPS = {
    detail: ["Finding details", "The answer is written in the story. Look back and find the sentence that says it."],
    inference: ["Reading between the lines", "The story will not say the answer outright. Use clues from the story, plus what you already know."],
    vocab: ["Word meanings", "Read the sentence around the word. The other words are clues to what it means."],
    main: ["The main idea", "Ask yourself: what is the whole story mostly about? Not one small part, the big picture."],
  };
  A.quiz = async function (a, run) {
    const story = run.lastRead && run.lastRead.story;
    if (!story || !story.questions || !story.questions.length) return null;
    const r = run.reader, out = { n: 0, c: 0 }, aloud = (r.age || 9) <= 8;
    if (a.tip && TIPS[a.tip]) {
      const go = el("button", { class: "btn", type: "button", text: "Got it", "data-primary": true });
      act([el("div", { class: "teach card" }, [el("p", { class: "muted", text: "Today's question tip" }), el("h2", { text: TIPS[a.tip][0] }), el("p", { text: TIPS[a.tip][1] })]), go]);
      gate(go, Voice.say("Here is a tip for today's questions. " + TIPS[a.tip][1]), TIPS[a.tip][1].length + 40);
      await click(run, go);
    }
    for (let k = 0; k < story.questions.length; k++) {
      const q = mixQ(story.questions[k]);
      const first = await ask(run, {
        prompt: q.q, kind: "text", context: "Question " + (k + 1) + " of " + story.questions.length, story: story,
        say: aloud ? q.q : null, options: aloud ? q.c.map(function (c) { return c.replace(/[.!?]+$/, ""); }) : null,
        onWrong: function () { return "Not yet. You can look back at the story to check."; },
        choices: q.c.map(function (c) { return { label: c }; }), answer: q.a,
      });
      E.noteComp(r, q.k, first);
      out.n++; if (first) out.c++;
    }
    return out;
  };

  /* ================= Word parts ================= */
  A.wordpart = async function (a, run) {
    const r = run.reader, qz = E.partQuiz(a.grade, a.idx), part = qz.part;
    const go = el("button", { class: "btn", type: "button", text: "Got it", "data-primary": true });
    act([el("div", { class: "teach card" }, [
      el("p", { class: "muted", text: "Word part of the day" }),
      el("div", { class: "part", text: part.p }), el("p", { class: "prompt", text: "means \"" + part.m + "\"" }),
      el("dl", { class: "defs" }, [].concat.apply([], part.ex.map(function (x) { return [el("dt", { text: x[0] }), el("dd", { text: x[1] })]; }))),
    ]), go]);
    const spelled = part.p.split("/")[0].replace(/[^a-z]/gi, "").toUpperCase().split("").join(", ");
    const line = "Today's word part is spelled " + spelled + ". You can hear it in the word " + part.ex[0][0] + ". It means " + part.m + ". So " + part.ex[0][0] + " means " + part.ex[0][1] + ".";
    gate(go, Voice.say(line), line.length);
    await click(run, go);
    const out = { n: 0, c: 0 };
    for (let k = 0; k < qz.questions.length; k++) {
      const q = qz.questions[k];
      const first = await ask(run, { prompt: q.q, kind: "text", choices: q.c.map(function (c) { return { label: c }; }), answer: q.a });
      out.n++; if (first) out.c++;
    }
    const key = a.grade + ":" + part.p;
    r.parts[key] = (r.parts[key] || 0) + 1;
    return out;
  };

  /* ================= Retelling: say it in your own words, then check the key points =================
     Telling a story back is one of the best checks of understanding. Pip cannot follow free talk,
     so the reader retells out loud (to a grown-up, or just to Pip), then sees the key points and
     taps the ones they told. Nothing here can be failed; honest ticking is the point. */
  A.retell = async function (a, run) {
    const last = run.lastRead, points = last && last.story ? (last.story.points || []).slice(0, 4) : [];
    if (points.length < 2) return null;
    const told = el("button", { class: "btn", type: "button", text: "I told it", "data-primary": true });
    act([el("div", { class: "pic", text: "💬" }), el("p", { class: "prompt", text: "Tell it back in your own words." }),
      el("p", { class: "bigtalk", text: last.story.kind === "facts" ? "What was it about? What are two things you learned?" : "Who was in it? What happened first, next, and at the end?" }),
      el("p", { class: "hint small", text: "Say it out loud, to a grown-up or to Pip. Then tap the button." }), told]);
    gate(told, Promise.all([Voice.say("Now tell it back in your own words. Say it out loud. When you have told it, tap the button."), pause(9000)]), 120);
    await click(run, told);
    const picked = points.map(function () { return false; });
    const done = el("button", { class: "btn", type: "button", text: "Done", "data-primary": true });
    const rows = points.map(function (pt, i) {
      const b = el("button", { class: "choice text retellpoint", type: "button", "aria-pressed": "false" }, [el("span", { class: "tickbox", text: "" }), el("span", { text: pt })]);
      b.addEventListener("click", function () { Sfx.wake(); picked[i] = !picked[i]; b.setAttribute("aria-pressed", String(picked[i])); b.classList.toggle("right", picked[i]); b.firstChild.textContent = picked[i] ? "✓" : ""; });
      return b;
    });
    act([el("p", { class: "prompt", text: "Which of these did you tell?" }), el("p", { class: "hint", text: "Tap each part you said. It is fine if you missed one." }), el("div", { class: "choices col" }, rows), done]);
    gate(done, Voice.say("Here are the key parts. Tap each one you told."), 50);
    await click(run, done);
    const n = picked.filter(Boolean).length, stars = n >= points.length ? 3 : n >= 2 ? 2 : 1;
    star(run, stars);
    const say = n >= points.length ? "You told every key part. That is a full retelling!" : n >= 1 ? "Good retelling. Next time, see if you can tell every part." : "Thank you for telling it. Look at the key parts: next time, try to tell those.";
    await until(run, Promise.race([Voice.say(say), pause(7000)]));
    return { n: points.length, c: n };
  };

  /* ================= Repeated reading for fluency ================= */
  A.reread = async function (a, run) {
    const r = run.reader, last = run.lastRead, lvl = C.levels[r.level];
    if (!last || last.wcpm == null || lvl.kind !== "grade") return null;
    /* (acc is null when the reading was at the reader's own pace and the words could not be marked.) */
    if (last.wcpm >= E.paceNeed(lvl.grade) && (last.acc == null || last.acc >= 0.95)) return null;
    const res = await readAloud(run, {
      story: last.story, paged: false, timed: true, mini: true,
      heading: "Read it one more time. Aim for smooth, not fast.",
      say: "Let's read it one more time. Aim for smooth, not fast. Tap the microphone first, then read.",
    });
    if (res.wcpm != null && res.wcpm > last.wcpm && res.frac >= 0.8) {
      const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
      act([el("div", { class: "pic", text: "📈" }), el("p", { class: "prompt", text: "Smoother the second time: " + last.wcpm + " → " + res.wcpm + " words per minute." }), next]);
      Voice.say("That was smoother the second time. Nice work.");
      await click(run, next);
    }
    return { wcpm: res.wcpm };
  };

  /* ================= The session runner ================= */
  function summarize(run) {
    const s = { words: { n: 0, c: 0 }, read: { att: 0, c: 0, wcpm: null }, quiz: { n: 0, c: 0 }, taps: null, stars: 0, fixed: 0, missed: [], title: null, pauses: null, valid: true };
    let frac = null, total = null;
    run.res.forEach(function (x) {
      if (!x) return;
      s.stars += x.stars || 0;
      if (x.type === "words") { s.words.n += x.n || 0; s.words.c += x.c || 0; }
      else if (x.type === "read" && !x.skipped) { s.read.att += x.att; s.read.c += x.c; s.read.wcpm = x.wcpm; if (x.paced) { s.read.paced = true; s.read.heard = x.heardPct; s.read.was = x.was; } s.title = x.title; s.missed = (x.missed || []).slice(0, 8); s.pauses = x.pauses; frac = x.frac; total = x.total; }
      else if (x.type === "quiz") { s.quiz.n += x.n || 0; s.quiz.c += x.c || 0; }
      else if (x.type === "fixup") s.fixed += x.fixed || 0;
      else if ((x.type === "soundtap" || x.type === "wordtap" || (x.type === "rule" && x.taps)) && !x.skipped) { s.taps = s.taps || { n: 0, c: 0 }; s.taps.n += x.n || 0; s.taps.c += x.c || 0; }
    });
    /* A session only counts toward finishing the trail if the reading was really read. */
    const hadRead = run.acts.some(function (a) { return a.type === "read"; });
    /* A long text has to be read through. A beginner's few short sentences count if they were tried:
       two words lost to the microphone should not cost a five-year-old the sticker. */
    const need = total != null && total < 25 ? 0.34 : 0.8;
    if (hadRead && (frac == null || frac < need) && !run.grownOk) s.valid = false;
    s.focus = run.focus ? (run.focus.type === "pattern" ? run.focus.pattern : run.focus.type) : null;
    return s;
  }
  function baseStars(run) { let n = 0; run.res.forEach(function (x, i) { if (x && i !== run.i) n += x.stars || 0; }); return n; }
  /* Every lesson has the same five parts, shown at the top, so a child always knows where they
     are (a predictable routine, as in UFLI Foundations: learn, practice, read, celebrate). */
  const STAGES = [
    { id: "warm", icon: "🎵", name: "Warm up", types: ["song", "pa"] },
    { id: "learn", icon: "💡", name: "Learn", types: ["letter", "write", "rule", "contrast", "wordpart"] },
    { id: "practice", icon: "🧩", name: "Practice", types: ["soundtap", "words", "wordtap", "build", "chain", "fixup", "pausing"] },
    { id: "read", icon: "📖", name: "Read", types: ["read", "listen", "quiz", "retell", "reread"] },
    { id: "done", icon: "🎉", name: "Celebrate", types: [] },
  ];
  function stageOf(type) { for (let k = 0; k < STAGES.length; k++) if (STAGES[k].types.indexOf(type) >= 0) return k; return 2; }
  function stageBar(run) {
    const finished = run.i >= run.acts.length;
    const curStage = finished ? 4 : stageOf(run.acts[run.i].type);
    const present = {};
    run.acts.forEach(function (a) { present[stageOf(a.type)] = 1; });
    present[4] = 1;
    const chips = STAGES.map(function (st, k) {
      if (!present[k]) return null;
      const mine = run.acts.map(function (a, i) { return { a: a, i: i }; }).filter(function (x) { return stageOf(x.a.type) === k; });
      const doneN = mine.filter(function (x) { return x.i < run.i; }).length;
      const state = k < curStage ? " done" : k === curStage ? " now" : "";
      const bar = mine.length > 1 && k === curStage ? el("span", { class: "stagefill" }, [el("span", { style: "width:" + Math.round(100 * doneN / mine.length) + "%" })]) : null;
      return el("div", { class: "stage" + state, title: st.name }, [el("span", { class: "si", text: k < curStage ? "✓" : st.icon }), el("span", { class: "sn", text: st.name }), bar]);
    });
    return el("div", { class: "stages", "aria-label": "Lesson parts" }, chips);
  }
  function setBar(run) {
    const mid = document.getElementById("barMid"), right = document.getElementById("barRight");
    mid.textContent = ""; right.textContent = "";
    if (!run) return;
    if (run.inAct && !run.placement) mid.appendChild(el("button", { class: "btn quiet small back", type: "button", text: "◀ Back", title: run.i > 0 ? "Go back to the last activity" : "Start this activity again", "aria-label": "Back", onclick: function () { nav(run, BACK); } }));
    if (run.acts.length) mid.appendChild(stageBar(run));
    right.appendChild(el("span", { class: "who" }, [el("span", { text: run.reader.avatar }), el("span", { text: run.reader.name })]));
    if (!run.placement) right.appendChild(el("span", { class: "stars", id: "starCount", text: "⭐ " + (run.base + run.cur) }));
    if (run.inAct) right.appendChild(el("button", { class: "btn quiet small", type: "button", text: "Grown-up", onclick: L.grownMenu }));
    right.appendChild(el("button", { class: "btn quiet small", type: "button", text: "Home", onclick: L.askStop }));
  }
  function navReset(run) {
    let rej;
    const p = new Promise(function (_, r2) { rej = r2; });
    p.catch(function () {});
    run._nav = { p: p, reject: rej };
  }
  function nav(run, signal) {
    run.navSeq++;
    Voice.stop(); Voice.lineCb = null;
    /* Back or skip: nothing more is judged, so the button answers at once even when the listening is behind. */
    if (Mic.state !== "idle") Mic.stop({ drop: true });
    run._nav.reject(signal);
  }
  function makeRun(reader, acts, minutes, bonus) {
    let cancelFn;
    const gone = new Promise(function (_, rej) { cancelFn = rej; });
    gone.catch(function () {});
    const run = { reader: reader, acts: acts, res: [], i: 0, base: 0, cur: 0, fast: 0, navSeq: 0, ruleDone: {}, budget: minutes * 60000, spent: 0, t0: Date.now(), bonus: !!bonus, story: null, lastRead: null, cancelled: false, _cancel: cancelFn, _gone: gone };
    navReset(run);
    return run;
  }
  function persist(run) {
    const r = run.reader;
    r.resume = { at: Date.now(), i: run.i + 1, acts: run.acts, res: run.res, spent: elapsed(run), bonus: run.bonus, lastRead: run.lastRead, focus: run.focus || null };
    P.saveReader(r);
  }
  L.canResume = function (r) { return !!(r.resume && Array.isArray(r.resume.res) && Date.now() - r.resume.at < 8 * 3600000 && r.resume.i < r.resume.acts.length && r.resume.i > 0); };

  L.askStop = function () {
    const run = S.run;
    if (!run) return;
    if (run.askStop) return run.askStop();
    RR.app.modal([
      el("h2", { text: "Go home?" }), el("p", { text: "Your place is saved. You can pick up where you left off." }),
      el("div", { class: "row" }, [
        el("button", { class: "btn", type: "button", text: "Keep reading", onclick: RR.app.closeModal }),
        el("button", { class: "btn quiet", type: "button", text: "Go home", onclick: function () { RR.app.closeModal(); L.stop(); } }),
      ]),
    ]);
  };
  /* Skipping a step is a grown-up's call, behind the grown-up question. */
  L.grownMenu = function () {
    const run = S.run;
    if (!run || !run.inAct) return;
    RR.app.gate(function () {
      if (S.run !== run || !run.inAct) return;
      RR.app.modal([
        el("h2", { text: "Grown-up options" }),
        el("p", { text: "Skipping a step counts as your decision, so the session still counts." }),
        el("div", { class: "row" }, [
          el("button", { class: "btn", type: "button", text: "Skip this step", onclick: function () { RR.app.closeModal(); run.grownOk = true; nav(run, SKIP); } }),
          el("button", { class: "btn quiet", type: "button", text: "Cancel", onclick: RR.app.closeModal }),
        ]),
      ]);
    });
  };
  L.stop = function () {
    const run = S.run;
    if (!run || run.cancelled) return;
    run.cancelled = true;
    Voice.stop(); Voice.lineCb = null;
    if (Mic.state !== "idle") Mic.stop({ drop: true });
    run._cancel(CANCEL);
  };

  function focusLine(focus) {
    if (!focus) return "";
    if (focus.type === "pattern") return "Today we are working on " + C.units[E.patternUnit[focus.pattern]].name.toLowerCase() + ".";
    if (focus.type === "pause") return "Today we are working on stopping at periods.";
    if (focus.type === "contrast") return "Today we are working on hearing " + E.soundName(focus.exp) + " and " + E.soundName(focus.got) + ".";
    if (focus.type === "comp") return "Today we are working on " + E.compName[focus.kind] + ".";
    return "Today we are working on smooth reading.";
  }
  /* The first words of each kind of activity. They are made while the activity before is still
     going, and for the first activity while the greeting is on screen. */
  const OPEN = {
    letter: function (a, run) { const l = a.letters[0]; return meetLines(l, !!a.introduce || !(run && run.reader.letters[l]), 1); },
    soundtap: function (a) { a._items = a._items || E.soundTapItems(a.pool, a.focus, a.n); return tapLine(a._items[0].target); },
    wordtap: function (a) { a._items = a._items || E.wordTapItems(a.words, a.pool, a.n); return a._items.length ? wordTapLine(a._items[0].target) : null; },
    pa: function (a, run) {
      const r = run.reader, kind = a.kinds[0];
      if (E.paNeedsLesson(r, kind)) return paOpening(kind, run);
      a._first = a._first || { kind: kind, it: E.makePA(kind, null, (r.age || 7) <= 4) };
      const o = paAsk(a._first.it, "Remember. " + C.paLessons[kind].idea);
      return (Array.isArray(o.say) ? o.say : [o.say]).concat((o.options || []).map(function (t) { return cap(String(t)) + "."; }));
    },
    rule: function (a, run) {
      const rule = C.rules && C.rules[a.pattern];
      if (!rule || run.ruleDone[a.pattern]) return null;
      const full = a.full || (run.reader.rules || {})[a.pattern] == null, fill = ruleFill(a);
      return full ? rule.steps.slice(0, 2).map(function (st) { return fill(st.say); }) : ["Let's remember a reading rule. " + rule.idea];
    },
    words: function (a, run) { const t = "Tap the microphone first. Then read each word out loud."; return run && (run.reader.age || 7) >= 8 ? [t, GO_OVER] : t; },
    contrast: function () { return "Some sounds are close, and easy to mix up. Let's listen to two of them."; },
    listen: function (a, run) { const st = E.pickListen(run.reader); return st ? listenLines(st).slice(0, 4) : null; },
    /* Version 23: the activities below had nothing made ahead, so Pip sat thinking when one began. */
    write: function (a) { const l = a.letters[0], d = ART() && ART().letters[l]; return d ? [{ text: "Let's write the letter " + l.toUpperCase() + ". Watch." }, { text: d.dir, gap: 300 }] : null; },
    song: function () { return [{ text: "Let's sing the alphabet song!" }, { text: "Sing along, and watch each letter light up.", gap: 300 }]; },
    chain: function (a) { return a.words && a.words.length ? [{ text: "Let's make a word chain! We change one sound at a time." }, { text: "This word is " + a.words[0] + ".", gap: 400 }] : null; },
    build: function (a) { return a.words && a.words.length ? "Build the word " + a.words[0] + "." : null; },
    retell: function () { return "Now tell it back in your own words. Say it out loud. When you have told it, tap the button."; },
    reread: function () { return "Let's read it one more time. Aim for smooth, not fast. Tap the microphone first, then read."; },
    wordpart: function (a) {
      const part = E.partQuiz(a.grade, a.idx).part, spelled = part.p.split("/")[0].replace(/[^a-z]/gi, "").toUpperCase().split("").join(", ");
      return "Today's word part is spelled " + spelled + ". You can hear it in the word " + part.ex[0][0] + ". It means " + part.m + ". So " + part.ex[0][0] + " means " + part.ex[0][1] + ".";
    },
  };
  function listenLines(story) { return [{ text: "Story time. " + story.title + "." }].concat(story.pages.map(function (p, k) { return { text: p.t, id: "p" + k }; })); }
  function openAhead(run, i, later) {
    const a = run.acts[i];
    if (!Voice.prime) return;
    /* After the last activity comes the sticker: its line is made ahead too. */
    if (!a) { if (i === run.acts.length && !later) ahead("Great reading, " + run.reader.name + "! Pick a sticker for your sticker book.", { pri: 1 }); return; }
    if (!OPEN[a.type]) return;
    try { ahead(OPEN[a.type](a, run), later ? { max: 8, pri: 1 } : { max: 24 }); } catch (e) { /* only a head start */ }
    /* The one after that as well, behind everything else: a short activity is over before its
       follower's opening would be ready. */
    if (!later) openAhead(run, i + 1, true);
  }
  function introLines(run) {
    const r = run.reader, lvl = C.levels[r.level], due = E.dueWords(r, 9).length;
    const lines = ["Hi " + r.name + "!"];
    if (run.resumed) lines.push("Welcome back. Let's pick up where we stopped.");
    else if (run.bonus) lines.push("More reading. Here we go!");
    else {
      if (r.last && r.last.title) lines.push("Last time you read " + r.last.title + ".");
      if (run.focus) lines.push(focusLine(run.focus));
      else if (due) lines.push("Today we will practice " + due + " tricky word" + (due > 1 ? "s" : "") + " and read something new.");
      else lines.push(lvl.kind === "pre" ? "Let's play with sounds and letters." : "Let's warm up, then read something new.");
    }
    if (Mic.ok() && run.acts.some(function (a) { return a.type === "words" || a.type === "read"; })) lines.push("Remember: when you see the microphone, tap it before you read.");
    return lines;
  }
  /* Everything that can be made ready before a session's first screen: the first activity's opening
     now, and the whole of story time for later (it is long, and comes last). */
  function warmRun(run) {
    if (!Voice.prime) return;
    openAhead(run, run.i);
    const story = run.acts.slice(run.i).some(function (a) { return a.type === "listen"; }) ? E.pickListen(run.reader) : null;
    if (story) ahead(listenLines(story), { later: true });
  }
  async function intro(run) {
    const r = run.reader, lines = introLines(run);
    const kinds = run.acts.slice(run.i).map(function (a) { return NAMES[a.type]; }).filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });
    const go = el("button", { class: "btn big", type: "button", text: "Let's go", "data-primary": true });
    act([el("div", { class: "pic", text: r.avatar }), el("h1", { text: "Hi, " + r.name + "!" }),
      run.focus && !run.resumed && !run.bonus ? el("div", { class: "banner", text: focusLine(run.focus) }) : null,
      el("p", { class: "hint", text: "Today: " + kinds.join(", ") + ". About " + Math.max(2, Math.round((run.budget - run.spent) / 60000)) + " minutes." }), go]);
    Voice.say(lines.join(" "));
    warmRun(run);
    await click(run, go);
  }

  /* What the next lesson is built around, from everything heard so far. */
  function nextUp(r) {
    try {
      const f = E.focus(r);
      const line = focusLine(f);
      return line ? line.replace("Today we are working on", "Next time we will work on") : "";
    } catch (e) { return ""; }
  }
  /* The end of a session, in two steps a child can follow: pick a sticker, then see what was earned
     (stars toward the next prize, days in a row, anything new). */
  async function wrapUp(run) {
    const r = run.reader, s = summarize(run);
    s.ms = elapsed(run); s.date = Date.now();
    /* What the planner guessed for the activities that were done, so the next plan fits this reader's own pace. */
    s.guess = run.acts.reduce(function (m, x, i) { return m + (run.res[i] && !run.res[i].skipped && A[x.type] ? E.cost(x, run.reader) : 0); }, 0);
    s.resumed = !!run.resumed;
    s.scene = document.body.dataset.scene || null;
    const before = E.rewards(r);
    const res = E.finish(r, s);
    run.finished = true;   /* everything is saved from here on: Home just goes home */
    P.saveReader(r);
    L.writeAhead(r);
    warmBonus(r);
    const lvl = C.levels[r.level];
    /* 1. Pick a sticker (only when the session counts). */
    if (res.sticker && res.choices && res.choices.length > 1) {
      const picks = res.choices.map(function (x) { return el("button", { class: "choice stickpick", type: "button", "aria-label": "Sticker " + x }, [el("span", { class: "emo", text: x })]); });
      const box = el("div", { class: "choices waiting" }, picks);
      act([el("h1", { text: "Great reading, " + r.name + "!" }), el("p", { class: "prompt", text: "Pick a sticker for your book" }), box]);
      Sfx.win(); P.burst(null, 40); Coach.cheer();
      const wake = function () { box.classList.remove("waiting"); box.classList.add("ready"); };
      Voice.say("Great reading, " + r.name + "! Pick a sticker for your sticker book.", { quiet: true }).then(wake);
      setTimeout(wake, 9000);
      /* A little one who just looks at the stickers gets a reminder. */
      const remind = setInterval(function () { if (S.run !== run || !box.isConnected || box.classList.contains("solved")) { clearInterval(remind); return; } Voice.say("Tap the sticker you like best.", { quiet: true }); }, 14000);
      const pick = await until(run, new Promise(function (resolve) {
        picks.forEach(function (b, i) { b.addEventListener("click", function () { if (box.classList.contains("waiting")) return; Sfx.wake(); Sfx.good(); b.classList.add("right"); box.classList.remove("ready"); box.classList.add("solved"); resolve(res.choices[i]); }, { once: true }); });
      }));
      if (pick !== res.sticker) { E.swapSticker(r, pick); res.sticker = pick; P.saveReader(r); }
      P.burst(null, 24);
      await pause(900);
    }
    /* 2. What was earned. */
    const after = E.rewards(r), fresh = E.newRewards(before, after);
    const more = el("button", { class: "btn quiet", type: "button", text: "Keep going" }), done = el("button", { class: "btn big", type: "button", text: "All done", "data-primary": true });
    /* What was learned today: the letter friends met and the new words read. */
    const met = [];
    run.acts.forEach(function (a2) { if (a2.type === "letter") a2.letters.forEach(function (l) { if (met.indexOf(l) < 0 && met.length < 4) met.push(l); }); });
    const newWords = [];
    run.acts.forEach(function (a2) { if (a2.type === "words") (a2.items || []).forEach(function (x) { if (x.kind === "new" && newWords.length < 6) newWords.push(x.w); }); });
    const learned = met.length || newWords.length ? el("div", { class: "learned" }, [
      el("b", { text: "Today you learned" }),
      met.length && RR.art ? el("div", { class: "metrow" }, met.map(function (l) { return RR.art.svg(l, { picture: 1 }); })) : null,
      newWords.length ? el("div", { class: "row center" }, newWords.map(function (w) { return el("span", { class: "chip on", text: w }); })) : null,
    ]) : null;
    const book = run.lastRead && run.lastRead.story && run.lastRead.story.pages && run.lastRead.story.pages.length > 1 ? (r.books || [])[0] : null;
    const toGrown = book ? el("button", { class: "btn quiet", type: "button", text: "👪 Read my book to a grown-up" }) : null;
    /* A new stop on the trail earns a certificate to print. */
    const doneStop = res.newTrail || res.change > 0 ? C.levels[Math.max(0, r.level - 1)] : null;
    const doneTrail = res.newTrail ? C.trails.filter(function (t) { return r.level - 1 >= t.from && r.level - 1 <= t.to; })[0] : null;
    const cert = doneStop ? el("button", { class: "btn quiet", type: "button", text: "🖨 Print my certificate", onclick: function () { L.printCertificate(r, doneStop, doneTrail); } }) : null;
    const meter = el("span", { style: "width:" + (before.next && after.next && before.next.at === after.next.at ? before.pct : 0) + "%" });
    const news = [];
    fresh.prizes.forEach(function (p) { news.push(el("div", { class: "newprize" }, [el("span", { class: "sticker big", text: p.icon }), el("b", { text: "New prize: " + p.name + "!" })])); });
    fresh.albums.forEach(function (a2) { news.push(el("div", { class: "banner", text: "📒 " + a2.name + " album complete!" })); });
    fresh.badges.forEach(function (b2) { news.push(el("div", { class: "chip badge on", text: b2.icon + " New badge: " + b2.name })); });
    /* (endcols: what was earned and what was learned sit side by side when the window is wide and
       short, so "All done" is on screen without scrolling: styles.css) */
    act([
      el("h1", { text: s.valid ? "Great reading, " + r.name + "!" : "Good start, " + r.name + "!" }),
      el("div", { class: "endcols" }, [
        el("div", { class: "endcol" }, [
          el("div", { class: "earned" }, [
            res.sticker ? el("div", { class: "stat" }, [el("span", { class: "sticker big", text: res.sticker }), "new sticker"]) : null,
            el("div", { class: "stat" }, [el("b", { text: "⭐ " + s.stars }), "stars today"]),
            after.streak >= 2 ? el("div", { class: "stat" }, [el("b", { text: "🔥 " + after.streak }), "days in a row"]) : null,
          ]),
          after.next ? el("div", { class: "prizebar" }, [
            el("span", { class: "muted", text: "⭐ " + after.stars }),
            el("div", { class: "meter big" }, [meter]),
            el("span", { class: "prizeicon", title: after.next.name, text: after.next.icon }),
            el("span", { class: "muted", text: (after.next.at - after.stars) + " more for " + after.next.name }),
          ]) : null,
          news.length ? el("div", { class: "news" }, news) : null,
        ]),
        learned,
      ]),
      !res.sticker ? el("p", { class: "hint", text: "Read the whole story next time to earn a sticker." }) : null,
      res.newTrail ? el("div", { class: "banner", text: "Trail finished! Next up: the " + res.newTrail.name + "." })
        : res.change > 0 ? el("div", { class: "banner", text: "New stop on the trail: " + lvl.name + "!" })
          : res.change < 0 ? el("div", { class: "banner", text: "Next time we will practice a little more at " + lvl.name + "." }) : null,
      nextUp(r) ? el("p", { class: "hint", text: nextUp(r) }) : null,
      el("div", { class: "row center" }, [cert, toGrown, more, done]),
    ]);
    /* Pip speaks here without the speech bubble, so its strip at the bottom is free for the screen. */
    document.getElementById("stage").classList.add("tall");
    if (L.fit) L.fit.reset();
    setTimeout(function () { meter.style.width = (after.next ? after.pct : 100) + "%"; }, 250);
    if (fresh.prizes.length || fresh.badges.length) { Sfx.win(); P.burst(null, 40); Coach.cheer(); }
    const say = [s.valid ? "You earned " + s.stars + " stars today." : "Good start, " + r.name + ". Next time, read the whole story to earn a sticker."];
    if (fresh.prizes.length) say.push("And you won a new prize: " + fresh.prizes[fresh.prizes.length - 1].name + "!");
    else if (after.next && s.valid) say.push((after.next.at - after.stars) + " more stars for your next prize.");
    if (after.streak >= 2 && s.valid) say.push("That is " + after.streak + " days in a row!");
    if (res.newTrail) say.push("And you finished the whole trail!"); else if (res.change > 0) say.push("And you reached a new stop on the trail!");
    Voice.say(say.join(" "), { quiet: true });
    if (book) run.afterBook = book;
    return until(run, new Promise(function (resolve) { more.addEventListener("click", function () { resolve("more"); }, { once: true }); done.addEventListener("click", function () { resolve("done"); }, { once: true }); if (toGrown) toGrown.addEventListener("click", function () { resolve("grownup"); }, { once: true }); }));
  }
  function errorScreen(e) {
    console.error(e);
    Voice.stop();
    if (Mic.state !== "idle") Mic.stop({ drop: true });
    const back = el("button", { class: "btn", type: "button", text: "Back" });
    mount(el("div", { class: "act" }, [el("div", { class: "pic", text: "🧭" }), el("p", { class: "prompt", text: "Something went wrong on the trail." }), el("p", { class: "hint", text: "Your progress so far is saved. Go back and start again." }), back]));
    return new Promise(function (res) { back.addEventListener("click", res, { once: true }); });
  }
  async function getReady(reader) {
    S.reader = reader;
    document.body.dataset.age = young(reader) ? "young" : "older";
    Sfx.wake();
    if (!S.capsReady) {
      mount(el("div", { class: "act" }, [el("div", { class: "pic", text: "🦊" }), el("p", { class: "prompt", text: "Getting ready." })]));
      await Promise.race([P.ready, pause(11000)]);
    }
  }

  /* Start, resume or extend a session. opts: { resume, bonus } */
  /* On a reader's page, before Start is pressed: today's plan is made and its first words are
     prepared, so Pip greets the reader at once. The same plan is used when the session starts. */
  const PLANS = new WeakMap();
  const EVAL_HI = function (reader) { return "Hi " + reader.name + "! I am Pip. I want to find out what you already know, so I can make a plan just for you."; };
  const EVAL_LETTERS = "First, letter sounds. I will show a picture and say its word. You tap the letter for the sound. If you do not know one, just pick your best guess.";
  /* While the app sits on the home screen or a reader's page, Pip makes speech the lessons need
     again and again (the sound-game questions, their picture words, and the "Yes!" after them)
     and keeps it on this computer, so in a lesson it starts at once. It is made only when nothing
     else is being made, and set aside as soon as a lesson starts. */
  const warmedFor = {};
  L.idleWarm = function (readers) {
    if (!Voice.prime || !Voice.ready || !Voice.ready()) return;
    (readers || []).filter(function (r) { const small = RR.subjects && RR.subjects.small(r); if (RR.subjects && RR.subjects.speaks(r) && RR.subjects.sm && RR.subjects.sm.idle) RR.subjects.sm.idle(r); return !small; }).forEach(function (r) {
      try {
        const sig = P.paceBand(r.age || 8) + "|" + (r.speed || 0) + "|" + r.level + "|" + JSON.stringify((S.settings.pace || {})[P.paceBand(r.age || 8)] || {});
        if (warmedFor[r.id] === sig) return;
        warmedFor[r.id] = sig;
        const plan = E.plan(r, { mic: Mic.ok(), bonus: false });
        const pa = plan.acts.filter(function (a) { return a.type === "pa"; });
        const lines = [], seen = {};
        const add = function (x) { const t = typeof x === "string" ? x : x && x.text; if (t && !seen[t]) { seen[t] = 1; lines.push(typeof x === "string" ? { text: x } : x); } };
        if (pa.length) {
          const few = (r.age || 7) <= 4, kinds = {};
          pa.forEach(function (a) { (a.kinds || []).forEach(function (k) { kinds[k] = 1; }); });
          const nxt = C.paOrder[C.paOrder.indexOf(E.paNext(r)) + 1];
          if (nxt) kinds[nxt] = 1;
          Object.keys(kinds).forEach(function (kind) {
            for (let k = 0; k < 24; k++) {
              const it = E.makePA(kind, null, few), o = paAsk(it, null);
              (Array.isArray(o.say) ? o.say : [o.say]).forEach(add);
              (o.options || []).forEach(function (t) { add(cap(String(t)) + "."); });
              if (o.onRight) add(o.onRight());
            }
          });
        }
        if (!lines.length) return;
        const was = S.reader;
        S.reader = r;
        try { Voice.prime(lines, { later: true, max: 120 }); } finally { S.reader = was; }
      } catch (e) { /* only a head start */ }
    });
  };
  L.warm = function (reader) {
    if (!Voice.prime || !reader) return;
    if (E.needsEval(reader)) { ahead([EVAL_HI(reader)].concat((reader.age || 7) <= 6 ? [EVAL_LETTERS] : [])); return; }
    if (!reader.placed || L.canResume(reader)) return;
    try {
      const mic = Mic.ok(), plan = E.plan(reader, { mic: mic, bonus: false });
      PLANS.set(reader, { plan: plan, at: Date.now(), mic: mic, n: reader.sessionCount, level: reader.level });
      const run = { reader: reader, acts: plan.acts, focus: plan.focus, i: 0, ruleDone: {} };
      ahead(introLines(run).join(" "));
      warmRun(run);
    } catch (e) { /* only a head start */ }
  };
  /* On the screen at the end of a session: the next ("Keep going") session is planned and its
     first words made while the child looks at their stickers, so Pip starts at once. */
  function warmBonus(reader) {
    if (!Voice.prime || !reader) return;
    try {
      const mic = Mic.ok(), plan = E.plan(reader, { mic: mic, bonus: true });
      PLANS.set(reader, { plan: plan, at: Date.now(), mic: mic, n: reader.sessionCount, level: reader.level, bonus: true });
      const run = { reader: reader, acts: plan.acts, focus: plan.focus, i: 0, ruleDone: {}, bonus: true };
      ahead(introLines(run).join(" "));
      openAhead(run, 0);
    } catch (e) { /* only a head start */ }
  }
  function plannedFor(reader, mic, bonus) {
    const z = PLANS.get(reader);
    PLANS.delete(reader);
    return z && Date.now() - z.at < 20 * 60000 && z.mic === mic && !!z.bonus === !!bonus && z.n === reader.sessionCount && z.level === reader.level ? z.plan : null;
  }
  L.start = async function (reader, opts) {
    opts = opts || {};
    if (Voice.dropLater) { Voice.dropLater(); Object.keys(warmedFor).forEach(function (k) { delete warmedFor[k]; }); }
    await getReady(reader);
    let run;
    if (opts.resume && L.canResume(reader)) {
      const z = reader.resume;
      run = makeRun(reader, z.acts, E.minutes(reader), z.bonus);
      run.i = z.i; run.res = z.res; run.spent = z.spent; run.lastRead = z.lastRead || null; run.resumed = true; run.focus = z.focus || null;
      if (run.lastRead) { run.story = run.lastRead.story; run.readStarted = true; }
    } else {
      const plan = plannedFor(reader, Mic.ok(), !!opts.bonus) || E.plan(reader, { mic: Mic.ok(), bonus: !!opts.bonus });
      run = makeRun(reader, plan.acts, opts.bonus ? Math.max(3, Math.round(plan.minutes / 2)) : plan.minutes, opts.bonus);
      run.focus = plan.focus;
      reader.resume = null;
    }
    S.run = run;
    prepareStory(run);
    if (!run.resumed && !run.bonus) L.writeAhead(reader);
    RR.app.setScene(sceneFor(reader, run.story));
    let outcome = "done";
    try {
      run.base = baseStars(run);
      setBar(run);
      await intro(run);
      for (; run.i < run.acts.length; run.i++) {
        const a = run.acts[run.i];
        if (a.optional && elapsed(run) > run.budget) continue;
        /* Far over time: go straight to the reading and its follow-up, and leave the rest for next time. */
        if (elapsed(run) > run.budget * 1.4 && a.type !== "read" && a.type !== "fixup") continue;
        if (!A[a.type]) continue;
        run.cur = 0; run.base = baseStars(run);
        run.inAct = true;
        setBar(run);
        let res;
        try {
          const doing = Promise.resolve(A[a.type](a, run));
          doing.catch(function () {});
          openAhead(run, run.i + 1);
          res = await doing;
        }
        catch (e) {
          run.inAct = false;
          if (e !== BACK && e !== SKIP) throw e;
          navReset(run);
          if (e === BACK) {
            /* Back to the activity before (or the start of this one if it is the first). Anything the
               earlier activity added after itself is taken out: doing it again adds it again. */
            const to = Math.max(0, run.i - 1);
            for (let j = run.acts.length - 1; j > to; j--) if (run.acts[j].addedBy === to) { run.acts.splice(j, 1); run.res.splice(j, 1); }
            const prev = run.acts[to];
            if (prev && prev.type === "rule") delete run.ruleDone[prev.pattern];
            if (prev && prev.type === "pausing") run.pausingDone = false;
            run.res[run.i] = null; run.res[to] = null; run.i = to - 1; continue;
          }
          res = { skipped: true };
        }
        run.inAct = false;
        run.res[run.i] = Object.assign({ type: a.type, stars: run.cur }, res || {});
        if (a.type === "read" && res && !res.skipped) {
          const extra = [];
          if (res.missed.length) extra.push({ type: "fixup", words: res.missed.slice(0, 8), heard: res.heard || {} });
          if (reader.pause && reader.pause.flag && !run.pausingDone) extra.push({ type: "pausing" });
          extra.forEach(function (x, k) { x.addedBy = run.i; run.acts.splice(run.i + 1 + k, 0, x); run.res.splice(run.i + 1 + k, 0, null); });
        }
        persist(run);
      }
      run.cur = 0; run.base = baseStars(run);
      run.i = run.acts.length; run.inAct = false;
      setBar(run);
      outcome = await wrapUp(run);
    } catch (e) {
      if (e !== CANCEL) await errorScreen(e);
      outcome = "stopped";
    }
    Voice.stop(); Voice.lineCb = null; Coach.hide(); setBar(null);
    S.run = null;
    if (outcome === "more") return L.start(reader, { bonus: true });
    if (outcome === "grownup" && run && run.afterBook) return L.readBook(reader, run.afterBook, "grownup");
    if (run && run.goHome) RR.app.showHome(); else RR.app.showReader(reader);
  };

  /* ================= Free read: the reader orders a story, Pip makes it =================
     The story is made on this device from the reader's choices, using only words their stop has
     taught (see storymaker.js). */
  L.freeRead = async function (reader) {
    await getReady(reader);
    const run = makeRun(reader, [], 10, false);
    run.free = true;
    S.run = run;
    try {
      setBar(run);
      const opt = RR.maker.options(reader);
      const hero = await pickOne(run, "Who is your story about?", opt.heroes);
      const place = await pickOne(run, "Where does it happen?", opt.places);
      const kind = await pickOne(run, "What kind of story?", opt.kinds);
      RR.app.setScene(place.scene);
      const story = RR.maker.make(reader, { hero: hero.key, place: place.key, kind: kind.key });
      if (!story.scene) story.scene = place.scene;
      const lvl = C.levels[reader.level], paged = lvl.kind === "unit" && lvl.unit < 8;
      /* A little book gets its cover ("By [reader] and Pip"); a longer story a short title card. */
      if (paged) await bookCover(run, story);
      else {
        act([el("div", { class: "pic", text: hero.emoji + place.emoji }), el("h2", { text: story.title }), el("p", { class: "hint", text: cap(kind.label) + ", about " + hero.label + " " + place.label + "." })]);
        await until(run, Promise.all([Voice.say("Great choices! Here is your story. It is called " + story.title + "."), pause(1500)]));
      }
      run.story = story; run.readStarted = true;
      const res = await readAloud(run, { story: story, paged: paged, timed: lvl.kind === "grade" });
      remember(reader, res);
      L.shelve(reader, story, res);
      run.lastRead = { story: story, wcpm: res.wcpm, acc: res.att ? res.c / res.att : 0 };
      if (res.missed.length) await A.fixup({ words: res.missed.slice(0, 8), heard: res.heardAs }, run);
      await A.quiz({}, run);
      reader.stars += run.cur; reader.free = (reader.free || 0) + 1;
      reader.last = { title: story.title || null, d: Date.now() };
      P.saveReader(reader);
      const done = el("button", { class: "btn big", type: "button", text: "All done", "data-primary": true });
      act([el("div", { class: "pic", text: "📚" }), el("h1", { text: "The end!" }), el("div", { class: "result" }, [el("div", { class: "stat" }, [el("b", { text: "⭐ " + run.cur }), "stars"]), el("div", { class: "stat" }, [el("b", { text: String(res.c) }), "words read right"])]), done]);
      if (res.frac >= 0.8) { Sfx.win(); P.burst(null, 30); Coach.cheer(); }
      Voice.say("The end! Nice reading, " + reader.name + ".");
      await click(run, done);
    } catch (e) {
      if (e !== CANCEL && e !== BACK && e !== SKIP) await errorScreen(e);
    }
    Voice.stop(); Voice.lineCb = null; Coach.hide(); setBar(null);
    S.run = null;
    RR.app.showReader(reader);
  };

  /* ================= The evaluation: find out what this reader already has, then build the plan =================
     Young readers: letters first, then the four sound skills, then word reading only if the letters
     are there. Nobody is asked to read words they have no way to read. Older readers start with
     word reading; if the first words are out of reach, they get the letters and sound checks too. */
  function planList(title, list) {
    return list.length ? el("div", {}, [el("h3", { text: title }), el("ul", { class: "plain" }, list.map(function (t) { return el("li", { text: t }); }))]) : null;
  }
  L.planCard = function (r) {
    const gp = E.gamePlan(r);
    return el("section", { class: "card plan" }, [
      el("h2", { text: r.name + "'s game plan" }),
      el("div", { class: "plancols" }, [planList("Working on now", gp.now), planList("Coming up", gp.next), planList("Already strong", gp.strong), planList("Watching for", gp.watch)]),
      el("p", { class: "muted small", text: gp.basis }),
    ]);
  };
  async function evalLetters(run, ev) {
    const r = run.reader, age = r.age || 5, list = E.evalLetters(age), stopAt = age <= 4 ? 3 : 4;
    const go = el("button", { class: "btn", type: "button", text: "Start", "data-primary": true });
    act([el("div", { class: "pic", text: "🔤" }), el("p", { class: "prompt", text: "First, letter sounds." }), el("p", { class: "hint", text: "Tap the letter that makes the sound. If you do not know one, just pick your best guess." }), go]);
    /* By its sound, never its name: many children can name letters long before they know the
       sounds, and the sounds are what reading needs. */
    const line = function (l) {
      const info = C.letters[l], q = info.end ? "Tap the letter for the last sound in " + info.key + "." : "Tap the letter for the first sound in " + info.key + ".";
      return hasSound(l) ? [{ text: q }, { sound: l, gap: 350 }] : q;
    };
    gate(go, Voice.say(EVAL_LETTERS), 90);
    if (Voice.prime) Voice.prime(line(list[0]));
    await click(run, go);
    let missRun = 0;
    for (let k = 0; k < list.length && missRun < stopAt; k++) {
      const l = list[k], it = E.evalLetterItem(l, age);
      const info = C.letters[l];
      const asked = ask(run, { assess: true, kind: "letter", prompt: "Which letter?", show: { emoji: info.emoji, word: null }, context: "Letter " + (k + 1) + " of " + list.length,
        say: line(l), choices: it.choices.map(function (x) { return { label: x }; }), answer: it.choices.indexOf(l) });
      if (Voice.prime && list[k + 1]) Voice.prime(line(list[k + 1]));     /* the next question is ready before it is needed */
      const ok = await asked;
      ev.letters[l] = ok;
      missRun = ok ? 0 : missRun + 1;
    }
  }
  async function evalSounds(run, ev) {
    const r = run.reader, few = (r.age || 5) <= 4;
    let zeros = 0;
    for (let k = 0; k < C.paOrder.length && zeros < 2; k++) {
      const kind = C.paOrder[k], Lz = C.paLessons[kind];
      let right = 0;
      for (let n = 0; n < 2; n++) {
        const it = E.makePA(kind, null, few), o = paAsk(it, n === 0 ? (k === 0 ? "Now some sound games. " : "") + Lz.idea : null);
        o.assess = true; o.onRight = null; o.onWrong = null; o.context = "Sound game " + (k + 1) + " of " + C.paOrder.length;
        if (await ask(run, o)) right++;
      }
      ev.pa[kind] = [right, 2];
      zeros = right === 0 ? zeros + 1 : 0;       /* two skills in a row with nothing right: stop, the later ones are harder */
    }
  }
  async function evalWords(run, ev) {
    const reader = run.reader;
    const go = el("button", { class: "btn", type: "button", text: "Start", "data-primary": true });
    act([el("div", { class: "pic", text: "📖" }), el("p", { class: "prompt", text: "Now some words." }), el("p", { class: "hint", text: "Read each word out loud. It is fine not to know them all." }), go]);
    gate(go, Voice.say("Now some words. Read each word out loud. It is okay if you do not know them all."), 80);
    await click(run, go);
    let stage = E.placementStart(reader.age || 7);
    while (stage !== null) {
      const words = C.placement[stage].words.map(function (w) { return { w: w }; });
      const res = await flash(run, words, { placement: true, stopAfterMisses: 3, keepMic: true });
      const passed = res.filter(Boolean).length >= 4;
      ev.tried[stage] = passed;
      stage = E.placementNext(stage, passed, ev.tried);
    }
    if (Mic.state !== "idle") await Mic.stop();
  }
  L.evaluate = async function (reader) {
    await getReady(reader);
    const run = makeRun(reader, [], 6, false);
    run.placement = true;
    S.run = run;
    setBar(run);
    RR.app.setScene("meadow");
    const age = reader.age || 7, little = age <= 6, ev = { letters: {}, pa: {}, tried: {} };
    try {
      const go = el("button", { class: "btn big", type: "button", text: "Start", "data-primary": true });
      act([el("div", { class: "pic", text: "🧭" }), el("h1", { text: "Let's see what you know" }),
        el("p", { class: "hint", text: "A few quick questions so Pip can build a plan just for " + reader.name + ". About " + (little ? "four" : "two") + " minutes. Grown-ups: let them answer on their own, so the plan fits." }), go]);
      gate(go, Voice.say(EVAL_HI(reader)), 110);
      if (little) ahead(EVAL_LETTERS);
      await click(run, go);
      if (little) { await evalLetters(run, ev); await evalSounds(run, ev); }
      const known = Object.keys(ev.letters).filter(function (l) { return ev.letters[l]; }).length;
      if (!little || known >= 10) await evalWords(run, ev);
      if (!little && ev.tried[0] === false) { await evalLetters(run, ev); await evalSounds(run, ev); }
      let level = E.applyEval(reader, ev);
      if (C.levels[level].kind === "grade") {
        const g = C.levels[level].grade, p = C.passages.filter(function (x) { return x.grade === g; })[0];
        const res = await readAloud(run, { story: passageStory(p), paged: false, timed: true, mini: true, heading: "Last part: read this out loud.", say: "Great. Last part. Tap the microphone first, then read this out loud at your normal speed." });
        const acc = res.att ? res.c / res.att : 0, target = E.wcpmTarget(g);
        const ev0 = reader.eval;
        if (res.att >= 20 && (acc < 0.9 || (res.wcpm != null && res.wcpm < target - 30))) { level = Math.max(1 + C.units.length, level - 1); E.setLevel(reader, level); reader.eval = ev0; }
        if (level === 1 + C.units.length + (g - 3)) reader.seen.passages.push(p.id);
        remember(reader, res);
      }
      reader.placed = true;
      P.saveReader(reader);
      const lvl = C.levels[level], ok = el("button", { class: "btn big", type: "button", text: "See my trail", "data-primary": true });
      act([el("h1", { text: "🚩 Here is the plan" }), el("p", { class: "prompt", text: "Starting at: " + lvl.name + " (" + lvl.band + ")" }), L.planCard(reader), ok]);
      Sfx.win(); P.burst(null, 24);
      gate(ok, Voice.say("All done! Now I know where to start. I made a plan just for you."), 70);
      await click(run, ok);
    } catch (e) {
      if (e !== CANCEL && e !== BACK && e !== SKIP) console.error(e);
    }
    Voice.stop(); Voice.lineCb = null; Coach.hide(); setBar(null);
    S.run = null;
    RR.app.showReader(reader);
  };
  L.placement = L.evaluate;
  /* The pieces the other subjects build their lessons from (subjects.js). */
  L.kit = { act: act, until: until, click: click, star: star, gate: gate, ask: ask, ahead: ahead, makeRun: makeRun, mount: mount, CANCEL: CANCEL, BACK: BACK, nav: nav, navReset: navReset, writePad: writePad, A: A };
})();
