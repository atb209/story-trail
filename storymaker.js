/* Story Trail story maker: new stories written on this device, with no account or key.
   The reader picks who the story is about, where it happens and what kind of story it is. Pip
   fills one of the story frames below with those choices, a friend, and a thing to find.
   Every frame is written for one band of phonics stops using only the words those stops teach,
   and the words that fill it are drawn from the reader's own taught words, so the whole story can
   be sounded out (checked by the tests for every choice). A word from the reader's newest stop is
   put in when there is one, so each story stretches them a little. Grade 3 and up get longer
   stories in everyday language. */
(function () {
  "use strict";
  const RR = window.RR, C = RR.CURR, E = RR.engine;
  const M = (RR.maker = {});

  /* ---------- The words that fill a story ----------
     [word, picture]; places also say how they are used: "on the bus", "in the van". */
  const ANIMALS = [["cat", "🐱"], ["dog", "🐶"], ["pig", "🐷"], ["fox", "🦊"], ["hen", "🐔"], ["bug", "🐞"], ["rat", "🐀"], ["yak", "🐃"], ["cub", "🐻"], ["ox", "🐂"],
    ["duck", "🦆"], ["fish", "🐟"], ["chick", "🐥"], ["frog", "🐸"], ["crab", "🦀"], ["skunk", "🦨"], ["snake", "🐍"], ["mule", "🫏"], ["snail", "🐌"], ["sheep", "🐑"],
    ["bee", "🐝"], ["seal", "🦭"], ["goat", "🐐"], ["shark", "🦈"], ["bird", "🐦"], ["horse", "🐴"], ["turtle", "🐢"], ["cow", "🐮"], ["owl", "🦉"], ["hawk", "🦅"],
    ["giraffe", "🦒"], ["elephant", "🦘"], ["dolphin", "🐬"], ["rabbit", "🐰"], ["tiger", "🐯"], ["spider", "🕷️"], ["eagle", "🦅"], ["dinosaur", "🦕"], ["robot", "🤖"]];
  ANIMALS.forEach(function (a) { if (a[0] === "elephant") a[1] = "🐘"; });
  const PLACES = [["bus", "on", "🚌"], ["van", "in", "🚐"], ["hut", "in", "🛖"], ["jet", "on", "✈️"], ["log", "on", "🪵"], ["bed", "in", "🛏️"], ["web", "on", "🕸️"],
    ["hill", "on", "⛰️"], ["ship", "on", "🚢"], ["shop", "in", "🏪"], ["path", "on", "🛤️"], ["pond", "at", "🪷"], ["sand", "in", "🏖️"], ["camp", "at", "🏕️"], ["raft", "on", "🛶"], ["rink", "at", "⛸️"],
    ["lake", "at", "🏞️"], ["cave", "in", "🕳️"], ["plane", "on", "✈️"], ["train", "on", "🚂"], ["beach", "at", "🏖️"], ["sea", "at", "🌊"], ["boat", "on", "⛵"], ["snow", "in", "❄️"],
    ["park", "at", "🏞️"], ["farm", "on", "🚜"], ["barn", "in", "🛖"], ["zoo", "at", "🦁"], ["town", "in", "🏘️"], ["moon", "on", "🌙"], ["school", "at", "🏫"], ["pool", "at", "🏊"],
    ["city", "in", "🏙️"], ["space", "in", "🚀"], ["planet", "on", "🪐"], ["cabin", "in", "🛖"]];
  const THINGS = [["hat", "🎩"], ["cap", "🧢"], ["map", "🗺️"], ["cup", "🥤"], ["pen", "🖊️"], ["bag", "👜"], ["box", "📦"], ["nut", "🥜"], ["bun", "🍞"], ["wig", "💇"],
    ["ball", "⚽"], ["bell", "🔔"], ["doll", "🪆"], ["sock", "🧦"], ["shell", "🐚"], ["drum", "🥁"], ["lamp", "🪔"], ["flag", "🚩"], ["gift", "🎁"], ["clock", "⏰"], ["truck", "🚚"], ["dress", "👗"], ["ring", "💍"],
    ["cake", "🎂"], ["kite", "🪁"], ["bike", "🚲"], ["plate", "🍽️"], ["bone", "🦴"], ["rose", "🌹"], ["rope", "🪢"], ["flute", "🪈"], ["cone", "🍦"], ["globe", "🌍"],
    ["leaf", "🍃"], ["peach", "🍑"], ["coat", "🧥"], ["bowl", "🥣"], ["pie", "🥧"],
    ["star", "⭐"], ["fork", "🍴"], ["shirt", "👕"], ["jar", "🫙"], ["spoon", "🥄"], ["book", "📕"], ["coin", "🪙"], ["toy", "🧸"], ["crown", "👑"],
    ["pencil", "✏️"], ["phone", "📱"], ["badge", "📛"], ["basket", "🧺"], ["pumpkin", "🎃"], ["apple", "🍎"], ["candle", "🕯️"], ["lemon", "🍋"]];
  const NAMES = ["Max", "Sam", "Tim", "Kim", "Dan", "Tom", "Ben", "Bob", "Meg", "Gus", "Rob", "Ted", "Jan", "Jim", "Rex", "Val", "Liz",
    "Jack", "Nick", "Bill", "Jill", "Tess", "Beth", "Seth", "Josh", "Fred", "Fran", "Stan", "Brad", "Greg", "Hank", "Frank", "Jake", "Kate", "Dave", "Mike", "Luke", "June", "Pete", "Steve", "Roy", "Paul"];

  /* Grade 3 and up: any words. */
  const BIG = {
    heroes: [["a dragon", "🐉", "dragon"], ["a robot", "🤖", "robot"], ["a puppy", "🐶", "puppy"], ["a fox", "🦊", "fox"], ["an astronaut", "🧑‍🚀", "astronaut"], ["an owl", "🦉", "owl"], ["a tiger", "🐯", "tiger"], ["a dolphin", "🐬", "dolphin"]],
    places: [["in a forest", "🌲", "forest", "forest"], ["at the beach", "🏖️", "beach", "beach"], ["on a space station", "🚀", "space station", "night"], ["in the snowy mountains", "🏔️", "mountains", "snow"], ["in the desert", "🌵", "desert", "desert"], ["in a castle", "🏰", "castle", "castle"]],
    things: [["a golden key", "🔑", "key"], ["an old map", "🗺️", "map"], ["a glowing stone", "💎", "stone"], ["a tiny compass", "🧭", "compass"], ["a silver bell", "🔔", "bell"], ["a lantern", "🏮", "lantern"]],
    names: ["Maya", "Leo", "Omar", "Nadia", "Diego", "Amara", "Lena", "Tomas", "Iris", "Felix", "Rosa", "Kai"],
  };

  /* ---------- Story frames ----------
     {N} the hero's name, {H} the hero, {aH} "a fox" / "an ox", {M} and {F} the friend, {X} and {Y}
     two more animals, {T} the thing, {aT} "a hat", {P} the place, {at} "on the bus", {to} "to the bus".
     e: the pictures for that page (H hero, F friend, X, Y, T thing, P place).
     Each band names the first stop (counting from 0) whose words it uses. */
  const BANDS = [
    { from: 3, plots: {
      mystery: { title: "{N} and the {T}", not: ["log"], pages: [
        ["{N} is {aH}.", "H"],
        ["{N} has {aT}. It is big and red.", "T"],
        ["{N} sets the {T} on a log, and {N} naps.", "HT"],
        ["{N} gets up. The {T} is not on the log!", "H"],
        ["Is it in the mud? It is not.", "H"],
        ["Is it {at}? It is not.", "P"],
        ["{N} is sad.", "H"],
        ["{M} the {F} runs up to {N}.", "F"],
        ["\"It was in a pit, and I dug it up!\" said {M}.", "T"],
        ["{N} and {M} hug. Yes!", "HF"]],
        questions: [["Who is the story about?", "H"], ["What did {N} lose?", "T"]] },
      adventure: { title: "The Big Run", not: [], pages: [
        ["{N} is {aH}. {M} is {aF}.", "HF"],
        ["\"Let us run {to},\" said {N}.", "P"],
        ["\"Get set,\" said {M}. \"Run!\"", "F"],
        ["{N} runs and runs. {M} runs and runs.", "HF"],
        ["{N} tips in the mud!", "H"],
        ["{M} quits and gets {N} up.", "F"],
        ["{N} and {M} jog {to}.", "P"],
        ["\"We did it!\" said {N}. \"We win!\" said {M}.", "HF"],
        ["A pal is the big win.", "HF"]],
        questions: [["Who tipped in the mud?", "H"], ["Where did they run to?", "P"]] },
      funny: { title: "Fun in the Tub", not: [], pages: [
        ["{N} the {H} is in a hot tub {at}.", "HP"],
        ["{N} has {aT} in the tub.", "T"],
        ["In hops {M} the {F}.", "F"],
        ["In hops {aX}. In hops {aY}!", "XY"],
        ["The tub is not big. It is a mix-up!", "HF"],
        ["The {X} sits on the {T}.", "XT"],
        ["The {Y} sits on {N}!", "Y"],
        ["\"Get up! Get up!\" said {N}.", "H"],
        ["Up gets the {X}. Up gets the {Y}. Up gets {M}.", "XY"],
        ["\"We can get a big tub!\" said {M}.", "F"],
        ["In a big tub, it is fun.", "HF"]],
        questions: [["Who sat on {N}?", "Y"], ["What did {N} have in the tub?", "T"]] },
    } },
    { from: 7, plots: {
      mystery: { title: "The Lost {T}", not: ["hill"], pages: [
        ["{N} the {H} has {aT}. It is the best {T} in the land.", "T"],
        ["{N} and the {T} went {to}.", "P"],
        ["{N} sat on a rock and had lunch.", "H"],
        ["Then {N} got up. The {T} was not on the rock!", "H"],
        ["\"Help! I lost my {T}!\" said {N}.", "H"],
        ["{N} ran up a hill and back. No {T}.", "H"],
        ["Then {M} the {F} ran up with the {T}.", "FT"],
        ["\"Is this the {T} you lost?\" said {M}.", "F"],
        ["\"It is! Thank you!\" said {N}.", "HT"],
        ["{N} and {M} sang a long song.", "HF"]],
        questions: [["What did {N} lose?", "T"], ["Who had the {T}?", "F"]] },
      adventure: { title: "The Long Run", not: ["pond"], pages: [
        ["{N} the {H} and {M} the {F} want to run {to}.", "HF"],
        ["\"Get set!\" said the {X}. \"Go!\"", "X"],
        ["{N} ran fast. {M} ran fast.", "HF"],
        ["Then {N} fell in a pond!", "H"],
        ["{M} did not run on. {M} went back to help.", "F"],
        ["\"Grab my hand!\" said {M}. {N} got up.", "HF"],
        ["Then {N} and {M} ran {to} hand in hand.", "P"],
        ["\"You win!\" said the {X}. \"And you win!\"", "X"],
        ["{N} and {M} sang a song.", "HF"]],
        questions: [["Who fell in the pond?", "H"], ["Who went back to help?", "F"]] },
      funny: { title: "What a Mess!", not: ["pond"], pages: [
        ["{N} the {H} has {aT} and chips in a big bag.", "T"],
        ["{N} wants to have lunch {at}.", "P"],
        ["{N} sets the {T} and the chips next to a pond.", "T"],
        ["Then a strong wind hit!", "H"],
        ["The chips went up, up, up!", "H"],
        ["The {T} fell in the pond!", "T"],
        ["{N} had chips on the chin!", "H"],
        ["{M} the {F} ran up. \"What a mess!\" said {M}.", "F"],
        ["{M} got the {T} back with a net.", "FT"],
        ["Then {N} and {M} had the chips. Yum!", "HF"]],
        questions: [["What fell in the pond?", "T"], ["Who got the {T} back?", "F"]] },
    } },
    { from: 11, plots: {
      mystery: { title: "{N} and the Lost {T}", not: ["tree"], pages: [
        ["{N} the {H} has {aT}. {N} takes it on each trip.", "T"],
        ["One day, {N} and the {T} go {to}.", "P"],
        ["{N} plays in the sun. Then {N} takes a nap.", "H"],
        ["When {N} wakes up, the {T} is not there!", "H"],
        ["\"No, no, no!\" says {N}. \"Who has my {T}?\"", "H"],
        ["{N} checks high and low.", "H"],
        ["Then {N} sees {M} the {F} by a tree.", "F"],
        ["\"Here it is!\" says {M}. \"It fell by this tree.\"", "FT"],
        ["\"You are the best friend!\" says {N}.", "HF"],
        ["{N} and {M} play with the {T} all day.", "HFT"]],
        questions: [["What did {N} lose?", "T"], ["Who had the {T}?", "F"]] },
      adventure: { title: "The Big Day", not: ["stone"], pages: [
        ["Today is the big day! {N} the {H} and {M} the {F} will run a long way.", "HF"],
        ["\"One, two, three, go!\" says the {X}.", "X"],
        ["{N} runs fast, like the wind.", "H"],
        ["{M} runs fast, but then {M} trips on a stone.", "F"],
        ["{N} could win.", "H"],
        ["But {N} stops and runs back to {M}.", "HF"],
        ["\"Take my hand,\" says {N}.", "HF"],
        ["{N} and {M} run on {to}, side by side.", "P"],
        ["\"You two are the best team!\" says the {X}.", "X"],
        ["{N} and {M} smile. It is a fine day.", "HF"]],
        questions: [["Who tripped on a stone?", "F"], ["Who went back to help?", "H"]] },
      funny: { title: "The Silly Cake", not: ["cake", "bowl"], pages: [
        ["{N} the {H} wakes up {at} with a plan.", "HP"],
        ["\"Today I will bake a cake!\" says {N}.", "H"],
        ["{N} gets a big bowl and some milk.", "H"],
        ["Then {N} drops the {T} in the bowl!", "T"],
        ["\"Wait!\" says {M} the {F}. \"You can not bake {aT}!\"", "F"],
        ["{N} shakes the bowl and bakes the cake.", "H"],
        ["The bell rings!", "H"],
        ["Yes! It is {aT} cake!", "T"],
        ["{N} and {M} take a bite. \"Yum!\" they say.", "HF"],
        ["It is the best {T} cake in the land.", "T"]],
        questions: [["What did {N} bake?", "cake"], ["What did {N} drop in the bowl?", "T"]] },
    } },
    { from: 15, plots: {
      mystery: { title: "The Missing {T}", not: ["box"], pages: [
        ["{N} the {H} had {aT}. It was the best {T} in town.", "T"],
        ["One morning, {N} looked for the {T}, but it was not there.", "H"],
        ["{N} looked under the bed and in the kitchen.", "H"],
        ["{N} looked {at} too.", "P"],
        ["\"I need help,\" thought {N}.", "H"],
        ["So {N} called {M} the {F}.", "F"],
        ["{M} came at once.", "F"],
        ["{M} pointed at a big brown box.", "F"],
        ["\"Is it in there?\" asked {M}.", "F"],
        ["{N} looked in the box, and there was the {T}!", "T"],
        ["\"You found it!\" shouted {N}.", "HF"],
        ["{N} and {M} laughed and played all morning.", "HFT"]],
        questions: [["What was missing?", "T"], ["Where was the {T}?", "@in the box|under the bed|in the kitchen"]] },
      adventure: { title: "The Big Race", not: ["pond"], pages: [
        ["{N} the {H} and {M} the {F} were going to run in the big race {at}.", "HF"],
        ["All their friends came to see.", "P"],
        ["\"Start!\" shouted the {X}, and they were off!", "X"],
        ["{N} jumped a log and dashed by the pond.", "H"],
        ["{M} raced through the grass.", "F"],
        ["At the big turn, {M} tripped and fell down.", "F"],
        ["{N} stopped running. \"Are you hurt?\" asked {N}.", "H"],
        ["\"Just my foot,\" said {M}.", "F"],
        ["{N} helped {M} up, and they crossed the line side by side.", "HF"],
        ["The friends clapped and shouted.", "HF"],
        ["{N} did not win the race, but {N} was a good friend, and that was the best thing.", "HF"]],
        questions: [["Who tripped and fell?", "F"], ["What did {N} do?", "@helped a friend|won the race|went home"]] },
      funny: { title: "The Biggest Cake", not: ["cake", "bowl"], pages: [
        ["{N} the {H} wanted to bake a cake for {M} the {F}.", "H"],
        ["{N} mixed and mixed and mixed.", "H"],
        ["Then {N} dropped in the {T}, just for fun.", "T"],
        ["The cake started to puff up.", "H"],
        ["It got bigger and bigger.", "H"],
        ["It got bigger than the bowl, bigger than the stove, and bigger than the kitchen!", "H"],
        ["{M} came in and laughed.", "F"],
        ["\"That is the biggest cake in town!\" said {M}.", "F"],
        ["So {N} and {M} called all their friends.", "HF"],
        ["They ate cake all day, and at the end, the {X} found the {T}!", "XT"],
        ["It was the best day {at}.", "P"]],
        questions: [["What did {N} bake?", "cake"], ["Who found the {T}?", "X"]] },
    } },
  ];
  /* Grade 3 and up. {N} the hero's name, {h} "a dragon", {H} "dragon", {place} "in a forest",
     {P} "forest", {t} "a golden key", {T} "key", {M} the friend's name. */
  const BIG_PLOTS = {
    mystery: { title: "{N} and the Missing {Tc}", pages: [
      "{N} was {h} who lived {place}, and {N} had one treasure: {t}.",
      "Every night, {N} kept the {T} in a safe spot and checked on it before going to sleep.",
      "But one morning, the spot was empty. The {T} was gone!",
      "{N} searched everywhere, from the highest shelf to the darkest corner, but there was no sign of it.",
      "Then {N} noticed something strange: a trail of tiny footprints leading away from the spot.",
      "{N} followed the footprints carefully, step by step, until they stopped at a small door.",
      "Behind the door sat {M}, a shy little mouse, holding the {T} and looking very worried.",
      "\"I only wanted to see it shine,\" {M} whispered. \"I was going to bring it back.\"",
      "{N} smiled. \"Next time, you can just ask. We can look at it together.\"",
      "From that day on, {N} and {M} were the best of friends, and the {T} was never lost again.",
    ], questions: [["What went missing?", "T"], ["How did {N} find the {T}?", "@by following the footprints|by asking a bird|by digging a hole"], ["Why did {M} take the {T}?", "@to see it shine|to sell it|to hide it forever"]] },
    adventure: { title: "{N}'s Great Journey", pages: [
      "{N} was {h} who lived {place}, and {N} had always wanted an adventure.",
      "One day, {N} found {t} with a note that said, \"Follow me to the top of the tallest hill.\"",
      "{N} packed a snack, grabbed the {T}, and set off before the sun was up.",
      "The path was steep and rocky. Twice {N} slipped, but each time {N} got back up and kept going.",
      "Halfway up, {N} met {M}, who was stuck behind a fallen tree.",
      "{N} could have walked on, but instead {N} stopped to help push the tree out of the way.",
      "Together they climbed the rest of the hill, sharing the snack and telling jokes.",
      "At the very top, they found no treasure at all, only a wide, beautiful view of the whole land.",
      "\"Maybe the adventure was the treasure,\" said {M}.",
      "{N} grinned. It had been the best day ever, and now {N} had a friend to share the next one.",
    ], questions: [["What did the note say to do?", "@climb to the top of the hill|go to sleep|dig a hole"], ["What did {N} do when {M} was stuck?", "@stopped to help|walked on|went home"], ["What was at the top of the hill?", "@a beautiful view|a pile of gold|a big castle"]] },
    funny: { title: "{N} and the Very Bad Idea", pages: [
      "{N} was {h} who lived {place}, and {N} was famous for having big ideas.",
      "Most of the ideas were good. This one was not.",
      "\"I will use {t} to make the world's biggest sandwich,\" {N} announced.",
      "{M} raised an eyebrow. \"How does {t} help make a sandwich?\"",
      "\"You'll see,\" said {N}, stacking bread, cheese, pickles, and jam into a wobbling tower.",
      "The tower grew taller and taller until it swayed from side to side.",
      "{N} placed the {T} on the very top for decoration, and the whole thing toppled over with a SPLAT!",
      "Jam dripped from {N}'s ears, and a pickle was stuck on {M}'s nose.",
      "For a moment, nobody said anything. Then they both started laughing so hard they could not stop.",
      "\"Next time,\" giggled {M}, \"let's just make two small sandwiches.\"",
    ], questions: [["What did {N} want to make?", "@the biggest sandwich|a tall tower of books|a cake"], ["What happened to the tower?", "@it fell over|it flew away|it turned into a tree"], ["How did {N} and {M} feel at the end?", "@they laughed|they cried|they were angry"]] },
  };
  const KINDS = [{ key: "funny", label: "funny", emoji: "😄" }, { key: "adventure", label: "adventure", emoji: "🗺️" }, { key: "mystery", label: "mystery", emoji: "🔍" }];

  /* ---------- Helpers ---------- */
  function rnd() { return Math.random(); }
  function pick(list, r) { return list[Math.floor((r || rnd)() * list.length)]; }
  function shuffle(list, r) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((r || rnd)() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function an(w) { return (/^[aeiou]/.test(w) ? "an " : "a ") + w; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /* The stop (counting from 0) a reader works at, or null for Pre-K. Grades come back as "grade". */
  function unitOf(r) {
    const lvl = C.levels[r.level];
    if (!lvl || lvl.kind === "pre") return null;
    if (lvl.kind === "grade") return "grade";
    return lvl.unit;
  }
  function bandFor(u) { let b = null; BANDS.forEach(function (x) { if (u >= x.from) b = x; }); return b; }
  /* A story can be made from the stop where every letter has been taught. */
  M.can = function (r) { const u = unitOf(r); return u === "grade" || (u != null && !!bandFor(u)); };
  function okWord(w, u) { return E.allowed(u).has(w.toLowerCase()); }
  /* Words new at this stop come first, so a story stretches the reader a little. */
  function newest(list, u) {
    const fresh = new Set();
    const unit = C.units[u];
    if (unit) unit.words.concat(unit.extra).forEach(function (w) { fresh.add(E.plain(w).toLowerCase()); });
    return list.filter(function (x) { return fresh.has(x[0]); });
  }

  /* What the reader can choose from: six heroes, six places, three kinds of story. */
  M.options = function (r, rand) {
    const u = unitOf(r);
    if (u === "grade") {
      return { heroes: shuffle(BIG.heroes, rand).slice(0, 6).map(function (h) { return { key: h[2], label: h[0], emoji: h[1] }; }),
        places: BIG.places.map(function (p) { return { key: p[2], label: p[0], emoji: p[1], scene: p[3] }; }), kinds: KINDS.slice() };
    }
    const heroes = ANIMALS.filter(function (a) { return okWord(a[0], u); });
    const places = PLACES.filter(function (p) { return okWord(p[0], u); });
    const pickSix = function (list) {
      const first = shuffle(newest(list, u), rand).slice(0, 2);
      return first.concat(shuffle(list.filter(function (x) { return first.indexOf(x) < 0; }), rand)).slice(0, 6);
    };
    return { heroes: pickSix(heroes).map(function (a) { return { key: a[0], label: an(a[0]), emoji: a[1] }; }),
      places: pickSix(places).map(function (p) { return { key: p[0], label: p[1] + " the " + p[0], emoji: p[2], scene: sceneOf(p[0]) }; }), kinds: KINDS.slice() };
  };
  function sceneOf(w) {
    const S = { snow: "snow", sea: "ocean", beach: "beach", sand: "beach", lake: "forest", pond: "meadow", camp: "forest", cave: "forest", farm: "farm", barn: "farm", moon: "space", space: "space", planet: "space", zoo: "jungle", city: "city", town: "city", ship: "ocean", boat: "ocean", raft: "ocean", jet: "space", plane: "space", hill: "meadow", park: "meadow" };
    return S[w] || "meadow";
  }

  /* Fill a frame. Returns the story in the shape the reading activity uses. */
  function fill(text, v) {
    return text.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; });
  }
  function choicesFor(right, pool, rand) {
    const others = shuffle(pool.filter(function (x) { return x !== right; }), rand).slice(0, 2);
    const c = shuffle([right].concat(others), rand);
    return { c: c, a: c.indexOf(right) };
  }
  /* wish: { hero, place, kind } as keys from options(); any may be missing (Pip picks). */
  M.make = function (r, wish, rand) {
    wish = wish || {};
    rand = rand || rnd;
    const u = unitOf(r);
    if (u == null) return null;
    if (u === "grade") return makeBig(r, wish, rand);
    const band = bandFor(u);
    if (!band) return null;
    const kind = band.plots[wish.kind] ? wish.kind : pick(Object.keys(band.plots), rand);
    const plot = band.plots[kind];
    const animals = ANIMALS.filter(function (a) { return okWord(a[0], u); });
    const places = PLACES.filter(function (p) { return okWord(p[0], u) && plot.not.indexOf(p[0]) < 0; });
    const things = THINGS.filter(function (t) { return okWord(t[0], u) && plot.not.indexOf(t[0]) < 0; });
    const names = NAMES.filter(function (n) { return okWord(n, u); });
    const hero = animals.filter(function (a) { return a[0] === wish.hero; })[0] || pick(animals, rand);
    const place = places.filter(function (p) { return p[0] === wish.place; })[0] || pick(places, rand);
    const rest = shuffle(animals.filter(function (a) { return a !== hero; }), rand);
    const fr = rest[0], x = rest[1], y = rest[2];
    const fresh = newest(things, u).filter(function (t) { return t[0] !== place[0]; });
    const thing = fresh.length ? pick(fresh, rand) : pick(things.filter(function (t) { return t[0] !== place[0]; }), rand);
    const nm = shuffle(names, rand), N = nm[0], Mn = nm[1];
    const v = { N: N, M: Mn, H: hero[0], aH: an(hero[0]), F: fr[0], aF: an(fr[0]), X: x[0], aX: an(x[0]), Y: y[0], aY: an(y[0]), T: thing[0], aT: an(thing[0]), P: place[0], at: place[1] + " the " + place[0], to: "to the " + place[0] };
    const pics = { H: hero[1], F: fr[1], X: x[1], Y: y[1], T: thing[1], P: place[2] };
    const pages = plot.pages.map(function (pg) {
      return { t: fill(pg[0], v), e: pg[1].split("").map(function (k) { return pics[k] || ""; }).join("") };
    });
    const word = { H: hero[0], F: fr[0], X: x[0], Y: y[0], T: thing[0], P: place[0] };
    const poolOf = { H: animals.map(function (a) { return a[0]; }), F: animals.map(function (a) { return a[0]; }), X: animals.map(function (a) { return a[0]; }), Y: animals.map(function (a) { return a[0]; }), T: things.map(function (t) { return t[0]; }), P: places.map(function (p) { return p[0]; }) };
    const questions = plot.questions.map(function (q) {
      let ch;
      if (q[1].charAt(0) === "@") { const opts = q[1].slice(1).split("|"); ch = choicesFor(opts[0], opts, rand); }
      else if (word[q[1]]) {
        const right = q[1] === "P" ? "the " + word.P : "the " + word[q[1]];
        ch = choicesFor(right, poolOf[q[1]].map(function (w) { return "the " + w; }), rand);
      } else ch = choicesFor("a " + q[1], ["a " + q[1], "a kite", "a boat", "a hat"].filter(function (w, i, a) { return a.indexOf(w) === i; }), rand);
      return { q: fill(q[0], v), c: ch.c, a: ch.a, k: "detail" };
    });
    return { id: null, title: fill(plot.title, Object.assign({}, v, { T: cap(thing[0]) })), emoji: hero[1], scene: sceneOf(place[0]), pages: pages, questions: questions,
      focus: [], names: [N, Mn], points: [], bank: "maker", level: r.level, made: Date.now(), kind: kind };
  };
  function makeBig(r, wish, rand) {
    const kind = BIG_PLOTS[wish.kind] ? wish.kind : pick(Object.keys(BIG_PLOTS), rand), plot = BIG_PLOTS[kind];
    const hero = BIG.heroes.filter(function (h) { return h[2] === wish.hero; })[0] || pick(BIG.heroes, rand);
    const place = BIG.places.filter(function (p) { return p[2] === wish.place; })[0] || pick(BIG.places, rand);
    const thing = pick(BIG.things, rand), nm = shuffle(BIG.names, rand);
    const v = { N: nm[0], M: nm[1], h: hero[0], H: hero[2], place: place[0], P: place[2], t: thing[0], T: thing[2], Tc: cap(thing[2]) };
    const questions = plot.questions.map(function (q) {
      const opts = q[1].charAt(0) === "@" ? q[1].slice(1).split("|") : ["the " + thing[2], "the " + pick(BIG.things.filter(function (x) { return x !== thing; }), rand)[2], "a sandwich"];
      const ch = choicesFor(opts[0], opts, rand);
      return { q: fill(q[0], v), c: ch.c, a: ch.a, k: kind === "mystery" && /Why/.test(q[0]) ? "inference" : "detail" };
    });
    return { id: null, title: fill(plot.title, v), emoji: hero[1], scene: place[3], pages: plot.pages.map(function (t) { return { t: fill(t, v), e: hero[1] }; }), questions: questions,
      focus: [], names: [nm[0], nm[1]], points: [], bank: "maker", level: r.level, made: Date.now(), kind: kind };
  }
  /* For the tests: every frame in every band, with every word that can fill it at that band. */
  M._bands = BANDS; M._lists = { ANIMALS: ANIMALS, PLACES: PLACES, THINGS: THINGS, NAMES: NAMES };
})();
