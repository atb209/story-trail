/* Letter Friends: every lowercase letter drawn so that its shape IS a picture of a thing that
   starts with its sound (s is a snake, m is two mountains, c is a curled-up cat). Children learn
   letter sounds about twice as well with pictures built into the letter as with a picture next to
   it (Ehri, Deffner & Wilce 1984; Shmidman & Ehri 2010; Roberts & Sadler 2018–19). The picture
   fades as the letter becomes familiar.

   The same stroke paths, in handwriting order and direction, are used to show how to write each
   letter and to check tracing and writing.

   Coordinates: a 100 × 120 box. Tall letters start at y = 12, small letters at y = 48, the line
   they sit on is y = 96 and tails go down to y = 116. */
(function (root) {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#1f2a4d";

  const A = {};

  /* key: the picture word (starts with the sound; x ends with it). mouth: how the mouth looks.
     tip: how to make the sound, in a child's words. act: something to do with the body while
     saying it. dir: how to write it, said while it is drawn. */
  A.letters = {
    a: { key: "apple", emoji: "🍎", color: "#e53935", mouth: "open", tip: "Open your mouth wide, like you are taking a big bite.", act: "Take a big bite of a pretend apple.", dir: "Around like a c. Then up, and down.",
      strokes: ["M68,58 C64,49 57,47 50,47 C38,47 31,58 31,72 C31,86 39,96 50,96 C61,96 68,87 68,72", "M68,48 L68,96"],
      over: '<path d="M52,47 C52,42 53,38 56,33" stroke="#6d4c41" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M55,37 C60,28 71,28 74,33 C68,40 61,41 55,37 Z" fill="#43a047" stroke="#1f2a4d" stroke-width="1.5"/><path d="M39,66 C40,61 43,58 47,57" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>' },
    b: { key: "ball", emoji: "⚾", color: "#1e88e5", colors: ["#a1887f", "#1e88e5"], mouth: "lips", tip: "Press your lips together, then pop them open.", act: "Bounce a pretend ball.", dir: "Down the tall stick. Back up, and around.",
      strokes: ["M34,12 L34,96", "M34,66 C38,53 46,47 54,47 C66,47 71,59 71,72 C71,86 65,96 54,96 C44,96 36,89 34,80"],
      over: '<path d="M30,82 L38,82 M30,88 L38,88" stroke="#5d4037" stroke-width="2"/><path d="M58,52 C52,62 52,82 58,92" stroke="#fff" stroke-width="2.2" fill="none" stroke-dasharray="3 3"/>' },
    c: { key: "cat", emoji: "🐱", color: "#fb8c00", mouth: "back", tip: "Open your mouth and make a little click at the back.", act: "Make cat ears on your head with your hands.", dir: "Start at the top. Go around, and stop.",
      strokes: ["M68,56 C63,49 57,47 50,47 C38,47 31,58 31,72 C31,86 39,96 50,96 C57,96 63,93 68,87"],
      over: '<path d="M62,46 L64,34 L71,42 Z M71,42 L78,35 L78,47 Z" fill="#fb8c00" stroke="#1f2a4d" stroke-width="1.5" stroke-linejoin="round"/><circle cx="71" cy="50" r="9" fill="#fb8c00" stroke="#1f2a4d" stroke-width="1.5"/><circle cx="68" cy="49" r="1.6" fill="#1f2a4d"/><circle cx="74.5" cy="49" r="1.6" fill="#1f2a4d"/><path d="M70,53 L73,53 L71.5,55 Z" fill="#ec407a"/><path d="M76,53 L84,51 M76,55 L84,56 M66,53 L59,51" stroke="#1f2a4d" stroke-width="0.9"/><path d="M68,88 C78,84 84,92 78,99 C75,102 71,101 72,97" stroke="#fb8c00" stroke-width="5" fill="none" stroke-linecap="round"/>' },
    d: { key: "drum", emoji: "🥁", color: "#d32f2f", colors: ["#d32f2f", "#a1887f"], mouth: "tip", tip: "Put your tongue up behind your top teeth, then let go.", act: "Bang on a pretend drum.", dir: "Around like a c. Then up tall, and down.",
      strokes: ["M66,58 C62,49 56,47 50,47 C38,47 31,58 31,72 C31,86 39,96 50,96 C61,96 66,87 66,72", "M66,12 L66,96"],
      over: '<path d="M38,72 L43,64 L48,80 L53,64 L58,80 L61,72" stroke="#ffca28" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="66" cy="11" r="6.5" fill="#ffe0b2" stroke="#1f2a4d" stroke-width="1.5"/>' },
    e: { key: "egg", emoji: "🥚", color: "#f4a261", mouth: "mid", tip: "Smile a little and open your mouth.", act: "Crack a pretend egg.", dir: "Across. Then around.",
      strokes: ["M33,72 L68,72 C68,57 60,47 50,47 C38,47 31,58 31,72 C31,86 39,96 51,96 C58,96 64,93 68,88"],
      over: '<ellipse cx="50" cy="61" rx="8" ry="6" fill="#ffd54f" stroke="#f57f17" stroke-width="1"/><path d="M73,80 L77,77 L76,83 L80,81" stroke="#1f2a4d" stroke-width="1.2" fill="none"/>' },
    f: { key: "flower", emoji: "🌸", color: "#43a047", mouth: "teethlip", tip: "Put your top teeth on your bottom lip and blow.", act: "Blow softly on a flower.", dir: "A hook at the top, and down. Then across.",
      strokes: ["M64,18 C60,12 52,11 47,15 C43,18 42,24 42,30 L42,96", "M28,50 L58,50"],
      over: '<g fill="#ec407a" stroke="#1f2a4d" stroke-width="1"><circle cx="71" cy="13" r="5"/><circle cx="74" cy="21" r="5"/><circle cx="67" cy="26" r="5"/><circle cx="61" cy="21" r="5"/><circle cx="64" cy="13" r="5"/></g><circle cx="67" cy="19" r="3.6" fill="#ffd54f"/><path d="M24,50 C20,44 24,40 30,44 Z M62,50 C66,44 62,40 56,44 Z" fill="#66bb6a" stroke="#1f2a4d" stroke-width="1"/>' },
    g: { key: "goat", emoji: "🐐", color: "#9e9e9e", mouth: "back", tip: "Open your mouth and make a sound at the back of your throat.", act: "Put two fingers up like goat horns.", dir: "Around like a c. Then up, and down with a hook.",
      strokes: ["M66,58 C62,49 56,47 50,47 C38,47 31,57 31,70 C31,83 39,92 50,92 C60,92 66,84 66,72", "M66,48 L66,104 C66,114 58,118 50,118 C42,118 36,114 33,109"],
      over: '<path d="M42,49 C38,40 32,37 28,40 M58,49 C60,40 64,36 69,38" stroke="#6d4c41" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="43" cy="65" r="3.2" fill="#fff" stroke="#1f2a4d" stroke-width="1"/><circle cx="55" cy="65" r="3.2" fill="#fff" stroke="#1f2a4d" stroke-width="1"/><circle cx="43.5" cy="65.5" r="1.4" fill="#1f2a4d"/><circle cx="55.5" cy="65.5" r="1.4" fill="#1f2a4d"/><ellipse cx="49" cy="80" rx="3.5" ry="2.2" fill="#616161"/>' },
    h: { key: "horse", emoji: "🐴", color: "#8d6e63", mouth: "breath", tip: "Open your mouth and breathe out, like you are fogging a window.", act: "Pant like a tired horse.", dir: "Down the tall stick. Back up, and over the hill.",
      strokes: ["M34,12 L34,96", "M34,64 C38,53 45,47 53,47 C63,47 68,55 68,64 L68,96"],
      over: '<ellipse cx="25" cy="16" rx="10" ry="6.5" fill="#8d6e63" stroke="#1f2a4d" stroke-width="1.5"/><path d="M33,9 L36,1 L39,10 Z" fill="#8d6e63" stroke="#1f2a4d" stroke-width="1.2"/><circle cx="26" cy="13.5" r="1.5" fill="#1f2a4d"/><path d="M40,14 L44,18 M40,22 L44,26 M40,30 L44,34 M40,38 L44,42" stroke="#4e342e" stroke-width="2.4" stroke-linecap="round"/><path d="M70,58 C78,60 82,70 79,80" stroke="#4e342e" stroke-width="4" fill="none" stroke-linecap="round"/>' },
    i: { key: "insect", emoji: "🐛", color: "#66bb6a", mouth: "mid", tip: "Smile a tiny bit and say it short and quick.", act: "Wiggle your finger like a little bug.", dir: "Straight down. Then a dot on top.",
      strokes: ["M50,48 L50,96", "M50,30 L50,31"],
      over: '<path d="M44,60 L56,60 M44,72 L56,72 M44,84 L56,84" stroke="#fff" stroke-width="2" opacity="0.8"/><circle cx="50" cy="30" r="8.5" fill="#66bb6a" stroke="#1f2a4d" stroke-width="1.5"/><circle cx="47" cy="29" r="1.6" fill="#1f2a4d"/><circle cx="53" cy="29" r="1.6" fill="#1f2a4d"/><path d="M46,22 L41,13 M54,22 L59,13" stroke="#1f2a4d" stroke-width="1.6"/><circle cx="41" cy="13" r="2" fill="#1f2a4d"/><circle cx="59" cy="13" r="2" fill="#1f2a4d"/>' },
    j: { key: "juice", emoji: "🧃", color: "#fb8c00", mouth: "forward", tip: "Push your lips forward and say it quick.", act: "Drink a pretend glass of juice.", dir: "Down with a hook. Then a dot on top.",
      strokes: ["M58,48 L58,104 C58,113 52,118 45,118 C39,118 35,115 32,110", "M58,30 L58,31"],
      over: '<circle cx="58" cy="30" r="8.5" fill="#fb8c00" stroke="#1f2a4d" stroke-width="1.5"/><path d="M58,22 C60,16 66,15 68,18 C64,21 61,22 58,22 Z" fill="#43a047"/><path d="M54,27 C55,25 57,24 59,24" stroke="#fff" stroke-width="1.6" fill="none"/>' },
    k: { key: "key", emoji: "🔑", color: "#fbc02d", mouth: "back", tip: "Open your mouth and make a little click at the back.", act: "Turn a pretend key in a door.", dir: "Down the tall stick. Then slant in, and slant out.",
      strokes: ["M36,12 L36,96", "M66,48 L36,76", "M46,67 L68,96"],
      over: '<circle cx="36" cy="14" r="9" fill="none" stroke="#1f2a4d" stroke-width="7"/><circle cx="36" cy="14" r="9" fill="none" stroke="#fbc02d" stroke-width="4"/>' },
    l: { key: "lollipop", emoji: "🍭", color: "#d7ccc8", mouth: "tip", tip: "Put your tongue up behind your top teeth and sing.", act: "Lick a pretend lollipop.", dir: "Start at the top. Straight down.",
      strokes: ["M50,12 L50,96"],
      over: '<circle cx="50" cy="14" r="12" fill="#ec407a" stroke="#1f2a4d" stroke-width="1.5"/><path d="M50,14 C50,10 55,10 55,14 C55,19 46,19 45,14 C44,7 56,5 59,13" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>' },
    m: { key: "mountain", emoji: "⛰️", color: "#5c6bc0", mouth: "lips", tip: "Close your lips and hum.", act: "Make a pointy mountain with your arms over your head.", dir: "Down. Back up and over. Back up and over.",
      strokes: ["M26,48 L26,96", "M26,60 C29,52 34,47 40,47 C47,47 50,52 50,60 L50,96", "M50,60 C53,52 58,47 64,47 C71,47 74,52 74,60 L74,96"],
      over: '<path d="M32,51 C35,48 38,47 40,47 C43,47 46,48 48,51 L44,54 L40,51 L36,54 Z M56,51 C59,48 62,47 64,47 C67,47 70,48 72,51 L68,54 L64,51 L60,54 Z" fill="#fff" stroke="#1f2a4d" stroke-width="1"/><circle cx="86" cy="24" r="7" fill="#ffd54f" stroke="#f9a825" stroke-width="1.5"/>' },
    n: { key: "net", emoji: "🥅", color: "#78909c", mouth: "tip", tip: "Put your tongue up behind your top teeth and hum through your nose.", act: "Catch a fish with a pretend net.", dir: "Down. Back up, and over the hill.",
      strokes: ["M34,48 L34,96", "M34,62 C38,53 45,47 52,47 C62,47 67,54 67,63 L67,96"],
      over: '<path d="M42,58 L42,94 M50,54 L50,94 M58,56 L58,94 M39,66 L62,66 M39,76 L62,76 M39,86 L62,86" stroke="#90a4ae" stroke-width="1.6"/><circle cx="82" cy="90" r="6" fill="#fff" stroke="#1f2a4d" stroke-width="1.5"/><path d="M80,88 L84,88 L85,91 L82,93 L79,91 Z" fill="#1f2a4d"/>' },
    o: { key: "octopus", emoji: "🐙", color: "#8e24aa", mouth: "round", tip: "Open your mouth tall and round, like at the doctor.", act: "Wiggle your arms like an octopus.", dir: "Start at the top. Go all the way around.",
      strokes: ["M50,47 C38,47 31,58 31,72 C31,86 39,96 50,96 C61,96 69,86 69,72 C69,58 61,47 50,47"],
      over: '<circle cx="44" cy="64" r="4" fill="#fff" stroke="#1f2a4d" stroke-width="1"/><circle cx="56" cy="64" r="4" fill="#fff" stroke="#1f2a4d" stroke-width="1"/><circle cx="44.5" cy="65" r="1.8" fill="#1f2a4d"/><circle cx="56.5" cy="65" r="1.8" fill="#1f2a4d"/><path d="M45,75 C48,79 52,79 55,75" stroke="#1f2a4d" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M36,92 C32,100 38,104 34,112 M45,97 C43,104 48,108 45,116 M55,97 C57,104 52,108 55,116 M64,92 C68,100 62,104 66,112" stroke="#8e24aa" stroke-width="4.5" fill="none" stroke-linecap="round"/>' },
    p: { key: "pan", emoji: "🍳", color: "#616161", colors: ["#424242", "#616161"], mouth: "lips", tip: "Press your lips together and puff out air.", act: "Flip a pancake in a pretend pan.", dir: "Down, below the line. Back up, and around.",
      strokes: ["M34,48 L34,116", "M34,62 C38,52 46,47 54,47 C66,47 71,58 71,71 C71,85 65,95 54,95 C44,95 37,89 34,80"],
      over: '<path d="M44,66 C46,58 58,58 61,64 C65,70 62,80 55,81 C48,82 42,76 44,66 Z" fill="#fff" stroke="#bdbdbd" stroke-width="1"/><circle cx="53" cy="70" r="5" fill="#ffca28" stroke="#f57f17" stroke-width="1"/>' },
    q: { key: "queen", emoji: "👸", color: "#ffb74d", colors: ["#ffb74d", "#fbc02d"], mouth: "round", tip: "Make a click at the back, then round your lips.", act: "Put on a pretend crown.", dir: "Around like a c. Then up, and down below the line.",
      strokes: ["M66,58 C62,49 56,47 50,47 C38,47 31,58 31,71 C31,85 39,95 50,95 C61,95 66,86 66,72", "M66,48 L66,116"],
      over: '<path d="M35,46 L35,34 L42,40 L49,29 L56,40 L63,34 L63,46 Z" fill="#fbc02d" stroke="#1f2a4d" stroke-width="1.5" stroke-linejoin="round"/><circle cx="49" cy="29" r="2" fill="#e53935"/><circle cx="43" cy="66" r="1.8" fill="#1f2a4d"/><circle cx="55" cy="66" r="1.8" fill="#1f2a4d"/><path d="M44,77 C47,81 51,81 54,77" stroke="#c62828" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="66" cy="116" r="4" fill="#e53935" stroke="#1f2a4d" stroke-width="1"/>' },
    r: { key: "rose", emoji: "🌹", color: "#43a047", mouth: "round", tip: "Round your lips a little and pull your tongue back. Growl like a puppy.", act: "Smell a pretty rose.", dir: "Down. Back up, and over a little.",
      strokes: ["M38,48 L38,96", "M38,64 C42,53 49,47 57,47 C62,47 66,49 68,52"],
      over: '<circle cx="71" cy="52" r="9" fill="#e53935" stroke="#1f2a4d" stroke-width="1.5"/><path d="M71,52 C71,48 76,48 76,52 C76,57 67,57 66,52 C65,46 74,43 78,49" stroke="#b71c1c" stroke-width="1.6" fill="none"/><path d="M38,80 C30,74 26,80 29,84 C32,87 36,84 38,80 Z" fill="#66bb6a" stroke="#1f2a4d" stroke-width="1"/>' },
    s: { key: "snake", emoji: "🐍", color: "#43a047", mouth: "teeth", tip: "Put your teeth together and let the air hiss out, like a snake.", act: "Make your arm into a wiggly snake.", dir: "A little c at the top. Then curve back the other way.",
      strokes: ["M66,55 C62,49 56,47 49,47 C40,47 34,52 34,59 C34,66 41,69 50,71 C60,73 67,77 67,85 C67,92 60,96 50,96 C42,96 36,93 32,88"],
      over: '<ellipse cx="68" cy="52" rx="7.5" ry="6" fill="#43a047" stroke="#1f2a4d" stroke-width="1.5"/><circle cx="69" cy="50" r="1.7" fill="#1f2a4d"/><path d="M75,53 L81,53 M81,53 L85,50 M81,53 L85,56" stroke="#e53935" stroke-width="1.8" stroke-linecap="round"/><g fill="#ffeb3b"><circle cx="42" cy="51" r="1.8"/><circle cx="36" cy="60" r="1.8"/><circle cx="50" cy="71" r="1.8"/><circle cx="64" cy="80" r="1.8"/><circle cx="60" cy="94" r="1.8"/><circle cx="44" cy="95" r="1.8"/></g>' },
    t: { key: "tower", emoji: "🗼", color: "#e53935", mouth: "tip", tip: "Put your tongue up behind your top teeth, then let a little air out.", act: "Stack pretend blocks into a tall tower.", dir: "Down. Then across.",
      strokes: ["M48,22 L48,88 C48,94 52,97 57,97 C61,97 64,95 66,92", "M34,48 L62,48"],
      over: '<path d="M48,22 L48,8" stroke="#1f2a4d" stroke-width="2"/><path d="M48,8 L60,12 L48,16 Z" fill="#ffd54f" stroke="#1f2a4d" stroke-width="1.2"/><path d="M44,62 L52,62 M44,76 L52,76" stroke="#fff" stroke-width="2.5"/>' },
    u: { key: "umbrella", emoji: "☂️", color: "#1e88e5", mouth: "mid", tip: "Open your mouth a little and keep it relaxed. Say it short.", act: "Open a pretend umbrella over your head.", dir: "Down, around, and up. Then down.",
      strokes: ["M33,48 L33,80 C33,90 40,96 50,96 C59,96 66,90 67,80", "M67,48 L67,96"],
      over: '<g fill="#4fc3f7" stroke="#1f2a4d" stroke-width="1"><path d="M42,24 C40,29 39,31 42,32 C45,31 44,29 42,24 Z"/><path d="M56,16 C54,21 53,23 56,24 C59,23 58,21 56,16 Z"/><path d="M50,34 C48,39 47,41 50,42 C53,41 52,39 50,34 Z"/></g><path d="M38,84 C42,90 46,92 50,92" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.8"/>' },
    v: { key: "vase", emoji: "🏺", color: "#26a69a", mouth: "teethlip", tip: "Put your top teeth on your bottom lip and hum.", act: "Put pretend flowers in a vase.", dir: "Slant down. Slant up.",
      strokes: ["M30,48 L50,96 L70,48"],
      over: '<path d="M50,70 L40,34 M50,70 L50,28 M50,70 L60,34" stroke="#43a047" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="32" r="5" fill="#ec407a" stroke="#1f2a4d" stroke-width="1"/><circle cx="50" cy="26" r="5" fill="#ffd54f" stroke="#1f2a4d" stroke-width="1"/><circle cx="60" cy="32" r="5" fill="#7e57c2" stroke="#1f2a4d" stroke-width="1"/>' },
    w: { key: "wave", emoji: "🌊", color: "#1e88e5", mouth: "round", tip: "Make your lips small and round, then open them.", act: "Wave hello with your hand.", dir: "Down, up, down, up.",
      strokes: ["M22,48 L36,96 L50,58 L64,96 L78,48"],
      over: '<path d="M16,46 C18,40 26,40 26,46 C24,44 21,44 20,47 M72,46 C74,40 82,40 82,46 C80,44 77,44 76,47 M44,56 C46,50 54,50 54,56 C52,54 49,54 48,57" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M16,46 C18,40 26,40 26,46 M72,46 C74,40 82,40 82,46 M44,56 C46,50 54,50 54,56" stroke="#1f2a4d" stroke-width="1" fill="none"/>' },
    x: { key: "box", emoji: "🎁", color: "#e53935", mouth: "back", tip: "It is at the end of box. Say a click, then hiss: k, s.", act: "Tie a bow on a pretend present.", dir: "Slant down one way. Then slant down the other way.", end: true,
      under: '<rect x="26" y="46" width="48" height="52" rx="4" fill="#ffcdd2" stroke="#1f2a4d" stroke-width="2"/>',
      strokes: ["M32,48 L68,96", "M68,48 L32,96"],
      over: '<path d="M50,46 C42,36 34,40 40,46 Z M50,46 C58,36 66,40 60,46 Z" fill="#e53935" stroke="#1f2a4d" stroke-width="1.5"/>' },
    y: { key: "yarn", emoji: "🧶", color: "#ab47bc", mouth: "smile", tip: "Smile and push your tongue up in the middle.", act: "Roll up a pretend ball of yarn.", dir: "Slant down to the middle. Then a long slant down.",
      strokes: ["M32,48 L50,90", "M68,48 L44,112"],
      over: '<circle cx="41" cy="111" r="9" fill="#ce93d8" stroke="#1f2a4d" stroke-width="1.5"/><path d="M34,106 C38,110 44,112 49,110 M33,113 C38,117 44,118 48,116 M38,103 C42,106 46,106 49,104" stroke="#8e24aa" stroke-width="1.4" fill="none"/>' },
    z: { key: "zebra", emoji: "🦓", color: "#ffffff", stripes: true, mouth: "teeth", tip: "Put your teeth together and buzz like a bee.", act: "Zip up a pretend coat.", dir: "Across. Slant down. Across.",
      strokes: ["M32,48 L68,48 L32,96 L68,96"],
      over: '<path d="M68,48 L74,40 L76,49 Z" fill="#fff" stroke="#1f2a4d" stroke-width="1.5"/><circle cx="66" cy="52" r="1.5" fill="#1f2a4d"/>' },
  };

  /* The sounds two letters make together, for the sound studio and the sound tiles. */
  A.teams = {
    sh: { key: "ship", emoji: "🚢", mouth: "forward", tip: "Push your lips forward and say it like you are asking for quiet." },
    ch: { key: "cheese", emoji: "🧀", mouth: "forward", tip: "Push your lips forward and make a quick sneeze sound." },
    th: { key: "thumb", emoji: "👍", mouth: "tongue", tip: "Put your tongue between your teeth and blow." },
    ng: { key: "ring", emoji: "💍", mouth: "back", tip: "It is at the end of ring. Hum at the back of your mouth." },
  };

  /* How the mouth looks for each kind of sound (mouth pictures help children notice the sounds in
     words: Boyer & Ehri 2011). w, h: lip opening. teeth: which teeth show. tongue: where it is. */
  const MOUTHS = {
    lips: { w: 34, h: 2, round: 0, teeth: "", tongue: "", say: "Lips together" },
    teethlip: { w: 34, h: 9, round: 0, teeth: "top", tongue: "", lipUnder: true, say: "Top teeth on your bottom lip" },
    tongue: { w: 34, h: 12, round: 0, teeth: "both", tongue: "out", say: "Tongue between your teeth" },
    tip: { w: 34, h: 14, round: 0, teeth: "both", tongue: "up", say: "Tongue up behind your top teeth" },
    teeth: { w: 38, h: 9, round: 0, teeth: "both", tongue: "", say: "Teeth together, smile" },
    round: { w: 18, h: 18, round: 1, teeth: "", tongue: "low", say: "Lips round" },
    forward: { w: 24, h: 13, round: 0.6, teeth: "both", tongue: "", say: "Lips pushed forward" },
    open: { w: 38, h: 24, round: 0, teeth: "top", tongue: "low", say: "Mouth open wide" },
    mid: { w: 32, h: 14, round: 0, teeth: "top", tongue: "low", say: "Mouth open a little" },
    back: { w: 30, h: 16, round: 0, teeth: "top", tongue: "back", say: "Mouth open, sound at the back" },
    breath: { w: 30, h: 18, round: 0.3, teeth: "", tongue: "low", say: "Mouth open, breathe out" },
    smile: { w: 38, h: 10, round: 0, teeth: "both", tongue: "up", say: "Big smile" },
  };
  A.mouthSay = function (kind) { return (MOUTHS[kind] || MOUTHS.mid).say; };

  function svg(tag, attrs, kids) {
    const n = document.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (k) { if (k) n.appendChild(k); });
    return n;
  }
  function group(markup, cls) {
    const g = svg("g", { class: cls || null });
    if (markup) g.innerHTML = markup;
    return g;
  }

  /* The letter as a picture. opt.picture: 0 = plain letter, 1 = full picture, in between = faded.
     opt.size: CSS size. Returns an <svg>. Each stroke path has class "stroke" and data-i. */
  A.svg = function (l, opt) {
    opt = opt || {};
    const d = A.letters[l];
    const s = svg("svg", { viewBox: "0 0 100 124", class: "lart", role: "img", "aria-label": d ? "the letter " + l + ", drawn as a " + d.key : l });
    if (opt.size) { s.style.width = opt.size; s.style.height = "auto"; }
    if (!d) { s.appendChild(svg("text", { x: 50, y: 96, "text-anchor": "middle", "font-size": 80, "font-family": "Andika, sans-serif", fill: INK })).textContent = l; return s; }
    const pic = opt.picture == null ? 1 : opt.picture;
    const under = group(d.under || "", "deco");
    const over = group(d.over || "", "deco");
    under.style.opacity = over.style.opacity = String(pic);
    s.appendChild(under);
    const strokes = svg("g", { class: "strokes" });
    d.strokes.forEach(function (p, i) {
      const col = pic > 0.5 ? ((d.colors && d.colors[i]) || d.color) : INK;
      strokes.appendChild(svg("path", { d: p, class: "edge", fill: "none", stroke: INK, "stroke-width": 17, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      strokes.appendChild(svg("path", { d: p, class: "stroke", "data-i": i, fill: "none", stroke: pic > 0.5 ? col : INK, "stroke-width": 12, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      if (d.stripes && pic > 0.5) strokes.appendChild(svg("path", { d: p, fill: "none", stroke: INK, "stroke-width": 12, "stroke-dasharray": "4 6", "stroke-linejoin": "round" }));
    });
    s.appendChild(strokes);
    s.appendChild(over);
    return s;
  };
  /* How strongly to show the picture, from how well the reader knows the letter: full at first,
     fading away once it is known well. */
  A.pictureFor = function (rec) {
    if (!rec) return 1;
    const n = rec[0] || 0, c = rec[1] || 0;
    if (n < 3) return 1;
    const acc = c / n;
    if (n >= 6 && acc >= 0.85) return 0;
    if (acc >= 0.7) return 0.45;
    return 1;
  };

  /* A simple mouth picture. */
  A.mouth = function (kind, opt) {
    const m = MOUTHS[kind] || MOUTHS.mid, cx = 50, cy = 40;
    const s = svg("svg", { viewBox: "0 0 100 80", class: "mouthpic", role: "img", "aria-label": m.say });
    if (opt && opt.size) s.style.width = opt.size;
    s.appendChild(svg("rect", { x: 4, y: 4, width: 92, height: 72, rx: 30, fill: "#ffe0c2", stroke: INK, "stroke-width": 2 }));
    const rx = m.w, ry = Math.max(2, m.h);
    const lip = m.round > 0.8
      ? svg("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, fill: "#5d2a2a", stroke: "#d9534f", "stroke-width": 7 })
      : svg("path", { d: "M" + (cx - rx) + "," + cy + " C" + (cx - rx * 0.6) + "," + (cy - ry - 4) + " " + (cx + rx * 0.6) + "," + (cy - ry - 4) + " " + (cx + rx) + "," + cy + " C" + (cx + rx * 0.6) + "," + (cy + ry + 6) + " " + (cx - rx * 0.6) + "," + (cy + ry + 6) + " " + (cx - rx) + "," + cy + " Z", fill: m.h <= 2 ? "#d9534f" : "#5d2a2a", stroke: "#d9534f", "stroke-width": 7, "stroke-linejoin": "round" });
    s.appendChild(lip);
    if (m.h > 2) {
      if (m.teeth === "top" || m.teeth === "both") s.appendChild(svg("rect", { x: cx - rx * 0.62, y: cy - ry + 0.5, width: rx * 1.24, height: Math.min(7, ry * 0.7), rx: 2, fill: "#fff" }));
      if (m.teeth === "both") s.appendChild(svg("rect", { x: cx - rx * 0.55, y: cy + ry - Math.min(6, ry * 0.6) - 0.5, width: rx * 1.1, height: Math.min(6, ry * 0.6), rx: 2, fill: "#fff" }));
      if (m.tongue === "low") s.appendChild(svg("ellipse", { cx: cx, cy: cy + ry * 0.55, rx: rx * 0.5, ry: Math.max(2, ry * 0.35), fill: "#ef8a8a" }));
      if (m.tongue === "up") s.appendChild(svg("path", { d: "M" + (cx - 9) + "," + (cy + ry * 0.6) + " C" + (cx - 6) + "," + (cy - ry * 0.4) + " " + (cx + 6) + "," + (cy - ry * 0.4) + " " + (cx + 9) + "," + (cy + ry * 0.6) + " Z", fill: "#ef8a8a" }));
      if (m.tongue === "out") s.appendChild(svg("ellipse", { cx: cx, cy: cy + 2, rx: 11, ry: 5, fill: "#ef8a8a", stroke: "#c96262", "stroke-width": 1 }));
      if (m.tongue === "back") s.appendChild(svg("path", { d: "M" + (cx - rx * 0.7) + "," + (cy + ry * 0.7) + " C" + (cx - rx * 0.2) + "," + (cy + ry * 0.5) + " " + (cx + rx * 0.3) + "," + (cy - ry * 0.3) + " " + (cx + rx * 0.6) + "," + (cy + ry * 0.6) + " Z", fill: "#ef8a8a" }));
    }
    if (m.lipUnder) s.appendChild(svg("path", { d: "M" + (cx - rx * 0.6) + "," + (cy + 4) + " C" + (cx - 10) + "," + (cy + 9) + " " + (cx + 10) + "," + (cy + 9) + " " + (cx + rx * 0.6) + "," + (cy + 4), stroke: "#d9534f", "stroke-width": 7, fill: "none", "stroke-linecap": "round" }));
    if (kind === "breath") s.appendChild(svg("path", { d: "M80,30 C86,34 86,46 80,50 M86,26 C94,32 94,48 86,54", stroke: "#90caf9", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }));
    return s;
  };

  /* Points along each stroke, for tracing and checking. Needs the page (getPointAtLength). */
  A.points = function (l, step) {
    const d = A.letters[l];
    if (!d || typeof document === "undefined") return [];
    const s = svg("svg", { viewBox: "0 0 100 124", width: 0, height: 0 });
    s.style.position = "absolute"; s.style.left = "-9999px";
    document.body.appendChild(s);
    const out = d.strokes.map(function (p) {
      const path = svg("path", { d: p });
      s.appendChild(path);
      const len = path.getTotalLength(), n = Math.max(2, Math.ceil(len / (step || 3))), pts = [];
      for (let i = 0; i <= n; i++) { const q = path.getPointAtLength(len * i / n); pts.push({ x: q.x, y: q.y }); }
      return { len: len, pts: pts };
    });
    s.remove();
    return out;
  };

  root.RR = root.RR || {};
  root.RR.art = A;
})(typeof window !== "undefined" ? window : globalThis);
