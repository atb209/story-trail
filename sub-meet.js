/* Story Trail: things shown before they are asked about (version 29), for children of 3 to 7.

   A father (Jan 1, 2027): "it asks what a ruler measures, without explaining what it is first." One card
   named a ruler, a scale and a clock in one breath, next to a picture of a scale. So:
   1. MEET. A thing a lesson leans on that a five-year-old may not know gets a card of its own, with
      its picture, before the card that uses it: { lesson: [[which card it goes before, picture, text]] }.
   2. PICTURES. While Pip reads a card, the picture changes with each sentence to the things named in
      it (SUB.picsFor). A sentence that says something is NOT there keeps the card's own picture.
   No screen code here, so tests need no browser. */
(function () {
  "use strict";
  const RR = window.RR, SUB = RR.subjects;
  const MEET = {
    stem: {
      lt5: [[2, "🍎", "Apples and bananas are both fruit, so they can go in one group. A car is not a fruit."]],
      lt7: [[0, "🍎", "Drop an apple, and it falls down. Something pulls it down. That pull is called gravity."]],
      lt12: [[2, "🏗️", "This is a crane. It is a very tall machine. It lifts heavy things up high when people build."]],
      lt25: [[2, "🛰️", "This is a satellite. It is a machine that flies around the Earth, up in space."]],
      lt34: [[2, "🍵", "A thermos is a bottle with thick walls and a tight lid. Soup stays hot inside it."]],
    },
    science: {
      ls46: [[2, "🌵", "A burr is a prickly seed. It has tiny hooks all over it."]],
      ls56: [[0, "🚒", "A siren is the loud sound a fire truck makes."], [2, "🗼", "A lighthouse is a tall tower by the sea. It has a very bright light at the top."]],
      ls53: [[0, "🌋", "A volcano is a mountain that can burst open. Hot melted rock comes out. We say it erupts."], [1, "🏞️", "A canyon is a very deep valley with steep, rocky sides."]],
      ls50: [[1, "📺", "A forecast tells us what the weather will be tomorrow."]],
    },
    history: {
      lh3: [[1, "🏕️", "A tipi is a tall tent shaped like a cone. A longhouse is a long house made of wood. Many families lived in one."]],
      lh4: [[2, "🌽", "Harvest is the time when the food in the fields is ready to pick."]],
      lh5: [[2, "🏛️", "A president is the person people choose to lead the whole country."]],
      lh9: [[2, "🔥", "A torch is a stick with fire at the top. People held it up high to see at night."]],
      lh6: [[0, "🛖", "A log cabin is a small house made of tree trunks, stacked up."]],
      lh8: [[1, "⛪", "A pastor is a person who leads a church. A march is when many people walk together to say that something must change."]],
      lh11: [[0, "👨‍🚀", "An astronaut is a person who goes to space."]],
    },
    bible: {
      lb5: [[0, "⛓️", "A slave is a person who is made to work and is not free. It is very wrong to do that to anyone."]],
      lb8: [[2, "🪨", "A sling is a strip of leather. You put a stone in it, swing it around, and let go. The stone flies fast."]],
      lb9: [[1, "🦁", "A den is a deep hole or a cave where lions live."]],
      lb11: [[1, "🐄", "An inn is a house where travelers sleep. A manger is a box that holds hay for cows and sheep to eat."]],
      lb14: [[2, "🏠", "An inn is a house where travelers can sleep and eat."]],
      lb16: [[1, "🪨", "A tomb is a small cave where people laid someone who had died."]],
    },
  };
  /* Cards written again, one thing to a card. */
  const AGAIN = {
    stem: {
      lt6: { 2: [["📏", "This is a ruler. It is a long, flat stick with numbers on it."], ["📏", "Put the ruler next to a pencil. The numbers tell you how long the pencil is. A ruler measures how long."],
        ["⚖️", "This is a scale. Put something on it, and it tells you how heavy it is. A scale measures how heavy."], ["🕐", "This is a clock. A clock measures time."], ["🚌", "You can measure with your eyes too. A bike is long. A bus is much longer!"]] },
      lt20: { 1: [["🪟", "Each material is good at different jobs. Glass is see-through, so it makes good windows."], ["👢", "Rubber keeps water out, so it makes good rain boots. Rubber is bouncy too, so it makes good balls."], ["🔨", "Metal is hard and strong, so it makes a good hammer."]] },
    },
  };
  SUB.MEET = MEET;
  Object.keys(MEET).concat(Object.keys(AGAIN)).filter(function (x, i, a) { return a.indexOf(x) === i; }).forEach(function (id) {
    const def = SUB.by[id];
    if (!def || !def.content) return;
    def.content.lessons.little.forEach(function (l) {
      const m = (MEET[id] || {})[l.id] || [], w = (AGAIN[id] || {})[l.id] || {}, out = [];
      l.cards.forEach(function (c, i) {
        m.forEach(function (x) { if (x[0] === i) out.push([x[1], x[2]]); });
        if (w[i]) w[i].forEach(function (x) { out.push(x); }); else out.push(c);
      });
      l.cards = out;
    });
  });

  /* Word → picture. Only words with one plain meaning in these lessons. */
  const P = {};
  ("puppy 🐶|puppies 🐶|dog 🐶|kitten 🐱|cat 🐱|calf 🐮|calves 🐮|cow 🐄|horse 🐴|pig 🐷|sheep 🐑|goat 🐐|chick 🐥|chicken 🐔|hen 🐔|rooster 🐓|duck 🦆|bird 🐦|eagle 🦅|owl 🦉|penguin 🐧|parrot 🦜|fish 🐟|shark 🦈|whale 🐋|octopus 🐙|turtle 🐢|frog 🐸|snake 🐍|lizard 🦎|crocodile 🐊|dinosaur 🦕|elephant 🐘|lion 🦁|tiger 🐯|bear 🐻|rabbit 🐰|squirrel 🐿️|deer 🦌|fox 🦊|monkey 🐒|giraffe 🦒|camel 🐪|bat 🦇|mouse 🐭|bee 🐝|hive 🐝|ant 🐜|ants 🐜|beetle 🪲|butterfly 🦋|butterflies 🦋|caterpillar 🐛|spider 🕷️|worm 🪱|snail 🐌|nest 🪹|egg 🥚|feather 🪶|" +
   "tree 🌳|flower 🌸|seed 🌰|leaf 🍃|leaves 🍃|grass 🌱|cactus 🌵|mushroom 🍄|apple 🍎|banana 🍌|lemon 🍋|berries 🫐|carrot 🥕|corn 🌽|vegetable 🥦|fruit 🍎|bread 🍞|milk 🥛|juice 🧃|cookie 🍪|candy 🍬|cheese 🧀|soup 🍲|ice 🧊|salt 🧂|nut 🌰|honey 🍯|water 💧|" +
   "sun ☀️|moon 🌙|star ⭐|cloud ☁️|rain 🌧️|snow ❄️|wind 🌬️|rainbow 🌈|lightning ⚡|thunderstorm ⛈️|tornado 🌪️|fire 🔥|mountain ⛰️|volcano 🌋|island 🏝️|beach 🏖️|desert 🏜️|ocean 🌊|sea 🌊|river 🏞️|lake 🏞️|rock 🪨|stone 🪨|earth 🌍|planet 🪐|" +
   "eye 👀|ear 👂|nose 👃|tongue 👅|hand ✋|hands ✋|tooth 🦷|teeth 🦷|bone 🦴|brain 🧠|heart ❤️|lung 🫁|muscle 💪|baby 👶|" +
   "car 🚗|bus 🚌|bike 🚲|truck 🚚|train 🚂|boat ⛵|sailboat ⛵|ship 🚢|airplane ✈️|plane ✈️|rocket 🚀|satellite 🛰️|wheel 🛞|wagon 🛒|scooter 🛴|crane 🏗️|bridge 🌉|tower 🗼|house 🏠|school 🏫|church ⛪|castle 🏰|hospital 🏥|farm 🚜|" +
   "ball ⚽|balloon 🎈|kite 🪁|brick 🧱|box 📦|basket 🧺|cup 🥤|spoon 🥄|book 📕|pencil ✏️|crayon 🖍️|scissors ✂️|hammer 🔨|screwdriver 🪛|screw 🔩|nail 📌|gear ⚙️|magnet 🧲|ruler 📏|scale ⚖️|seesaw ⚖️|clock 🕐|mirror 🪞|flashlight 🔦|lamp 💡|candle 🕯️|battery 🔋|phone 📱|telephone ☎️|computer 💻|robot 🤖|camera 📷|photo 📷|drum 🥁|bell 🔔|whistle 📯|flag 🇺🇸|map 🗺️|globe 🌍|door 🚪|window 🪟|umbrella ☂️|coat 🧥|raincoat 🧥|sock 🧦|shoe 👟|boot 👢|hat 🎩|helmet ⛑️|soap 🧼|toothbrush 🪥|bed 🛏️|ladder 🪜|rope 🪢|parachute 🪂|toy 🧸|money 💵|penny 🪙|crown 👑|king 👑|tent ⛺|trash 🗑️|" +
   "farmer 👨‍🌾|firefighter 🧑‍🚒|doctor 🧑‍⚕️|nurse 🧑‍⚕️|teacher 🧑‍🏫|astronaut 👩‍🚀|scientist 🧑‍🔬|engineer 👷|angel 👼|shepherd 🐑|triangle 🔺|circle 🔵|square 🟦")
    .split("|").forEach(function (x) { const i = x.indexOf(" "); P[x.slice(0, i)] = x.slice(i + 1); });
  const look = function (w) { if (w === "scales") return null; return P[w] || P[w.replace(/s$/, "")] || P[w.replace(/es$/, "")] || null; };
  /* The pictures for a sentence, in the order the things are named: three at most, none twice. */
  SUB.picsFor = function (sentence) {
    if (/\b(no|not|never|cannot|without|nothing|nobody)\b|n't\b/i.test(sentence)) return [];
    const out = [];
    String(sentence).split(/[^A-Za-z']+/).filter(Boolean).forEach(function (w0, i) { if (i && /^[A-Z]/.test(w0) && w0 !== "Earth") return; const w = w0.toLowerCase(), e = look(w.replace(/'s$/, "")); if (e && out.indexOf(e) < 0 && out.length < 3) out.push(e); });
    return out;
  };
  SUB.sentences = function (text) { return String(text).split(/(?<=[.!?]["”’]?)\s+(?=["“A-Z0-9])/).filter(Boolean); };
})();
