/* Story Trail math: one ladder of skills from Pre-K to grade 8.
   Each skill has a short idea, a worked example, and problems made fresh each time, every one
   with its reason. Research behind the design: teach with worked examples and pictures first
   (objects, then drawings, then numbers alone), practice with feedback at once, move on only when
   a skill is solid, and keep bringing old skills back (IES practice guides on early math,
   fractions and struggling students; Dunlosky and others 2013 on practice testing and spacing). */
(function () {
  "use strict";
  const RR = window.RR, SUB = RR.subjects, ri = SUB.ri, one = SUB.one, shuffle = SUB.shuffle;
  const GRADES = ["Pre-K", "Kindergarten", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8"];
  const SK = [], BY = {};
  function skill(g, id, name, intro, gen, pic) { const s = { g: g, id: id, name: name, intro: intro, gen: gen, pic: pic || null, i: SK.length }; SK.push(s); BY[id] = s; }

  const NAMES = ["Mia", "Leo", "Zoe", "Sam", "Ava", "Ben", "Lily", "Max", "Ruth", "Eli"];
  const THINGS = [["apples", "🍎"], ["stars", "⭐"], ["fish", "🐟"], ["balls", "⚽"], ["cookies", "🍪"], ["flowers", "🌼"], ["cars", "🚗"], ["books", "📘"], ["ducks", "🦆"], ["hats", "🎩"]];
  const thing = (R) => one(R, THINGS);
  const count = (n) => Array.from({ length: n }, (_, i) => i + 1).join(", ");
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
  const lcm = (a, b) => a * b / gcd(a, b);
  const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + "/" + d; };
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const sup = (n) => (n < 0 ? "⁻" : "") + String(Math.abs(n)).split("").map((d) => SUP[+d]).join("");
  const cf = (k) => (k === 1 ? "x" : k === -1 ? "-x" : k + "x");
  const comma = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const dec = (x, p) => String(parseFloat(x.toFixed(p == null ? 4 : p)));
  const money = (c) => "$" + (c / 100).toFixed(2);
  /* Choices: the right one first, then wrong ones that are different from it and from each other. */
  function opts(right) {
    const out = [String(right)];
    for (let i = 1; i < arguments.length; i++) { const w = String(arguments[i]); if (out.indexOf(w) < 0) out.push(w); }
    let k = 1;
    while (out.length < 3 && k < 9) { const n = parseFloat(out[0]); const w = isFinite(n) && String(n) === out[0] ? String(n + k) : "None of these"; if (out.indexOf(w) < 0) out.push(w); k++; }
    return out.slice(0, 4);
  }
  function nums(R, ans, lo, hi) {
    const pool = [];
    for (let d = 1; d <= 5; d++) [ans - d, ans + d].forEach((v) => { if (v >= lo && v <= hi && pool.length < 4) pool.push(v); });
    return [ans].concat(shuffle(R, pool).slice(0, 2)).map(String);
  }
  function near(R, ans) {
    const c = [ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2].filter((v) => v >= 0 && v !== ans);
    const rev = +String(ans).split("").reverse().join("");
    if (ans > 11 && rev !== ans && String(rev).length === String(ans).length) c.unshift(rev);
    const u = c.filter((v, i) => c.indexOf(v) === i);
    return [ans].concat(shuffle(R, u.slice(0, 4)).slice(0, 2)).map(String);
  }
  const PL = ["Ones", "Tens", "Hundreds", "Thousands", "Ten thousands"];
  function addSteps(a, b) {
    const out = [];
    let c = 0, i = 0;
    while (a > 0 || b > 0) {
      const x = a % 10, y = b % 10, s = x + y + c;
      out.push(PL[i] + ": " + x + " + " + y + (c ? " + " + c : "") + " = " + s + (s >= 10 && (a >= 10 || b >= 10) ? ", write " + (s % 10) + " and carry 1" : ""));
      c = s >= 10 ? 1 : 0; a = Math.floor(a / 10); b = Math.floor(b / 10); i++;
    }
    return out.join(". ") + ".";
  }
  function subSteps(a, b) {
    const out = [];
    let br = 0, i = 0;
    while (a > 0) {
      let x = a % 10 - br; const y = b % 10;
      const trade = x < y;
      if (trade) x += 10;
      out.push(PL[i] + ": " + (trade ? "trade 1 from the next place, then " : "") + x + " − " + y + " = " + (x - y));
      br = trade ? 1 : 0; a = Math.floor(a / 10); b = Math.floor(b / 10); i++;
    }
    return out.join(". ") + ".";
  }
  const stack = (a, op, b) => ({ k: "text", lines: [String(a), op + " " + b, "————"] });

  /* ================= Pre-K ================= */
  skill(0, "p_count3", "Counting to 3", "We count things one at a time. Touch each one and say a number. The last number you say tells how many.", (R) => {
    const n = ri(R, 1, 3), t = thing(R);
    return { q: "How many " + t[0] + "?", vis: { k: "emoji", n: n, e: t[1] }, ans: n, range: [1, 3], why: "Count them: " + count(n) + ". There " + (n === 1 ? "is 1." : "are " + n + ".") };
  }, "🔢");
  skill(0, "p_count5", "Counting to 5", "Now we count a little higher: one, two, three, four, five. Touch each thing once as you count.", (R) => {
    const n = ri(R, 2, 5), t = thing(R);
    return { q: "How many " + t[0] + "?", vis: { k: "emoji", n: n, e: t[1] }, ans: n, range: [1, 5], why: "Count them: " + count(n) + ". There are " + n + "." };
  }, "🖐️");
  skill(0, "p_shape", "Shapes", "Shapes are all around us. A circle is round. A square has four sides the same. A triangle has three sides.", (R) => {
    const S = [["circle", ["🔴", "🔵", "🟢", "🟡"], "A circle is round, with no corners."], ["square", ["🟥", "🟦", "🟩", "🟨"], "A square has four sides the same and four corners."], ["triangle", ["🔺"], "A triangle has three sides and three corners."], ["star", ["⭐"], "A star has points all around."], ["heart", ["❤️", "💙", "💚"], "That is a heart."]];
    const p = shuffle(R, S).slice(0, 3), right = p[0];
    return { q: "Tap the " + right[0] + ".", c: p.map((x) => x[0]), e: p.map((x) => one(R, x[1])), kind: "pic", quietOpts: true, hideLabels: true, why: right[2] };
  }, "🔺");
  skill(0, "p_more", "More and fewer", "When two groups are not the same, one has more. More means a bigger number of things. Fewer means not as many.", (R) => {
    const a = ri(R, 1, 5); let b = ri(R, 1, 5); if (b === a) b = a === 5 ? 3 : a + 1;
    const t = thing(R), more = R() < 0.6, hi = Math.max(a, b), lo = Math.min(a, b);
    return { q: more ? "Which group has more?" : "Which group has fewer?", c: more ? [String(hi), String(lo)] : [String(lo), String(hi)], e: (more ? [hi, lo] : [lo, hi]).map((n) => t[1].repeat(n)), kind: "group", quietOpts: true, hideLabels: true, why: hi + " is more than " + lo + ". " + lo + " is fewer than " + hi + "." };
  }, "⚖️");
  skill(0, "p_count10", "Counting to 10", "We can count all the way to ten. Touch each thing one time and say the next number.", (R) => {
    const n = ri(R, 4, 10), t = thing(R);
    return { q: "How many " + t[0] + "?", vis: { k: "emoji", n: n, e: t[1] }, ans: n, range: [3, 10], why: "Count them: " + count(n) + ". There are " + n + "." };
  }, "🔟");
  skill(0, "p_numeral", "Knowing the numbers", "Each number has its own shape. This is how we write how many.", (R) => {
    const n = ri(R, 1, 10);
    return { q: "Tap the number " + SUB.words(n) + ".", say: "Tap the number " + SUB.words(n) + ".", c: nums(R, n, 1, 10), quietOpts: true, why: "This is " + n + ". We say " + SUB.words(n) + "." };
  }, "7️⃣");
  skill(0, "p_next", "What comes next", "Numbers go in order when we count. After one comes two. After two comes three.", (R) => {
    const n = ri(R, 2, 9);
    return { q: "What number comes next?", vis: { k: "big", text: (n - 1) + ", " + n + ", ?" }, say: "Count with me. " + SUB.words(n - 1) + ", " + SUB.words(n) + ". What comes next?", ans: n + 1, range: [1, 10], why: "After " + n + " comes " + (n + 1) + "." };
  }, "➡️");
  skill(0, "p_pattern", "Patterns", "A pattern is something that repeats, over and over. Red, blue, red, blue. What comes next? Red!", (R) => {
    const sets = [["🔴", "🔵"], ["🐶", "🐱"], ["🍎", "🍌"], ["⭐", "🌙"], ["🟩", "🟨"]], s = one(R, sets), kind = one(R, ["AB", "AAB", "ABB"]);
    const unit = kind === "AB" ? [0, 1] : kind === "AAB" ? [0, 0, 1] : [0, 1, 1], len = unit.length * 2 + ri(R, 0, unit.length - 1);
    const seq = Array.from({ length: len }, (_, i) => s[unit[i % unit.length]]), next = s[unit[len % unit.length]], other = s[1 - unit[len % unit.length]];
    return { q: "What comes next in the pattern?", vis: { k: "big", text: seq.join(" ") + "  ?" }, c: ["next", "other"], e: [next, other], kind: "pic", quietOpts: true, hideLabels: true, why: "The pattern repeats: " + unit.map((u) => s[u]).join(" ") + ", again and again. So " + next + " comes next." };
  }, "🔁");

  /* ================= Kindergarten ================= */
  skill(1, "k_count20", "Counting to 20", "Touch each dot to count it. A full frame has ten. One full ten and some more makes a teen number.", (R) => {
    const n = ri(R, 11, 20);
    return { q: "How many dots?", vis: { k: "tenframe", n: n, count: true }, ans: n, range: [10, 20], why: n === 20 ? "Two full tens make 20." : "One full ten and " + (n - 10) + " more makes " + n + "." };
  }, "🔢");
  skill(1, "k_order", "Before and after", "Numbers have neighbors. The number just after is one more. The number just before is one less.", (R) => {
    const n = ri(R, 2, 19), after = R() < 0.5;
    return { q: "What number comes just " + (after ? "after " : "before ") + n + "?", ans: after ? n + 1 : n - 1, range: [0, 20], why: after ? "One more than " + n + " is " + (n + 1) + "." : "One less than " + n + " is " + (n - 1) + "." };
  }, "↔️");
  skill(1, "k_compare", "Bigger and smaller numbers", "A number that comes later when we count is bigger. Ten is bigger than seven.", (R) => {
    const a = ri(R, 0, 12); let b = ri(R, 0, 12); if (b === a) b = a ? a - 1 : 1;
    const big = R() < 0.6, hi = Math.max(a, b), lo = Math.min(a, b);
    return { q: "Which number is " + (big ? "bigger" : "smaller") + "?", c: big ? [String(hi), String(lo)] : [String(lo), String(hi)], quietOpts: true, why: hi + " is more than " + lo + ". It comes later when we count." };
  }, "⚖️");
  skill(1, "k_add5", "Adding to 5", "Adding means putting groups together. Two and one more makes three. We write 2 + 1 = 3.", (R) => {
    const a = ri(R, 1, 4), b = ri(R, 1, 5 - a), t = thing(R);
    return { q: a + " + " + b + " = ?", say: SUB.words(a) + " plus " + SUB.words(b) + ". How many in all?", vis: { k: "emoji", groups: [a, b], e: [t[1]] }, ans: a + b, range: [1, 6], why: a + " and " + b + " more makes " + (a + b) + "." };
  }, "➕");
  skill(1, "k_sub5", "Taking away within 5", "Taking away means some go away. Four take away one leaves three. We write 4 − 1 = 3.", (R) => {
    const a = ri(R, 2, 5), b = ri(R, 1, a - 1), t = thing(R);
    return { q: a + " − " + b + " = ?", say: SUB.words(a) + " take away " + SUB.words(b) + ". How many are left?", vis: { k: "emoji", n: a, e: t[1], cross: b }, ans: a - b, range: [0, 5], why: "Start with " + a + ". Take away " + b + ". " + (a - b) + (a - b === 1 ? " is" : " are") + " left." };
  }, "➖");
  skill(1, "k_make10", "Making 10", "Ten is a friendly number. A ten frame shows how many more we need to fill it.", (R) => {
    const n = ri(R, 1, 9);
    return { q: "How many more to make 10?", vis: { k: "tenframe", n: n }, ans: 10 - n, range: [1, 9], why: n + " and " + (10 - n) + " make 10." };
  }, "🔟");
  skill(1, "k_add10", "Adding to 10", "To add, start with the bigger number and count on. For 6 + 3, say six, then count: seven, eight, nine.", (R) => {
    const a = ri(R, 2, 8), b = ri(R, 1, 10 - a);
    return { q: a + " + " + b + " = ?", say: SUB.words(a) + " plus " + SUB.words(b) + ". How many in all?", vis: { k: "tenframe", n: a, n2: b }, ans: a + b, range: [2, 11], why: a + " and " + b + " more makes " + (a + b) + "." };
  }, "➕");
  skill(1, "k_sub10", "Taking away within 10", "To take away, cross some out and count what is left.", (R) => {
    const a = ri(R, 5, 10), b = ri(R, 1, a - 1), t = thing(R);
    return { q: a + " − " + b + " = ?", say: SUB.words(a) + " take away " + SUB.words(b) + ". How many are left?", vis: { k: "emoji", n: a, e: t[1], cross: b }, ans: a - b, range: [0, 10], why: "Start with " + a + ". Take away " + b + ". " + (a - b) + (a - b === 1 ? " is" : " are") + " left." };
  }, "➖");
  skill(1, "k_teen", "Teen numbers", "A teen number is ten and some more. Fourteen is ten and four.", (R) => {
    const o = ri(R, 1, 9);
    return R() < 0.5 ? { q: "10 and " + o + " more is what number?", vis: { k: "tenframe", n: 10 + o }, ans: 10 + o, range: [10, 20], why: "Ten and " + o + " more makes " + (10 + o) + "." }
      : { q: (10 + o) + " is 10 and how many more?", vis: { k: "tenframe", n: 10 + o }, ans: o, range: [1, 9], why: (10 + o) + " is one ten and " + o + " more." };
  }, "🔢");
  skill(1, "k_sides", "Sides of shapes", "We can tell shapes apart by counting their sides. A triangle has 3 sides. A rectangle has 4.", (R) => {
    const s = one(R, [["triangle", 3], ["square", 4], ["rectangle", 4], ["pentagon", 5], ["hexagon", 6]]);
    return { q: "How many sides does this " + s[0] + " have?", vis: { k: "shape", name: s[0] }, ans: s[1], range: [3, 6], why: "Count the sides: " + count(s[1]) + ". A " + s[0] + " has " + s[1] + " sides." };
  }, "🔷");
  skill(1, "k_story", "Number stories", "A story can be a number problem. If more come, we add. If some go away, we take away.", (R) => {
    const t = thing(R), nm = one(R, NAMES), a = ri(R, 2, 6), add = R() < 0.5, b = add ? ri(R, 1, 10 - a) : ri(R, 1, a - 1);
    return add ? { q: nm + " has " + a + " " + t[0] + " and gets " + b + " more. How many now?", vis: { k: "emoji", groups: [a, b], e: [t[1]] }, ans: a + b, range: [1, 10], why: "More came, so we add: " + a + " + " + b + " = " + (a + b) + "." }
      : { q: nm + " has " + a + " " + t[0] + " and gives away " + b + ". How many are left?", vis: { k: "emoji", n: a, e: t[1], cross: b }, ans: a - b, range: [0, 10], why: "Some went away, so we take away: " + a + " − " + b + " = " + (a - b) + "." };
  }, "📖");

  /* Version 24: counting to 100, the number line, solid shapes and comparing sizes (K.CC, K.G, K.MD). */
  skill(1, "k_count100", "Counting to 100", "The numbers go in a pattern. After 9 comes the next ten: 19, then 20. 29, then 30. 39, then 40.", (R) => {
    if (R() < 0.4) { const t = ri(R, 1, 9) * 10; return { q: "Count by tens. What comes after " + t + "?", ans: t + 10, range: [10, 100], why: "Counting by tens, after " + t + " comes " + (t + 10) + "." }; }
    const n = R() < 0.5 ? ri(R, 2, 9) * 10 - 1 : ri(R, 20, 98);
    return { q: "What number comes after " + n + "?", ans: n + 1, range: [20, 100], why: "Count on one more: " + n + ", " + (n + 1) + "." };
  }, "💯");
  skill(1, "k_line", "The number line", "A number line shows numbers in order. Every jump is the same size. Numbers get bigger as you go to the right.", (R) => {
    const n = ri(R, 1, 9);
    if (R() < 0.6) return { q: "What number is the dot on?", vis: { k: "nline", lo: 0, hi: 10, step: 1, show: [0, 5, 10], mark: n }, ans: n, range: [0, 10], why: "Start at 0 and make " + n + (n === 1 ? " jump." : " jumps.") + " The dot is on " + n + "." };
    const a = ri(R, 1, 7), b = ri(R, 1, 3);
    return { q: "Start at " + a + " and jump " + b + " to the right. Where do you land?", vis: { k: "nline", lo: 0, hi: 10, step: 1, mark: a }, ans: a + b, range: [0, 10], why: "From " + a + ", " + b + (b === 1 ? " jump" : " jumps") + " to the right lands on " + (a + b) + "." };
  }, "📍");
  skill(1, "k_solid", "Solid shapes", "Some shapes are flat. Some are solid, and you can hold them. A ball is a sphere. A box is a cube. A can is a cylinder.", (R) => {
    const A = [["sphere", "Ball", "⚽", "round all over"], ["cube", "Box", "📦", "a box with flat sides"], ["cylinder", "Can", "🥫", "round with two flat ends"], ["cone", "Ice cream cone", "🍦", "round with one point"]];
    const a = one(R, A), w = shuffle(R, A.filter((x) => x !== a)).slice(0, 2);
    return { q: "Which one is a " + a[0] + " shape?", c: [a[1], w[0][1], w[1][1]], e: [a[2], w[0][2], w[1][2]], why: "A " + a[0] + " is " + a[3] + "." };
  }, "📦");
  skill(1, "k_measure", "Longer, taller, heavier", "We can compare things. Which is longer? Which is taller? Which is heavier? Heavier means it is harder to lift.", (R) => {
    const H = [["Elephant", "🐘"], ["Dog", "🐶"], ["Mouse", "🐭"], ["Ant", "🐜"]], T = [["Tree", "🌳"], ["Person", "🧍"], ["Flower", "🌷"], ["Ant", "🐜"]], set = R() < 0.5 ? H : T, i = ri(R, 0, 2), j = ri(R, i + 1, 3), big = R() < 0.6;
    const word = set === H ? (big ? "heavier" : "lighter") : big ? "taller" : "shorter", a = big ? set[i] : set[j], b = big ? set[j] : set[i];
    return { q: "Which one is " + word + "?", c: [a[0], b[0]], e: [a[1], b[1]], why: "The " + a[0].toLowerCase() + " is " + word + " than the " + b[0].toLowerCase() + "." };
  }, "⚖️");

  /* ================= Grade 1 ================= */
  skill(2, "g1_add20", "Adding to 20: make a ten", "When a sum is more than ten, make a ten first. For 8 + 5: 8 needs 2 to make 10. Take 2 from the 5, and 3 are left. 10 + 3 = 13.", (R) => {
    const a = ri(R, 6, 9), b = ri(R, 11 - a, 9), need = 10 - a;
    return { q: a + " + " + b + " = ?", vis: { k: "tenframe", n: a, n2: b }, ans: a + b, range: [10, 19], why: a + " needs " + need + " to make 10. Take " + need + " from " + b + ", and " + (b - need) + (b - need === 1 ? " is" : " are") + " left. 10 + " + (b - need) + " = " + (a + b) + "." };
  }, "➕");
  skill(2, "g1_sub20", "Subtracting within 20", "Subtraction undoes addition. For 14 − 9, think: 9 plus what makes 14? 9 + 5 = 14, so 14 − 9 = 5.", (R) => {
    const s = ri(R, 2, 9), d = ri(R, Math.max(2, 11 - s), 9), m = s + d;
    return { q: m + " − " + s + " = ?", ans: d, range: [1, 10], why: "Think addition: " + s + " + " + d + " = " + m + ", so " + m + " − " + s + " = " + d + "." };
  }, "➖");
  skill(2, "g1_missing", "The missing number", "An equals sign means both sides are the same amount. In □ + 4 = 9, the box is the number that makes it true.", (R) => {
    const a = ri(R, 2, 9), b = ri(R, 2, 9), first = R() < 0.5;
    return { q: (first ? "□ + " + b : a + " + □") + " = " + (a + b), say: (first ? "What number plus " + SUB.words(b) : SUB.words(a) + " plus what number") + " equals " + SUB.words(a + b) + "?", ans: first ? a : b, range: [1, 10], why: a + " + " + b + " = " + (a + b) + ", so the missing number is " + (first ? a : b) + "." };
  }, "❓");
  skill(2, "g1_tens", "Tens and ones", "A two-digit number is made of tens and ones. In 47, the 4 means 4 tens and the 7 means 7 ones.", (R) => {
    const t = ri(R, 1, 9), o = ri(R, 0, 9), k = ri(R, 0, 2);
    if (k === 0) return { q: "What number do the blocks show?", vis: { k: "blocks", t: t, o: o }, ans: t * 10 + o, why: t + " tens is " + (t * 10) + ". " + (o ? t * 10 + " and " + o + " ones is " + (t * 10 + o) + "." : "There are no ones.") };
    if (k === 1) return { q: "How many tens are in " + (t * 10 + o) + "?", ans: t, range: [1, 9], why: "The first digit of " + (t * 10 + o) + " is " + t + ". That is " + t + " tens, which is " + (t * 10) + "." };
    return { q: t + " tens and " + o + " ones is what number?", ans: t * 10 + o, why: t + " tens is " + (t * 10) + ", and " + o + " more is " + (t * 10 + o) + "." };
  }, "🧱");
  skill(2, "g1_compare", "Comparing two-digit numbers", "To compare numbers, look at the tens first. More tens means a bigger number. If the tens are the same, look at the ones.", (R) => {
    const a = ri(R, 10, 99); let b = ri(R, 10, 99); if (b === a) b = a === 99 ? 98 : a + 1;
    const hi = Math.max(a, b), lo = Math.min(a, b), sameTens = Math.floor(a / 10) === Math.floor(b / 10);
    return { q: "Which number is greater?", c: [String(hi), String(lo)], why: sameTens ? "The tens are the same, so look at the ones: " + (hi % 10) + " ones is more than " + (lo % 10) + " ones." : hi + " has " + Math.floor(hi / 10) + " tens. " + lo + " has only " + Math.floor(lo / 10) + " tens." };
  }, "⚖️");
  skill(2, "g1_add2", "Adding tens and ones", "Add ones to ones and tens to tens. 34 + 5: the ones are 4 + 5 = 9, so 39. 42 + 30: the tens are 4 + 3 = 7 tens, so 72.", (R) => {
    if (R() < 0.5) { const t = ri(R, 1, 8), o = ri(R, 1, 7), b = ri(R, 1, 9 - o), a = t * 10 + o; return { q: a + " + " + b + " = ?", ans: a + b, why: "Add the ones: " + o + " + " + b + " = " + (o + b) + ". The tens stay " + t + ". The answer is " + (a + b) + "." }; }
    const t = ri(R, 1, 7), o = ri(R, 0, 9), k = ri(R, 1, 9 - t), a = t * 10 + o;
    return { q: a + " + " + (k * 10) + " = ?", ans: a + k * 10, why: "Add the tens: " + t + " tens + " + k + " tens = " + (t + k) + " tens. The ones stay " + o + ". The answer is " + (a + k * 10) + "." };
  }, "➕");
  skill(2, "g1_time", "Telling time: hour and half hour", "The short hand shows the hour. When the long hand points straight up to 12, it is something o'clock. When it points down to 6, it is half past.", (R) => {
    const h = ri(R, 1, 12), half = R() < 0.5, t = (x, m) => x + ":" + (m ? "30" : "00"), other = h === 12 ? 1 : h + 1;
    return { q: "What time does the clock show?", vis: { k: "clock", h: h, m: half ? 30 : 0 }, c: opts(t(h, half), t(h, !half), t(other, half)), why: half ? "The long hand points to 6, so it is half past. The short hand is just past " + h + ". It is " + h + ":30." : "The long hand points to 12 and the short hand points to " + h + ". It is " + h + " o'clock." };
  }, "🕒");
  skill(2, "g1_coins", "Coins", "A penny is 1 cent. A nickel is 5 cents. A dime is 10 cents. A quarter is 25 cents.", (R) => {
    const C = [["penny", 1, "pennies"], ["nickel", 5, "nickels"], ["dime", 10, "dimes"], ["quarter", 25, "quarters"]], c = one(R, C);
    if (R() < 0.45) return { q: "How many cents is one " + c[0] + " worth?", vis: { k: "coins", list: [c[0][0].toUpperCase()] }, ans: c[1], unit: "¢", c: opts(c[1] + "¢", ...C.filter((x) => x !== c).map((x) => x[1] + "¢")), why: "A " + c[0] + " is worth " + c[1] + " cent" + (c[1] === 1 ? "" : "s") + "." };
    const d = one(R, C.slice(0, 3)), n = ri(R, 2, d[1] === 1 ? 9 : 6);
    return { q: n + " " + d[2] + " are worth how many cents?", vis: { k: "coins", list: Array(n).fill(d[0][0].toUpperCase()) }, ans: n * d[1], unit: "¢", why: "Count by " + d[1] + (d[1] === 1 ? "" : "s") + ": " + Array.from({ length: n }, (_, i) => (i + 1) * d[1]).join(", ") + ". That is " + (n * d[1]) + " cents." };
  }, "💰");
  skill(2, "g1_parts", "Halves and fourths", "When a shape is cut into 2 equal parts, each part is a half. Cut into 4 equal parts, each part is a fourth, also called a quarter.", (R) => {
    const d = one(R, [2, 4]), nm = d === 2 ? "halves" : "fourths";
    return { q: "This bar is cut into equal parts. What are the parts called?", vis: { k: "bar", bars: [[1, d]] }, c: opts(nm, d === 2 ? "fourths" : "halves", "thirds"), why: "There are " + d + " equal parts, so they are " + nm + "." };
  }, "🍕");
  skill(2, "g1_graph", "Reading a picture graph", "A graph shows how many at a glance. Count the pictures in a row to find how many.", (R) => {
    const sets = [["Dogs", "Cats", "Fish", "🐾"], ["Apples", "Pears", "Plums", "🍎"], ["Red", "Blue", "Green", "🖍️"]], s = one(R, sets), v = shuffle(R, [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3), k = ri(R, 0, 2);
    const vis = { k: "graph", labels: s.slice(0, 3), vals: v, pic: s[3] };
    if (k === 0) { const i = ri(R, 0, 2); return { q: "How many votes for " + s[i] + "?", vis: vis, ans: v[i], range: [1, 9], why: "Count the pictures in the " + s[i] + " row: " + v[i] + "." }; }
    if (k === 1) { const hi = v.indexOf(Math.max(...v)); return { q: "Which got the most votes?", vis: vis, c: [s[hi]].concat(s.slice(0, 3).filter((_, i) => i !== hi)), why: s[hi] + " has the longest row: " + v[hi] + "." }; }
    const a = v[0] > v[1] ? 0 : 1, b = 1 - a;
    return { q: "How many more votes for " + s[a] + " than for " + s[b] + "?", vis: vis, ans: v[a] - v[b], range: [1, 8], why: s[a] + " has " + v[a] + " and " + s[b] + " has " + v[b] + ". " + v[a] + " − " + v[b] + " = " + (v[a] - v[b]) + "." };
  }, "📊");
  skill(2, "g1_story", "Story problems to 20", "Read the story twice. Ask: are the groups joining, or is some going away? Then write the number sentence.", (R) => {
    const t = thing(R), nm = one(R, NAMES), n2 = one(R, NAMES.filter((x) => x !== nm)), k = ri(R, 0, 2), a = ri(R, 5, 12), b = ri(R, 3, 8);
    if (k === 0) return { q: nm + " has " + a + " " + t[0] + ". " + n2 + " has " + b + ". How many do they have together?", ans: a + b, why: "Together means add: " + a + " + " + b + " = " + (a + b) + "." };
    if (k === 1) return { q: nm + " had " + (a + b) + " " + t[0] + " and gave " + b + " to " + n2 + ". How many are left?", ans: a, why: "Some went away, so subtract: " + (a + b) + " − " + b + " = " + a + "." };
    return { q: nm + " has " + (a + b) + " " + t[0] + ". " + n2 + " has " + a + ". How many more does " + nm + " have?", ans: b, why: "To compare, subtract: " + (a + b) + " − " + a + " = " + b + "." };
  }, "📖");

  skill(2, "g1_line", "Adding and subtracting on a number line", "Adding jumps to the right. Taking away jumps to the left. The number of jumps is how far you go.", (R) => {
    const add = R() < 0.5, a = add ? ri(R, 3, 14) : ri(R, 7, 19), b = ri(R, 2, 5), ans = add ? a + b : a - b;
    return { q: "Start at " + a + ". Jump " + b + " to the " + (add ? "right" : "left") + ". Where do you land?", vis: { k: "nline", lo: 0, hi: 20, step: 1, show: [0, 5, 10, 15, 20], mark: a }, ans: ans, range: [0, 20], why: a + (add ? " + " : " − ") + b + " = " + ans + "." };
  }, "📍");
  skill(2, "g1_length", "Measuring with equal units", "To measure, line up things that are all the same size, end to end, with no gaps. Then count them.", (R) => {
    const n = ri(R, 3, 9), u = one(R, [["paper clips", "📎"], ["blocks", "🟦"], ["crayons", "🖍️"]]);
    if (R() < 0.5) return { q: "A book is as long as this row of " + u[0] + ". How many " + u[0] + " long is it?", vis: { k: "emoji", n: n, e: u[1] }, ans: n, range: [2, 10], why: "Count the " + u[0] + ": the book is " + n + " " + u[0] + " long." };
    const b = ri(R, 1, n - 1);
    return { q: "A stick is " + n + " " + u[0] + " long. A leaf is " + b + " " + u[0] + " long. How much longer is the stick?", ans: n - b, range: [0, 9], why: "Compare by subtracting: " + n + " − " + b + " = " + (n - b) + "." };
  }, "📎");
  skill(2, "g1_count120", "Numbers to 120", "After 99 comes 100. Then the counting starts again: 101, 102, 103. After 109 comes 110.", (R) => {
    const n = R() < 0.4 ? one(R, [99, 100, 109, 110, 119]) : ri(R, 88, 119), up = R() < 0.6;
    return up ? { q: "What number comes after " + n + "?", ans: n + 1, why: "One more than " + n + " is " + (n + 1) + "." } : { q: "What number comes before " + n + "?", ans: n - 1, why: "One less than " + n + " is " + (n - 1) + "." };
  }, "💯");

  /* ================= Grade 2 ================= */
  skill(3, "g2_add100", "Adding with regrouping", "Add the ones first. If there are ten or more ones, trade ten ones for one ten and carry it to the tens.", (R) => {
    const x = ri(R, 2, 9), y = ri(R, 11 - x, 9), p = ri(R, 1, 6), q = ri(R, 1, 8 - p), a = p * 10 + x, b = q * 10 + y;
    return { q: a + " + " + b + " = ?", vis: stack(a, "+", b), ans: a + b, why: addSteps(a, b) + " The answer is " + (a + b) + "." };
  }, "➕");
  skill(3, "g2_sub100", "Subtracting with regrouping", "Subtract the ones first. If there are not enough ones, trade one ten for ten ones.", (R) => {
    const y = ri(R, 3, 9), x = ri(R, 0, y - 1), q = ri(R, 1, 6), p = ri(R, q + 1, 9), a = p * 10 + x, b = q * 10 + y;
    return { q: a + " − " + b + " = ?", vis: stack(a, "−", b), ans: a - b, why: subSteps(a, b) + " The answer is " + (a - b) + "." };
  }, "➖");
  skill(3, "g2_skip", "Skip counting", "Skip counting means adding the same number each time. Counting by 5s: 5, 10, 15, 20.", (R) => {
    const s = one(R, [2, 5, 10, 100]), st = s * ri(R, 1, 6);
    return { q: "What comes next? " + [0, 1, 2, 3].map((i) => st + i * s).join(", ") + ", ?", ans: st + 4 * s, why: "Each number is " + s + " more. " + (st + 3 * s) + " + " + s + " = " + (st + 4 * s) + "." };
  }, "🦘");
  skill(3, "g2_place", "Hundreds, tens and ones", "A three-digit number has hundreds, tens and ones. 472 is 4 hundreds, 7 tens and 2 ones: 400 + 70 + 2.", (R) => {
    const h = ri(R, 1, 9), t = ri(R, 1, 9), o = ri(R, 1, 9), n = h * 100 + t * 10 + o, k = ri(R, 0, 2);
    if (k === 0) return { q: (h * 100) + " + " + (t * 10) + " + " + o + " = ?", ans: n, why: h + " hundreds, " + t + " tens and " + o + " ones is " + n + "." };
    const pick = ri(R, 0, 2), dg = [h, t, o][pick], val = [h * 100, t * 10, o][pick], nm = ["hundreds", "tens", "ones"][pick];
    if (k === 1) return { q: "In " + n + ", what is the value of the digit in the " + nm + " place?", ans: val, why: "The " + nm + " digit is " + dg + ". " + dg + " " + nm + " is " + val + "." };
    return { q: "What number is " + h + " hundreds, " + t + " tens and " + o + " ones?", vis: { k: "blocks", h: h, t: t, o: o }, ans: n, why: (h * 100) + " + " + (t * 10) + " + " + o + " = " + n + "." };
  }, "🧱");
  skill(3, "g2_evenodd", "Even and odd", "An even number can be split into two equal groups. An odd number has one left over. Even numbers end in 0, 2, 4, 6 or 8.", (R) => {
    const n = ri(R, 3, 60), even = n % 2 === 0;
    return { q: "Is " + n + " even or odd?", c: even ? ["even", "odd"] : ["odd", "even"], why: n + " ends in " + (n % 10) + ". " + (even ? "Numbers ending in 0, 2, 4, 6 or 8 are even: they split into two equal groups." : "Numbers ending in 1, 3, 5, 7 or 9 are odd: one is always left over.") };
  }, "👫");
  skill(3, "g2_money", "Counting coins", "To count coins, start with the coin worth the most and count on. A quarter is 25, a dime is 10, a nickel is 5, a penny is 1.", (R) => {
    const V = { Q: 25, D: 10, N: 5, P: 1 }, n = { Q: ri(R, 0, 2), D: ri(R, 0, 3), N: ri(R, 0, 2), P: ri(R, 0, 3) };
    if (n.Q + n.D + n.N + n.P < 2) { n.D += 1; n.N += 1; }
    const list = [].concat(...["Q", "D", "N", "P"].map((k) => Array(n[k]).fill(k)));
    let run = 0; const steps = list.map((k) => (run += V[k]));
    return { q: "How many cents are here?", vis: { k: "coins", list: list }, ans: run, unit: "¢", why: "Start with the biggest coins and count on: " + steps.join(", ") + ". That is " + run + " cents." };
  }, "💰");
  skill(3, "g2_time5", "Telling time to five minutes", "The long hand counts minutes. Each big number is 5 more minutes: 5, 10, 15, 20. The short hand shows the hour.", (R) => {
    const h = ri(R, 1, 12), m = 5 * ri(R, 1, 11), f = (x, mm) => x + ":" + (mm < 10 ? "0" : "") + mm, h2 = h === 12 ? 1 : h + 1, big = m / 5;
    return { q: "What time does the clock show?", vis: { k: "clock", h: h, m: m }, c: opts(f(h, m), f(h2, m), f(h, m === 55 ? 50 : m + 5), f(big, h * 5 % 60)), why: "The long hand points to " + big + ". Count by 5s: that is " + m + " minutes. The short hand is past " + h + ". It is " + f(h, m) + "." };
  }, "🕒");
  skill(3, "g2_arrays", "Rows and columns", "An array has rows with the same number in each. To find the total, add the rows: 3 rows of 4 is 4 + 4 + 4.", (R) => {
    const r = ri(R, 2, 5), c = ri(R, 2, 5);
    return { q: "How many dots in " + r + " rows of " + c + "?", vis: { k: "array", r: r, c: c }, ans: r * c, why: Array(r).fill(c).join(" + ") + " = " + (r * c) + "." };
  }, "🔳");
  skill(3, "g2_bar", "Reading a bar graph", "On a bar graph, the top of each bar lines up with a number. Taller bars mean more.", (R) => {
    const s = one(R, [["Mon", "Tue", "Wed", "Thu"], ["Soccer", "Swim", "Art", "Music"], ["Oak", "Pine", "Elm", "Ash"]]), v = s.map(() => ri(R, 1, 10)), k = ri(R, 0, 2), vis = { k: "graph", labels: s, vals: v, step: 1 };
    if (v[0] === v[1]) v[1] = v[1] === 10 ? 9 : v[1] + 1;
    if (k === 0) { const i = ri(R, 0, 3); return { q: "What is the value for " + s[i] + "?", vis: vis, ans: v[i], why: "The top of the " + s[i] + " bar lines up with " + v[i] + "." }; }
    if (k === 1) return { q: "How many in all for " + s[0] + " and " + s[1] + "?", vis: vis, ans: v[0] + v[1], why: v[0] + " + " + v[1] + " = " + (v[0] + v[1]) + "." };
    const a = v[0] > v[1] ? 0 : 1, b = 1 - a;
    return { q: "How many more for " + s[a] + " than for " + s[b] + "?", vis: vis, ans: v[a] - v[b], why: v[a] + " − " + v[b] + " = " + (v[a] - v[b]) + "." };
  }, "📊");
  skill(3, "g2_measure", "Measuring length", "A ruler measures how long something is. Line up one end at zero and read the number at the other end.", (R) => {
    const len = ri(R, 2, 11);
    if (R() < 0.6) return { q: "How many inches long is the bar?", vis: { k: "ruler", len: len, max: 12 }, ans: len, why: "The bar starts at 0 and ends at " + len + ". It is " + len + " inches long." };
    const b = ri(R, 1, len - 1);
    return { q: "A ribbon is " + len + " inches long. A string is " + b + " inches long. How much longer is the ribbon?", ans: len - b, why: "Subtract to compare: " + len + " − " + b + " = " + (len - b) + " inches." };
  }, "📏");
  skill(3, "g2_thirds", "Halves, thirds and fourths", "Equal parts have names. Two equal parts are halves, three are thirds, four are fourths. One part of three is one third.", (R) => {
    const d = one(R, [2, 3, 4]), n = d === 2 ? 1 : d === 3 ? ri(R, 1, 2) : one(R, [1, 3]), right = SUB.fracWords(n, d);
    const wrong = shuffle(R, ["one half", "one third", "two thirds", "one fourth", "three fourths"].filter((x) => x !== right)).slice(0, 3);
    return { q: "What part of the bar is shaded?", vis: { k: "bar", bars: [[n, d]] }, c: [right].concat(wrong), why: "The bar has " + d + " equal parts and " + n + (n === 1 ? " is" : " are") + " shaded. That is " + right + "." };
  }, "🍕");
  skill(3, "g2_story", "Story problems to 100", "Find what the story asks. Joining or comparing tells you to add or subtract. Check: does the answer make sense?", (R) => {
    const nm = one(R, NAMES), a = ri(R, 21, 58), b = ri(R, 12, 39), k = ri(R, 0, 2);
    if (k === 0) return { q: "A class read " + a + " books in March and " + b + " in April. How many books in all?", ans: a + b, why: "In all means add: " + a + " + " + b + " = " + (a + b) + "." };
    if (k === 1) return { q: nm + " had " + (a + b) + " stickers and used " + b + ". How many are left?", ans: a, why: "Used means subtract: " + (a + b) + " − " + b + " = " + a + "." };
    return { q: "A red rope is " + (a + b) + " feet long. A blue rope is " + a + " feet long. How much longer is the red rope?", ans: b, why: "Compare by subtracting: " + (a + b) + " − " + a + " = " + b + " feet." };
  }, "📖");

  skill(3, "g2_line", "The number line to 100", "On this line the marks count by tens. A number in the middle of two marks is five more than the first.", (R) => {
    const t = ri(R, 0, 9) * 10, half = R() < 0.5, n = half ? t + 5 : t + 10;
    return { q: "What number is the dot on?", vis: { k: "nline", lo: 0, hi: 100, step: 10, mark: n }, ans: n, why: half ? "The dot is halfway between " + t + " and " + (t + 10) + ". That is " + n + "." : "The dot is on the mark for " + n + "." };
  }, "📍");
  skill(3, "g2_shapes", "Naming shapes", "We name flat shapes by their sides: 3 is a triangle, 4 is a quadrilateral, 5 is a pentagon, 6 is a hexagon.", (R) => {
    const A = [[3, "triangle"], [4, "quadrilateral"], [5, "pentagon"], [6, "hexagon"]], a = one(R, A), w = shuffle(R, A.filter((x) => x !== a)).slice(0, 2);
    return R() < 0.5 ? { q: "What do we call a flat shape with " + a[0] + " straight sides?", c: [a[1], w[0][1], w[1][1]], why: "A shape with " + a[0] + " sides is a " + a[1] + "." } : { q: "How many corners does a " + a[1] + " have?", ans: a[0], why: "It has " + a[0] + " sides and " + a[0] + " corners." };
  }, "🔷");

  /* ================= Grade 3 ================= */
  skill(4, "g3_groups", "Equal groups", "Multiplying is a fast way to add equal groups. 3 groups of 4 is 4 + 4 + 4 = 12. We write 3 × 4 = 12.", (R) => {
    const g = ri(R, 2, 5), n = ri(R, 2, 5), t = thing(R);
    return { q: g + " groups of " + n + " " + t[0] + ". How many in all?", vis: { k: "emoji", groups: Array(g).fill(n), e: [t[1]], tap: false }, ans: g * n, why: Array(g).fill(n).join(" + ") + " = " + (g * n) + ", so " + g + " × " + n + " = " + (g * n) + "." };
  }, "✖️");
  skill(4, "g3_mult_a", "Times tables: 0 to 5", "Know these by heart. ×2 is doubling. ×5 ends in 0 or 5. ×10 puts a zero on the end. Anything × 0 is 0, and anything × 1 stays the same.", (R) => {
    const a = one(R, [0, 1, 2, 2, 3, 3, 4, 4, 5, 5, 10]), b = ri(R, 2, 10), flip = R() < 0.5;
    return { q: (flip ? b + " × " + a : a + " × " + b) + " = ?", vis: a >= 2 && a <= 5 ? { k: "array", r: a, c: b } : null, ans: a * b, why: a === 0 ? "Zero groups of anything is 0." : a === 1 ? "One group of " + b + " is " + b + "." : a === 10 ? "Ten times a number puts a 0 on the end: " + (a * b) + "." : a + " groups of " + b + ": " + Array(a).fill(b).join(" + ") + " = " + (a * b) + "." };
  }, "✖️");
  skill(4, "g3_mult_b", "Times tables: 6 to 9", "For the harder facts, break one number apart. 7 × 8 is 5 × 8 plus 2 × 8: 40 + 16 = 56.", (R) => {
    const a = ri(R, 6, 9), b = ri(R, 3, 9);
    return { q: a + " × " + b + " = ?", ans: a * b, why: "Break " + a + " into 5 and " + (a - 5) + ": 5 × " + b + " = " + (5 * b) + " and " + (a - 5) + " × " + b + " = " + ((a - 5) * b) + ". " + (5 * b) + " + " + ((a - 5) * b) + " = " + (a * b) + "." };
  }, "✖️");
  skill(4, "g3_div", "Division", "Division splits a number into equal groups. It undoes multiplication. For 56 ÷ 7, think: 7 times what is 56?", (R) => {
    const d = ri(R, 2, 9), q = ri(R, 2, 10);
    return { q: (d * q) + " ÷ " + d + " = ?", ans: q, why: "Think: " + d + " × ? = " + (d * q) + ". " + d + " × " + q + " = " + (d * q) + ", so " + (d * q) + " ÷ " + d + " = " + q + "." };
  }, "➗");
  skill(4, "g3_story_md", "Multiply or divide? Story problems", "Equal groups joined together means multiply. One total shared into equal groups means divide.", (R) => {
    const nm = one(R, NAMES), a = ri(R, 3, 9), b = ri(R, 2, 8), k = ri(R, 0, 2);
    if (k === 0) return { q: "There are " + a + " bags with " + b + " apples in each. How many apples in all?", ans: a * b, why: a + " equal groups of " + b + ": " + a + " × " + b + " = " + (a * b) + "." };
    if (k === 1) return { q: nm + " shares " + (a * b) + " crackers equally among " + a + " friends. How many does each friend get?", ans: b, why: "Sharing equally means divide: " + (a * b) + " ÷ " + a + " = " + b + "." };
    return { q: (a * b) + " chairs are set in rows of " + b + ". How many rows?", ans: a, why: "How many groups of " + b + " fit in " + (a * b) + "? " + (a * b) + " ÷ " + b + " = " + a + "." };
  }, "📖");
  skill(4, "g3_add1000", "Adding and subtracting to 1,000", "Line up the places. Work from the ones to the left, carrying or trading whenever you need to.", (R) => {
    if (R() < 0.5) { const a = ri(R, 125, 589), b = ri(R, 114, 399); return { q: a + " + " + b + " = ?", vis: stack(a, "+", b), ans: a + b, why: addSteps(a, b) + " The answer is " + (a + b) + "." }; }
    const b = ri(R, 114, 478), a = b + ri(R, 105, 499);
    return { q: a + " − " + b + " = ?", vis: stack(a, "−", b), ans: a - b, why: subSteps(a, b) + " The answer is " + (a - b) + "." };
  }, "🧮");
  skill(4, "g3_round", "Rounding", "Rounding finds the closest ten or hundred. Look at the digit to the right: 5 or more rounds up, 4 or less rounds down.", (R) => {
    const to = one(R, [10, 100]), n = to === 10 ? ri(R, 12, 989) : ri(R, 112, 949), lo = Math.floor(n / to) * to, d = to === 10 ? n % 10 : Math.floor(n / 10) % 10, ans = Math.round(n / to) * to;
    if (n % to === 0) return { q: "Round " + (n + 3) + " to the nearest " + to + ".", ans: Math.round((n + 3) / to) * to, why: (n + 3) + " is between " + n + " and " + (n + to) + ". It is closer to " + Math.round((n + 3) / to) * to + "." };
    return { q: "Round " + n + " to the nearest " + to + ".", ans: ans, why: n + " is between " + lo + " and " + (lo + to) + ". The " + (to === 10 ? "ones" : "tens") + " digit is " + d + ", which is " + (d >= 5 ? "5 or more, so round up" : "4 or less, so round down") + " to " + ans + "." };
  }, "🎯");
  skill(4, "g3_frac_name", "Naming fractions", "A fraction names equal parts of a whole. The bottom number tells how many equal parts. The top number tells how many we are talking about.", (R) => {
    const d = one(R, [2, 3, 4, 6, 8]), n = ri(R, 1, d - 1);
    return { q: "What fraction of the bar is shaded?", vis: { k: "bar", bars: [[n, d]] }, c: opts(n + "/" + d, (d - n) + "/" + d, n + "/" + (d + 1), d + "/" + n), why: "The bar has " + d + " equal parts, and " + n + (n === 1 ? " is" : " are") + " shaded: " + n + "/" + d + "." };
  }, "🍕");
  skill(4, "g3_frac_line", "Fractions on a number line", "Fractions are numbers, so they live on the number line. Cut the space from 0 to 1 into equal parts and count the jumps.", (R) => {
    const d = one(R, [2, 3, 4, 6, 8]), n = ri(R, 1, d - 1);
    return { q: "What fraction is at the dot?", vis: { k: "line", den: d, mark: n }, c: opts(n + "/" + d, (n + 1) + "/" + d, n + "/" + (d - 1 > n ? d - 1 : d + 1), d + "/" + n), why: "The line from 0 to 1 is cut into " + d + " equal parts. The dot is " + n + " jump" + (n === 1 ? "" : "s") + " from 0: " + n + "/" + d + "." };
  }, "📏");
  skill(4, "g3_frac_cmp", "Comparing fractions", "Same bottom number: the bigger top number is more. Same top number: the smaller bottom number is more, because the pieces are bigger.", (R) => {
    if (R() < 0.5) { const d = one(R, [3, 4, 6, 8]), a = ri(R, 1, d - 2), b = ri(R, a + 1, d - 1); return { q: "Which fraction is greater?", vis: { k: "bar", bars: [[a, d], [b, d]] }, c: [b + "/" + d, a + "/" + d], why: "The pieces are the same size (" + SUB.fracWords(2, d).split(" ")[1] + "). " + b + " pieces is more than " + a + " pieces." }; }
    const n = ri(R, 1, 3), p = shuffle(R, [3, 4, 6, 8].filter((x) => x > n)).slice(0, 2).sort((x, y) => x - y);
    return { q: "Which fraction is greater?", vis: { k: "bar", bars: [[n, p[0]], [n, p[1]]] }, c: [n + "/" + p[0], n + "/" + p[1]], why: "Both have " + n + " piece" + (n === 1 ? "" : "s") + ", but cutting into " + p[0] + " makes bigger pieces than cutting into " + p[1] + "." };
  }, "⚖️");
  skill(4, "g3_frac_eq", "Equal fractions", "Different fractions can name the same amount. One half is the same as two fourths: the pieces are smaller, but there are more of them.", (R) => {
    const E = [[1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 4, 8], [1, 3, 2, 6], [2, 3, 4, 6], [1, 4, 2, 8], [3, 4, 6, 8]], e = one(R, E);
    return { q: "Which fraction is equal to " + e[0] + "/" + e[1] + "?", vis: { k: "bar", bars: [[e[0], e[1]], [e[2], e[3]]] }, c: opts(e[2] + "/" + e[3], (e[2] - 1 || e[2] + 1) + "/" + e[3], e[0] + "/" + e[3], (e[2] + 1) + "/" + e[3]), why: "Cut each piece of " + e[0] + "/" + e[1] + " into " + (e[3] / e[1]) + ": now there are " + e[2] + " shaded pieces out of " + e[3] + ". The same amount is shaded." };
  }, "↔️");
  skill(4, "g3_area", "Area", "Area is how much space a flat shape covers. Count the unit squares, or multiply the rows by the squares in each row.", (R) => {
    const w = ri(R, 2, 8), h = ri(R, 2, 6);
    return { q: "What is the area of the rectangle, in square units?", vis: { k: "grid", w: w, h: h }, ans: w * h, why: h + " rows of " + w + " squares: " + h + " × " + w + " = " + (w * h) + " square units." };
  }, "⬛");
  skill(4, "g3_perim", "Perimeter", "Perimeter is the distance all the way around a shape. Add the lengths of all the sides.", (R) => {
    const w = ri(R, 3, 12), h = ri(R, 2, 9);
    return { q: "What is the perimeter of this rectangle?", vis: { k: "rect", w: w, h: h }, ans: 2 * (w + h), why: "Add all four sides: " + w + " + " + h + " + " + w + " + " + h + " = " + (2 * (w + h)) + "." };
  }, "🔲");
  skill(4, "g3_time", "Time and how long things take", "An hour has 60 minutes. To find how long something takes, count on from the start time to the end time.", (R) => {
    const h = ri(R, 1, 11), m1 = 5 * ri(R, 0, 6), dur = 5 * ri(R, 2, 5), f = (x, mm) => x + ":" + (mm < 10 ? "0" : "") + mm, th = one(R, ["A game", "A lesson", "A show", "Practice"]);
    if (R() < 0.5) return { q: th + " starts at " + f(h, m1) + " and ends at " + f(h, m1 + dur) + ". How many minutes long is it?", ans: dur, unit: "minutes", why: "From " + f(h, m1) + " to " + f(h, m1 + dur) + ": " + (m1 + dur) + " − " + m1 + " = " + dur + " minutes." };
    return { q: th + " starts at " + f(h, m1) + " and lasts " + dur + " minutes. When does it end?", c: opts(f(h, m1 + dur), f(h + 1, m1), f(h, m1 + dur - 5), f(h, Math.abs(m1 - dur))), why: m1 + " minutes + " + dur + " minutes = " + (m1 + dur) + " minutes past " + h + ". It ends at " + f(h, m1 + dur) + "." };
  }, "⏱️");
  skill(4, "g3_graph", "Graphs that count by more than one", "Some graphs count by 2s, 5s or 10s. Read the scale on the side before you read a bar.", (R) => {
    const step = one(R, [2, 5, 10]), s = one(R, [["Cars", "Bikes", "Buses", "Trucks"], ["Fall", "Winter", "Spring", "Summer"]]), v = s.map(() => step * ri(R, 1, 6));
    if (v[0] === v[1]) v[1] = v[1] + step;
    const vis = { k: "graph", labels: s, vals: v, step: step }, k = ri(R, 0, 1);
    if (k === 0) { const i = ri(R, 0, 3); return { q: "What is the value for " + s[i] + "?", vis: vis, ans: v[i], why: "The scale counts by " + step + "s. The " + s[i] + " bar reaches " + v[i] + "." }; }
    const a = v[0] > v[1] ? 0 : 1, b = 1 - a;
    return { q: "How many more for " + s[a] + " than for " + s[b] + "?", vis: vis, ans: v[a] - v[b], why: s[a] + " is " + v[a] + " and " + s[b] + " is " + v[b] + ". " + v[a] + " − " + v[b] + " = " + (v[a] - v[b]) + "." };
  }, "📊");
  skill(4, "g3_money", "Money and change", "Change is the money you get back. Subtract the price from what you paid, or count up from the price.", (R) => {
    const price = 5 * ri(R, 3, 18), paid = price <= 45 ? 50 : 100;
    if (R() < 0.6) return { q: "A toy costs " + price + "¢. You pay with " + (paid === 100 ? "a dollar (100¢)" : "50¢") + ". How much change do you get?", ans: paid - price, unit: "¢", why: paid + " − " + price + " = " + (paid - price) + " cents." };
    const q = ri(R, 1, 3), d = ri(R, 1, 4), n = ri(R, 0, 3);
    return { q: q + " quarter" + (q > 1 ? "s" : "") + ", " + d + " dime" + (d > 1 ? "s" : "") + " and " + n + " nickel" + (n === 1 ? "" : "s") + " is how many cents?", vis: { k: "coins", list: Array(q).fill("Q").concat(Array(d).fill("D"), Array(n).fill("N")) }, ans: q * 25 + d * 10 + n * 5, unit: "¢", why: "Quarters: " + (q * 25) + ". Dimes: " + (d * 10) + ". Nickels: " + (n * 5) + ". " + (q * 25) + " + " + (d * 10) + " + " + (n * 5) + " = " + (q * 25 + d * 10 + n * 5) + "." };
  }, "💵");

  skill(4, "g3_mass", "Weight and liquid volume", "Grams and kilograms tell how much matter something has. A paper clip is about 1 gram. Liters tell how much liquid. 1 kilogram is 1,000 grams.", (R) => {
    if (R() < 0.4) { const a = one(R, [["a paper clip", "1 gram", "1 kilogram", "1 liter"], ["a bag of flour", "2 kilograms", "2 grams", "2 liters"], ["the water in a big bottle", "2 liters", "2 grams", "20 liters"], ["a large dog", "30 kilograms", "30 grams", "30 liters"]]); return { q: "Which is the best measure for " + a[0] + "?", c: [a[1], a[2], a[3]], why: "The best answer is " + a[1] + "." }; }
    const u = one(R, ["grams", "liters", "kilograms"]), n = ri(R, 2, 9), k = ri(R, 2, 9);
    return R() < 0.5 ? { q: n + " bottles hold " + k + " liters each. How many liters in all?", ans: n * k, why: n + " × " + k + " = " + n * k + " liters." } : { q: "One box is " + (k * 10 + n) + " " + u + ". Another is " + (k * 10 - n) + " " + u + ". What is the total?", ans: k * 20, why: (k * 10 + n) + " + " + (k * 10 - n) + " = " + k * 20 + " " + u + "." };
  }, "⚖️");
  skill(4, "g3_shapes", "Kinds of four-sided shapes", "Every shape with four straight sides is a quadrilateral. A rectangle has four square corners. A rhombus has four equal sides. A square has both.", (R) => {
    const A = [["What has four square corners and four equal sides?", "Square", "Triangle", "Pentagon", "A square has equal sides and square corners."], ["What do we call every shape with four straight sides?", "Quadrilateral", "Hexagon", "Square", "Quadrilateral means four sides."], ["Is every square also a rectangle?", "Yes", "No", null, "A square has four square corners, so it is a rectangle too."], ["Is every rectangle also a square?", "No", "Yes", null, "Many rectangles have two long sides and two short sides."], ["What has four equal sides but may not have square corners?", "Rhombus", "Rectangle", "Triangle", "A rhombus has four equal sides."], ["Is every rhombus a quadrilateral?", "Yes", "No", null, "A rhombus has four sides, so it is a quadrilateral."], ["How many square corners does a rectangle have?", "4", "2", "1", "All 4 corners of a rectangle are square."]];
    const a = one(R, A); return { q: a[0], c: a.slice(1, 4).filter((x) => x), why: a[4] };
  }, "🔶");

  /* ================= Grade 4 ================= */
  skill(5, "g4_place", "Place value to a million", "Each place is worth ten times the place to its right. In 372,481 the 7 is in the ten thousands place, so it is worth 70,000.", (R) => {
    const ds = shuffle(R, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6), n = +ds.join(""), i = ri(R, 0, 4), val = ds[i] * Math.pow(10, 5 - i);
    if (R() < 0.6) return { q: "What is the value of the " + ds[i] + " in " + comma(n) + "?", c: opts(comma(val), comma(val * 10), comma(val / 10), String(ds[i])), why: "The " + ds[i] + " is in the " + ["hundred thousands", "ten thousands", "thousands", "hundreds", "tens"][i] + " place, so it is worth " + comma(val) + "." };
    const m = +shuffle(R, ds).join(""), hi = Math.max(n, m), lo = Math.min(n, m);
    return hi === lo ? { q: "What is the value of the " + ds[0] + " in " + comma(n) + "?", c: opts(comma(ds[0] * 100000), comma(ds[0] * 10000), comma(ds[0] * 1000)), why: "It is in the hundred thousands place." } : { q: "Which number is greater?", c: [comma(hi), comma(lo)], why: "Compare from the left. The first place where the digits differ decides: " + comma(hi) + " is greater." };
  }, "🔢");
  skill(5, "g4_round", "Rounding big numbers", "To round, find the place, then look one digit to the right. 5 or more rounds up. 4 or less rounds down.", (R) => {
    const to = one(R, [100, 1000, 10000]), n = ri(R, to + 11, to * 90), ans = Math.round(n / to) * to, d = Math.floor(n / (to / 10)) % 10;
    return { q: "Round " + comma(n) + " to the nearest " + comma(to) + ".", c: opts(comma(ans), comma(ans === Math.floor(n / to) * to ? ans + to : ans - to), comma(Math.round(n / (to / 10)) * (to / 10) === ans ? ans + to / 10 : Math.round(n / (to / 10)) * (to / 10))), why: "Look at the digit to the right of that place: " + d + ". It is " + (d >= 5 ? "5 or more, so round up." : "4 or less, so round down.") + " The answer is " + comma(ans) + "." };
  }, "🎯");
  skill(5, "g4_mult1", "Multiplying by one digit", "Break the big number into parts, multiply each part, and add. 47 × 6 is 40 × 6 plus 7 × 6.", (R) => {
    const big = R() < 0.4, a = big ? ri(R, 112, 489) : ri(R, 13, 98), b = ri(R, 3, 9), h = Math.floor(a / 100) * 100, t = Math.floor(a % 100 / 10) * 10, o = a % 10, parts = [h, t, o].filter((x) => x);
    return { q: a + " × " + b + " = ?", ans: a * b, why: parts.map((p) => p + " × " + b + " = " + (p * b)).join(". ") + ". Add them: " + parts.map((p) => p * b).join(" + ") + " = " + (a * b) + "." };
  }, "✖️");
  skill(5, "g4_mult2", "Multiplying two-digit numbers", "Split one number into tens and ones. 23 × 14 is 23 × 10 plus 23 × 4.", (R) => {
    const a = ri(R, 12, 49), b = ri(R, 11, 39), t = Math.floor(b / 10) * 10, o = b % 10;
    return { q: a + " × " + b + " = ?", ans: a * b, why: o ? a + " × " + t + " = " + (a * t) + ". " + a + " × " + o + " = " + (a * o) + ". " + (a * t) + " + " + (a * o) + " = " + (a * b) + "." : a + " × " + (t / 10) + " = " + (a * t / 10) + ", then × 10 gives " + (a * b) + "." };
  }, "✖️");
  skill(5, "g4_div", "Dividing by one digit", "Divide the biggest place first. What is left over joins the next place. Anything left at the end is the remainder.", (R) => {
    const d = ri(R, 3, 9), q = ri(R, 12, 98), rem = R() < 0.5 ? 0 : ri(R, 1, d - 1), n = d * q + rem;
    const t = Math.floor(q / 10) * 10, o = q % 10;
    if (!rem) return { q: n + " ÷ " + d + " = ?", ans: q, why: d + " × " + t + " = " + (d * t) + (o ? ". That leaves " + (n - d * t) + ", and " + d + " × " + o + " = " + (d * o) + ". " + t + " + " + o + " = " + q + "." : ", so the answer is " + q + ".") };
    return { q: n + " ÷ " + d + " is " + q + " with a remainder. What is the remainder?", ans: rem, why: d + " × " + q + " = " + (d * q) + ". " + n + " − " + (d * q) + " = " + rem + " left over." };
  }, "➗");
  skill(5, "g4_factors", "Factors, multiples and primes", "Factors multiply to make a number. Multiples are what you get when you count by it. A prime number has exactly two factors: 1 and itself.", (R) => {
    const k = ri(R, 0, 2);
    if (k === 0) { const n = one(R, [12, 18, 20, 24, 30, 36, 40, 48]), fs = [], non = []; for (let i = 2; i < n; i++) (n % i === 0 ? fs : non).push(i); const f = one(R, fs), w = shuffle(R, non).slice(0, 2); return { q: "Which number is a factor of " + n + "?", c: opts(f, w[0], w[1]), why: f + " × " + (n / f) + " = " + n + ", so " + f + " is a factor of " + n + "." }; }
    if (k === 1) { const p = one(R, [11, 13, 17, 19, 23, 29, 31, 37]), c = shuffle(R, [9, 15, 21, 25, 27, 33, 35, 39]).slice(0, 2); return { q: "Which number is prime?", c: opts(p, c[0], c[1]), why: p + " can only be divided evenly by 1 and " + p + ". " + c[0] + " = " + [3, 5, 7].filter((x) => c[0] % x === 0)[0] + " × " + (c[0] / [3, 5, 7].filter((x) => c[0] % x === 0)[0]) + ", so it is not prime." }; }
    const m = ri(R, 3, 9), j = ri(R, 3, 9);
    return { q: "What is the next multiple of " + m + " after " + (m * j) + "?", ans: m * (j + 1), why: "Multiples of " + m + " go up by " + m + ": " + (m * j) + " + " + m + " = " + (m * (j + 1)) + "." };
  }, "🧩");
  skill(5, "g4_frac_eq", "Equivalent fractions", "Multiply or divide the top and bottom by the same number and the fraction keeps its value. 3/4 = 6/8 = 9/12.", (R) => {
    const b = one(R, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6]]), k = ri(R, 2, 5);
    if (R() < 0.5) return { q: b[0] + "/" + b[1] + " = ?/" + (b[1] * k) + ". What is the missing top number?", ans: b[0] * k, why: "The bottom was multiplied by " + k + " (" + b[1] + " × " + k + " = " + (b[1] * k) + "), so multiply the top by " + k + " too: " + b[0] + " × " + k + " = " + (b[0] * k) + "." };
    return { q: "Write " + (b[0] * k) + "/" + (b[1] * k) + " in simplest form.", c: opts(b[0] + "/" + b[1], b[0] + "/" + (b[1] * k), (b[0] * k) + "/" + b[1], (b[0] + 1) + "/" + (b[1] + 1)), why: "Divide the top and the bottom by " + k + ": " + (b[0] * k) + " ÷ " + k + " = " + b[0] + " and " + (b[1] * k) + " ÷ " + k + " = " + b[1] + "." };
  }, "↔️");
  skill(5, "g4_frac_cmp", "Comparing any two fractions", "To compare fractions with different bottoms, rename them with the same bottom number, then compare the tops.", (R) => {
    const P = [[1, 2, 2, 5], [2, 3, 3, 5], [3, 4, 2, 3], [1, 3, 2, 5], [3, 8, 1, 2], [5, 6, 3, 4], [2, 3, 5, 8], [3, 5, 1, 2], [4, 5, 3, 4], [1, 4, 1, 3]], p = one(R, P), cd = lcm(p[1], p[3]), x = p[0] * cd / p[1], y = p[2] * cd / p[3], first = x > y;
    return { q: "Which fraction is greater?", c: first ? [p[0] + "/" + p[1], p[2] + "/" + p[3]] : [p[2] + "/" + p[3], p[0] + "/" + p[1]], why: "Rename both with " + cd + " on the bottom: " + p[0] + "/" + p[1] + " = " + x + "/" + cd + " and " + p[2] + "/" + p[3] + " = " + y + "/" + cd + ". " + Math.max(x, y) + "/" + cd + " is greater." };
  }, "⚖️");
  skill(5, "g4_frac_add", "Adding and subtracting fractions with the same bottom", "When the pieces are the same size, add or subtract the top numbers. The bottom number stays the same.", (R) => {
    const d = one(R, [5, 6, 8, 10, 12]);
    if (R() < 0.5) { const a = ri(R, 1, d - 2), b = ri(R, 1, d - 1 - a); return { q: a + "/" + d + " + " + b + "/" + d + " = ?", c: opts((a + b) + "/" + d, (a + b) + "/" + (d * 2), (a + b + 1) + "/" + d, (a + b - 1 || a + b + 2) + "/" + d), why: "The pieces are the same size, so add the tops: " + a + " + " + b + " = " + (a + b) + ". The bottom stays " + d + "." }; }
    const a = ri(R, 2, d - 1), b = ri(R, 1, a - 1);
    return { q: a + "/" + d + " − " + b + "/" + d + " = ?", c: opts((a - b) + "/" + d, (a + b) + "/" + d, (a - b + 1) + "/" + d, (a - b) + "/" + (d * 2)), why: "The pieces are the same size, so subtract the tops: " + a + " − " + b + " = " + (a - b) + ". The bottom stays " + d + "." };
  }, "➕");
  skill(5, "g4_frac_whole", "A whole number times a fraction", "3 × 2/5 means three groups of 2/5. Multiply the whole number by the top. The bottom stays the same.", (R) => {
    const d = one(R, [3, 4, 5, 6, 8]), n = ri(R, 1, d - 1), w = ri(R, 2, 5);
    return { q: w + " × " + n + "/" + d + " = ?", c: opts((w * n) + "/" + d, (w * n) + "/" + (w * d), (w + n) + "/" + d, n + "/" + (w * d)), why: w + " groups of " + n + "/" + d + ": " + Array(w).fill(n + "/" + d).join(" + ") + " = " + (w * n) + "/" + d + "." };
  }, "✖️");
  skill(5, "g4_dec", "Decimals: tenths and hundredths", "A decimal is another way to write a fraction with 10 or 100 on the bottom. 7/10 is 0.7. 23/100 is 0.23.", (R) => {
    const k = ri(R, 0, 2);
    if (k === 0) { const n = ri(R, 1, 9); return { q: "Write " + n + "/10 as a decimal.", c: opts("0." + n, "0.0" + n, n + ".0", "0." + n + "0" + n), why: n + " tenths is written 0." + n + ". The first place after the point is tenths." }; }
    if (k === 1) { const n = ri(R, 11, 99); return { q: "Write " + n + "/100 as a decimal.", c: opts("0." + n, (n / 10).toFixed(1), "0.0" + n, n + ".00"), why: n + " hundredths is written 0." + n + ". Two places after the point is hundredths." }; }
    const a = ri(R, 1, 8), b = ri(R, 11, 99), x = a / 10, y = b / 100;
    return x === y ? { q: "Which is greater?", c: ["0.9", "0.09"], why: "0.9 is 9 tenths. 0.09 is only 9 hundredths." } : { q: "Which is greater?", c: x > y ? ["0." + a, "0." + b] : ["0." + b, "0." + a], why: "Write both with two places: 0." + a + "0 and 0." + b + ". " + (x > y ? a + "0 hundredths is more than " + b : b + " hundredths is more than " + a + "0") + " hundredths." };
  }, "🔟");
  skill(5, "g4_angles", "Angles", "An angle measures a turn, in degrees. A right angle is a square corner: 90 degrees. Smaller is acute. Bigger, up to a straight line, is obtuse.", (R) => {
    if (R() < 0.3) return { q: "How many degrees is a right angle?", ans: 90, unit: "degrees", why: "A right angle is a square corner. It measures 90 degrees." };
    const deg = one(R, [25, 40, 60, 75, 90, 110, 130, 155]), nm = deg < 90 ? "acute" : deg === 90 ? "right" : "obtuse";
    return { q: "What kind of angle is this?", vis: { k: "angle", deg: deg }, c: opts(nm, ...["acute", "right", "obtuse"].filter((x) => x !== nm)), why: "It measures about " + deg + " degrees. " + (deg < 90 ? "Less than 90 is acute." : deg === 90 ? "Exactly 90 is a right angle." : "More than 90 is obtuse.") };
  }, "📐");
  skill(5, "g4_area", "Area and perimeter with formulas", "For a rectangle: area = length × width. Perimeter = 2 × (length + width). If you know the area and one side, divide to find the other.", (R) => {
    const l = ri(R, 5, 14), w = ri(R, 3, 9), k = ri(R, 0, 2);
    if (k === 0) return { q: "A rectangle is " + l + " feet long and " + w + " feet wide. What is its area?", vis: { k: "rect", w: l, h: w }, ans: l * w, unit: "square feet", why: "Area = length × width = " + l + " × " + w + " = " + (l * w) + " square feet." };
    if (k === 1) return { q: "A rectangle has an area of " + (l * w) + " square feet and a width of " + w + " feet. What is its length?", ans: l, unit: "feet", why: "Length = area ÷ width = " + (l * w) + " ÷ " + w + " = " + l + " feet." };
    return { q: "A garden is " + l + " meters by " + w + " meters. How much fence goes all the way around?", vis: { k: "rect", w: l, h: w }, ans: 2 * (l + w), unit: "meters", why: "Perimeter = 2 × (" + l + " + " + w + ") = 2 × " + (l + w) + " = " + (2 * (l + w)) + " meters." };
  }, "🔲");
  skill(5, "g4_story", "Two-step story problems", "Some problems take two steps. Find the first answer, then use it. Write down each step.", (R) => {
    const nm = one(R, NAMES), a = ri(R, 3, 8), b = ri(R, 6, 12), c = ri(R, 5, 19);
    if (R() < 0.5) return { q: nm + " buys " + a + " packs of " + b + " pencils and gives away " + c + ". How many pencils are left?", ans: a * b - c, why: "Step 1: " + a + " × " + b + " = " + (a * b) + " pencils. Step 2: " + (a * b) + " − " + c + " = " + (a * b - c) + "." };
    return { q: "A baker makes " + a + " trays of " + b + " rolls, plus " + c + " extra rolls. How many rolls in all?", ans: a * b + c, why: "Step 1: " + a + " × " + b + " = " + (a * b) + ". Step 2: " + (a * b) + " + " + c + " = " + (a * b + c) + "." };
  }, "📖");

  skill(5, "g4_units", "Changing units", "To go from a big unit to a smaller one, multiply. 1 foot is 12 inches, so 3 feet is 3 × 12 = 36 inches.", (R) => {
    const u = one(R, [["feet", "inches", 12], ["hours", "minutes", 60], ["meters", "centimeters", 100], ["kilograms", "grams", 1000], ["pounds", "ounces", 16], ["yards", "feet", 3], ["minutes", "seconds", 60]]), n = ri(R, 2, 9);
    return { q: "How many " + u[1] + " are in " + n + " " + u[0] + "?", ans: n * u[2], why: n + " × " + u[2] + " = " + n * u[2] + " " + u[1] + "." };
  }, "📏");
  skill(5, "g4_dec_cmp", "Comparing decimals", "Line up the decimal points. Look at the tenths first. 0.4 is greater than 0.35, because 4 tenths is more than 3 tenths.", (R) => {
    const a = ri(R, 2, 9), b = (a - 1) * 10 + ri(R, 1, 9);
    return { q: "Which is greater?", c: ["0." + a, "0." + (b < 10 ? "0" + b : b)], vis: { k: "big", text: "0." + a + "   or   0." + (b < 10 ? "0" + b : b) }, why: "0." + a + " is " + a + " tenths. The other has only " + (a - 1) + " tenths and a bit more." };
  }, "🔍");
  skill(5, "g4_sym", "Lines of symmetry", "A line of symmetry cuts a shape into two halves that match. Fold on the line and both sides fit exactly.", (R) => {
    const a = one(R, [["square", 4, "Fold up and down, side to side, and corner to corner both ways."], ["rectangle", 2, "Fold up and down or side to side. The corners do not match when it is folded corner to corner."]]);
    if (R() < 0.5) return { q: "How many lines of symmetry does this " + a[0] + " have?", vis: { k: "shape", name: a[0] }, ans: a[1], why: a[2] + " That makes " + a[1] + "." };
    const l = one(R, [["A", "F", "G"], ["M", "N", "R"], ["T", "L", "S"], ["H", "J", "P"]]);
    return { q: "Which letter has a line of symmetry?", c: l, why: "The left half of " + l[0] + " matches the right half." };
  }, "🦋");

  /* ================= Grade 5 ================= */
  skill(6, "g5_dec_add", "Adding and subtracting decimals", "Line up the decimal points so tenths are under tenths. Fill empty places with zeros. Then add or subtract as usual.", (R) => {
    const a = ri(R, 105, 989) / 100, b = ri(R, 11, 95) / 10, add = R() < 0.5, hi = Math.max(a, b), lo = Math.min(a, b);
    return add ? { q: dec(a) + " + " + dec(b) + " = ?", ans: dec(a + b), dec: true, why: "Line up the points: " + a.toFixed(2) + " + " + b.toFixed(2) + " = " + (a + b).toFixed(2) + "." }
      : { q: dec(hi) + " − " + dec(lo) + " = ?", ans: dec(hi - lo), dec: true, why: "Line up the points: " + hi.toFixed(2) + " − " + lo.toFixed(2) + " = " + (hi - lo).toFixed(2) + "." };
  }, "🔟");
  skill(6, "g5_pow10", "Multiplying and dividing by 10, 100 and 1,000", "Multiplying by 10 moves every digit one place to the left. Dividing by 10 moves every digit one place to the right.", (R) => {
    const p = one(R, [10, 100, 1000]), z = String(p).length - 1, k = ri(R, 0, 2);
    if (k === 0) { const a = ri(R, 12, 989) / 10; return { q: dec(a) + " × " + comma(p) + " = ?", ans: dec(a * p), dec: true, why: "Each digit moves " + z + " place" + (z > 1 ? "s" : "") + " to the left: " + dec(a * p) + "." }; }
    if (k === 1) { const a = ri(R, 12, 989); return { q: a + " ÷ " + comma(p) + " = ?", ans: dec(a / p), dec: true, why: "Each digit moves " + z + " place" + (z > 1 ? "s" : "") + " to the right: " + dec(a / p) + "." }; }
    const e = ri(R, 2, 5);
    return { q: "What is 10 to the power of " + e + "?", c: opts(comma(Math.pow(10, e)), comma(10 * e), comma(Math.pow(10, e + 1)), comma(Math.pow(10, e - 1))), why: "10 to the power of " + e + " is " + Array(e).fill(10).join(" × ") + " = " + comma(Math.pow(10, e)) + ": a 1 followed by " + e + " zeros." };
  }, "🚀");
  skill(6, "g5_dec_mult", "Multiplying decimals", "Multiply as if there were no decimal point. Then count the decimal places in the problem and put that many in the answer.", (R) => {
    if (R() < 0.5) { const a = ri(R, 2, 9), b = ri(R, 2, 9); return { q: "0." + a + " × " + b + " = ?", ans: dec(a * b / 10), dec: true, why: a + " × " + b + " = " + (a * b) + ". There is one decimal place in the problem, so the answer is " + dec(a * b / 10) + "." }; }
    const a = ri(R, 2, 9), b = ri(R, 2, 9);
    return { q: "0." + a + " × 0." + b + " = ?", ans: dec(a * b / 100), dec: true, why: a + " × " + b + " = " + (a * b) + ". There are two decimal places in the problem, so the answer is " + dec(a * b / 100) + "." };
  }, "✖️");
  skill(6, "g5_frac_add", "Adding fractions with different bottoms", "Fractions must have the same bottom number before you add. Rename them with a common denominator first.", (R) => {
    const P = [[1, 2, 1, 3], [1, 2, 1, 4], [1, 3, 1, 4], [2, 3, 1, 6], [1, 4, 3, 8], [1, 2, 2, 5], [1, 3, 1, 6], [3, 4, 1, 8], [1, 5, 1, 2], [2, 5, 1, 10]], p = one(R, P), cd = lcm(p[1], p[3]), x = p[0] * cd / p[1], y = p[2] * cd / p[3];
    return { q: p[0] + "/" + p[1] + " + " + p[2] + "/" + p[3] + " = ?", c: opts(fr(x + y, cd), (p[0] + p[2]) + "/" + (p[1] + p[3]), fr(x + y + 1, cd), (p[0] + p[2]) + "/" + cd), why: "Use " + cd + " as the common bottom: " + p[0] + "/" + p[1] + " = " + x + "/" + cd + " and " + p[2] + "/" + p[3] + " = " + y + "/" + cd + ". " + x + "/" + cd + " + " + y + "/" + cd + " = " + (x + y) + "/" + cd + (fr(x + y, cd) !== (x + y) + "/" + cd ? " = " + fr(x + y, cd) : "") + "." };
  }, "➕");
  skill(6, "g5_frac_mult", "Multiplying fractions", "Multiply the tops together and the bottoms together. Then simplify if you can.", (R) => {
    const a = ri(R, 1, 3), b = ri(R, a + 1, 5), c = ri(R, 1, 4), d = ri(R, c + 1, 6);
    return { q: a + "/" + b + " × " + c + "/" + d + " = ?", c: opts(fr(a * c, b * d), fr(a * d, b * c) === fr(a * c, b * d) ? (a + c) + "/" + (b * d) : fr(a * d, b * c), (a + c) + "/" + (b + d), (a * c) + "/" + (b + d)), why: "Tops: " + a + " × " + c + " = " + (a * c) + ". Bottoms: " + b + " × " + d + " = " + (b * d) + ". That is " + (a * c) + "/" + (b * d) + (fr(a * c, b * d) !== (a * c) + "/" + (b * d) ? ", which simplifies to " + fr(a * c, b * d) : "") + "." };
  }, "✖️");
  skill(6, "g5_frac_div", "Dividing with unit fractions", "Dividing by a unit fraction asks how many of those pieces fit. 3 ÷ 1/2 asks: how many halves are in 3? Six.", (R) => {
    const n = ri(R, 2, 6), d = ri(R, 2, 5);
    if (R() < 0.5) return { q: n + " ÷ 1/" + d + " = ?", ans: n * d, why: "Each whole has " + d + " pieces of size 1/" + d + ". " + n + " wholes have " + n + " × " + d + " = " + (n * d) + " pieces." };
    return { q: "1/" + d + " ÷ " + n + " = ?", c: opts("1/" + (d * n), n + "/" + d, "1/" + (d + n), String(d * n), "1/" + (d * n * 2)), why: "Cutting 1/" + d + " into " + n + " equal parts makes each part 1/" + (d * n) + "." };
  }, "➗");
  skill(6, "g5_mixed", "Mixed numbers", "A fraction bigger than one can be written as a mixed number. 7/4 is one whole (4/4) and 3/4 more: 1 3/4.", (R) => {
    const d = one(R, [2, 3, 4, 5, 6]), w = ri(R, 1, 4), n = one(R, [1, 2, 3, 4, 5].filter((x) => x < d && gcd(x, d) === 1)), top = w * d + n;
    if (R() < 0.5) return { q: "Write " + top + "/" + d + " as a mixed number.", c: opts(w + " " + n + "/" + d, (w + 1) + " " + n + "/" + d, w + " " + (n === 1 ? 2 : n - 1) + "/" + (d + 1), n + " " + w + "/" + d), why: top + " ÷ " + d + " = " + w + " with " + n + " left over. That is " + w + " wholes and " + n + "/" + d + "." };
    return { q: "Write " + w + " " + n + "/" + d + " as a fraction.", c: opts(top + "/" + d, (w + n) + "/" + d, (w * n) + "/" + d, (top + 1) + "/" + d), why: w + " wholes is " + (w * d) + "/" + d + ". Add " + n + "/" + d + ": " + (w * d) + " + " + n + " = " + top + ", so " + top + "/" + d + "." };
  }, "🥧");
  skill(6, "g5_div2", "Dividing by two-digit numbers", "Estimate how many times the divisor fits, multiply, subtract, and repeat with what is left.", (R) => {
    const d = ri(R, 12, 34), q = ri(R, 11, 48), t = Math.floor(q / 10) * 10, o = q % 10;
    return { q: (d * q) + " ÷ " + d + " = ?", ans: q, why: d + " × " + t + " = " + (d * t) + ". That leaves " + (d * q - d * t) + "." + (o ? " " + d + " × " + o + " = " + (d * o) + ". " : " ") + "So the answer is " + q + "." };
  }, "➗");
  skill(6, "g5_order", "Order of operations", "Do what is inside parentheses first. Then multiply and divide, left to right. Then add and subtract, left to right.", (R) => {
    const a = ri(R, 2, 9), b = ri(R, 2, 9), c = ri(R, 2, 6), k = ri(R, 0, 2);
    if (k === 0) return { q: a + " + " + b + " × " + c + " = ?", ans: a + b * c, why: "Multiply first: " + b + " × " + c + " = " + (b * c) + ". Then add: " + a + " + " + (b * c) + " = " + (a + b * c) + "." };
    if (k === 1) return { q: "(" + a + " + " + b + ") × " + c + " = ?", ans: (a + b) * c, why: "Parentheses first: " + a + " + " + b + " = " + (a + b) + ". Then multiply: " + (a + b) + " × " + c + " = " + ((a + b) * c) + "." };
    return { q: (a * c + b) + " − " + a + " × " + c + " = ?", ans: b, why: "Multiply first: " + a + " × " + c + " = " + (a * c) + ". Then subtract: " + (a * c + b) + " − " + (a * c) + " = " + b + "." };
  }, "🧮");
  skill(6, "g5_volume", "Volume", "Volume is the space inside a solid shape. For a box: length × width × height, in cubic units.", (R) => {
    const l = ri(R, 2, 8), w = ri(R, 2, 6), h = ri(R, 2, 6);
    return { q: "A box is " + l + " units long, " + w + " units wide and " + h + " units tall. What is its volume?", ans: l * w * h, unit: "cubic units", why: "Volume = " + l + " × " + w + " × " + h + " = " + (l * w) + " × " + h + " = " + (l * w * h) + " cubic units." };
  }, "📦");
  skill(6, "g5_coord", "The coordinate grid", "A point is named by two numbers. The first tells how far across. The second tells how far up. Always across first, then up.", (R) => {
    const x = ri(R, 1, 8); let y = ri(R, 1, 8); if (y === x) y = x === 8 ? 3 : x + 1;
    return { q: "What are the coordinates of the dot?", vis: { k: "coord", x: x, y: y, max: 9 }, c: opts("(" + x + ", " + y + ")", "(" + y + ", " + x + ")", "(" + x + ", " + (y === 1 ? 2 : y - 1) + ")", "(" + (x + 1) + ", " + y + ")"), why: "Go across to " + x + ", then up to " + y + ". The point is (" + x + ", " + y + ")." };
  }, "📍");
  skill(6, "g5_round_dec", "Rounding decimals", "Round decimals the same way as whole numbers. Find the place, look one digit to the right: 5 or more rounds up.", (R) => {
    let n = ri(R, 111, 989); if (n % 10 === 0) n += 4;
    const x = n / 100, d = n % 10, ans = Math.round(n / 10) / 10;
    return { q: "Round " + x.toFixed(2) + " to the nearest tenth.", c: opts(ans.toFixed(1), (ans + 0.1).toFixed(1), (ans - 0.1).toFixed(1)), why: "The hundredths digit is " + d + ", which is " + (d >= 5 ? "5 or more, so round up" : "4 or less, so round down") + " to " + ans.toFixed(1) + "." };
  }, "🎯");
  skill(6, "g5_units", "Changing units both ways", "Going to a smaller unit, multiply. Going to a bigger unit, divide. 250 centimeters ÷ 100 = 2.5 meters.", (R) => {
    const u = one(R, [["centimeters", "meters", 100], ["grams", "kilograms", 1000], ["milliliters", "liters", 1000], ["meters", "kilometers", 1000]]), n = ri(R, 11, 95) / 10;
    return R() < 0.6 ? { q: "How many " + u[1] + " is " + comma(Math.round(n * u[2])) + " " + u[0] + "?", ans: dec(n, 1), dec: true, why: "Divide by " + comma(u[2]) + ": " + dec(n, 1) + " " + u[1] + "." } : { q: "How many " + u[0] + " is " + dec(n, 1) + " " + u[1] + "?", ans: Math.round(n * u[2]), why: "Multiply by " + comma(u[2]) + ": " + Math.round(n * u[2]) + " " + u[0] + "." };
  }, "📏");
  skill(6, "g5_shapes", "Sorting shapes into families", "Shapes belong to families. Whatever is true of a big family is true of every smaller family inside it. Squares are rectangles, and rectangles are parallelograms.", (R) => {
    const A = [["A parallelogram has two pairs of parallel sides. Is a rectangle a parallelogram?", "Yes", "No", null, "A rectangle has two pairs of parallel sides."], ["Is a square a rhombus?", "Yes", "No", null, "A square has four equal sides, so it is a rhombus."], ["Which one is NOT a parallelogram?", "Triangle", "Square", "Rectangle", "A triangle has only three sides."], ["What is a triangle with three equal sides called?", "Equilateral", "Scalene", "Right", "Equilateral means equal sides."], ["What is a triangle with one square corner called?", "Right triangle", "Equilateral triangle", "Obtuse triangle", "A square corner is a right angle."], ["What is a triangle with no equal sides called?", "Scalene", "Isosceles", "Equilateral", "Scalene means all sides are different."], ["Which name fits every rectangle?", "Parallelogram", "Square", "Rhombus", "Every rectangle has two pairs of parallel sides."]];
    const a = one(R, A); return { q: a[0], c: a.slice(1, 4).filter((x) => x), why: a[4] };
  }, "🔶");

  /* ================= Grade 6 ================= */
  skill(7, "g6_ratio", "Ratios and rates", "A ratio compares two amounts. A unit rate tells how much for one: miles for one hour, or dollars for one item.", (R) => {
    const k = ri(R, 0, 2);
    if (k === 0) { const b = one(R, [[2, 3], [3, 4], [1, 2], [2, 5], [3, 5], [1, 3]]), m = ri(R, 2, 5); return { q: "A bag has " + (b[0] * m) + " red marbles and " + (b[1] * m) + " blue marbles. What is the ratio of red to blue, in simplest form?", c: opts(b[0] + ":" + b[1], b[1] + ":" + b[0], (b[0] * m) + ":" + (b[0] * m + b[1] * m), b[0] + ":" + (b[0] + b[1])), why: "Red to blue is " + (b[0] * m) + ":" + (b[1] * m) + ". Divide both by " + m + ": " + b[0] + ":" + b[1] + "." }; }
    if (k === 1) { const h = ri(R, 2, 6), s = 5 * ri(R, 6, 13); return { q: "A car travels " + (h * s) + " miles in " + h + " hours. How many miles does it go in 1 hour?", ans: s, unit: "miles", why: "Divide to find the unit rate: " + (h * s) + " ÷ " + h + " = " + s + " miles per hour." }; }
    const n = ri(R, 3, 8), p = ri(R, 2, 9), m = ri(R, 2, 6);
    return { q: n + " notebooks cost $" + (n * p) + ". At that price, how much do " + (n + m) + " notebooks cost?", ans: (n + m) * p, pre: "$", why: "One notebook costs " + (n * p) + " ÷ " + n + " = $" + p + ". " + (n + m) + " × " + p + " = $" + ((n + m) * p) + "." };
  }, "⚖️");
  skill(7, "g6_percent", "Percent", "Percent means out of 100. 50% is one half, 25% is one fourth, and 10% is one tenth. To find 10%, divide by 10.", (R) => {
    const p = one(R, [10, 20, 25, 30, 40, 50, 60, 75]), n = p % 25 === 0 && p !== 50 ? 4 * ri(R, 3, 30) : 10 * ri(R, 2, 20);
    return { q: "What is " + p + "% of " + n + "?", ans: p * n / 100, why: p === 50 ? "50% is one half. " + n + " ÷ 2 = " + (n / 2) + "." : p === 25 ? "25% is one fourth. " + n + " ÷ 4 = " + (n / 4) + "." : p === 75 ? "25% of " + n + " is " + (n / 4) + ". 75% is three of those: " + (3 * n / 4) + "." : "10% of " + n + " is " + (n / 10) + ". " + p + "% is " + (p / 10) + " of those: " + (p * n / 100) + "." };
  }, "💯");
  skill(7, "g6_neg", "Negative numbers", "Numbers less than zero are negative. On the number line, numbers get smaller as you move left, so −7 is less than −3.", (R) => {
    const k = ri(R, 0, 2);
    if (k === 0) { const a = -ri(R, 1, 12); let b = -ri(R, 1, 12); if (b === a) b = a - 1; const hi = Math.max(a, b), lo = Math.min(a, b); return { q: "Which number is greater?", c: [String(hi), String(lo)], why: hi + " is to the right of " + lo + " on the number line, so it is greater." }; }
    if (k === 1) { const a = -ri(R, 2, 25); return { q: "What is the absolute value of " + a + "?", ans: -a, why: "Absolute value is the distance from zero. " + a + " is " + (-a) + " away from zero." }; }
    const t = -ri(R, 2, 9), up = ri(R, 3, 14);
    return { q: "The temperature was " + t + " degrees and rose " + up + " degrees. What is it now?", ans: t + up, neg: true, why: "Start at " + t + " and move " + up + " to the right: " + t + " + " + up + " = " + (t + up) + "." };
  }, "🌡️");
  skill(7, "g6_frac_div", "Dividing fractions", "To divide by a fraction, multiply by its flip (the reciprocal). 3/4 ÷ 1/2 becomes 3/4 × 2/1.", (R) => {
    const a = ri(R, 1, 4), b = ri(R, a + 1, 6), c = ri(R, 1, 3), d = ri(R, c + 1, 5);
    return { q: a + "/" + b + " ÷ " + c + "/" + d + " = ?", c: opts(fr(a * d, b * c), fr(a * c, b * d) === fr(a * d, b * c) ? fr(a * c + 1, b * d) : fr(a * c, b * d), fr(b * c, a * d) === fr(a * d, b * c) ? fr(b * c + 1, a * d) : fr(b * c, a * d), fr(a + d, b + c)), why: "Flip the second fraction and multiply: " + a + "/" + b + " × " + d + "/" + c + " = " + (a * d) + "/" + (b * c) + (fr(a * d, b * c) !== (a * d) + "/" + (b * c) ? " = " + fr(a * d, b * c) : "") + "." };
  }, "➗");
  skill(7, "g6_expr", "Expressions with letters", "A letter stands for a number. To find the value, put the number in place of the letter and work it out.", (R) => {
    const a = ri(R, 2, 9), b = ri(R, 1, 12), x = ri(R, 2, 9);
    return R() < 0.5 ? { q: "What is " + a + "x + " + b + " when x = " + x + "?", ans: a * x + b, why: a + " × " + x + " = " + (a * x) + ". Then " + (a * x) + " + " + b + " = " + (a * x + b) + "." }
      : { q: "What is " + a + "(x + " + b + ") when x = " + x + "?", ans: a * (x + b), why: "Parentheses first: " + x + " + " + b + " = " + (x + b) + ". Then " + a + " × " + (x + b) + " = " + (a * (x + b)) + "." };
  }, "🔤");
  skill(7, "g6_eq1", "One-step equations", "Keep the equation balanced. To undo adding, subtract from both sides. To undo multiplying, divide both sides.", (R) => {
    const a = ri(R, 2, 12), x = ri(R, 2, 15), k = ri(R, 0, 3);
    if (k === 0) return { q: "x + " + a + " = " + (x + a) + ". What is x?", ans: x, why: "Subtract " + a + " from both sides: x = " + (x + a) + " − " + a + " = " + x + "." };
    if (k === 1) return { q: "x − " + a + " = " + x + ". What is x?", ans: x + a, why: "Add " + a + " to both sides: x = " + x + " + " + a + " = " + (x + a) + "." };
    if (k === 2) return { q: a + "x = " + (a * x) + ". What is x?", ans: x, why: "Divide both sides by " + a + ": x = " + (a * x) + " ÷ " + a + " = " + x + "." };
    return { q: "x ÷ " + a + " = " + x + ". What is x?", ans: a * x, why: "Multiply both sides by " + a + ": x = " + x + " × " + a + " = " + (a * x) + "." };
  }, "⚖️");
  skill(7, "g6_area", "Area of triangles and parallelograms", "A parallelogram's area is base × height. A triangle is half of a parallelogram: one half × base × height.", (R) => {
    const b = 2 * ri(R, 2, 9), h = ri(R, 3, 12);
    return R() < 0.6 ? { q: "A triangle has a base of " + b + " cm and a height of " + h + " cm. What is its area?", ans: b * h / 2, unit: "square cm", why: "Area = one half × base × height = one half × " + b + " × " + h + " = " + (b * h / 2) + " square cm." }
      : { q: "A parallelogram has a base of " + b + " cm and a height of " + h + " cm. What is its area?", ans: b * h, unit: "square cm", why: "Area = base × height = " + b + " × " + h + " = " + (b * h) + " square cm." };
  }, "📐");
  skill(7, "g6_stats", "Mean, median and range", "The mean is the total shared equally: add them all and divide by how many. The median is the middle number when they are in order. The range is biggest minus smallest.", (R) => {
    const n = one(R, [5, 5, 4]), mean = ri(R, 5, 14); let v = Array.from({ length: n - 1 }, () => mean + ri(R, -4, 4)); v.push(mean * n - v.reduce((a, b) => a + b, 0));
    if (v[n - 1] < 1 || v[n - 1] > 30) v = Array(n).fill(mean).map((x, i) => x + (i === 0 ? 2 : i === 1 ? -2 : 0));
    const sorted = v.slice().sort((a, b) => a - b), k = n === 4 ? one(R, [0, 2]) : ri(R, 0, 2), list = v.join(", ");
    if (k === 0) return { q: "What is the mean of " + list + "?", ans: mean, why: "Add them: " + v.join(" + ") + " = " + (mean * n) + ". Divide by " + n + ": " + (mean * n) + " ÷ " + n + " = " + mean + "." };
    if (k === 1) return { q: "What is the median of " + list + "?", ans: sorted[2], why: "Put them in order: " + sorted.join(", ") + ". The middle number is " + sorted[2] + "." };
    return { q: "What is the range of " + list + "?", ans: sorted[n - 1] - sorted[0], why: "Biggest minus smallest: " + sorted[n - 1] + " − " + sorted[0] + " = " + (sorted[n - 1] - sorted[0]) + "." };
  }, "📊");
  skill(7, "g6_gcf", "Greatest common factor and least common multiple", "The GCF is the biggest number that divides both. The LCM is the smallest number both divide into.", (R) => {
    const P = [[12, 18], [8, 12], [15, 20], [9, 12], [6, 8], [10, 15], [4, 6], [16, 24], [14, 21], [6, 9]], p = one(R, P), g = gcd(p[0], p[1]);
    return R() < 0.5 ? { q: "What is the greatest common factor of " + p[0] + " and " + p[1] + "?", ans: g, why: p[0] + " = " + g + " × " + (p[0] / g) + " and " + p[1] + " = " + g + " × " + (p[1] / g) + ". No bigger number divides both, so the GCF is " + g + "." }
      : { q: "What is the least common multiple of " + p[0] + " and " + p[1] + "?", ans: lcm(p[0], p[1]), why: "Count by " + p[1] + ": " + Array.from({ length: lcm(p[0], p[1]) / p[1] }, (_, i) => (i + 1) * p[1]).join(", ") + ". The first one " + p[0] + " divides evenly is " + lcm(p[0], p[1]) + "." };
  }, "🧩");

  /* ================= Grade 7 ================= */
  const sg = (n) => (n < 0 ? "(" + n + ")" : String(n));
  skill(8, "g7_int_add", "Adding and subtracting negative numbers", "Adding a negative moves left on the number line. Subtracting a negative is the same as adding: 6 − (−3) = 6 + 3.", (R) => {
    const a = ri(R, -12, 12) || 4; const b = ri(R, -12, 12) || -5; const add = R() < 0.5;
    return add ? { q: a + " + " + sg(b) + " = ?", ans: a + b, neg: true, why: "Start at " + a + " and move " + Math.abs(b) + (b < 0 ? " to the left" : " to the right") + ": " + (a + b) + "." }
      : { q: a + " − " + sg(b) + " = ?", ans: a - b, neg: true, why: "Subtracting is adding the opposite: " + a + " + " + sg(-b) + " = " + (a - b) + "." };
  }, "➕");
  skill(8, "g7_int_mult", "Multiplying and dividing negative numbers", "Same signs give a positive answer. Different signs give a negative answer.", (R) => {
    const a = ri(R, 2, 9) * one(R, [1, -1]), b = ri(R, 2, 9) * one(R, [1, -1, -1]);
    return R() < 0.5 ? { q: a + " × " + sg(b) + " = ?", ans: a * b, neg: true, why: Math.abs(a) + " × " + Math.abs(b) + " = " + Math.abs(a * b) + ". The signs are " + (a * b > 0 ? "the same, so the answer is positive: " : "different, so the answer is negative: ") + (a * b) + "." }
      : { q: (a * b) + " ÷ " + sg(b) + " = ?", ans: a, neg: true, why: Math.abs(a * b) + " ÷ " + Math.abs(b) + " = " + Math.abs(a) + ". The signs are " + (a > 0 ? "the same, so the answer is positive: " : "different, so the answer is negative: ") + a + "." };
  }, "✖️");
  skill(8, "g7_prop", "Proportional relationships", "In a proportional relationship, y is always the same number times x. That number is the constant of proportionality.", (R) => {
    const k = ri(R, 2, 9), x1 = ri(R, 2, 6), x2 = x1 + ri(R, 2, 6);
    return R() < 0.5 ? { q: "y is proportional to x. When x = " + x1 + ", y = " + (k * x1) + ". What is y when x = " + x2 + "?", ans: k * x2, why: "The constant is " + (k * x1) + " ÷ " + x1 + " = " + k + ". So y = " + k + " × " + x2 + " = " + (k * x2) + "." }
      : { q: "A recipe uses " + (k * x1) + " cups of flour for " + x1 + " batches. What is the constant of proportionality (cups per batch)?", ans: k, why: (k * x1) + " ÷ " + x1 + " = " + k + " cups for each batch." };
  }, "📈");
  skill(8, "g7_pct", "Percent problems: discounts, tax and change", "Find the percent of the amount first. Then add it for tax or a tip, or subtract it for a discount.", (R) => {
    const p = one(R, [10, 20, 25, 30, 50]), price = (p === 25 ? 4 : 10) * ri(R, 2, 12), part = p * price / 100, k = ri(R, 0, 2);
    if (k === 0) return { q: "A $" + price + " jacket is " + p + "% off. What is the sale price?", ans: price - part, pre: "$", dec: true, why: p + "% of " + price + " is " + part + ". " + price + " − " + part + " = $" + (price - part) + "." };
    if (k === 1) return { q: "A meal costs $" + price + ". You add a " + p + "% tip. What is the total?", ans: price + part, pre: "$", dec: true, why: p + "% of " + price + " is " + part + ". " + price + " + " + part + " = $" + (price + part) + "." };
    return { q: "A price rises from $" + price + " to $" + (price + part) + ". What is the percent increase?", ans: p, unit: "%", why: "The increase is " + part + ". " + part + " ÷ " + price + " = " + (p / 100) + ", which is " + p + "%." };
  }, "🏷️");
  skill(8, "g7_eq2", "Two-step equations", "Undo the steps in reverse order. First undo the adding or subtracting, then undo the multiplying or dividing.", (R) => {
    const a = ri(R, 2, 9), x = ri(R, -6, 12) || 3, b = ri(R, 1, 15);
    return R() < 0.5 ? { q: a + "x + " + b + " = " + (a * x + b) + ". What is x?", ans: x, neg: true, why: "Subtract " + b + " from both sides: " + a + "x = " + (a * x) + ". Divide by " + a + ": x = " + x + "." }
      : { q: a + "x − " + b + " = " + (a * x - b) + ". What is x?", ans: x, neg: true, why: "Add " + b + " to both sides: " + a + "x = " + (a * x) + ". Divide by " + a + ": x = " + x + "." };
  }, "⚖️");
  skill(8, "g7_circle", "Circles", "Circumference is the distance around: 2 × π × radius. Area is π × radius × radius. Use 3.14 for π.", (R) => {
    const r = ri(R, 2, 10);
    return R() < 0.5 ? { q: "A circle has a radius of " + r + ". What is its circumference? Use 3.14 for π.", ans: dec(2 * 3.14 * r, 2), dec: true, why: "2 × 3.14 × " + r + " = " + dec(2 * 3.14 * r, 2) + "." }
      : { q: "A circle has a radius of " + r + ". What is its area? Use 3.14 for π.", ans: dec(3.14 * r * r, 2), dec: true, why: "3.14 × " + r + " × " + r + " = 3.14 × " + (r * r) + " = " + dec(3.14 * r * r, 2) + "." };
  }, "⭕");
  skill(8, "g7_prob", "Probability", "Probability tells how likely something is: the number of ways it can happen, over the number of all possible outcomes.", (R) => {
    const a = ri(R, 1, 5), b = ri(R, 1, 5), c = ri(R, 1, 4), t = a + b + c;
    return { q: "A bag has " + a + " red, " + b + " blue and " + c + " green marbles. You pick one without looking. What is the probability it is red?", c: opts(a + "/" + t, a + "/" + (b + c), (b + c) + "/" + t, "1/" + (t === a ? t + 1 : a === 1 ? 3 : t - 1)), why: "There are " + t + " marbles in all and " + a + (a === 1 ? " is" : " are") + " red, so the probability is " + a + "/" + t + "." };
  }, "🎲");
  skill(8, "g7_angles", "Angle relationships", "Angles on a straight line add to 180 degrees (supplementary). Angles in a square corner add to 90 (complementary). The three angles of a triangle add to 180.", (R) => {
    const k = ri(R, 0, 2);
    if (k === 0) { const a = ri(R, 25, 155); return { q: "Two angles are supplementary. One measures " + a + " degrees. What does the other measure?", ans: 180 - a, unit: "degrees", why: "Supplementary angles add to 180: 180 − " + a + " = " + (180 - a) + "." }; }
    if (k === 1) { const a = ri(R, 12, 78); return { q: "Two angles are complementary. One measures " + a + " degrees. What does the other measure?", ans: 90 - a, unit: "degrees", why: "Complementary angles add to 90: 90 − " + a + " = " + (90 - a) + "." }; }
    const a = ri(R, 30, 80), b = ri(R, 30, 80);
    return { q: "Two angles of a triangle measure " + a + " and " + b + " degrees. What is the third angle?", ans: 180 - a - b, unit: "degrees", why: "The angles of a triangle add to 180: 180 − " + a + " − " + b + " = " + (180 - a - b) + "." };
  }, "📐");

  /* ================= Grade 8 ================= */
  skill(9, "g8_exp", "Rules of exponents", "An exponent tells how many times to multiply a number by itself. When you multiply powers of the same base, add the exponents. When you divide, subtract them. Anything to the power 0 is 1.", (R) => {
    const b = ri(R, 2, 9), m = ri(R, 2, 6), n = ri(R, 2, 5), k = ri(R, 0, 3);
    if (k === 0) return { q: b + sup(m) + " × " + b + sup(n) + " equals " + b + " to what power?", ans: m + n, why: "Same base, multiplying: add the exponents. " + m + " + " + n + " = " + (m + n) + "." };
    if (k === 1) return { q: b + sup(m + n) + " ÷ " + b + sup(n) + " equals " + b + " to what power?", ans: m, why: "Same base, dividing: subtract the exponents. " + (m + n) + " − " + n + " = " + m + "." };
    if (k === 2) { const s = ri(R, 2, 5), e = ri(R, 2, 3); return { q: "What is " + s + sup(e) + "?", ans: Math.pow(s, e), why: Array(e).fill(s).join(" × ") + " = " + Math.pow(s, e) + "." }; }
    return { q: "What is " + b + sup(0) + "?", ans: 1, why: "Any number (except 0) to the power 0 is 1." };
  }, "🔺");
  skill(9, "g8_sci", "Scientific notation", "Scientific notation writes a number as a number from 1 to 10 times a power of ten. 4,500 is 4.5 × 10³.", (R) => {
    const m = ri(R, 11, 98) / 10, e = ri(R, 2, 6), big = comma(Math.round(m * Math.pow(10, e)));
    if (R() < 0.5) return { q: "Write " + m + " × 10" + sup(e) + " as an ordinary number.", c: opts(big, comma(Math.round(m * Math.pow(10, e + 1))), comma(Math.round(m * Math.pow(10, e - 1)))), why: "Move the decimal point " + e + " places to the right: " + big + "." };
    return { q: big + " equals " + m + " × 10 to what power?", ans: e, why: "The decimal point moves " + e + " places to get from " + m + " to " + big + "." };
  }, "🔬");
  skill(9, "g8_roots", "Square roots and cube roots", "The square root of a number is what you multiply by itself to get it. The square root of 81 is 9, because 9 × 9 = 81.", (R) => {
    const k = ri(R, 0, 2);
    if (k === 0) { const n = ri(R, 2, 15); return { q: "What is the square root of " + (n * n) + "?", ans: n, why: n + " × " + n + " = " + (n * n) + ", so the square root of " + (n * n) + " is " + n + "." }; }
    if (k === 1) { const n = ri(R, 2, 6); return { q: "What is the cube root of " + (n * n * n) + "?", ans: n, why: n + " × " + n + " × " + n + " = " + (n * n * n) + ", so the cube root is " + n + "." }; }
    const n = ri(R, 2, 11), x = n * n + ri(R, 2, 2 * n - 1);
    return { q: "The square root of " + x + " is between which two whole numbers?", c: opts(n + " and " + (n + 1), (n - 1) + " and " + n, (n + 1) + " and " + (n + 2)), why: n + " × " + n + " = " + (n * n) + " and " + (n + 1) + " × " + (n + 1) + " = " + ((n + 1) * (n + 1)) + ". " + x + " is between them." };
  }, "√");
  skill(9, "g8_linear", "Solving equations", "Get the letters on one side and the numbers on the other. Whatever you do to one side, do to the other.", (R) => {
    const x = ri(R, -5, 9) || 2, a = ri(R, 4, 9), c = ri(R, 1, a - 2), b = ri(R, 1, 12);
    if (R() < 0.5) { const d = (a - c) * x - b; return { q: a + "x − " + b + " = " + cf(c) + " " + (d < 0 ? "− " + (-d) : "+ " + d) + ". What is x?", ans: x, neg: true, why: "Subtract " + cf(c) + " from both sides: " + (a - c) + "x − " + b + " = " + d + ". Add " + b + ": " + (a - c) + "x = " + ((a - c) * x) + ". Divide by " + (a - c) + ": x = " + x + "." }; }
    return { q: a + "(x + " + b + ") = " + (a * (x + b)) + ". What is x?", ans: x, neg: true, why: "Divide both sides by " + a + ": x + " + b + " = " + (x + b) + ". Subtract " + b + ": x = " + x + "." };
  }, "⚖️");
  skill(9, "g8_slope", "Slope", "Slope tells how steep a line is: the change in y divided by the change in x. In y = mx + b, m is the slope and b is where the line crosses the y-axis.", (R) => {
    const m = ri(R, -4, 5) || 2, x1 = ri(R, 0, 3), y1 = ri(R, -3, 6), dx = ri(R, 1, 4), b = ri(R, -6, 9) || 1, k = ri(R, 0, 2);
    if (k === 0) return { q: "What is the slope of the line through (" + x1 + ", " + y1 + ") and (" + (x1 + dx) + ", " + (y1 + m * dx) + ")?", ans: m, neg: true, why: "Change in y: " + (y1 + m * dx) + " − " + sg(y1) + " = " + (m * dx) + ". Change in x: " + dx + ". Slope = " + (m * dx) + " ÷ " + dx + " = " + m + "." };
    const eq = "y = " + cf(m) + " " + (b < 0 ? "− " + (-b) : "+ " + b);
    return k === 1 ? { q: "What is the slope of the line " + eq + "?", ans: m, neg: true, why: "In y = mx + b, the number multiplying x is the slope: " + m + "." }
      : { q: "Where does the line " + eq + " cross the y-axis? Give the y value.", ans: b, neg: true, why: "In y = mx + b, the line crosses the y-axis at b: " + b + "." };
  }, "📈");
  skill(9, "g8_func", "Functions", "A function is a rule that gives exactly one output for each input. To find f(4), put 4 in place of x.", (R) => {
    const a = ri(R, 2, 7), b = ri(R, -9, 9) || 3, x = ri(R, -3, 8);
    return { q: "f(x) = " + a + "x " + (b < 0 ? "− " + (-b) : "+ " + b) + ". What is f(" + x + ")?", ans: a * x + b, neg: true, why: a + " × " + sg(x) + " = " + (a * x) + ". Then " + (a * x) + (b < 0 ? " − " + (-b) : " + " + b) + " = " + (a * x + b) + "." };
  }, "🔣");
  skill(9, "g8_pyth", "The Pythagorean theorem", "In a right triangle, the two short sides squared add up to the long side squared: a² + b² = c².", (R) => {
    const T = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]], t = one(R, T);
    return R() < 0.6 ? { q: "A right triangle has legs of " + t[0] + " and " + t[1] + ". How long is the hypotenuse?", vis: { k: "tri", a: t[0], b: t[1], c: "?" }, ans: t[2], why: t[0] + "² + " + t[1] + "² = " + (t[0] * t[0]) + " + " + (t[1] * t[1]) + " = " + (t[2] * t[2]) + ". The square root of " + (t[2] * t[2]) + " is " + t[2] + "." }
      : { q: "A right triangle has a hypotenuse of " + t[2] + " and one leg of " + t[0] + ". How long is the other leg?", vis: { k: "tri", a: t[0], b: "?", c: t[2] }, ans: t[1], why: t[2] + "² − " + t[0] + "² = " + (t[2] * t[2]) + " − " + (t[0] * t[0]) + " = " + (t[1] * t[1]) + ". The square root of " + (t[1] * t[1]) + " is " + t[1] + "." };
  }, "📐");
  skill(9, "g8_system", "Two equations, two unknowns", "When one equation tells what y equals, put that in place of y in the other equation. Then there is only one unknown to find.", (R) => {
    const k = ri(R, 2, 5), x = ri(R, 2, 8), y = k * x;
    return { q: "y = " + k + "x and x + y = " + (x + y) + ". What is x?", ans: x, why: "Replace y with " + k + "x: x + " + k + "x = " + (x + y) + ", so " + (k + 1) + "x = " + (x + y) + " and x = " + x + ". (Then y = " + y + ".)" };
  }, "🔀");
  skill(9, "g8_volume", "Volume of a cylinder", "A cylinder's volume is the area of its circle base times its height: π × radius × radius × height. Use 3.14 for π.", (R) => {
    const r = ri(R, 2, 6), h = ri(R, 2, 10);
    return { q: "A cylinder has a radius of " + r + " and a height of " + h + ". What is its volume? Use 3.14 for π.", ans: dec(3.14 * r * r * h, 2), dec: true, why: "3.14 × " + r + " × " + r + " × " + h + " = 3.14 × " + (r * r * h) + " = " + dec(3.14 * r * r * h, 2) + "." };
  }, "🥫");

  /* ================= The subject ================= */
  const startFor = function (age) { const g = age <= 8 ? Math.max(0, Math.min(4, age - 4)) : Math.min(9, age - 5); return SK.filter((s) => s.g === g)[0].i; };
  const info = function (st, id) { return st.sk[id] || (st.sk[id] = { n: 0, pass: 0, last: null, m: 0, b: 0, d: 0 }); };
  /* Where a child starts is kept as a place in the list. New skills were put in the list in version
     24, so a place saved before then is moved to the start of the same grade, once. */
  const OLD_START = { 0: 0, 8: 1, 19: 2, 30: 3, 42: 4, 58: 5, 72: 6, 84: 7, 93: 8, 101: 9 };
  const gradeStart = function (g) { return SK.filter((s) => s.g === g)[0].i; };
  const placed = function (st) { if (st.v !== 2) { if (OLD_START[st.from] != null) st.from = gradeStart(OLD_START[st.from]); st.v = 2; } if (!st.fix27) { st.fix27 = 1; restore(st); } return st; };
  /* Version 27, once: saving the level picker used to wipe the progress on the skill in hand, even
     when the level was not changed. A five-year-old had "Counting to 20" as if new, day after day.
     The lesson log still knows, so the skill in hand gets its lessons back. */
  const restore = function (st) {
    const sk = SK.slice(st.from).filter((s) => !(st.sk[s.id] && st.sk[s.id].m))[0];
    if (!sk) return;
    const L = (st.log || []).filter((x) => x.t === sk.name && x.of), k = info(st, sk.id);
    if (L.length <= k.n) return;
    const z = L[L.length - 1];
    k.n = L.length; k.last = z.ok / z.of; k.sum = L.reduce((a, x) => a + x.ok / x.of, 0); k.pass = z.ok / z.of >= 0.75 ? 1 : 0;
    moveOn(st, k, z.d);
  };
  /* When a skill is done with, for now (version 27; before, it took two good lessons in a row, and a
     child right two times in three could stay on one skill for weeks):
     - two good lessons in a row, and it is mastered;
     - after three lessons, a child who is right about two times in three goes on. The skill comes back in review, and
       two misses there bring it back as a lesson;
     - after three lessons with less than that, it is set aside for three lessons, then tried again. */
  const moveOn = function (st, k, now) {
    if (k.pass >= 2 || (k.n >= 3 && k.sum != null && k.sum / k.n >= 0.65)) { k.m = now; k.b = 1; k.d = SUB.day0(now) + 86400000; delete k.wait; return "done"; }
    if (k.n >= 3 && k.n % 3 === 0) { k.wait = (st.n || 0) + 4; return "later"; }
    return "";
  };
  const curOf = function (st) {
    placed(st);
    const open = SK.slice(st.from).filter((s) => !(st.sk[s.id] && st.sk[s.id].m));
    return open.filter((s) => !(st.sk[s.id] && st.sk[s.id].wait > (st.n || 0)))[0] || open[0] || null;
  };
  /* A problem becomes a step: choices for the youngest, a number pad once numbers can be typed. */
  function toStep(p, r, sk, rng, extra) {
    const age = r.age || 7, base = { key: sk.id, sid: sk.id, vis: p.vis || null, why: p.why, hint: p.hint || null };
    if (p.say) base.say = p.say;
    if (p.c) {
      const s = Object.assign(base, { t: "q", q: p.q, c: p.c, a: 0, e: p.e || null, kind: p.kind || null, quietOpts: !!p.quietOpts });
      if (p.hideLabels) s.c = p.c.map(() => "");
      if (!p.e) s.sayC = p.c.map((c) => SUB.speakable(c));
      if (age <= 7) s.sayYes = "Yes!";
      return Object.assign(s, extra || {});
    }
    if (age <= 6 && typeof p.ans === "number" && !p.dec && !p.neg) {
      const c = p.range ? nums(rng, p.ans, p.range[0], p.range[1]) : near(rng, p.ans);
      return Object.assign(base, { t: "q", q: p.q, c: c.map((x) => x + (p.unit === "¢" ? "¢" : "")), a: 0, kind: "num", sayC: c.map((x) => SUB.words(x) + (p.unit === "¢" ? " cents" : "")), sayYes: "Yes! " + SUB.words(p.ans) + ".", sayWhy: SUB.speakable(p.why) }, extra || {});
    }
    return Object.assign(base, { t: "num", q: p.q, ans: p.ans, dec: !!p.dec || /\./.test(String(p.ans)), neg: !!p.neg, unit: p.unit || null, pre: p.pre || null, sayWhy: age <= 7 ? "Yes! " + SUB.words(p.ans) + "." : null }, extra || {});
  }
  function fresh(sk, rng, n, r, extra) {
    const out = [], seen = {};
    for (let tries = 0; out.length < n && tries < n * 12; tries++) { const p = sk.gen(rng); if (seen[p.q + "|" + (p.vis ? JSON.stringify(p.vis) : "")] && tries < n * 10) continue; seen[p.q + "|" + (p.vis ? JSON.stringify(p.vis) : "")] = 1; out.push(toStep(p, r, sk, rng, extra)); }
    return out;
  }
  function teach(sk, rng, r) {
    const ex = sk.gen(rng), ans = ex.c ? (ex.hideLabels && ex.e ? ex.e[0] : ex.c[0]) : (ex.pre || "") + ex.ans + (ex.unit ? " " + ex.unit : "");
    return [
      { t: "card", pic: sk.pic || "🧠", title: sk.name, text: sk.intro, lead: "New idea" },
      { t: "card", vis: ex.vis || null, pic: ex.vis ? null : ex.e ? ex.e[0] : "✏️", title: "Watch how", text: ex.q + "  " + ex.why + (ex.c && !ex.hideLabels ? "  The answer is " + ans + "." : ""), say: SUB.speakable(ex.q) + " " + SUB.speakable(ex.why), btn: "My turn" },
    ];
  }
  /* A young child's math lesson (version 28). The first day: the idea, a problem worked, two done
     together, four alone. Every day after that until the skill is done: one worked, one together, four
     or five alone. A day that went badly brings the whole first day back. After a wrong answer alone, Pip
     works that very problem through (st.work). */
  function lessonShown(sk, rng, r, x, wee) {
    const MS = SUB.mathShow, full = x.n === 0 || (x.last != null && x.last < 0.6), seen = {}, out = [];
    const make = function () { let p, k, t = 0; do { p = sk.gen(rng); k = p.q + JSON.stringify(p.vis || 0) + (p.c ? p.c.join() : ""); } while (seen[k] && ++t < 14); seen[k] = 1; return p; };
    if (full) out.push(MS.idea(sk));
    out.push(MS.worked(sk.id, make(), "Watch me do one", full ? { lead: null } : { lead: sk.name }));
    for (let i = 0; i < (full && !wee ? 2 : 1); i++) { const p = make(), s = toStep(p, r, sk, rng, { lead: "Now you finish it" }); delete s.sid; delete s.key; out.push({ t: "guide", title: i ? "One more together" : "Let's do one together", frames: MS.start(sk.id, p), ask: Object.assign(s, { work: MS.worked(sk.id, p, "Let's look again") }) }); }
    for (let i = 0; i < (full || wee ? 4 : 5); i++) { const p = make(); out.push(toStep(p, r, sk, rng, Object.assign({ prac: sk.id, work: MS.worked(sk.id, p, "Let's look at it together") }, i ? {} : { lead: "Your turn" }))); }
    return out;
  }
  /* Facts in a minute: every other lesson, on facts the child has already mastered or started
     past. Short timed practice on known facts, with the answer shown at once and the child's own
     best to meet or beat, has strong support (IES guide 2021, recommendation 6). Never before 6. */
  const FACTS = [
    ["g1_add20", "Adding", (R) => { const a = ri(R, 1, 10), b = ri(R, 1, 10); return [a + " + " + b, a + b]; }],
    ["g1_sub20", "Subtracting", (R) => { const a = ri(R, 1, 10), b = ri(R, 1, 10); return [(a + b) + " − " + a, b]; }],
    ["g3_mult_a", "Times tables: 0 to 5", (R) => { const a = ri(R, 0, 5), b = ri(R, 0, 10); return [a + " × " + b, a * b]; }],
    ["g3_mult_b", "Times tables: 6 to 9", (R) => { const a = ri(R, 6, 9), b = ri(R, 2, 10); return [a + " × " + b, a * b]; }],
    ["g3_div", "Dividing", (R) => { const a = ri(R, 2, 9), b = ri(R, 1, 10); return [a * b + " ÷ " + a, b]; }]];
  const sprintFor = function (st, age, rng) {
    if (age < 6 || (st.n || 0) % 2 === 0) return null;
    const know = FACTS.filter((f) => BY[f[0]].i < st.from || (st.sk[f[0]] && st.sk[f[0]].m));
    if (!know.length) return null;
    const best = st.best || {}, f = know.slice().sort((a, b) => ((best[a[0]] || {}).at || 0) - ((best[b[0]] || {}).at || 0))[0], list = [];
    for (let i = 0; i < 90; i++) { let x = f[2](rng); for (let k = 0; k < 6 && i && x[0] === list[i - 1][0]; k++) x = f[2](rng); list.push(x); }
    return { t: "sprint", fid: f[0], title: f[1], facts: list, best: (best[f[0]] || {}).n || 0, secs: 60 };
  };
  /* Ages 3 and 4 stay with the Pre-K skills (version 27): when they are all done, one comes back each
     day. Teen numbers and written sums wait for kindergarten age. */
  const curFor = function (r, st, rng) {
    const c = curOf(st);
    if (!SUB.small || !SUB.small(r) || (c && c.g === 0)) return c;
    const pre = SK.filter((s) => s.g === 0);
    return pre[rng ? Math.floor(rng() * pre.length) : (st.n || 0) % pre.length];
  };
  const def = SUB.add({
    id: "math", name: "Math", icon: "🔢", skills: SK, grades: GRADES,
    about: "A ladder of " + "skills from counting to algebra. A new skill starts with a quick check; a child who already knows it moves straight on. Otherwise Pip shows the idea and a worked example, then gives practice with the reason after every answer.",
    init: function (r) { return { from: startFor(r.age || 7), sk: {}, v: 2 }; },
    current: function (r) { return curOf(SUB.state(r, "math")); },
    plan: function (r, now, rng) {
      const st = SUB.state(r, "math"), age = r.age || 7, wee = age <= 4, young = age <= 7;
      const nPrac = wee ? 5 : young ? 6 : 8, steps = [], cur = curFor(r, st, rng);
      /* Ages 3 to 7 (version 28): shown first, done together, then alone. See sub-mathshow.js. */
      const shown = young && cur && SUB.mathShow && SUB.mathShow.has(cur.id), nRev = wee || shown ? 1 : young ? 2 : 3;
      const plan = { title: cur ? cur.name : "Mixed review", pic: cur ? cur.pic : "🏆", minutes: wee ? 4 : young ? 7 : 10, steps: steps, skill: cur ? cur.id : null, tested: [], say: cur ? cur.name : "a mix of everything you know" };
      const dueIds = Object.keys(st.sk).filter((id) => BY[id] && st.sk[id].m && st.sk[id].d <= now).sort((a, b) => st.sk[a].d - st.sk[b].d);
      (cur ? dueIds.slice(0, nRev) : shuffle(rng, Object.keys(st.sk).filter((id) => BY[id] && st.sk[id].m)).slice(0, 8)).forEach((id, i) => {
        fresh(BY[id], rng, 1, r, { review: true, lead: i === 0 ? (cur ? "Warm-up: do you remember?" : "Mixed review") : null }).forEach((s) => steps.push(s));
      });
      if (!cur) return plan;
      const practice = function (sk, n) {
        const x = info(st, sk.id), out = [];
        if (x.n === 0 || (x.last != null && x.last < 0.6) || wee) teach(sk, rng, r).forEach((s) => out.push(s));
        fresh(sk, rng, n || nPrac, r, { prac: sk.id }).forEach((s, i) => out.push(i === 0 && out.length === 0 ? Object.assign(s, { lead: "Practice: " + sk.name }) : s));
        return out;
      };
      /* A new skill starts with three problems and no teaching. All three right: the child knows
         it, and the next skill is checked (up to three in a lesson). Otherwise it is taught. */
      const check = function (sk, depth) {
        const pre = fresh(sk, rng, 3, r, { chk: sk.id });
        pre[0].lead = "Show what you know: " + sk.name;
        return pre.concat([{ t: "branch", go: function (run) {
          const all = pre.every((s) => { const x = run.results[run.acts.indexOf(s)]; return x && x.ok === true; });
          if (!all) { plan.skill = sk.id; plan.title = sk.name; plan.failedPre = true; return practice(sk, Math.max(3, nPrac - 2 - depth * 2)); }
          plan.tested.push(sk.id);
          plan.skill = null;
          const nxt = SK.slice(sk.i + 1).filter((s) => !(st.sk[s.id] && st.sk[s.id].m))[0];
          return nxt && depth < 2 && info(st, nxt.id).n === 0 ? check(nxt, depth + 1) : [];
        } }]);
      };
      if (shown) { plan.shown = true; plan.sub = "math"; steps.push.apply(steps, lessonShown(cur, rng, r, info(st, cur.id), wee)); const sp1 = sprintFor(st, age, rng); if (sp1) steps.push(sp1); return plan; }
      const main = info(st, cur.id).n === 0 && !wee ? check(cur, 0) : practice(cur);
      /* A skill met before and going well: the review problems are mixed in with the practice, so
         the child has to work out what kind of problem each one is (interleaved practice: moderate
         support in Dunlosky and others 2013). While a skill is new they stay apart, as a warm-up. */
      if (!wee && steps.length && main.every((s) => s.prac)) {
        const rev = steps.splice(0);
        main.forEach((s, i) => { delete s.lead; steps.push(s); if (i % 2 === 1 && rev.length) { const x = rev.shift(); x.lead = null; steps.push(x); } });
        rev.forEach((s) => { s.lead = null; steps.push(s); });
        steps[0].lead = "Mixed practice: " + cur.name;
      } else main.forEach((s) => steps.push(s));
      const sp = sprintFor(st, age, rng);
      if (sp) steps.push(sp);
      return plan;
    },
    finish: function (r, plan, res, now) {
      const st = SUB.state(r, "math"), day0 = SUB.day0(now);
      let ok = 0, of = 0, pOk = 0, pOf = 0, msg = "";
      plan.steps.forEach(function (s, i) {
        const x = res[i];
        if (!x || x.ok == null || !s.sid) return;
        of++; if (x.ok) ok++;
        if (s.prac && s.prac === plan.skill) { pOf++; if (x.ok) pOk++; }
        if (s.review) { const k = info(st, s.sid); if (x.ok) { k.b = Math.min(SUB.DAYS.length - 1, (k.b || 1) + 1); k.rw = 0; } else { k.rw = (k.rw || 0) + 1; k.b = 1; if (k.rw >= 2) { k.m = 0; k.pass = 1; k.rw = 0; k.last = 0.5; } } k.d = day0 + SUB.DAYS[k.b] * 86400000; }
      });
      plan.steps.forEach(function (s, i) { const x = res[i]; if (s.t === "sprint" && x && x.sprint != null) { st.best = st.best || {}; const b = st.best[s.fid] || { n: 0 }; b.n = Math.max(b.n, x.sprint); b.at = now; st.best[s.fid] = b; } });
      plan.tested.forEach(function (id) { const k = info(st, id); k.n++; k.pass = 2; k.last = 1; k.m = now; k.b = 2; k.d = day0 + SUB.DAYS[2] * 86400000; });
      if (plan.tested.length) msg = "Already known: " + plan.tested.map((id) => BY[id].name).join(", ") + ".";
      if (plan.skill && pOf) {
        const k = info(st, plan.skill), score = pOk / pOf, sk = BY[plan.skill];
        const was = k.last;
        k.n++; k.last = score;
        /* (a skill begun before version 27 has no sum yet: its last score stands for the lessons before) */
        k.sum = (k.sum != null ? k.sum : (k.n - 1) * (was == null ? score : was)) + score;
        if (score >= 0.75) k.pass++; else k.pass = 0;
        if (k.n === 1 && score >= 0.9 && !plan.failedPre) k.pass = 2;
        const go = moveOn(st, k, now);
        if (go === "done") {
          k.m = now; k.b = 1; k.d = day0 + 86400000;
          const nxt = curOf(st);
          msg += (msg ? " " : "") + (k.pass >= 2 ? "Skill mastered: " + sk.name + "." : "Good work on " + sk.name + ". It will come back in review.") + (nxt ? " Next: " + nxt.name + "." : " That is every skill on the ladder!");
        } else if (go === "later") msg += (msg ? " " : "") + "We will try something new next time, and come back to " + sk.name + " soon.";
        else msg += (msg ? " " : "") + (score >= 0.75 ? "One more good lesson like this and the skill is mastered." : score < 0.6 ? "We will practice this again next time, with the example first." : "A little more practice next time.");
      }
      return { ok: ok, of: of, msg: msg };
    },
    status: function (r) {
      const st = SUB.state(r, "math"), cur = curFor(r, st), top = curOf(st);
      if (cur && top !== cur) return { level: GRADES[0], title: "Counting and shapes, all mixed", pic: "🔢", sub: "Every Pre-K skill is done. Each day one comes back.", minutes: 4, trail: [] };
      if (!cur) return { level: "Grade 8", title: "Every skill mastered", pic: "🏆", sub: "Lessons are now a mixed review of everything.", minutes: 10, trail: [] };
      const mine = SK.filter((s) => s.g === cur.g), done = mine.filter((s) => st.sk[s.id] && st.sk[s.id].m).length, k = st.sk[cur.id];
      return { level: GRADES[cur.g], title: cur.name, pic: cur.pic, sub: "Skill " + (mine.indexOf(cur) + 1) + " of " + mine.length + " in " + GRADES[cur.g] + (k && k.pass === 1 ? ". One good lesson to go." : "."), minutes: (r.age || 7) <= 4 ? 4 : (r.age || 7) <= 7 ? 7 : 10,
        trail: mine.map((s) => ({ name: s.name, pic: s.pic, state: st.sk[s.id] && st.sk[s.id].m ? "done" : s === cur ? "now" : "next" })) };
    },
    levels: function () { return GRADES.map((g, i) => ({ id: String(i), name: g })); },
    levelOf: function (r) { const c = curOf(SUB.state(r, "math")); return String(c ? c.g : 9); },
    setLevel: function (r, id) { const st = SUB.state(r, "math"), first = SK.filter((s) => s.g === +id)[0]; if (first && def.levelOf(r) !== String(id)) { st.from = first.i; st.v = 2; SK.forEach((s) => { if (s.i >= first.i && st.sk[s.id]) delete st.sk[s.id]; }); } },
    warm: function (r) { const p = def.plan(r, Date.now(), SUB.rng(7)); return p.steps.slice(0, 2); },
  });
  def.toStep = toStep;

  /* ================= Pictures (browser only) ================= */
  if (typeof document === "undefined" || !SUB.svg) return;
  const s = SUB.svg, el = RR.platform.el, INK = "#1f2a4d", BLUE = "#3aa7ff", ORANGE = "#ff7a1a", SOFT = "#d6e3f0";
  const box = (w, h, kids, cls) => el("div", { class: "vis " + (cls || "") }, [s("svg", { viewBox: "0 0 " + w + " " + h, width: w, height: h, role: "img" }, kids)]);
  const txt = (x, y, t, size, anchor, fill) => s("text", { x: x, y: y, "font-size": size || 16, "text-anchor": anchor || "middle", fill: fill || INK, "font-family": "Andika, Verdana, sans-serif", "font-weight": 700 }, String(t));
  /* Numbers that appear one after another while Pip counts (v.tick: from, to; v.still: all there). */
  const tick = (node, v, i) => { node.classList.add("tick"); if (v.still) node.classList.add("now"); return node; };
  SUB.vis.tenframe = function (v) {
    const total = (v.n || 0) + (v.n2 || 0), frames = Math.max(v.frames || 1, Math.ceil(total / 10)), kids = [];
    for (let f = 0; f < frames; f++) for (let i = 0; i < 10; i++) {
      const x = 8 + f * 262 + (i % 5) * 48, y = 8 + Math.floor(i / 5) * 48, k = f * 10 + i;
      kids.push(s("rect", { x: x, y: y, width: 48, height: 48, fill: (v.full && k < 10) || (v.empty && k >= total && k < 10) ? "#ffe08a" : "#fff", stroke: INK, "stroke-width": 3 }));
      if (k < total) {
        const dot = s("circle", { cx: x + 24, cy: y + 24, r: 16, fill: k < (v.n || 0) ? BLUE : ORANGE });
        kids.push(dot);
        const gone = v.cross && k >= total - v.cross;
        if (gone) { dot.setAttribute("fill", "#c5ccd6"); kids.push(s("path", { d: "M" + (x + 10) + " " + (y + 10) + "l28 28m0 -28l-28 28", stroke: "#d64550", "stroke-width": 5, "stroke-linecap": "round" })); }
        const nth = k + 1 - (v.off || 0), lab = () => s("text", { x: x + 24, y: y + 31, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "#fff", "pointer-events": "none" }, String(nth));
        if (v.tick && k + 1 >= v.tick[0] && k + 1 <= v.tick[1]) kids.push(tick(lab(), v, k + 1 - v.tick[0]));
        else if (v.num && k < v.num) kids.push(lab());
        /* Counting: a tapped dot turns and wears its number, so none is counted twice. */
        if (v.count) {
          const num = s("text", { x: x + 24, y: y + 31, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "#fff", "pointer-events": "none" });
          dot.style.cursor = "pointer"; kids.push(num);
          dot.addEventListener("click", function () { if (num.textContent) return; const n = (dot.ownerSVGElement.__n = (dot.ownerSVGElement.__n || 0) + 1); num.textContent = String(n); dot.setAttribute("fill", "#2e9e5b"); if (RR.platform) { RR.platform.Sfx.wake(); RR.platform.Sfx.tone([[380 + n * 22, 0.07]]); } });
        }
      }
    }
    return box(frames * 262, 112, kids);
  };
  SUB.vis.blocks = function (v) {
    const kids = []; let x = 6;
    for (let i = 0; i < (v.h || 0); i++) { kids.push(s("rect", { x: x, y: 6, width: 100, height: 100, fill: "#bfe3ff", stroke: INK, "stroke-width": 2 })); for (let g = 1; g < 10; g++) { kids.push(s("line", { x1: x + g * 10, y1: 6, x2: x + g * 10, y2: 106, stroke: INK, "stroke-width": 0.5 })); kids.push(s("line", { x1: x, y1: 6 + g * 10, x2: x + 100, y2: 6 + g * 10, stroke: INK, "stroke-width": 0.5 })); } x += 108; }
    for (let i = 0; i < (v.t || 0); i++) { kids.push(s("rect", { x: x, y: 6, width: 12, height: 100, fill: BLUE, stroke: INK, "stroke-width": 2 })); for (let g = 1; g < 10; g++) kids.push(s("line", { x1: x, y1: 6 + g * 10, x2: x + 12, y2: 6 + g * 10, stroke: INK, "stroke-width": 1 })); x += 18; }
    x += 10;
    for (let i = 0; i < (v.o || 0); i++) { kids.push(s("rect", { x: x + (i % 5) * 16, y: 78 - Math.floor(i / 5) * 16 + 16, width: 12, height: 12, fill: ORANGE, stroke: INK, "stroke-width": 2 })); }
    if (v.label != null) kids.push(txt((x + 90) / 2, 136, v.label, 24));
    return box(x + 90, v.label != null ? 146 : 112, kids);
  };
  SUB.vis.clock = function (v) {
    const kids = [s("circle", { cx: 90, cy: 90, r: 84, fill: "#fff", stroke: INK, "stroke-width": 5 })];
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; kids.push(txt(90 + 66 * Math.sin(a), 96 - 66 * Math.cos(a), i, 17)); }
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = i % 5 ? 80 : 76; kids.push(s("line", { x1: 90 + r1 * Math.sin(a), y1: 90 - r1 * Math.cos(a), x2: 90 + 84 * Math.sin(a), y2: 90 - 84 * Math.cos(a), stroke: INK, "stroke-width": i % 5 ? 1 : 2.5 })); }
    const ma = v.m * Math.PI / 30, ha = ((v.h % 12) + v.m / 60) * Math.PI / 6;
    kids.push(s("line", { x1: 90, y1: 90, x2: 90 + 38 * Math.sin(ha), y2: 90 - 38 * Math.cos(ha), stroke: INK, "stroke-width": v.hl === "h" ? 10 : 7, "stroke-linecap": "round", opacity: v.hl === "m" ? 0.22 : 1 }));
    kids.push(s("line", { x1: 90, y1: 90, x2: 90 + 58 * Math.sin(ma), y2: 90 - 58 * Math.cos(ma), stroke: ORANGE, "stroke-width": v.hl === "m" ? 7 : 4, "stroke-linecap": "round", opacity: v.hl === "h" ? 0.22 : 1 }));
    kids.push(s("circle", { cx: 90, cy: 90, r: 5, fill: INK }));
    return box(180, 180, kids);
  };
  SUB.vis.coins = function (v) {
    const C = { Q: ["quarter", 30, "#c9ced6"], D: ["dime", 20, "#dfe3ea"], N: ["nickel", 25, "#c9ced6"], P: ["penny", 22, "#d98b4a"] }, kids = [];
    let x = 6;
    (v.list || []).forEach(function (k) { const c = C[k]; kids.push(s("circle", { cx: x + c[1], cy: 40, r: c[1], fill: c[2], stroke: INK, "stroke-width": 2.5 })); kids.push(txt(x + c[1], 44, c[0], c[1] < 24 ? 10 : 11)); x += c[1] * 2 + 8; });
    return box(Math.max(80, x), 80, kids, "wide");
  };
  SUB.vis.bar = function (v) {
    const kids = [], W = 320;
    (v.bars || []).forEach(function (b, bi) {
      const y = 8 + bi * 52, w = W / b[1];
      for (let i = 0; i < b[1]; i++) kids.push(s("rect", { x: 6 + i * w, y: y, width: w, height: 40, fill: i < b[0] ? BLUE : "#fff", stroke: INK, "stroke-width": 2.5 }));
    });
    return box(W + 12, 8 + (v.bars || []).length * 52, kids);
  };
  SUB.vis.line = function (v) {
    const W = 360, kids = [s("line", { x1: 20, y1: 36, x2: W - 20, y2: 36, stroke: INK, "stroke-width": 3 })], d = v.den || 1;
    for (let i = 0; i <= d; i++) { const x = 20 + (W - 40) * i / d; kids.push(s("line", { x1: x, y1: 26, x2: x, y2: 46, stroke: INK, "stroke-width": i === 0 || i === d ? 3 : 2 })); }
    kids.push(txt(20, 66, 0)); kids.push(txt(W - 20, 66, 1));
    if (v.mark != null) kids.push(s("circle", { cx: 20 + (W - 40) * v.mark / d, cy: 36, r: 9, fill: ORANGE, stroke: INK, "stroke-width": 2 }));
    return box(W, 76, kids);
  };
  SUB.vis.graph = function (v) {
    const n = v.labels.length, kids = [];
    if (v.pic) {
      v.labels.forEach(function (l, i) { if (v.hl && v.hl.indexOf(i) >= 0) kids.push(s("rect", { x: 4, y: 7 + i * 34, width: 312, height: 33, rx: 8, fill: "#ffe08a" })); kids.push(txt(70, 30 + i * 34, l, 15, "end")); for (let k = 0; k < v.vals[i]; k++) kids.push(txt(92 + k * 26, 31 + i * 34, v.pic, 18)); });
      return box(320, 14 + n * 34, kids);
    }
    const step = v.step || 1, max = Math.max.apply(null, v.vals), top = Math.ceil(max / step) * step, H = 150, x0 = 44, bw = 46;
    for (let t = 0; t <= top; t += step) { const y = 8 + H - H * t / top; kids.push(s("line", { x1: x0, y1: y, x2: x0 + n * (bw + 14) + 6, y2: y, stroke: SOFT, "stroke-width": 1.5 })); kids.push(txt(x0 - 8, y + 5, t, 13, "end")); }
    v.labels.forEach(function (l, i) { const h = H * v.vals[i] / top, x = x0 + 10 + i * (bw + 14); kids.push(s("rect", { x: x, y: 8 + H - h, width: bw, height: h, fill: BLUE, stroke: INK, "stroke-width": 2 })); kids.push(txt(x + bw / 2, H + 28, l, 13)); });
    kids.push(s("line", { x1: x0, y1: 8, x2: x0, y2: 8 + H, stroke: INK, "stroke-width": 2.5 })); kids.push(s("line", { x1: x0, y1: 8 + H, x2: x0 + n * (bw + 14) + 6, y2: 8 + H, stroke: INK, "stroke-width": 2.5 }));
    return box(x0 + n * (bw + 14) + 14, H + 38, kids);
  };
  SUB.vis.grid = function (v) {
    const c = Math.min(34, Math.floor(300 / v.w)), kids = [];
    for (let y = 0; y < v.h; y++) for (let x = 0; x < v.w; x++) kids.push(s("rect", { x: 6 + x * c, y: 6 + y * c, width: c, height: c, fill: "#bfe3ff", stroke: INK, "stroke-width": 1.5 }));
    return box(12 + v.w * c, 12 + v.h * c, kids);
  };
  SUB.vis.rect = function (v) {
    const sc = Math.min(18, 240 / v.w), w = v.w * sc, h = Math.max(40, v.h * sc);
    return box(w + 80, h + 50, [s("rect", { x: 40, y: 8, width: w, height: h, fill: "#bfe3ff", stroke: INK, "stroke-width": 3 }), txt(40 + w / 2, h + 32, v.w, 17), txt(22, 14 + h / 2, v.h, 17)]);
  };
  SUB.vis.shape = function (v) {
    const P = { triangle: "90,12 168,150 12,150", square: "30,20 150,20 150,140 30,140", rectangle: "10,40 170,40 170,130 10,130", pentagon: "90,10 170,70 140,155 40,155 10,70", hexagon: "50,14 130,14 172,84 130,154 50,154 8,84" };
    return box(180, 165, [s("polygon", { points: P[v.name] || P.square, fill: "#ffd23f", stroke: INK, "stroke-width": 4, "stroke-linejoin": "round" })].concat((function () {
      /* Each side gets its number, going around. */
      const q = (P[v.name] || P.square).split(" ").map((c) => c.split(",").map(Number)), out = [];
      for (let i = 0; i < (v.sides || 0) && i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; out.push(tick(s("g", {}, [s("circle", { cx: mx, cy: my, r: 13, fill: ORANGE, stroke: "#fff", "stroke-width": 2 }), txt(mx, my + 6, i + 1, 17, "middle", "#fff")]), v, i)); }
      return out;
    })()));
  };
  SUB.vis.array = function (v) {
    const kids = [];
    for (let y = 0; y < v.r; y++) for (let x = 0; x < v.c; x++) kids.push(s("circle", { cx: 18 + x * 30, cy: 18 + y * 30, r: 11, fill: BLUE, stroke: INK, "stroke-width": 2 }));
    return box(6 + v.c * 30, 6 + v.r * 30, kids);
  };
  SUB.vis.coord = function (v) {
    const m = v.max || 9, c = 24, kids = [];
    for (let i = 0; i <= m; i++) { kids.push(s("line", { x1: 30 + i * c, y1: 10, x2: 30 + i * c, y2: 10 + m * c, stroke: i ? SOFT : INK, "stroke-width": i ? 1.5 : 3 })); kids.push(s("line", { x1: 30, y1: 10 + i * c, x2: 30 + m * c, y2: 10 + i * c, stroke: i === m ? INK : SOFT, "stroke-width": i === m ? 3 : 1.5 })); kids.push(txt(30 + i * c, 28 + m * c, i, 12)); if (i) kids.push(txt(18, 14 + (m - i) * c, i, 12)); }
    kids.push(s("circle", { cx: 30 + v.x * c, cy: 10 + (m - v.y) * c, r: 7, fill: ORANGE, stroke: INK, "stroke-width": 2 }));
    return box(44 + m * c, 36 + m * c, kids);
  };
  SUB.vis.angle = function (v) {
    const a = v.deg * Math.PI / 180, x = 40 + 130 * Math.cos(a), y = 130 - 130 * Math.sin(a), kids = [s("line", { x1: 40, y1: 130, x2: 200, y2: 130, stroke: INK, "stroke-width": 4, "stroke-linecap": "round" }), s("line", { x1: 40, y1: 130, x2: x, y2: y, stroke: INK, "stroke-width": 4, "stroke-linecap": "round" })];
    if (v.deg === 90) kids.push(s("rect", { x: 40, y: 110, width: 20, height: 20, fill: "none", stroke: ORANGE, "stroke-width": 3 }));
    else kids.push(s("path", { d: "M 70 130 A 30 30 0 0 0 " + (40 + 30 * Math.cos(a)) + " " + (130 - 30 * Math.sin(a)), fill: "none", stroke: ORANGE, "stroke-width": 3 }));
    return box(210, 145, kids);
  };
  /* A whole-number line: marks every "step", labels on all of them or only on "show", a dot at "mark". */
  SUB.vis.nline = function (v) {
    const W = 560, x = (n) => 24 + (n - v.lo) / (v.hi - v.lo) * (W - 48), kids = [SUB.svg("line", { x1: 12, y1: 44, x2: W - 12, y2: 44, stroke: "#3b4a63", "stroke-width": 4, "stroke-linecap": "round" })];
    for (let n = v.lo; n <= v.hi; n += v.step) {
      const lab = !v.show || v.show.indexOf(n) >= 0;
      kids.push(SUB.svg("line", { x1: x(n), y1: lab ? 32 : 37, x2: x(n), y2: lab ? 56 : 51, stroke: "#3b4a63", "stroke-width": 3 }));
      if (lab) kids.push(SUB.svg("text", { x: x(n), y: 80, "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: "#22304a" }, String(n)));
    }
    kids.push(SUB.svg("circle", { cx: x(v.mark), cy: 44, r: 10, fill: "#e4572e", stroke: "#fff", "stroke-width": 3 }));
    if (!v.jump) return box(W, 90, kids, "wide");
    /* Jumps, one after another, each a hop over the line. */
    const d = v.jump[1] > v.jump[0] ? 1 : -1, n = Math.abs(v.jump[1] - v.jump[0]);
    for (let i = 0; i < n; i++) { const a = x(v.jump[0] + d * i), b = x(v.jump[0] + d * (i + 1)); kids.push(tick(SUB.svg("path", { d: "M" + a + " 30Q" + (a + b) / 2 + " -10 " + b + " 30", fill: "none", stroke: ORANGE, "stroke-width": 4, "stroke-linecap": "round" }), v, i)); }
    return el("div", { class: "vis wide" }, [s("svg", { viewBox: "0 -4 " + W + " 94", width: W, height: 94, role: "img" }, kids)]);
  };
  /* Numbers in a line. hl: the one that is meant; at: where we start; ask: the hidden one. */
  SUB.vis.strip = function (v) {
    const w = 62, kids = [];
    v.list.forEach(function (n, i) {
      const hid = i === v.ask, on = i === v.hl;
      kids.push(s("rect", { x: 4 + i * w, y: 22, width: w - 6, height: 56, rx: 10, fill: on ? "#2e9e5b" : i === v.at ? BLUE : "#fff", stroke: hid ? ORANGE : INK, "stroke-width": 3, "stroke-dasharray": hid ? "7 5" : null }));
      kids.push(txt(1 + i * w + w / 2, 59, hid ? "?" : n, n > 99 ? 22 : 27, "middle", on || i === v.at ? "#fff" : hid ? ORANGE : INK));
    });
    const to = v.hl != null ? v.hl : v.step ? v.ask : null;
    if (v.at != null && to != null && Math.abs(to - v.at) === 1) { const a = 1 + v.at * w + w / 2, b = 1 + to * w + w / 2; kids.push(s("path", { d: "M" + a + " 18Q" + (a + b) / 2 + " -6 " + b + " 16", fill: "none", stroke: ORANGE, "stroke-width": 4, "stroke-linecap": "round" })); kids.push(s("path", { d: "M" + (b - 7) + " 9L" + b + " 18L" + (b + 7) + " 9", fill: "none", stroke: ORANGE, "stroke-width": 4, "stroke-linecap": "round" })); }
    return box(6 + v.list.length * w, 84, kids, "wide");
  };
  /* Rows lined up one over the other, to compare. rows: [how many, name]; extra: count what sticks out. */
  SUB.vis.rows = function (v) {
    const c = 34, most = Math.max.apply(null, v.rows.map((r) => r[0]).concat(1)), few = Math.min.apply(null, v.rows.map((r) => r[0])), kids = [], x0 = 78;
    v.rows.forEach(function (r, i) {
      const y = 6 + i * 46;
      if (v.hl === i) kids.push(s("rect", { x: 2, y: y - 2, width: x0 + most * c + 6, height: 42, rx: 10, fill: "#ffe08a" }));
      kids.push(txt(x0 - 12, y + 26, r[1], String(r[1]).length > 3 ? 17 : 24, "end"));
      for (let k = 0; k < r[0]; k++) {
        const x = x0 + k * c;
        kids.push(v.e ? txt(x + 16, y + 28, v.e, 25) : s("circle", { cx: x + 16, cy: y + 19, r: 14, fill: i ? ORANGE : BLUE, stroke: INK, "stroke-width": 2 }));
        if (v.extra && k >= few) kids.push(tick(s("g", {}, [s("circle", { cx: x + 16, cy: y + 19, r: 15, fill: "#2e9e5b", stroke: INK, "stroke-width": 2 }), txt(x + 16, y + 25, k - few + 1, 16, "middle", "#fff")]), v, k - few));
      }
    });
    return box(x0 + most * c + 10, 4 + v.rows.length * 46, kids, "wide");
  };
  /* Pictures at their own sizes: [picture, size, name]. */
  SUB.vis.pics = function (v) { return el("div", { class: "vis mpics" }, v.list.map((p) => el("div", { class: "mpic" }, [el("span", { style: "font-size:" + (p[1] * 2.1).toFixed(1) + "rem", text: p[0] }), p[2] != null ? el("b", { text: p[2] || "\u00a0" }) : null]))); };
  /* Two pictures side by side. */
  SUB.vis.both = function (v) { return el("div", { class: "vis mboth" }, v.list.map((x) => SUB.draw(x))); };
  SUB.vis.ruler = function (v) {
    const m = v.max || 12, u = 26, kids = [s("rect", { x: 10, y: 8, width: v.len * u, height: 22, fill: ORANGE, stroke: INK, "stroke-width": 2 }), s("rect", { x: 10, y: 38, width: m * u, height: 34, fill: "#fff3c4", stroke: INK, "stroke-width": 2 })];
    for (let i = 0; i <= m; i++) { kids.push(s("line", { x1: 10 + i * u, y1: 38, x2: 10 + i * u, y2: 52, stroke: INK, "stroke-width": 2 })); kids.push(txt(10 + i * u, 68, i, 12)); }
    return box(20 + m * u, 80, kids, "wide");
  };
  SUB.vis.tri = function (v) {
    return box(230, 150, [s("polygon", { points: "30,120 190,120 30,20", fill: "#bfe3ff", stroke: INK, "stroke-width": 3 }), s("rect", { x: 30, y: 104, width: 16, height: 16, fill: "none", stroke: ORANGE, "stroke-width": 2.5 }), txt(110, 142, v.b, 16), txt(16, 76, v.a, 16), txt(124, 62, v.c, 16)]);
  };
})();
