/* Story Trail lessons: every activity a reader meets, and the runner that strings them into a session.
   Two rules run through the whole file:
   1. Nothing can be tapped through. Steps that teach wait for the voice; steps that test wait for a
      real answer; skipping and "count it as right" sit behind the grown-up question.
   2. The voice never talks over a new screen: every screen change stops it first. */
(function () {
  "use strict";
  const RR = window.RR, C = RR.CURR, E = RR.engine, P = RR.platform, K = window.EarsCore;
  const el = P.el, S = P.S, Voice = P.Voice, Mic = P.Mic, Gen = P.Gen, Sfx = P.Sfx, Coach = P.Coach, pause = P.pause;
  const L = (RR.lessons = {});
  const CANCEL = { cancel: true }, BACK = { nav: "back" }, SKIP = { nav: "skip" };
  const A = {};
  const NAMES = { pa: "sound games", letter: "letters", soundtap: "letter sounds", rule: "a reading rule", contrast: "two sounds", words: "word reading", build: "word building", read: "reading out loud", fixup: "tricky words", pausing: "stopping at periods", listen: "story time", quiz: "questions", wordpart: "word parts", retell: "retelling", reread: "smooth reading" };

  /* ---------- small helpers ---------- */
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function mount(node) { const st = document.getElementById("stage"); st.textContent = ""; st.appendChild(node); st.scrollTop = 0; return node; }
  /* A new screen: the voice stops, the speech bubble clears. */
  function act(kids) { Voice.stop(); Voice.lineCb = null; Coach.hide(); return mount(el("div", { class: "act" }, kids)); }
  function until(run, p) { return run.cancelled ? Promise.reject(CANCEL) : Promise.race([p, run._gone, run._nav.p]); }
  function click(run, node) { return until(run, new Promise(function (res) { node.addEventListener("click", function () { res(); }, { once: true }); })); }
  function elapsed(run) { return run.spent + (Date.now() - run.t0); }
  function young(r) { return (r.age || 7) <= 7; }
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
          [c.emoji ? el("span", { class: "emo", text: c.emoji }) : null, el("span", { text: c.label })]);
      });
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
      const optGap = age <= 4 ? 900 : age <= 6 ? 750 : 450, nOpt = (o.options || []).length;
      (o.options || []).forEach(function (t, i) { lines.push({ text: cap(String(t)) + ".", id: "c" + i, gap: optGap }); });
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
        if (Voice.prime && o.onRight && !o.assess) { try { const yes = o.onRight(); if (yes) Voice.prime(yes); } catch (e) { /* only a head start */ } }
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
  /* A small word on a card: its picture if there is one, otherwise a speaking mouth. */
  function partCard(w) { const pic = C.pics[w] || C.morePics[w]; return el("div", { class: "democard" }, [el("span", { class: "emo", text: pic || "🗣️" }), el("span", { text: w })]); }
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
    const Lz = C.paLessons[kind], few = (run.reader.age || 7) <= 4, frames = [], hold = few ? 800 : 650;
    const scene = function (nodes) { return function (stage) { stage.textContent = ""; nodes.forEach(function (n) { stage.appendChild(n); }); }; };
    frames.push({ text: Lz.idea, show: function (stage) { stage.textContent = ""; } });
    if (kind === "blend") {
      Lz.yes.forEach(function (ex, n) {
        const a = demoCard(ex[0]), plus = el("span", { class: "op", text: "+" }), b = demoCard(ex[1]), eq = el("span", { class: "op", text: "=" }), c = demoCard(ex[2]);
        c.hidden = true; eq.hidden = true;
        frames.push({ text: n ? "Listen again." : "Listen.", gap: hold, show: function (stage) { scene([a, plus, b, eq, c])(stage); } });
        frames.push(partLine(ex[0], ex[2], false, { gap: 300, show: function () { a.classList.add("lit"); } }));
        frames.push(partLine(ex[1], ex[2], true, { gap: hold, show: lit(b) }));
        frames.push({ text: "Together they make " + ex[2] + ".", gap: hold, show: function () { c.hidden = false; eq.hidden = false; lit(c)(); } });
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
        frames.push({ text: cap(pr.w[1]) + ".", gap: hold, show: lit(b) });
        frames.push({ text: cap(pr.w[0]) + " and " + pr.w[1] + (pr.ok ? same : diff), gap: hold, show: function () { v.hidden = false; a.classList.add("lit"); b.classList.add("lit"); } });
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
      o.onWrong = function () { Array.prototype.forEach.call(model.children, function (p) { p.classList.remove("lit"); }); return [{ text: "Not yet. Listen, and count the claps." }].concat(clapOut(), [{ text: "How many claps?", gap: 700 }]); };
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

  /* ================= Letters ================= */
  function letterLines(l) {
    const info = C.letters[l], U = l.toUpperCase();
    return "This is the letter " + U + ". " + cap(info.key) + (info.end ? " ends with " : " starts with ") + U + ". Say " + info.key + ", and listen for the " + (info.end ? "last" : "first") + " sound.";
  }
  A.letter = async function (a, run) {
    for (let k = 0; k < a.letters.length; k++) {
      const l = a.letters[k], info = C.letters[l], lines = letterLines(l);
      const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
      act([
        el("div", { class: "glyph", text: l.toUpperCase() + l }),
        el("div", { class: "pic" }, [info.emoji, el("small", { text: info.key })]),
        el("div", { class: "row center" }, [el("button", { class: "btn quiet", type: "button", text: "Hear it again", onclick: function () { Voice.say(lines); } }), next]),
        el("p", { class: "hint small", text: "Grown-ups: say the sound together. It is the " + (info.end ? "last" : "first") + " sound in \"" + info.key + "\", not the letter's name." }),
      ]);
      gate(next, Voice.say(lines), lines.length);
      if (a.letters[k + 1]) ahead(letterLines(a.letters[k + 1]));
      await click(run, next);
      if (a.introduce && run.reader.unit.intro && run.reader.unit.intro.indexOf(l) < 0) run.reader.unit.intro.push(l);
    }
    return null;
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
        onRight: function () { return "Yes! " + it.target.toUpperCase() + ", " + (info.end ? "as in " : "like ") + info.key + "."; },
      });
      if (items[k + 1]) ahead(tapLine(items[k + 1].target));
      const first = await asked;
      E.noteLetter(run.reader, it.target, first);
      out.n++;
      if (first) out.c++; else if (extra < 2) { extra++; items.push({ target: it.target, choices: E.shuffle(it.choices) }); }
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
      act([
        C.pics[w] ? el("div", { class: "pic", text: C.pics[w] }) : null,
        el("p", { class: "prompt", text: "Build the word you hear." }),
        el("div", { class: "boxes" }, slots), el("div", { class: "tiles" }, tiles),
        el("button", { class: "btn quiet", type: "button", text: "Hear the word", onclick: function () { Voice.say(line, { quiet: true }); } }),
      ]);
      Coach.show("Build the word you hear. Tap the letters in order.");
      Voice.say(line, { quiet: true });
      await until(run, done);
      out.n++; if (!errs) { out.c++; star(run); }
      P.burst(slots[0].parentNode, 12); Coach.cheer();
      await until(run, Promise.race([Voice.say("You built " + w + ".", { quiet: true }), pause(4000)]));
    }
    return out;
  };

  /* ================= Reading single words ================= */
  /* Listen for one word after the mic button is pressed. Exact match only. ctl.stop ends it early. */
  function heardWord(run, btn, w, ctl) {
    const target = E.tokens(w)[0];
    if (Mic.expect) Mic.expect([w], "word");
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
    const lines = soundLines(w, parts, opt.lead, function (i) { light(i); });
    let sweepT = null;
    Voice.lineCb = function (e) {
      if (!e || !e.id) return;
      clearTimeout(sweepT);
      if (e.id === "whole") { boxes.forEach(function (b) { b.classList.remove("done"); b.classList.add("lit"); }); return; }
      if (e.id[0] === "s") light(parseInt(e.id.slice(1), 10));
    };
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
  async function drill(run, item, lead) {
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
      await until(run, Voice.say((first && lead ? lead + " " : "") + (first ? heardLine : "") + "This word is " + w + ". Let's sound it out."));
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
    await until(run, Promise.race([Voice.say(ok ? "Yes! You read " + w + "." : "Good try. We will see that word again soon."), pause(5000)]));
    return ok;
  }

  /* A run of word cards. With the mic it listens the whole time and moves on by itself.
     There is nothing to tap: a word is read, or it times out and comes back another day. */
  /* Wait for one word in what the microphone is hearing now. A one-letter word ("I", "a") is too
     short to catch reliably, so any speech counts for it. */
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
        if (Mic.busy) { t0 = Math.max(t0, Date.now() - ms + 1500); return; }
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
    const results = items.map(function () { return false; });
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
      if (o.coach && useMic) ahead(soundLines(items[k].w, partBoxes(items[k].w, items[k].marked), "This word is " + items[k].w + ". Let's sound it out.").concat(["Now you. Tap the microphone and say " + items[k].w + "."]));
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
        if (res !== true && said) heard[k] = said;
        if (res !== true && o.coach) {
          /* Help on the spot: say the word, then the reader says it back. Nothing is left to guess. */
          await Mic.stop();
          /* Sound it out together: the word splits into its parts and Pip says each one as it lights up. */
          const pb = partBoxes(items[k].w, items[k].marked);
          slot.textContent = ""; slot.appendChild(el("div", { class: "boxes" }, pb.boxes));
          note.textContent = "This word is " + items[k].w + ". Let's sound it out.";
          await soundOut(run, items[k].w, pb, { lead: (said ? "I heard " + said + ". " : "") + "This word is " + items[k].w + ". Let's sound it out." });
          await until(run, Promise.race([Voice.say("Now you. Tap the microphone and say " + items[k].w + ".", { quiet: true }), pause(9000)]));
          const mb = micButton();
          foot.textContent = ""; foot.appendChild(mb);
          useMic = await micGo(run, mb, "Tap the microphone, then say " + items[k].w + ".");
          foot.textContent = "";
          if (useMic) {
            note.textContent = "Say it: " + items[k].w;
            if (Mic.expect) Mic.expect([items[k].w], "word");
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
    results.coached = coached; results.heard = heard;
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
    const T = { w: w, gs: gs, tiles: tiles, row: row, pic: picNode, counts: counts,
      clear: function () { tiles.forEach(function (t) { t.classList.remove("lit", "said", "point", "show"); }); },
      point: function (k) { tiles.forEach(function (t, i) { t.classList.toggle("point", i === k); if (i === k) t.classList.add("show"); }); },
      lit: function (n) { tiles.forEach(function (t, i) { t.classList.toggle("said", n > 0 && (upTo[i] <= n || (gs[i].silent && n >= acc))); }); },
      all: function (on) { tiles.forEach(function (t) { t.classList.remove("point"); t.classList.toggle("lit", on !== false); }); if (pic) picNode.hidden = on === false; },
      sweep: function (ms) { tiles.forEach(function (t, i) { setTimeout(function () { T.point(i); }, i * (ms || 900) / tiles.length); }); },
      /* Which tile holds the sound at place i in the word. */
      tileOf: function (i) { for (let k = 0; k < upTo.length; k++) if (i < upTo[k]) return k; return tiles.length - 1; },
    };
    tiles.forEach(function (t, k) { t.addEventListener("click", function () { if (gs[k].silent || T.busy) return; Sfx.wake(); T.point(k); Voice.say(keyLine(gs[k].g), { quiet: true }); }); });
    return T;
  }
  function modelLines(T, lead) {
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
    try { await until(run, Voice.say(modelLines(T, lead), { quiet: true })); }
    finally { Voice.lineCb = null; T.busy = false; }
    await pause(500);
  }
  /* You do: listen while the reader works on the word. Returns "read", "helped" or "missed". */
  async function tryWord(run, x, T, note) {
    const w = x.w, target = E.tokens(w)[0];
    let tries = 0, nudges = 0, saidFast = false, modelled = false;
    const t0 = Date.now();
    Mic.expect([w], "word", { sounding: true });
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
          if (Mic.snd.sounded && !saidFast) return done("sounded");
          if ((Mic.heardAt || 0) > lastActive) lastActive = Mic.heardAt;
          if (Mic.busy || Mic.hush) { lastActive = Date.now(); return; }
          if (Date.now() - lastActive > quietMs) return done("quiet");
        }
      }));
    };
    const echo = async function () {
      /* After Pip has shown the word: the reader says it back. This one is not counted as read alone. */
      T.clear(); T.all(false);
      note.textContent = "Your turn. Say the word.";
      await until(run, Voice.say("Your turn. Say " + w + ".", { quiet: true }));
      Mic.expect([w], "word", { sounding: true }); cut = E.tokens(Mic.text()).length; lastActive = Date.now(); saidFast = true;
      for (let k = 0; k < 2; k++) {
        const ev = await waitFor(9000);
        if (ev === "read") return "helped";
        if (ev === "stopped") return "missed";
        if (ev.indexOf("wrong") === 0 && k === 0) { await until(run, Voice.say("Almost. The word is " + w + ". Say " + w + ".", { quiet: true })); lastActive = Date.now(); continue; }
        break;
      }
      return "missed";
    };
    for (;;) {
      const ev = await waitFor(nudges ? 11000 : 8000);
      if (ev === "read") return tries || modelled ? "helped" : "read";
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
          if (at >= 0 && !T.gs[at].silent) { T.clear(); T.point(at); await until(run, Voice.say(["Not quite. Look at this one.", { text: keyLine(T.gs[at].g), gap: 300 }, { text: "Try again.", gap: 400 }], { quiet: true })); }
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
        await until(run, Voice.say([Mic.snd.n ? "Keep going. What sound comes next?" : "Start here. What sound does it make?", { text: keyLine(T.gs[k0].g), gap: 400 }], { quiet: true }));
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
    Mic.expect([w], "word");
    if (isNew) await until(run, Voice.say(["This is a heart word. We learn it by heart.", { text: "This word is " + w + ".", gap: 400 }, { text: "Your turn. Say " + w + ".", gap: 500 }], { quiet: true }));
    else await until(run, Voice.say("Read this heart word.", { quiet: true }));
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
          if (Mic.busy || Mic.hush) { lastActive = Date.now(); return; }
          if (Date.now() - lastActive > 10000) return done("quiet");
        }
      }));
      if (ev === "read") return k === 0 && !isNew ? "read" : k === 0 ? "read" : "helped";
      if (ev === "stopped") return "stopped";
      if (k < 2) await until(run, Voice.say(["This word is " + w + ".", { text: "Say " + w + ".", gap: 400 }], { quiet: true }));
    }
    return "missed";
  }
  /* The whole activity: one tap on the microphone, then word after word. */
  async function soundWords(run, items, a) {
    const r = run.reader, lvl = C.levels[r.level], st = r.unit || {};
    const results = items.map(function () { return false; }), heard = {}, coached = [];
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
        if (x.kind === "new" && shown < showMax && !(k === 0 && T0) && Voice.can()) { await modelWord(run, T, "Here is a new word. Watch me."); shown++; T.clear(); T.all(false); }
        note.textContent = "Say each sound. Then say the word.";
        await until(run, Voice.say(k === 0 && T0 ? "Your turn. Say each sound. Then say the word." : k < 2 ? "Say each sound. Then say the word." : "Your turn.", { quiet: true }));
        out = await tryWord(run, x, T, note);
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
        if (out === "read" || out === "helped") { T.all(true); }
      }
      if (out === "stopped") break;
      results[k] = out === "read";
      if (out !== "read") coached.push(k);
      dots[k].classList.add(out === "read" ? "ok" : "no");
      const tok = E.tokens(Mic.text());
      if (out !== "read") { const info = (Mic.details || {})[K ? K.clean(x.w) : x.w.toLowerCase()]; if (info && info.heard && !info.ok) heard[k] = info.heard; else if (tok.length) heard[k] = heard[k] || null; }
      if (out === "read") { Sfx.good(); star(run); P.burst(slot, 12); Coach.cheer(); await until(run, Voice.say(["Yes! " + cap(x.w) + "."], { quiet: true })); }
      else if (out === "helped") { star(run); await until(run, Voice.say(["Good. " + cap(x.w) + "."], { quiet: true })); }
      else await until(run, Voice.say(["The word is " + x.w + ". We will try it again another day."], { quiet: true }));
      await pause(450);
    }
    if (Mic.state !== "idle") await Mic.stop();
    results.heard = heard; results.coached = coached;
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
    const missed = items.filter(function (x, i) { return !results[i]; });
    noteWords(r, items, results);
    items.forEach(function (x, i) { if (!results[i] && results.heard[i]) E.noteMiscue(r, x.w.toLowerCase(), results.heard[i]); });
    if (lvl.kind === "unit") r.unit.ptrW += a.newCount || 0;      /* move on to fresh words next time, finished or not */
    /* Words already helped on the spot do not need a second round now; they come back another day. */
    const toDrill = missed.filter(function (x) { return results.coached.indexOf(items.indexOf(x)) < 0; });
    for (let k = 0; k < Math.min(3, toDrill.length); k++) {
      const x = toDrill[k];
      await drill(run, Object.assign({ heard: results.heard[items.indexOf(x)] }, x), k === 0 ? "Let's fix " + (toDrill.length > 1 ? "a few tricky words." : "one tricky word.") : null);
    }
    return { n: items.length, c: results.filter(Boolean).length, missed: missed.map(function (x) { return x.w; }) };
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
  /* Keep one freshly written story in the bank for next time, written around today's needs. */
  L.writeAhead = function (r) {
    const lvl = C.levels[r.level];
    if (lvl.kind === "pre" || !Gen.ok() || (r.next && r.next.level === r.level)) return;
    const soon = lvl.kind === "grade" ? C.passages.filter(function (p) { return p.grade === lvl.grade && r.seen.passages.indexOf(p.id) < 0; }).length <= 1 : r.unit.ptrS + 4 >= C.units[lvl.unit].sentences.length;
    if (!soon) return;
    Gen.story(r, { tier: "default" }).then(function (st) { if (st && st.level === r.level && !r.next) { r.next = st; P.saveReader(r); } });
  };
  function prepareStory(run) {
    const r = run.reader, lvl = C.levels[r.level];
    const a = run.acts.filter(function (x) { return x.type === "read"; })[0];
    if (!a || run.story) return;
    if (r.next && r.next.level === r.level && Array.isArray(r.next.pages) && L.needsFresh(r)) { run.story = r.next; run.usedNext = true; return; }
    /* The reader is waiting on this one, so use the fast writer. */
    const fresh = function () { run.gen = Gen.story(r, { tier: "quick" }).then(function (st) { run.genDone = true; if (st && !run.readStarted) run.story = st; return st; }); };
    if (lvl.kind === "unit") { run.story = unitStory(a); if (L.needsFresh(r) && Gen.ok()) fresh(); }
    else if (lvl.kind === "grade") {
      const p = a.passage ? C.passages.filter(function (x) { return x.id === a.passage; })[0] : null;
      if (p) run.story = passageStory(p); else if (Gen.ok()) fresh();
    }
  }

  /* The core listening activity. Shows the text, follows along as the child reads, then goes over
     how it went. o: { story, paged, timed, heading, say, mini, stops } */
  async function readAloud(run, o) {
    const r = run.reader, story = o.story, pages = story.pages.map(function (p) { return p.t; });
    const Lay = E.layout(pages, story.names), spans = [], n = Lay.T.length;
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
      if (story.pages[k].e) book.appendChild(el("div", { class: "pic", text: story.pages[k].e }));
      book.appendChild(paras[k]);
    }
    function showAll() {
      book.className = "book scroll"; book.textContent = "";
      if (story.title) book.appendChild(el("h2", { text: story.title }));
      paras.forEach(function (p) { book.appendChild(p); });
    }
    if (o.paged) showPage(0); else showAll();
    act([head, book, help, note, ctl]);

    let score = null, ms = 0, helped = [], pauses = null, empty = 0, byHand = !Mic.ok(), modelled = false, lastDetails = {};
    const tAt = new Array(n), suspect = {}, seenFor = {}, toldAt = {};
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
        const doneBtn = el("button", { class: "btn green", type: "button", text: "I'm done", "data-primary": true, disabled: true });
        const stuckBtn = el("button", { class: "btn quiet", type: "button", text: "I'm stuck", hidden: true });
        const nextBtn = el("button", { class: "btn quiet", type: "button", text: "Next page" });
        const tellBtn = el("button", { class: "btn quiet", type: "button", text: "🔊 Help me sound it out", hidden: true });
        /* Pause: stop listening while something else is going on in the room, then carry on from the same place. */
        const pauseBtn = el("button", { class: "btn quiet", type: "button", text: "⏸ Pause" });
        ctl.appendChild(doneBtn); ctl.appendChild(pauseBtn); ctl.appendChild(tellBtn); ctl.appendChild(stuckBtn);
        if (o.paged && pages.length > 1) ctl.appendChild(nextBtn);
        note.textContent = "Listening. I will follow along as you read.";
        let pointer = 0, firstAt = 0, lastAt = Date.now(), lastRun = 0, hinted = -1, resume = null, telling = false, pausedAt = 0;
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
              lastAt += away; if (firstAt) firstAt += away;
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
          if (doubt.length && !o.mini) {
            const again = await flash(run, doubt, { noStars: true, say: "Let me hear a few words once more. Tap the microphone first, then read each one." });
            doubt.forEach(function (d, k) {
              if (again[k]) return;
              Lay.words.forEach(function (w, i) { if (score.wordStatus[i] === "ok" && E.clean(w.text).toLowerCase() === d.w) { score.wordStatus[i] = "miss"; score.correct--; } });
              if (score.missed.indexOf(d.w) < 0) score.missed.push(d.w);
              score.heardAs[d.w] = again.heard[k] || d.as;
            });
          }
          break;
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
    const frac = score.total ? score.attempted / score.total : 0;
    const starsN = frac < 0.8 ? 1 : acc() >= 0.97 ? 3 : acc() >= 0.9 ? 2 : 1;
    const starRow = el("div", { class: "bigstars" }, [0, 1, 2].map(function (i) { return el("span", { class: i < starsN ? "" : "off", text: "⭐" }); }));
    const accTile = el("b", { text: Math.round(acc() * 100) + "%" });
    const tiles = el("div", { class: "result" }, [
      el("div", { class: "stat" }, [el("b", { text: String(score.attempted) }), "words read"]),
      el("div", { class: "stat" }, [accTile, "read correctly"]),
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
    const good = acc() >= 0.97 && frac >= 0.8;
    const praise = frac < 0.8 ? "You read part of it. Next time, let's read all the way to the end."
      : good ? "Wonderful reading, " + r.name + "!" : acc() >= 0.9 ? "Nice reading, " + r.name + "!" : "Good effort, " + r.name + ". That was a tough one.";
    act([
      el("p", { class: "prompt", text: praise }), starRow, tiles,
      missed.length ? el("p", { class: "hint", text: missed.length > 1 ? "Words to practice. Tap one to hear it." : "A word to practice. Tap it to hear it." }) : null,
      list, el("div", { class: "row center" }, [next]),
      el("p", { class: "hint", text: "Tap any word in the text to hear it." }), book, markBtn,
    ]);
    star(run, starsN);
    if (acc() >= 0.9 && frac >= 0.8) Sfx.win();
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
    return { att: score.attempted, c: correct, wcpm: score.wcpm, missed: finalMissed, helped: helped.filter(function (w, i) { return helped.indexOf(w) === i && finalMissed.indexOf(w) < 0; }), ms: ms, total: score.total, frac: frac, pauses: pauses, lay: Lay, status: score.wordStatus, heardAs: heardAs, details: lastDetails, fixed: (score.fixed || []).length };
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
    if (run.gen && !run.genDone) {
      act([el("div", { class: "pic", text: "✏️" }), el("p", { class: "prompt", text: "Pip is writing a new story just for you." }), el("p", { class: "hint", text: "This takes a few seconds." })]);
      Voice.say("I am writing a new story just for you. One moment.");
      await until(run, Promise.race([run.gen, pause(run.story ? 20000 : 45000)]));
    }
    let repeat = null;
    if (!run.story) {
      const pool = C.passages.filter(function (p) { return p.grade === lvl.grade; });
      pool.sort(function (x, y) { return r.seen.passages.indexOf(x.id) - r.seen.passages.indexOf(y.id); });
      run.story = passageStory(pool[0]);
      if (r.seen.passages.indexOf(pool[0].id) >= 0) repeat = "\"" + pool[0].title + "\"";
    } else if (run.story.bank === "unit" && L.needsFresh(r)) repeat = "these sentences";
    if (repeat) {
      /* Be straight about it: this is a repeat, not a new story. */
      const why = Gen.blocker(), ok = el("button", { class: "btn", type: "button", text: "Read it again", "data-primary": true });
      act([el("div", { class: "pic", text: "📖" }), el("p", { class: "prompt", text: "No new story is ready yet, so today we read " + repeat + " again." }),
        el("p", { class: "hint", text: "Reading something a second time makes it smoother." + (why ? " Grown-ups: " + why : "") }), ok]);
      gate(ok, Voice.say("No new story is ready yet, so today we will read " + repeat.replace(/"/g, "") + " again. A second reading makes it smoother."), 90);
      await click(run, ok);
    }
    run.readStarted = true;
    const story = run.story, paged = lvl.kind === "unit" && lvl.unit < 8;
    RR.app.setScene(sceneFor(r, story));
    const res = await readAloud(run, { story: story, paged: paged, timed: lvl.kind === "grade" || (lvl.kind === "unit" && lvl.unit >= 10), stops: !!a.stops, model: !!a.model && story.bank === "unit" });
    remember(r, res);
    if (story.bank === "passage" && story.id) { r.seen.passages = r.seen.passages.filter(function (x) { return x !== story.id; }).concat([story.id]); }
    if (story.bank === "unit") r.unit.ptrS += story.count || 0;
    if (run.usedNext) { r.next = null; run.usedNext = false; }
    /* Stopping at periods: two low readings in a row raise the flag; a good one lowers it. */
    if (res.pauses && res.pauses.n >= 4) {
      const rate = res.pauses.p / res.pauses.n, prev = r.pause;
      r.pause = { n: res.pauses.n, p: res.pauses.p, low: rate < 0.3, flag: (rate < 0.3 && !!(prev && prev.low)) || (!!(prev && prev.flag) && rate < 0.6) };
    }
    run.lastRead = { story: story, wcpm: res.wcpm, acc: res.att ? res.c / res.att : 0 };
    if (res.missed.length && Gen.ok()) run.fixGen = Gen.fix(r, res.missed.slice(0, 4));
    return { att: res.att, c: res.c, wcpm: res.wcpm, missed: res.missed, helped: res.helped, heard: res.heardAs, total: res.total, title: story.title || null, frac: res.frac, pauses: res.pauses && res.pauses.n >= 4 ? [res.pauses.p, res.pauses.n] : null };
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
    let sents = null;
    if (run.fixGen) sents = await until(run, Promise.race([run.fixGen, pause(7000).then(function () { return null; })]));
    if (!sents && story) sents = sentencesWith(story, a.words);
    if (sents && sents.length) {
      await readAloud(run, {
        story: { title: "", pages: sents.map(function (t) { return { t: t }; }), names: story ? story.names : [] },
        paged: lvl.kind === "unit" && lvl.unit < 8, timed: false, mini: true,
        heading: "Now read these. They use your tricky words.", say: "Now read these sentences. They use your tricky words. Tap the microphone first, then read.",
      });
    }
    run.fixGen = null;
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
      story: { title: "", pages: [sents.join(" ")], names: story.names }, paged: false, timed: false, mini: true, stops: true,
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
      const q = story.questions[k];
      const first = await ask(run, { prompt: q.q, say: q.q, options: q.c, choices: q.c.map(function (c, i) { return { label: c, emoji: q.e[i] }; }), answer: q.a,
        onWrong: function () { return "Not yet. Think about the story. " + q.q; } });
      out.n++; if (first) out.c++;
    }
    if (r.seen.listen.indexOf(story.id) < 0) r.seen.listen.push(story.id);
    return out;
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
      const q = story.questions[k];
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

  /* ================= Retelling, with key points for a reader who is stuck ================= */
  A.retell = async function (a, run) {
    const r = run.reader, last = run.lastRead;
    if (!last || !Mic.ok() || !Gen.ok() || !Mic.free) return null;
    const points = (last.story.points || []).slice(0, 4);
    const note = el("p", { class: "hint" }), ctl = el("div", { class: "row center" }), slot = el("div", { class: "row center" }), hints = el("div");
    const hintBtn = el("button", { class: "btn quiet", type: "button", text: "💡 I need a hint", hidden: !points.length });
    let usedHint = false, said = "";
    hintBtn.addEventListener("click", function () {
      usedHint = true; hintBtn.hidden = true; hints.textContent = "";
      hints.appendChild(el("div", { class: "teach card" }, [el("h3", { text: "Key points" }), el("ul", { class: "plain" }, points.map(function (p) { return el("li", { text: p }); }))]));
    });
    act([el("div", { class: "pic", text: "💬" }), el("p", { class: "prompt", text: "Tell me about what you just read, in your own words." }), slot, note, hints, ctl]);
    ctl.appendChild(hintBtn);
    let line = "Now tell me about what you just read, in your own words. Tap the microphone first, then talk.";
    for (let round = 0; round < 3; round++) {
      const mb = micButton();
      slot.textContent = ""; slot.appendChild(mb); slot.appendChild(micLabel("Tap the mic first, then tell me,"));
      Voice.say(line);
      if (!(await micGo(run, mb, "Tap the microphone first, then tell me about the story."))) return null;
      Coach.hide();
      const done = el("button", { class: "btn green", type: "button", text: "Keep going", disabled: true });
      slot.textContent = ""; slot.appendChild(done);
      note.textContent = "Listening. Take your time.";
      const why = await until(run, new Promise(function (resolve) {
        const t0 = Date.now();
        let lastLen = 0, lastChange = Date.now();
        const off = Mic.on(function (kind) { if (kind === "state" && Mic.state === "idle") end("stopped"); });
        const timer = setInterval(function () {
          const len = E.tokens(Mic.text()).length, now = Date.now();
          if (len !== lastLen) { lastLen = len; lastChange = now; }
          if (len >= 8) { done.disabled = false; done.textContent = "I'm done"; }
          if (run.cancelled || now - t0 > 90000) return end("time");
          /* Silence: stop listening so the voice can offer the key points. */
          if (now - lastChange > 13000 && len < 8) return end("quiet");
          if (now - lastChange > 20000) return end("time");
        }, 500);
        done.addEventListener("click", function () { end("done"); }, { once: true });
        function end(v) { off(); clearInterval(timer); resolve(v); }
      }));
      await Mic.stop();
      said = (said + " " + Mic.text()).trim();
      if (why !== "quiet" || E.tokens(said).length >= 8) break;
      note.textContent = "";
      line = points.length && !usedHint ? "If you are having a hard time remembering, tap the light bulb to see some key points. Then tap the microphone and tell me."
        : "Take your time. Tap the microphone and tell me one thing that happened.";
    }
    if (E.tokens(said).length < 5) { Voice.say("That's okay. We can try retelling another day."); await until(run, pause(2200)); return null; }
    slot.textContent = ""; hints.textContent = ""; hintBtn.hidden = true; note.textContent = "Thinking about what you said.";
    const fb = await until(run, Promise.race([Gen.retell(r, storyText(last.story), said), pause(15000).then(function () { return null; })]));
    if (!fb) { Voice.say("Thank you for telling me about it!"); star(run, 1); await until(run, pause(1800)); return { stars: 1 }; }
    const stars = usedHint ? Math.min(2, fb.stars) : fb.stars;
    const next = el("button", { class: "btn", type: "button", text: "Next", "data-primary": true });
    act([
      el("div", { class: "bigstars" }, [0, 1, 2].map(function (i) { return el("span", { class: i < stars ? "" : "off", text: "⭐" }); })),
      el("p", { class: "prompt", text: fb.praise }), fb.tip ? el("p", { class: "hint", text: fb.tip }) : null, next,
    ]);
    star(run, stars);
    gate(next, Voice.say(fb.praise + (fb.tip ? " " + fb.tip : "")), fb.praise.length + fb.tip.length);
    await click(run, next);
    return { stars: stars };
  };

  /* ================= Repeated reading for fluency ================= */
  A.reread = async function (a, run) {
    const r = run.reader, last = run.lastRead, lvl = C.levels[r.level];
    if (!last || last.wcpm == null || lvl.kind !== "grade") return null;
    const target = E.wcpmTarget(lvl.grade);
    if (last.wcpm >= target - 10 && last.acc >= 0.95) return null;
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
    const s = { words: { n: 0, c: 0 }, read: { att: 0, c: 0, wcpm: null }, quiz: { n: 0, c: 0 }, stars: 0, fixed: 0, missed: [], title: null, pauses: null, valid: true };
    let frac = null, total = null;
    run.res.forEach(function (x) {
      if (!x) return;
      s.stars += x.stars || 0;
      if (x.type === "words") { s.words.n += x.n || 0; s.words.c += x.c || 0; }
      else if (x.type === "read" && !x.skipped) { s.read.att += x.att; s.read.c += x.c; s.read.wcpm = x.wcpm; s.title = x.title; s.missed = (x.missed || []).slice(0, 8); s.pauses = x.pauses; frac = x.frac; total = x.total; }
      else if (x.type === "quiz") { s.quiz.n += x.n || 0; s.quiz.c += x.c || 0; }
      else if (x.type === "fixup") s.fixed += x.fixed || 0;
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
  function setBar(run) {
    const mid = document.getElementById("barMid"), right = document.getElementById("barRight");
    mid.textContent = ""; right.textContent = "";
    if (!run) return;
    if (run.inAct && !run.placement) mid.appendChild(el("button", { class: "btn quiet small back", type: "button", text: "◀ Back", title: run.i > 0 ? "Go back to the last activity" : "Start this activity again", "aria-label": "Back", onclick: function () { nav(run, BACK); } }));
    if (run.acts.length) mid.appendChild(el("div", { class: "pips", "aria-label": "Lesson progress" }, run.acts.map(function (a, i) { return el("div", { class: "pip-dot" + (i < run.i ? " done" : i === run.i ? " now" : ""), title: NAMES[a.type] || "" }); })));
    right.appendChild(el("span", { class: "who" }, [el("span", { text: run.reader.avatar }), el("span", { text: run.reader.name })]));
    if (!run.placement) right.appendChild(el("span", { class: "stars", id: "starCount", text: "⭐ " + (run.base + run.cur) }));
    if (run.inAct) right.appendChild(el("button", { class: "btn quiet small", type: "button", text: "Grown-up", onclick: L.grownMenu }));
    right.appendChild(el("button", { class: "btn quiet small", type: "button", text: "Stop", onclick: L.askStop }));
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
    if (Mic.state !== "idle") Mic.stop();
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
    RR.app.modal([
      el("h2", { text: "Stop for now?" }), el("p", { text: "Your place is saved. You can pick up where you left off." }),
      el("div", { class: "row" }, [
        el("button", { class: "btn", type: "button", text: "Keep reading", onclick: RR.app.closeModal }),
        el("button", { class: "btn quiet", type: "button", text: "Stop", onclick: function () { RR.app.closeModal(); L.stop(); } }),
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
    if (Mic.state !== "idle") Mic.stop();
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
    letter: function (a) { return letterLines(a.letters[0]); },
    soundtap: function (a) { a._items = a._items || E.soundTapItems(a.pool, a.focus, a.n); return tapLine(a._items[0].target); },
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
    words: function () { return "Tap the microphone first. Then read each word out loud."; },
    contrast: function () { return "Some sounds are close, and easy to mix up. Let's listen to two of them."; },
    listen: function (a, run) { const st = E.pickListen(run.reader); return st ? listenLines(st).slice(0, 4) : null; },
  };
  function listenLines(story) { return [{ text: "Story time. " + story.title + "." }].concat(story.pages.map(function (p, k) { return { text: p.t, id: "p" + k }; })); }
  function openAhead(run, i) {
    const a = run.acts[i];
    if (!a || !OPEN[a.type] || !Voice.prime) return;
    try { ahead(OPEN[a.type](a, run), { max: 24 }); } catch (e) { /* only a head start */ }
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
    s.scene = document.body.dataset.scene || null;
    const before = E.rewards(r);
    const res = E.finish(r, s);
    run.finished = true;   /* everything is saved from here on: Home just goes home */
    P.saveReader(r);
    L.writeAhead(r);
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
    const meter = el("span", { style: "width:" + (before.next && after.next && before.next.at === after.next.at ? before.pct : 0) + "%" });
    const news = [];
    fresh.prizes.forEach(function (p) { news.push(el("div", { class: "newprize" }, [el("span", { class: "sticker big", text: p.icon }), el("b", { text: "New prize: " + p.name + "!" })])); });
    fresh.albums.forEach(function (a2) { news.push(el("div", { class: "banner", text: "📒 " + a2.name + " album complete!" })); });
    fresh.badges.forEach(function (b2) { news.push(el("div", { class: "chip badge on", text: b2.icon + " New badge: " + b2.name })); });
    act([
      el("h1", { text: s.valid ? "Great reading, " + r.name + "!" : "Good start, " + r.name + "!" }),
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
      !res.sticker ? el("p", { class: "hint", text: "Read the whole story next time to earn a sticker." }) : null,
      res.newTrail ? el("div", { class: "banner", text: "Trail finished! Next up: the " + res.newTrail.name + "." })
        : res.change > 0 ? el("div", { class: "banner", text: "New stop on the trail: " + lvl.name + "!" })
          : res.change < 0 ? el("div", { class: "banner", text: "Next time we will practice a little more at " + lvl.name + "." }) : null,
      nextUp(r) ? el("p", { class: "hint", text: nextUp(r) }) : null,
      el("div", { class: "row center" }, [more, done]),
    ]);
    setTimeout(function () { meter.style.width = (after.next ? after.pct : 100) + "%"; }, 250);
    if (fresh.prizes.length || fresh.badges.length) { Sfx.win(); P.burst(null, 40); Coach.cheer(); }
    const say = [s.valid ? "You earned " + s.stars + " stars today." : "Good start, " + r.name + ". Next time, read the whole story to earn a sticker."];
    if (fresh.prizes.length) say.push("And you won a new prize: " + fresh.prizes[fresh.prizes.length - 1].name + "!");
    else if (after.next && s.valid) say.push((after.next.at - after.stars) + " more stars for your next prize.");
    if (after.streak >= 2 && s.valid) say.push("That is " + after.streak + " days in a row!");
    if (res.newTrail) say.push("And you finished the whole trail!"); else if (res.change > 0) say.push("And you reached a new stop on the trail!");
    Voice.say(say.join(" "), { quiet: true });
    return until(run, new Promise(function (resolve) { more.addEventListener("click", function () { resolve("more"); }, { once: true }); done.addEventListener("click", function () { resolve("done"); }, { once: true }); }));
  }
  function errorScreen(e) {
    console.error(e);
    Voice.stop();
    if (Mic.state !== "idle") Mic.stop();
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
  const EVAL_LETTERS = "First, letters. I will say a letter. You tap it. If you do not know one, just pick your best guess.";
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
  function plannedFor(reader, mic) {
    const z = PLANS.get(reader);
    PLANS.delete(reader);
    return z && Date.now() - z.at < 20 * 60000 && z.mic === mic && z.n === reader.sessionCount && z.level === reader.level ? z.plan : null;
  }
  L.start = async function (reader, opts) {
    opts = opts || {};
    await getReady(reader);
    let run;
    if (opts.resume && L.canResume(reader)) {
      const z = reader.resume;
      run = makeRun(reader, z.acts, E.minutes(reader), z.bonus);
      run.i = z.i; run.res = z.res; run.spent = z.spent; run.lastRead = z.lastRead || null; run.resumed = true; run.focus = z.focus || null;
      if (run.lastRead) { run.story = run.lastRead.story; run.readStarted = true; }
    } else {
      const plan = (!opts.bonus && plannedFor(reader, Mic.ok())) || E.plan(reader, { mic: Mic.ok(), bonus: !!opts.bonus });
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
      setBar(null);
      outcome = await wrapUp(run);
    } catch (e) {
      if (e !== CANCEL) await errorScreen(e);
      outcome = "stopped";
    }
    Voice.stop(); Voice.lineCb = null; Coach.hide(); setBar(null);
    S.run = null;
    if (outcome === "more") return L.start(reader, { bonus: true });
    if (run && run.goHome) RR.app.showHome(); else RR.app.showReader(reader);
  };

  /* ================= Free read: the reader orders a story, Pip writes it ================= */
  const HEROES = [{ label: "a dragon", emoji: "🐉" }, { label: "a puppy", emoji: "🐶" }, { label: "a robot", emoji: "🤖" }, { label: "a brave girl", emoji: "👧" }, { label: "a brave boy", emoji: "👦" }, { label: "an astronaut", emoji: "🧑‍🚀" }, { label: "a fox", emoji: "🦊" }, { label: "a mermaid", emoji: "🧜" }];
  const PLACES = [{ label: "in a forest", emoji: "🌲", scene: "forest" }, { label: "at the beach", emoji: "🏖️", scene: "beach" }, { label: "in space", emoji: "🚀", scene: "night" }, { label: "in the snow", emoji: "❄️", scene: "snow" }, { label: "in the desert", emoji: "🌵", scene: "desert" }, { label: "on a farm", emoji: "🚜", scene: "meadow" }];
  const KINDS = [{ label: "funny", emoji: "😄" }, { label: "adventure", emoji: "🗺️" }, { label: "mystery", emoji: "🔍" }, { label: "true facts", emoji: "📘" }];
  L.freeRead = async function (reader) {
    await getReady(reader);
    const run = makeRun(reader, [], 10, false);
    run.free = true;
    S.run = run;
    try {
      setBar(run);
      if (!Gen.ok()) {
        const back = el("button", { class: "btn", type: "button", text: "Back", "data-primary": true });
        act([el("div", { class: "pic", text: "✏️" }), el("p", { class: "prompt", text: "Pip cannot write new stories yet." }), el("p", { class: "hint", text: "Grown-ups: " + (Gen.blocker() || "open Grown-ups and test fresh stories.") }), back]);
        await click(run, back);
        throw CANCEL;
      }
      const hero = await pickOne(run, "Who is your story about?", E.shuffle(HEROES).slice(0, 6));
      const place = await pickOne(run, "Where does it happen?", PLACES);
      const kind = await pickOne(run, "What kind of story?", KINDS);
      RR.app.setScene(place.scene);
      act([el("div", { class: "pic", text: hero.emoji + place.emoji }), el("p", { class: "prompt", text: "Pip is writing your story." }), el("p", { class: "hint", text: cap(kind.label) + ", about " + hero.label + " " + place.label + ". This takes a few seconds." })]);
      Voice.say("Great choices! I am writing your story now. One moment.");
      const wish = { hero: hero.label, place: place.label, kind: kind.label };
      /* A first draft can break the reader's word list; one more try usually lands. */
      const write = Gen.story(reader, { tier: "quick", wish: wish }).then(function (st) { return st || (Gen.ok() ? Gen.story(reader, { tier: "quick", wish: wish }) : null); });
      const story = await until(run, Promise.race([write, pause(75000).then(function () { return null; })]));
      if (!story) {
        const back = el("button", { class: "btn", type: "button", text: "Back", "data-primary": true });
        act([el("div", { class: "pic", text: "🧭" }), el("p", { class: "prompt", text: "The story did not come through this time." }), el("p", { class: "hint", text: "Try again in a minute. " + (Gen.blocker() ? "Grown-ups: " + Gen.blocker() : "") }), back]);
        Voice.say("The story did not come through this time. Let's try again in a minute.");
        await click(run, back);
        throw CANCEL;
      }
      if (!story.scene) story.scene = place.scene;
      const lvl = C.levels[reader.level];
      run.story = story; run.readStarted = true;
      const res = await readAloud(run, { story: story, paged: lvl.kind === "unit" && lvl.unit < 8, timed: lvl.kind === "grade" });
      remember(reader, res);
      run.lastRead = { story: story, wcpm: res.wcpm, acc: res.att ? res.c / res.att : 0 };
      if (res.missed.length) { if (Gen.ok()) run.fixGen = Gen.fix(reader, res.missed.slice(0, 4)); await A.fixup({ words: res.missed.slice(0, 8), heard: res.heardAs }, run); }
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
    act([el("div", { class: "pic", text: "🔤" }), el("p", { class: "prompt", text: "First, letters." }), el("p", { class: "hint", text: "Tap the letter you hear. If you do not know one, just pick your best guess." }), go]);
    const line = function (l) { const info = C.letters[l]; return "Tap the letter " + l.toUpperCase() + ", " + (info.end ? "as in " : "like ") + info.key + "."; };
    gate(go, Voice.say(EVAL_LETTERS), 90);
    if (Voice.prime) Voice.prime(line(list[0]));
    await click(run, go);
    let missRun = 0;
    for (let k = 0; k < list.length && missRun < stopAt; k++) {
      const l = list[k], it = E.evalLetterItem(l, age);
      const asked = ask(run, { assess: true, kind: "letter", prompt: "Tap the letter " + l.toUpperCase(), target: l.toUpperCase(), targetKind: "letter", context: "Letter " + (k + 1) + " of " + list.length,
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
})();
