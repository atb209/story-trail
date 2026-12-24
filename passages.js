/* Story Trail: more reading passages for grades 3 to 8 (original texts, added in version 18).
   Stories and fact pieces take turns. Each has three key points for retelling, four words to
   learn before reading, and four questions: a detail, reading between the lines, a word
   meaning, and the main idea. The fact pieces use only well-established facts. */
(function (root) {
  const C = root.RR.CURR;
  const more = [
    /* ---------------- Grade 3 ---------------- */
    {
      id: "g3e", grade: 3, kind: "story", scene: "city", title: "The Bake Sale Mix-Up", emoji: "🧁", names: ["Rosa", "Sam"],
      points: ["Rosa used salt instead of sugar in her muffins.", "She found out when Sam tasted one before the sale.", "They baked a new batch together and sold every muffin."],
      text: [
        "Rosa got up early to bake muffins for the school bake sale. She was sleepy, and she scooped from the wrong jar. Into the bowl went one cup of salt instead of sugar.",
        "The muffins came out golden and puffy. Rosa packed them in a basket and felt proud. Then her brother Sam took a big bite. His eyes went wide, and he ran for a glass of water.",
        "\"These taste like the ocean!\" he said. Rosa tasted a crumb and groaned. The sale would begin in two hours.",
        "Sam did not laugh at her. He washed the bowl while Rosa measured again. This time she read each label twice. The new muffins were sweet and warm, and they sold out before lunch.",
      ],
      focus: [["scooped", "lifted out with a spoon or cup"], ["gold·en", "a bright yellow-brown color"], ["groaned", "made a low, unhappy sound"], ["meas·ured", "found the right amount"]],
      questions: [
        { q: "What went wrong with the first muffins?", c: ["They burned in the oven", "Rosa used salt instead of sugar", "Sam ate all of them", "The basket tipped over"], a: 1, k: "detail" },
        { q: "Why did Sam run for a glass of water?", c: ["The muffin was far too salty", "He was late for school", "The kitchen was hot", "He wanted to wash the bowl"], a: 0, k: "inference" },
        { q: "What does \"measured\" mean in this story?", c: ["Tasted", "Sold", "Found the right amount", "Mixed quickly"], a: 2, k: "vocab" },
        { q: "What is this story mostly about?", c: ["A boy who dislikes muffins", "How to win a bake sale", "Why salt is bad for you", "Fixing a mistake with help and care"], a: 3, k: "main" },
      ],
    },
    {
      id: "g3f", grade: 3, kind: "facts", scene: "meadow", title: "How a Guitar Makes Sound", emoji: "🎸", names: [],
      points: ["A plucked string shakes back and forth very fast.", "Thick or loose strings make low sounds, and thin or tight strings make high sounds.", "The hollow body makes the sound loud enough to hear."],
      text: [
        "Pluck a guitar string and watch it closely. The string becomes a blur. It is shaking back and forth so fast that your eyes cannot follow it. That shaking is called vibration, and vibration is what makes sound.",
        "Not every string sounds the same. A thick string shakes slowly and makes a low sound. A thin string shakes quickly and makes a high sound. Tightening a string also makes its sound higher. That is how a player tunes a guitar.",
        "A string by itself is very quiet. The wooden body of the guitar is hollow, like an empty box. When the strings shake, the thin wood shakes too, and so does the air inside. The body turns a tiny sound into one that can fill a room.",
      ],
      focus: [["vi·bra·tion", "a fast shaking back and forth"], ["tight·en·ing", "making something tighter"], ["hol·low", "empty inside"], ["pluck", "to pull and let go with a finger"]],
      questions: [
        { q: "What makes the sound when a string is plucked?", c: ["The player's finger", "The color of the wood", "The string shaking back and forth", "The air outside the room"], a: 2, k: "detail" },
        { q: "Which string would make the lowest sound?", c: ["A thin, tight string", "A thick, loose string", "A short, thin string", "A string that is not plucked"], a: 1, k: "inference" },
        { q: "What does \"hollow\" mean?", c: ["Empty inside", "Very heavy", "Made of metal", "Painted brown"], a: 0, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["Guitars are made of wood", "Thick strings are better than thin ones", "Tuning a guitar is hard", "A guitar's shaking strings and hollow body make its sound"], a: 3, k: "main" },
      ],
    },
    {
      id: "g3g", grade: 3, kind: "story", scene: "meadow", title: "The Case of the Missing Socks", emoji: "🧦", names: ["Jada", "Biscuit"],
      points: ["One sock from each pair kept going missing.", "Jada followed fuzz and paw prints to the puppy's bed.", "Biscuit had been hiding the socks, so Jada gave him his own sock toy."],
      text: [
        "Jada had a mystery to solve. Every morning, one sock from each pair was gone. She had six socks left, and none of them matched.",
        "She looked for clues like a real detective. By the laundry basket she found a bit of blue fuzz. In the hall she found another. Then she spotted small, muddy paw prints leading to the back room.",
        "Jada tiptoed in. Her puppy, Biscuit, was curled up asleep in his bed. Under his blanket was a soft, lumpy pile. Jada lifted the corner and counted nine socks.",
        "She could not be angry. Biscuit just liked things that smelled like her. So Jada tied an old sock into a knot and gave it to him. After that, her socks stayed in pairs.",
      ],
      focus: [["mys·ter·y", "something that is hard to explain"], ["de·tec·tive", "a person who solves mysteries"], ["tip·toed", "walked quietly on the toes"], ["lump·y", "full of bumps"]],
      questions: [
        { q: "What was Jada's mystery?", c: ["Her puppy was lost", "One sock from each pair kept going missing", "Someone left mud in the hall", "Her blanket was gone"], a: 1, k: "detail" },
        { q: "Why did Biscuit take the socks?", c: ["He was hungry", "He wanted to play outside", "He liked things that smelled like Jada", "He was cold at night"], a: 2, k: "inference" },
        { q: "What does \"tiptoed\" mean?", c: ["Ran fast", "Shouted loudly", "Jumped high", "Walked quietly on the toes"], a: 3, k: "vocab" },
        { q: "What is this story mostly about?", c: ["A girl who follows clues to solve a small mystery", "How to wash socks", "A puppy that runs away", "Why detectives wear hats"], a: 0, k: "main" },
      ],
    },
    {
      id: "g3h", grade: 3, kind: "facts", scene: "ocean", title: "Sea Otters and Their Tools", emoji: "🦦", names: [],
      points: ["Sea otters use rocks to crack open shells.", "Thick fur keeps them warm in cold water.", "They wrap themselves in kelp so they do not drift away while they sleep."],
      text: [
        "A sea otter floats on its back in the cold ocean. On its chest sits a flat rock. The otter holds a clam in its paws and bangs it on the rock again and again. Crack! The shell breaks, and lunch is ready.",
        "Very few animals use tools, but sea otters do. Some otters even keep a favorite rock in a loose pocket of skin under one arm.",
        "The ocean is chilly, and sea otters have no thick layer of fat. Instead, they have the thickest fur of any animal. It traps air and keeps their skin warm and dry.",
        "At nap time, an otter rolls itself up in long strands of seaweed called kelp. The kelp is rooted to the sea floor, so the sleeping otter does not drift away.",
      ],
      focus: [["fa·vor·ite", "the one liked best"], ["chil·ly", "cold"], ["strands", "long, thin pieces"], ["drift", "to float slowly away"]],
      questions: [
        { q: "What does a sea otter use to open a clam?", c: ["Its tail", "A stick", "Its teeth only", "A rock"], a: 3, k: "detail" },
        { q: "Why does a sea otter wrap itself in kelp?", c: ["So it will not float away while it sleeps", "To hide its food", "To stay cool", "To clean its fur"], a: 0, k: "inference" },
        { q: "What does \"chilly\" mean?", c: ["Deep", "Cold", "Salty", "Loud"], a: 1, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["Clams are hard to open", "Kelp grows in the ocean", "Sea otters have clever ways to eat, stay warm and rest", "Most animals use tools"], a: 2, k: "main" },
      ],
    },
    {
      id: "g3i", grade: 3, kind: "story", scene: "garden", title: "The Slowest Seed", emoji: "🎃", names: ["Theo", "Grandpa"],
      points: ["Theo planted a pumpkin seed and wanted it to grow right away.", "Grandpa told him to water it and wait.", "By fall, the vine had grown a pumpkin too big to lift."],
      text: [
        "Theo pushed one pumpkin seed into the dirt and stared at the spot. Nothing happened. He checked again after lunch. Still nothing.",
        "\"Plants do not hurry,\" said Grandpa. \"Your job is to water it and wait.\" Theo sighed. Waiting was the hardest job of all.",
        "Each morning he carried the watering can to the garden. On the ninth day, a tiny green loop poked out of the soil. Theo cheered so loudly that the birds flew off the fence.",
        "All summer the vine crept across the yard. Yellow flowers opened, and then a small green ball appeared. It swelled and turned orange. By fall, the pumpkin was so heavy that Theo and Grandpa had to roll it to the porch together.",
      ],
      focus: [["stared", "looked for a long time"], ["sighed", "let out a long breath"], ["crept", "moved slowly"], ["swelled", "grew bigger and rounder"]],
      questions: [
        { q: "What did Grandpa tell Theo to do?", c: ["Dig up the seed", "Water it and wait", "Plant more seeds", "Move it into the sun"], a: 1, k: "detail" },
        { q: "Why did Theo cheer on the ninth day?", c: ["Grandpa came to visit", "The birds came back", "His seed had finally started to grow", "It began to rain"], a: 2, k: "inference" },
        { q: "What does \"crept\" mean in this story?", c: ["Moved slowly", "Dried up", "Jumped", "Broke"], a: 0, k: "vocab" },
        { q: "What lesson does this story teach?", c: ["Pumpkins are the best plants", "Birds are afraid of noise", "Gardens need fences", "Good things can take time and steady care"], a: 3, k: "main" },
      ],
    },
    {
      id: "g3j", grade: 3, kind: "facts", scene: "city", title: "Why Popcorn Pops", emoji: "🍿", names: [],
      points: ["Each kernel has a drop of water inside a hard shell.", "Heat turns the water to steam, which pushes on the shell.", "The shell bursts and the inside puffs up into a white flake."],
      text: [
        "A popcorn kernel looks like a small, hard seed. That is exactly what it is. But hidden inside each kernel is a tiny drop of water, packed in soft, starchy material.",
        "The outside of the kernel is a tough shell called the hull. When the kernel gets hot, the water inside turns into steam. Steam takes up much more room than water, so it pushes hard against the hull.",
        "The hull holds on as long as it can. The pressure builds and builds. At last the hull bursts with a pop! The soft inside puffs out and cools in an instant. It turns into the white, fluffy flake we love to eat.",
        "A kernel with a cracked hull will not pop. The steam leaks out before the pressure can build.",
      ],
      focus: [["ker·nel", "a seed of corn"], ["ma·te·ri·al", "what something is made of"], ["pres·sure", "a strong push"], ["in·stant", "a very short moment"]],
      questions: [
        { q: "What is hidden inside a popcorn kernel?", c: ["A drop of oil", "A bit of salt", "A tiny drop of water", "A puff of air"], a: 2, k: "detail" },
        { q: "Why does a kernel with a cracked hull not pop?", c: ["It is too old", "It has too much water", "It is too heavy", "The steam leaks out, so pressure cannot build"], a: 3, k: "inference" },
        { q: "What does \"pressure\" mean in this passage?", c: ["A strong push", "A loud sound", "A sweet taste", "A bright color"], a: 0, k: "vocab" },
        { q: "What is the main idea?", c: ["Popcorn is a healthy snack", "Steam building inside a kernel makes it burst open", "Hulls get stuck in your teeth", "Corn grows on tall plants"], a: 1, k: "main" },
      ],
    },
    {
      id: "g3k", grade: 3, kind: "story", scene: "night", title: "The Night Hike", emoji: "🔦", names: ["Mina", "Aunt", "Jo"],
      points: ["Mina was nervous about hiking in the dark.", "Aunt Jo had her switch off the flashlight and let her eyes adjust.", "Mina saw an owl and stars and was glad she had come."],
      text: [
        "Mina held her flashlight with both hands. The woods looked different at night. Every branch seemed to reach for her, and every sound made her jump.",
        "\"Let's try something,\" said Aunt Jo. \"Turn off your light and count to sixty.\" Mina did not like that idea at all. But she clicked the switch and began to count.",
        "At first she saw only black. Then, slowly, the trail turned silver. She could see the shapes of the trees and the pale stones along the path. Her eyes had been ready for the dark all along.",
        "Something swept over their heads without a sound. An owl landed on a branch and blinked down at them. Above it, more stars than Mina had ever seen filled the sky. She forgot to be afraid.",
      ],
      focus: [["flash·light", "a small light you carry"], ["dif·fer·ent", "not the same"], ["sil·ver", "a shiny gray-white color"], ["swept", "moved quickly and smoothly"]],
      questions: [
        { q: "What did Aunt Jo ask Mina to do?", c: ["Turn off her light and count to sixty", "Walk faster", "Hold her hand", "Sing a song"], a: 0, k: "detail" },
        { q: "Why could Mina see the trail after a while?", c: ["Aunt Jo turned on a lamp", "Her eyes got used to the dark", "The sun came up", "The owl showed the way"], a: 1, k: "inference" },
        { q: "What does \"swept\" mean in this story?", c: ["Cleaned the floor", "Fell down", "Moved quickly and smoothly", "Made a loud noise"], a: 2, k: "vocab" },
        { q: "How did Mina change in this story?", c: ["She learned to read a map", "She became angry at her aunt", "She decided never to hike again", "She went from nervous to amazed"], a: 3, k: "main" },
      ],
    },
    {
      id: "g3l", grade: 3, kind: "facts", scene: "snow", title: "The Accidental Ice Pop", emoji: "🧊", names: ["Frank", "Epperson"],
      points: ["As the story goes, a boy left a sweet drink with a stick in it outside on a cold night.", "In the morning it had frozen onto the stick.", "Years later he began to sell frozen treats on sticks."],
      text: [
        "Some inventions begin as accidents. One famous story is about a boy named Frank Epperson. Long ago, when he was eleven years old, he mixed a sweet drink in a cup and stirred it with a wooden stick.",
        "Then he forgot about it. The cup sat outside all night, and the night was very cold. In the morning, Frank found his drink frozen solid, with the stick standing straight up in the middle.",
        "He pulled on the stick, and the whole frozen drink came out of the cup. He licked it. It was delicious, and the stick made a perfect handle.",
        "Frank did not forget his discovery. When he grew up, he made frozen treats on sticks for his own children. Later he sold them at a park, and soon people everywhere wanted one.",
      ],
      focus: [["in·ven·tions", "new things that someone makes"], ["ac·ci·dents", "things that happen by mistake"], ["de·li·cious", "very good to eat"], ["dis·cov·er·y", "something found or learned for the first time"]],
      questions: [
        { q: "How old was Frank when he left his drink outside?", c: ["Five", "Eight", "Eleven", "Sixteen"], a: 2, k: "detail" },
        { q: "Why did the drink freeze?", c: ["Frank put it in a freezer", "He added ice to the cup", "The stick made it cold", "It sat outside on a very cold night"], a: 3, k: "inference" },
        { q: "What is a \"discovery\"?", c: ["Something found or learned for the first time", "A kind of drink", "A cold night", "A wooden stick"], a: 0, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["Children should not leave cups outside", "A forgotten drink led to a new kind of treat", "Cold weather is dangerous", "Wooden sticks are useful"], a: 1, k: "main" },
      ],
    },

    /* ---------------- Grade 4 ---------------- */
    {
      id: "g4c", grade: 4, kind: "story", scene: "city", title: "A Pinch of What?", emoji: "🥣", names: ["Nell", "Grandma", "Ruth"],
      points: ["Grandma Ruth's soup recipe listed one ingredient only as \"a pinch of sunshine.\"", "Nell tested lemon, honey and orange peel, one small pot at a time.", "The lemon version tasted right, and Nell wrote the answer on the card."],
      text: [
        "The recipe card was soft at the corners and spotted with old stains. It had belonged to Grandma Ruth, and it was the only copy of her famous chicken soup. Nell read down the list of ingredients. Carrots, celery, onion, pepper. The last line said only, \"a pinch of sunshine.\"",
        "Nell frowned. Grandma Ruth had loved riddles, but she was no longer here to explain this one. What tasted like sunshine?",
        "Nell decided to experiment. She made three small pots of soup. Into the first she squeezed a little lemon. Into the second went a spoonful of honey. Into the third she dropped a curl of orange peel. She labeled each pot so she would not confuse them.",
        "The honey soup was too sweet, and the orange one tasted strange. But the first spoonful of lemon soup made Nell close her eyes. It tasted exactly like winter afternoons in Grandma's kitchen.",
        "She took a pencil and added two small words to the card, so the next cook would never have to wonder.",
      ],
      focus: [["in·gre·di·ents", "the foods that go into a recipe"], ["rid·dles", "puzzles made of words"], ["ex·per·i·ment", "to test something to see what happens"], ["la·beled", "marked with a name"]],
      questions: [
        { q: "What was puzzling about the recipe?", c: ["It was written in another language", "One ingredient was called \"a pinch of sunshine\"", "Half of the card was torn off", "It did not say how long to cook the soup"], a: 1, k: "detail" },
        { q: "Why did Nell make three small pots instead of one big one?", c: ["She did not have a big pot", "She was cooking for three people", "She could test one idea in each pot and compare them", "The recipe told her to"], a: 2, k: "inference" },
        { q: "What does \"experiment\" mean in this story?", c: ["To give up", "To cook quickly", "To read carefully", "To test something to see what happens"], a: 3, k: "vocab" },
        { q: "What is this story mostly about?", c: ["A girl who solves a family puzzle by testing her ideas", "Why lemons are sour", "How to grow carrots and celery", "A grandmother who forgot her recipe"], a: 0, k: "main" },
      ],
    },
    {
      id: "g4d", grade: 4, kind: "facts", scene: "night", title: "The Silent Hunter", emoji: "🦉", names: [],
      points: ["Soft, comb-like edges on an owl's feathers make its flight almost silent.", "Its eyes cannot move, so it turns its head very far instead.", "Sharp hearing lets some owls find prey in total darkness."],
      text: [
        "A mouse in a moonlit field hears nothing until it is too late. The owl that catches it has flown down without a whisper. How can a bird with such wide wings be so quiet?",
        "The secret is in the feathers. The front edge of an owl's wing feathers has tiny teeth, like a comb, and the back edge is soft and fringed. These edges break up the rushing air that makes most birds' wings whoosh and flap.",
        "An owl's eyes are huge, which helps it see in dim light. But the eyes are shaped like tubes and cannot roll from side to side. To look around, an owl must turn its whole head. Extra bones in its neck let it twist much farther than a person can, well past its own shoulder.",
        "Hearing may be an owl's best tool of all. The round, flat face of a barn owl gathers sound like a dish. In tests, barn owls have caught mice in rooms with no light at all, guided only by tiny rustling sounds.",
      ],
      focus: [["whis·per", "a very soft sound"], ["fringed", "having a soft, thread-like edge"], ["guid·ed", "led or shown the way"], ["rus·tling", "making soft, dry sounds"]],
      questions: [
        { q: "What makes an owl's flight so quiet?", c: ["It flies very slowly", "It has small wings", "It glides without flapping", "Special edges on its feathers break up the rushing air"], a: 3, k: "detail" },
        { q: "Why must an owl turn its whole head to look around?", c: ["Its eyes cannot move in its head", "Its neck is very short", "It cannot see colors", "Its ears are on its back"], a: 0, k: "inference" },
        { q: "What does \"guided\" mean in the last paragraph?", c: ["Hidden", "Led or shown the way", "Frightened", "Slowed down"], a: 1, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["Mice live in fields", "Barn owls have round faces", "An owl's feathers, eyes and ears make it a skilled night hunter", "Owls are the largest birds"], a: 2, k: "main" },
      ],
    },
    {
      id: "g4e", grade: 4, kind: "story", scene: "city", title: "The Note in the Library Book", emoji: "📚", names: ["Eli", "Ms", "Ortiz", "June"],
      points: ["Eli found a note in a library book asking the next reader to pass on a favorite book.", "He left his own note and a book title on the shelf.", "Weeks later a chain of notes had grown, and he met the girl who started it."],
      text: [
        "Eli opened the library book, and a slip of yellow paper fell out. In neat handwriting it said, \"If you liked this book, try the one about the lighthouse keeper. Then leave a note for someone else.\" It was not signed.",
        "Eli was curious. He found the lighthouse book, and it was even better than the first. So he wrote a note of his own, naming his favorite mystery, and tucked it inside the back cover.",
        "Every week after that, he checked the shelf. New notes kept appearing in different handwriting. One suggested a book about a girl who trained hawks. Another said only, \"Chapter nine will surprise you!\"",
        "He asked the librarian, Ms. Ortiz, who had started it. She smiled and nodded toward a table by the window. A girl about his age was writing on a yellow slip of paper.",
        "\"I'm June,\" she said. \"I just wanted to know if anyone else read the same books I do.\" Eli pulled out a chair. He had a long list of questions about the lighthouse keeper.",
      ],
      focus: [["hand·writ·ing", "the way a person writes by hand"], ["cu·ri·ous", "wanting to know more"], ["ap·pear·ing", "showing up"], ["sug·gest·ed", "offered as an idea"]],
      questions: [
        { q: "What did the first note ask the reader to do?", c: ["Return the book on time", "Sign their name", "Try another book and leave a note for someone else", "Tell the librarian"], a: 2, k: "detail" },
        { q: "Why did June start leaving notes?", c: ["The librarian asked her to", "She had lost her own book", "She wanted to win a prize", "She hoped to find other people who liked the same books"], a: 3, k: "inference" },
        { q: "What does \"curious\" mean?", c: ["Wanting to know more", "Feeling sleepy", "Being afraid", "Acting silly"], a: 0, k: "vocab" },
        { q: "What is this story mostly about?", c: ["How to find books in a library", "Readers who connect by sharing notes about books", "A boy who loses a library book", "Why lighthouses are important"], a: 1, k: "main" },
      ],
    },
    {
      id: "g4f", grade: 4, kind: "facts", scene: "city", title: "Reading With Fingertips", emoji: "✋", names: ["Louis", "Braille", "France"],
      points: ["Louis Braille lost his sight as a small child.", "At fifteen he worked out a code of raised dots that fingers could read quickly.", "Each letter fits in a cell of six dots, and the code is still used around the world."],
      text: [
        "Louis Braille was born in France more than two hundred years ago. When he was three, an accident in his father's workshop injured his eye. An infection spread, and by the age of five he was completely blind.",
        "Louis was a bright student, and he longed to read. At his school for blind children, the few books had huge raised letters. They were heavy and slow to read, since each letter had to be traced with a finger.",
        "Then Louis learned about a code of raised dots that soldiers had tried for passing messages in the dark. The code was clumsy, but the idea excited him. He spent years improving it, poking dots into paper with a pointed tool. By the time he was fifteen, he had invented a simple system.",
        "In Braille's code, each letter is a pattern of dots inside a small cell. A cell has room for six dots, so one fingertip can feel the whole letter at once. Readers slide their fingers across the page and read whole lines smoothly, far faster than anyone could trace raised letters. Today braille appears on signs, elevator buttons and books all over the world.",
      ],
      focus: [["in·fec·tion", "a sickness caused by germs"], ["im·prov·ing", "making better"], ["sys·tem", "a planned way of doing something"], ["pat·tern", "an arrangement that repeats or has an order"]],
      questions: [
        { q: "How many dots can fit in one braille cell?", c: ["Two", "Six", "Ten", "Twenty-six"], a: 1, k: "detail" },
        { q: "Why were the early books for blind students hard to use?", c: ["They were written in code", "There were too many of them", "The raised letters were big, heavy and slow to trace", "The pages were too thin"], a: 2, k: "inference" },
        { q: "What does \"improving\" mean?", c: ["Hiding", "Copying", "Forgetting", "Making better"], a: 3, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["A blind teenager invented a dot code that lets people read by touch", "Soldiers used codes at night", "France has many schools", "Workshops can be dangerous places"], a: 0, k: "main" },
      ],
    },
    {
      id: "g4g", grade: 4, kind: "story", scene: "city", title: "The Drummer Upstairs", emoji: "🥁", names: ["Kofi", "Mr", "Banks"],
      points: ["Kofi's drumming bothered his downstairs neighbor, Mr. Banks.", "Instead of quitting, Kofi asked Mr. Banks what times would be best.", "Mr. Banks turned out to be a retired drummer and began to teach him."],
      text: [
        "Thump. Thump-thump. Crash! Kofi loved the sound of his new drums. His downstairs neighbor did not. On the third afternoon of practice, there came a sharp knock at the door.",
        "Mr. Banks stood in the hallway with his arms folded. \"Young man,\" he said, \"my ceiling is shaking.\"",
        "Kofi's face grew hot. He thought about pushing the drums into the closet for good. But he did not want to quit, and he did not want an enemy downstairs either. So he took a breath. \"What if I only practice when it bothers you least?\" he asked. \"You pick the hours.\"",
        "Mr. Banks looked surprised. He glanced past Kofi at the drum set, and his frown softened. \"Your left hand is dragging,\" he said. \"I played in a band for thirty years. Four to five o'clock. And I will come up on Saturdays to fix that left hand.\"",
        "By spring, the thumping upstairs had a steady beat. Sometimes, if you listened closely, you could hear two drummers instead of one.",
      ],
      focus: [["neigh·bor", "a person who lives near you"], ["ceil·ing", "the top of a room"], ["glanced", "looked quickly"], ["stead·y", "even and not changing"]],
      questions: [
        { q: "Why did Mr. Banks knock on Kofi's door?", c: ["The drumming was shaking his ceiling", "He wanted to borrow something", "He had a package for Kofi", "He was moving away"], a: 0, k: "detail" },
        { q: "Why did Mr. Banks's frown soften?", c: ["Kofi offered him money", "He saw the drums and remembered he loved drumming too", "Kofi promised to quit", "He was tired of standing"], a: 1, k: "inference" },
        { q: "What does \"steady\" mean in the last paragraph?", c: ["Very loud", "Broken", "Even and not changing", "Too fast"], a: 2, k: "vocab" },
        { q: "What lesson does this story teach?", c: ["Drums should be kept in closets", "Neighbors are usually unfriendly", "Practice is a waste of time", "Asking what someone needs can turn a problem into a friendship"], a: 3, k: "main" },
      ],
    },
    {
      id: "g4h", grade: 4, kind: "facts", scene: "space", title: "Why the Moon Changes Shape", emoji: "🌙", names: ["Earth"],
      points: ["The moon does not make light; it reflects sunlight.", "Half of the moon is always lit, but we see different amounts of the lit half as it circles Earth.", "One full round of phases takes about a month."],
      text: [
        "Some nights the moon is a bright, round disk. Other nights it is a thin curve, like the edge of a fingernail. And sometimes it seems to be missing. Yet the moon itself never changes shape.",
        "The moon makes no light of its own. It shines because sunlight bounces off it. Just like Earth, the moon always has one half in sunlight and one half in darkness.",
        "What changes is how much of the sunny half we can see. The moon travels in a big circle around Earth. When it is on the far side of Earth from the sun, we face its whole sunlit half. That is a full moon. When the moon is between us and the sun, its sunlit half faces away. We see almost nothing, and we call it a new moon.",
        "In between, we see only part of the bright side. The changing shapes are called phases. The moon takes about a month to go through all of them, and then the pattern begins again. In fact, the word \"month\" comes from the word \"moon.\"",
      ],
      focus: [["bounc·es", "hits something and springs back"], ["sun·lit", "lit by the sun"], ["phas·es", "the shapes the moon seems to take"], ["trav·els", "moves from place to place"]],
      questions: [
        { q: "Where does the moon's light come from?", c: ["Fire inside the moon", "The stars", "Sunlight bouncing off it", "Lights on Earth"], a: 2, k: "detail" },
        { q: "During a new moon, why can we hardly see the moon?", c: ["Clouds cover it", "It has moved too far from Earth", "The sun has set", "Its sunlit half is facing away from us"], a: 3, k: "inference" },
        { q: "What are \"phases\"?", c: ["The shapes the moon seems to take", "Holes on the moon", "Kinds of stars", "Trips to space"], a: 0, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["The moon is smaller than Earth", "The moon looks different because we see different amounts of its sunlit half", "A month has about thirty days", "The sun is very bright"], a: 1, k: "main" },
      ],
    },

    /* ---------------- Grade 5 ---------------- */
    {
      id: "g5c", grade: 5, kind: "story", scene: "city", title: "Opening Night", emoji: "🎭", names: ["Marcus", "Dee"],
      points: ["Just before his entrance, Marcus discovered that the prop letter was missing.", "He walked on anyway and acted as if he were reading from an empty hand.", "The audience never knew, and he learned he could think on his feet."],
      text: [
        "From behind the curtain, Marcus could hear the audience settling into their seats. In ninety seconds he would walk onstage, unfold a letter, and read the most important speech in the play. He reached into his coat pocket for the prop. The pocket was empty.",
        "His stomach dropped. He checked the other pocket, then the prop table. Nothing. Dee, the stage manager, mouthed the words \"Thirty seconds\" and held up her fingers.",
        "There was no time to search. Marcus thought about his choices. He could freeze, and the scene would fall apart. Or he could trust the weeks of rehearsal that had pressed every line into his memory.",
        "The lights came up. Marcus strode to the center of the stage, pulled an imaginary envelope from his coat, and opened it with trembling fingers. He held his empty hands as though they gripped a page, and he let his eyes travel across lines that were not there. His voice shook in exactly the right places.",
        "When the curtain fell, the applause was thunderous. Dee found him backstage. \"The letter was under the prop table the whole time,\" she whispered. \"Nobody noticed.\" Marcus grinned. He almost hoped it would go missing again.",
      ],
      focus: [["au·di·ence", "the people watching a show"], ["re·hears·al", "a practice for a performance"], ["i·mag·i·nar·y", "not real; pretend"], ["thun·der·ous", "very loud, like thunder"]],
      questions: [
        { q: "What did Marcus discover just before going onstage?", c: ["He had forgotten his lines", "His costume was torn", "The letter he needed was missing", "The lights were broken"], a: 2, k: "detail" },
        { q: "Why was Marcus able to give the speech without the letter?", c: ["Dee whispered the words to him", "He made up a new speech", "The audience helped him", "He had rehearsed until he knew every line by heart"], a: 3, k: "inference" },
        { q: "What does \"imaginary\" mean?", c: ["Not real; pretend", "Very large", "Made of paper", "Borrowed"], a: 0, k: "vocab" },
        { q: "Why did Marcus almost hope the letter would go missing again?", c: ["He disliked the prop", "He found out he could handle a surprise and it felt good", "He wanted Dee to get in trouble", "He wished the play were shorter"], a: 1, k: "inference" },
      ],
    },
    {
      id: "g5d", grade: 5, kind: "facts", scene: "beach", title: "Twelve Seconds That Changed the World", emoji: "🛩️", names: ["Wilbur", "Orville", "Wright", "Ohio", "Kitty", "Hawk", "North", "Carolina"],
      points: ["The Wright brothers were bicycle makers who studied how to control a flying machine.", "Their first powered flight lasted only twelve seconds.", "They flew four times that day, and the longest flight lasted almost a minute."],
      text: [
        "Wilbur and Orville Wright did not look like men who would change history. They ran a bicycle shop in Ohio, and neither had finished high school. But both brothers were patient, careful builders, and both were fascinated by flight.",
        "Other inventors had built machines with powerful engines, only to watch them crash. The Wrights believed the real problem was control. A pilot needed a way to balance the machine in shifting winds, much as a rider balances a bicycle. They tested their ideas for years with kites and gliders on the windy sand dunes near Kitty Hawk, North Carolina.",
        "On a cold December morning in 1903, they were ready to try an airplane with an engine. Orville lay flat on the lower wing. The machine rattled down a wooden rail, lifted into the air, and stayed there for twelve seconds. It traveled about as far as the length of a modern passenger jet.",
        "The brothers took turns and flew three more times that day. On the last flight, Wilbur stayed in the air for fifty-nine seconds. Only five people were there to watch. Within a few years, however, the whole world would know that humans could fly.",
      ],
      focus: [["fas·ci·nat·ed", "very interested"], ["pa·tient", "able to wait and keep trying"], ["glid·ers", "aircraft with no engine"], ["pas·sen·ger", "a person who rides in a vehicle"]],
      questions: [
        { q: "How long did the first powered flight last?", c: ["Twelve seconds", "Fifty-nine seconds", "Five minutes", "One hour"], a: 0, k: "detail" },
        { q: "What did the Wrights believe was the real problem of flight?", c: ["Building a strong engine", "Controlling and balancing the machine", "Finding enough money", "Choosing the right day"], a: 1, k: "detail" },
        { q: "What does \"fascinated\" mean?", c: ["Frightened", "Bored", "Very interested", "Confused"], a: 2, k: "vocab" },
        { q: "Why does the author mention the bicycle shop?", c: ["To show the brothers were rich", "To explain why they moved away", "To show they disliked airplanes", "To show they were skilled builders who understood balance"], a: 3, k: "inference" },
      ],
    },
    {
      id: "g5e", grade: 5, kind: "story", scene: "beach", title: "The Light on Gull Rock", emoji: "🗼", names: ["Tess", "Gull", "Rock", "Captain", "Reyes"],
      points: ["Tess noticed the old lighthouse lamp blinking in an odd pattern.", "She worked out that it was a signal for help.", "A hiker with a broken ankle had been trapped inside, and Tess's call brought rescuers."],
      text: [
        "The lighthouse on Gull Rock had been dark for twenty years. So when Tess saw a light blinking from its tower one foggy evening, she set down her fishing pole and stared.",
        "The flashes were not steady. Three quick, three slow, three quick. Then a pause, and the same pattern again. Tess had seen that rhythm somewhere before. She ran inside and pulled her old scouting handbook off the shelf. There it was, on the page about emergency signals. Someone on Gull Rock was calling for help.",
        "The tide was coming in, and the narrow path to the rock would soon be underwater. Tess knew better than to cross it alone. Instead, she telephoned the harbor office and described exactly what she had seen.",
        "Within the hour, Captain Reyes and her crew had reached the lighthouse by boat. Inside they found a hiker who had slipped on the stairs and broken his ankle. Unable to walk, he had dragged himself to the old lamp room and signaled with his flashlight for most of the afternoon.",
        "\"I had nearly given up,\" he told Tess the next day. \"I never imagined anyone still knew what those flashes meant.\"",
      ],
      focus: [["rhythm", "a repeating pattern of beats"], ["e·mer·gen·cy", "a sudden, serious problem"], ["de·scribed", "told what something was like"], ["sig·naled", "sent a message without words"]],
      questions: [
        { q: "What first caught Tess's attention?", c: ["A boat near the rocks", "A light blinking from a lighthouse that had been dark for years", "A shout from the water", "A page in her handbook"], a: 1, k: "detail" },
        { q: "Why didn't Tess walk out to the lighthouse herself?", c: ["She was afraid of the dark", "She did not care what happened", "The rising tide made the path dangerous", "Her fishing pole was too heavy"], a: 2, k: "inference" },
        { q: "What is an \"emergency\"?", c: ["A kind of lamp", "A scouting trip", "A foggy evening", "A sudden, serious problem"], a: 3, k: "vocab" },
        { q: "What is this story mostly about?", c: ["A girl whose knowledge and good judgment help rescue a stranger", "How lighthouses are built", "Why hikers should stay home", "A captain who gets lost in fog"], a: 0, k: "main" },
      ],
    },
    {
      id: "g5f", grade: 5, kind: "facts", scene: "ocean", title: "An Island Is Born", emoji: "🌋", names: ["Iceland", "Surtsey"],
      points: ["In 1963 an undersea volcano near Iceland broke the surface and built a new island.", "Scientists protected the island so they could watch life arrive on its own.", "Seeds came by wind, water and birds, and the island slowly turned green."],
      text: [
        "In November of 1963, the crew of a fishing boat near Iceland saw black smoke rising from the open sea. They thought another ship was on fire. Instead, they had found something far stranger. A volcano on the ocean floor was erupting, and its ash and lava were piling up toward the surface.",
        "Within days, a new island stood above the waves. The eruption continued for more than three years. When it finally ended, the island covered about one square mile. It was named Surtsey.",
        "Scientists realized that Surtsey offered a rare opportunity. Here was brand-new land with no soil, no plants, and no animals. How would life arrive? To find out, Iceland protected the island. Only a few researchers are allowed to visit, and they must check their clothing and gear so they do not carry in seeds by accident.",
        "The first plant was spotted just two years after the island appeared. Its seed had probably floated in on the tide. Other seeds blew in on the wind or arrived in the droppings of seabirds. When gulls began to nest there, their waste enriched the ground, and plants spread quickly. Today parts of the island are green, and scientists are still taking notes.",
      ],
      focus: [["e·rup·tion", "when a volcano bursts open"], ["op·por·tu·ni·ty", "a good chance to do something"], ["re·search·ers", "people who study something carefully"], ["en·riched", "made richer or better"]],
      questions: [
        { q: "What did the fishing crew think they saw at first?", c: ["A whale", "A storm cloud", "A ship on fire", "A new island"], a: 2, k: "detail" },
        { q: "Why must visitors check their clothing and gear?", c: ["The island is very cold", "The volcano is still dangerous", "The gulls attack bright colors", "They might carry in seeds and spoil the study"], a: 3, k: "inference" },
        { q: "What does \"opportunity\" mean?", c: ["A good chance to do something", "A serious danger", "A long delay", "A kind of rock"], a: 0, k: "vocab" },
        { q: "What is the main idea of this passage?", c: ["Fishing near Iceland is risky", "A new volcanic island gave scientists a chance to watch life arrive from nothing", "Seabirds build nests on cliffs", "Volcanoes erupt for three years"], a: 1, k: "main" },
      ],
    },
    {
      id: "g5g", grade: 5, kind: "story", scene: "city", title: "The Trade", emoji: "🎺", names: ["Ivy", "Sol"],
      points: ["Ivy wanted Sol's trumpet solo, and Sol wanted her spot in the art show.", "They each helped the other practice instead of feeling jealous.", "Both did well, and each understood how hard the other's skill was."],
      text: [
        "Ivy could draw anything, and everyone knew it. Her painting of the river had been chosen for the city art show. But what Ivy wanted, more than anything, was the trumpet solo in the spring concert. That had gone to Sol.",
        "Sol, meanwhile, would have traded his trumpet for one inch of wall in that art show. His drawings always came out stiff and crooked.",
        "For a week, the two avoided each other. Then Ivy did something that surprised them both. \"Teach me the solo,\" she said, \"and I will teach you to draw a hand that looks like a hand.\"",
        "They met every afternoon. Ivy learned that the solo's high notes took strong, steady breath and weeks of sore lips. Sol learned that a good drawing begins with looking, really looking, for much longer than he expected. Each of them grew a little better, and each grew a great deal more respectful.",
        "At the concert, Sol's solo soared. In the front row, Ivy clapped until her hands stung. Tucked inside Sol's music folder was a small pencil sketch of a hand, holding a trumpet, with every finger exactly right.",
      ],
      focus: [["mean·while", "at the same time"], ["a·void·ed", "stayed away from"], ["re·spect·ful", "showing that you value someone"], ["soared", "rose high"]],
      questions: [
        { q: "What did Ivy offer to teach Sol?", c: ["How to draw", "How to play the trumpet", "How to paint a river", "How to read music"], a: 0, k: "detail" },
        { q: "Why did Ivy and Sol avoid each other at first?", c: ["They had argued about a painting", "Each was jealous of what the other had", "Their teachers kept them apart", "They lived far away"], a: 1, k: "inference" },
        { q: "What does \"soared\" mean in the last paragraph?", c: ["Stopped suddenly", "Sounded sour", "Rose high", "Was very quiet"], a: 2, k: "vocab" },
        { q: "What lesson does this story teach?", c: ["Art is more important than music", "It is best to keep your skills secret", "Concerts are better than art shows", "Sharing what you know can replace envy with respect"], a: 3, k: "main" },
      ],
    },
    {
      id: "g5h", grade: 5, kind: "facts", scene: "ocean", title: "The Long Way Home", emoji: "🐢", names: ["Earth"],
      points: ["Sea turtles hatch on a beach and spend years crossing the open ocean.", "They can sense Earth's magnetic field and use it like a map.", "Females return to the area where they hatched to lay their own eggs."],
      text: [
        "On a warm night, a baby sea turtle no bigger than a cookie digs out of the sand and scrambles toward the waves. It will not touch land again for many years. During that time it may swim thousands of miles, following ocean currents in a great loop.",
        "Then something remarkable happens. When a female turtle is finally ready to lay eggs, she swims back to the same stretch of coast where she hatched. How does she find one beach after years in a featureless ocean?",
        "Scientists believe a large part of the answer is magnetism. Earth acts like a giant magnet, and its magnetic field is slightly different at every place on the globe. Experiments have shown that young turtles can detect these differences. In effect, each turtle is born with a compass and learns a kind of map.",
        "Researchers think a hatchling memorizes the magnetic pattern of its home beach. Years later, it searches for the same pattern, much as you might search for a familiar street.",
        "The system is not perfect. Earth's magnetic field shifts slowly over time, and studies show that turtle nesting sites shift along with it. For the turtles, home is wherever the map says it is.",
      ],
      focus: [["re·mark·a·ble", "amazing; worth noticing"], ["mag·net·ic", "acting like a magnet"], ["de·tect", "to notice or sense"], ["mem·o·riz·es", "learns by heart"]],
      questions: [
        { q: "Where does a female sea turtle go to lay her eggs?", c: ["The nearest island", "The area of coast where she hatched", "The deepest part of the ocean", "Any quiet beach"], a: 1, k: "detail" },
        { q: "What does the passage compare Earth's magnetic field to?", c: ["A street light", "An ocean current", "A map", "A cookie"], a: 2, k: "detail" },
        { q: "What does \"detect\" mean?", c: ["To forget", "To swim past", "To change", "To notice or sense"], a: 3, k: "vocab" },
        { q: "Why do nesting sites slowly move over time?", c: ["The turtles follow the magnetic pattern, and the pattern shifts", "The beaches wash away each year", "People move the eggs", "The turtles get lost on purpose"], a: 0, k: "inference" },
      ],
    },

    /* ---------------- Grade 6 ---------------- */
    {
      id: "g6c", grade: 6, kind: "story", scene: "city", title: "The Robotics Final", emoji: "🤖", names: ["Anika", "Ben", "Carlos"],
      points: ["Anika rewrote the team's robot code alone the night before the final.", "Her untested change caused the robot to fail in the first round.", "She admitted it, the team fixed it together, and she learned to trust them."],
      text: [
        "Anika was the best programmer on the robotics team, and she knew it. That was the problem. The night before the regional final, she noticed that the robot's turning code was slower than it needed to be. Without telling anyone, she stayed up until midnight and rewrote it.",
        "In the first round, the robot rolled confidently off the starting line, reached the first corner, and spun in a helpless circle until the buzzer sounded. Zero points.",
        "Back at the team table, Ben stared at the laptop. \"This isn't the code we tested,\" he said slowly. Carlos looked from the screen to Anika. Nobody spoke.",
        "Anika's first instinct was to defend herself. The new code was better; it only needed one adjustment. But she looked at her teammates' faces and understood that the code was not really the issue. She had treated the robot as hers alone.",
        "\"I changed it last night,\" she said. \"I should have asked, and I should have tested it with you. I'm sorry.\"",
        "Ben exhaled. Then he pulled the laptop closer. \"Show us what you did.\" With three people reading, Carlos found the error in four minutes. The robot finished second overall. On the ride home, Anika decided that second place with a team felt better than she had expected.",
      ],
      focus: [["pro·gram·mer", "a person who writes computer code"], ["con·fi·dent·ly", "in a sure way"], ["in·stinct", "a first, natural reaction"], ["ad·just·ment", "a small change"]],
      questions: [
        { q: "What did Anika do the night before the final?", c: ["She rewrote part of the code without telling the team", "She tested the robot with Ben", "She built a new robot", "She went to bed early"], a: 0, k: "detail" },
        { q: "What did Anika realize was the real issue?", c: ["The robot's wheels were worn out", "She had acted as if the robot belonged only to her", "Ben had broken the laptop", "The judges were unfair"], a: 1, k: "inference" },
        { q: "What does \"instinct\" mean?", c: ["A written plan", "A loud argument", "A first, natural reaction", "A final answer"], a: 2, k: "vocab" },
        { q: "Which sentence best states the theme?", c: ["The best programmer should make the decisions", "Robots are unreliable", "Winning is the only thing that matters", "Skill counts for more when it is shared and checked by a team"], a: 3, k: "main" },
      ],
    },
    {
      id: "g6d", grade: 6, kind: "facts", scene: "castle", title: "The Machine That Multiplied Words", emoji: "📜", names: ["Johannes", "Gutenberg", "Germany", "China", "Korea", "Europe", "Bible"],
      points: ["Before printing, books in Europe were copied by hand and were rare and costly.", "Around 1450 Gutenberg combined movable metal type, oily ink and a press.", "Books became far cheaper, and ideas spread faster than ever before."],
      text: [
        "Imagine that every book you have ever read had to be copied out by hand, one letter at a time. For most of history, that is exactly how books were made in Europe. A single copy could take a trained writer many months. Books were so costly that most people never owned one, and many never learned to read.",
        "Printers in China and Korea had already invented movable type, small blocks that each carried one character and could be arranged and reused. But their languages needed thousands of different characters, which made the method slow to set up.",
        "Around 1450, a German metalworker named Johannes Gutenberg brought several ideas together. He designed a mold that could cast hundreds of identical metal letters quickly. He mixed a thick, oily ink that clung to metal. And he adapted a screw press, the kind used for squeezing grapes, to push paper firmly against the inked type.",
        "The result was astonishing. A print shop could now produce hundreds of copies of a page in a day. Gutenberg's most famous work, a Bible, was finished around 1455.",
        "Within fifty years, presses across Europe had printed millions of books. As prices fell, more people learned to read. News, science and arguments traveled faster than ever before, and the world has never been quite the same.",
      ],
      focus: [["i·den·ti·cal", "exactly the same"], ["a·dapt·ed", "changed to fit a new use"], ["as·ton·ish·ing", "very surprising"], ["char·ac·ter", "a letter or written sign"]],
      questions: [
        { q: "How were books made in Europe before printing?", c: ["They were carved in stone", "They were stamped with wooden blocks", "They were sent from China", "They were copied by hand"], a: 3, k: "detail" },
        { q: "Why was movable type slower to set up in China and Korea?", c: ["Their languages used thousands of different characters", "They had no ink", "Paper had not been invented", "Printing was against the law"], a: 0, k: "inference" },
        { q: "What does \"adapted\" mean in the third paragraph?", c: ["Broke apart", "Changed to fit a new use", "Sold for a profit", "Kept secret"], a: 1, k: "vocab" },
        { q: "What is the central idea of this passage?", c: ["Grapes were important in Germany", "Handwritten books were more beautiful", "Gutenberg's press made books cheap and helped ideas spread", "Most people in history could read"], a: 2, k: "main" },
      ],
    },
    {
      id: "g6e", grade: 6, kind: "story", scene: "snow", title: "Turnaround Time", emoji: "🏔️", names: ["Sana", "Uncle", "Dev"],
      points: ["Sana and her uncle agreed to turn back at one o'clock, summit or not.", "At one they were close to the top, and Sana wanted to keep going.", "They turned around, a storm hit the peak, and Sana understood the rule."],
      text: [
        "\"One o'clock,\" Uncle Dev had said at the trailhead. \"Wherever we are at one, we turn around. That is the rule.\" Sana had nodded without really listening. She had trained all summer for this mountain, and she intended to stand on top of it.",
        "The climb was harder than the guidebook promised. Loose rock slowed them, and twice they lost the trail. At ten minutes to one, Sana could see the summit, a gray knob against a bright sky. It looked close enough to touch.",
        "\"Thirty more minutes,\" she pleaded. \"The weather is perfect.\"",
        "Uncle Dev checked his watch and then studied the horizon, where a thin line of cloud was thickening. \"The mountain will be here next year,\" he said. \"The rule is only useful if we keep it when we don't want to.\"",
        "Sana turned around with her jaw clenched. She did not speak for an hour. Then the wind shifted. Behind them, the summit vanished into a boiling gray cloud, and thunder rolled down the valley. Had they continued, they would have been standing on the highest point for miles when the lightning began.",
        "At the car, Sana finally looked back. \"Next year,\" she said, \"we start an hour earlier.\" Uncle Dev smiled. That was exactly the right lesson.",
      ],
      focus: [["in·tend·ed", "planned"], ["sum·mit", "the top of a mountain"], ["ho·ri·zon", "the line where the sky meets the land"], ["van·ished", "disappeared"]],
      questions: [
        { q: "What was Uncle Dev's rule?", c: ["Never climb in summer", "Always follow the guidebook", "Turn around at one o'clock no matter what", "Reach the summit before lunch"], a: 2, k: "detail" },
        { q: "Why did Uncle Dev insist on turning back when the weather looked fine?", c: ["He was too tired to continue", "He did not want Sana to succeed", "He had forgotten the way", "He saw clouds building and knew the rule mattered most when it was hard to follow"], a: 3, k: "inference" },
        { q: "What does \"vanished\" mean?", c: ["Disappeared", "Grew taller", "Turned green", "Became quiet"], a: 0, k: "vocab" },
        { q: "What does Sana's last line show?", c: ["She plans to break the rule next time", "She accepts the rule and is planning how to succeed within it", "She has given up climbing", "She blames the guidebook"], a: 1, k: "inference" },
      ],
    },
    {
      id: "g6f", grade: 6, kind: "facts", scene: "space", title: "The Trouble With Calendars", emoji: "📅", names: ["Earth", "Julius", "Caesar", "Rome", "February", "Pope", "Gregory", "October"],
      points: ["A year is about a quarter of a day longer than 365 days.", "Julius Caesar's calendar added a leap day every four years, which was slightly too much.", "In 1582 ten days were skipped and the leap-year rule was adjusted for century years."],
      text: [
        "A calendar seems like a simple thing, but it hides a stubborn problem. Earth does not circle the sun in a neat number of days. One trip takes roughly 365 days and almost six hours. A calendar of exactly 365 days falls behind the seasons by about one day every four years.",
        "More than two thousand years ago, the Roman leader Julius Caesar adopted a clever fix. Three years out of four would have 365 days. Every fourth year, a leap year, would gain one extra day. That is why February sometimes has twenty-nine.",
        "Caesar's calendar was a great improvement, but it was not perfect. The true year is about eleven minutes shorter than his calendar assumed. Eleven minutes sounds trivial. Over centuries, however, the error accumulated. By the 1500s, the calendar was ten days out of step with the sun, and spring was arriving earlier and earlier on paper.",
        "In 1582, Pope Gregory announced a correction. First, ten days were simply deleted. In the countries that adopted the change, the day after October 4 was October 15. Second, the leap-year rule was refined. A year ending in two zeros would be a leap year only if it could be divided evenly by 400. So 1900 was not a leap year, but 2000 was.",
        "That small adjustment keeps our calendar accurate to within one day in about three thousand years.",
      ],
      focus: [["a·dopt·ed", "began to use"], ["triv·i·al", "small and unimportant"], ["ac·cu·mu·lat·ed", "built up little by little"], ["re·fined", "improved with small changes"]],
      questions: [
        { q: "About how long does Earth take to circle the sun?", c: ["Exactly 365 days", "365 days and almost six hours", "366 days", "360 days"], a: 1, k: "detail" },
        { q: "Why did an error of eleven minutes a year matter?", c: ["Clocks were not yet invented", "People worked eleven minutes less", "Over many centuries it added up to days", "It made February too long"], a: 2, k: "inference" },
        { q: "What does \"accumulated\" mean?", c: ["Disappeared at once", "Was measured", "Was forgotten", "Built up little by little"], a: 3, k: "vocab" },
        { q: "According to the rule from 1582, which of these is a leap year?", c: ["2000", "1900", "1800", "1700"], a: 0, k: "inference" },
      ],
    },

    /* ---------------- Grade 7 ---------------- */
    {
      id: "g7c", grade: 7, kind: "story", scene: "city", title: "The Clock", emoji: "♟️", names: ["Wren", "Mr", "Abara"],
      points: ["Wren's opponent forgot to press his chess clock, and the rules let her stay silent.", "She told him anyway and then lost the game on the board.", "She decided she would rather lose fairly than win by someone's slip."],
      text: [
        "In tournament chess, each player has a limited amount of time, measured by a clock with two faces. You make your move, you press your button, and your opponent's time begins to run. If you forget to press, your own seconds keep draining away. Nothing in the rules requires your opponent to remind you.",
        "Wren was losing. Her opponent, a quiet boy from another school, had trapped her knight and was slowly squeezing her position. Then, on the thirty-first move, he slid his rook across the board and sat back without touching the clock.",
        "Wren saw it instantly. He had four minutes left, and they were melting. All she had to do was pretend to think. In four minutes she would win on time, and no one could say she had cheated, because she would not have.",
        "She studied the board for ten long seconds. Her coach, Mr. Abara, liked to say that chess shows you who you are when nobody is making you behave. She had always thought that was a strange thing to say about a board game.",
        "\"Your clock,\" she said.",
        "The boy startled, pressed the button, and whispered his thanks. Eleven moves later, he checkmated her. Wren shook his hand and found, to her surprise, that the loss weighed almost nothing. She had been beaten by a better player on that day, and she could live with that. She was less sure she could have lived with the other thing.",
      ],
      focus: [["tour·na·ment", "a contest with many games"], ["op·po·nent", "the person you play against"], ["drain·ing", "slowly running out"], ["check·mat·ed", "won a chess game by trapping the king"]],
      questions: [
        { q: "What mistake did Wren's opponent make?", c: ["He moved the wrong piece", "He forgot to press his clock", "He knocked over the board", "He arrived late"], a: 1, k: "detail" },
        { q: "What is \"the other thing\" in the final sentence?", c: ["Losing her knight", "Being late to the tournament", "Winning by staying silent about his mistake", "Disappointing her coach by losing"], a: 2, k: "inference" },
        { q: "What does \"opponent\" mean?", c: ["A teammate", "A judge", "A coach", "The person you play against"], a: 3, k: "vocab" },
        { q: "Which statement best expresses the theme?", c: ["Character shows in what you do when the rules would let you do otherwise", "Clocks make chess unfair", "Quiet players usually win", "Losing is always painful"], a: 0, k: "main" },
      ],
    },
    {
      id: "g7d", grade: 7, kind: "facts", scene: "desert", title: "The Stone That Spoke Three Ways", emoji: "🪨", names: ["Egypt", "Rosetta", "Greek", "Thomas", "Young", "Jean-François", "Champollion", "French", "Egyptian"],
      points: ["For over a thousand years nobody could read Egyptian hieroglyphs.", "The Rosetta Stone carried the same message in three scripts, including Greek.", "Champollion used names and his knowledge of languages to work out the system in 1822."],
      text: [
        "For well over a thousand years, the writing of ancient Egypt was a locked door. Its walls and tombs were covered with hieroglyphs, elegant pictures of birds, eyes, snakes and reeds, yet no living person could read a single line. Many scholars assumed each picture stood for a whole idea, and their guesses led nowhere.",
        "In 1799, French soldiers rebuilding a fort near the Egyptian town of Rosetta uncovered a broken slab of dark stone. Its surface was crowded with writing in three different scripts. The top section was in hieroglyphs. The middle was in another Egyptian script used for everyday business. The bottom was in ancient Greek, which scholars could read easily.",
        "The Greek text revealed that all three sections recorded the same announcement, a decree honoring a young king. Suddenly there was a key. If the messages matched, the known language could be used to unlock the unknown one.",
        "The work still took more than twenty years. An English scientist, Thomas Young, showed that some hieroglyphs inside oval rings spelled out royal names by their sounds. A brilliant French scholar, Jean-François Champollion, pushed much further. He had studied a later form of the Egyptian language since boyhood, and he realized that hieroglyphs mixed sound signs with meaning signs. In 1822 he announced his breakthrough.",
        "Because of one broken stone, three thousand years of Egyptian history could finally speak for itself.",
      ],
      focus: [["hi·er·o·glyphs", "picture signs used in ancient Egyptian writing"], ["schol·ars", "people who study a subject deeply"], ["de·cree", "an official order or announcement"], ["break·through", "an important discovery after long effort"]],
      questions: [
        { q: "Why was the Greek section of the stone so important?", c: ["It was the longest section", "It was carved first", "Scholars could already read Greek, so it explained the other sections", "It named the soldiers who found the stone"], a: 2, k: "detail" },
        { q: "Why had earlier guesses about hieroglyphs \"led nowhere\"?", c: ["The carvings were too small to see", "No one was interested in Egypt", "The stones had been destroyed", "Scholars wrongly assumed every picture stood for a whole idea"], a: 3, k: "inference" },
        { q: "What is a \"decree\"?", c: ["An official order or announcement", "A kind of tomb", "A broken stone", "A royal name"], a: 0, k: "vocab" },
        { q: "What is the central idea of the passage?", c: ["French soldiers built forts in Egypt", "A stone with one message in three scripts made it possible to read hieroglyphs", "Greek is easier than Egyptian", "Hieroglyphs are only pictures"], a: 1, k: "main" },
      ],
    },
    {
      id: "g7e", grade: 7, kind: "story", scene: "city", title: "The Apology", emoji: "✉️", names: ["Mateo", "Jun"],
      points: ["Mateo's joke in the group chat embarrassed his friend Jun.", "His first apology made excuses, and it made things worse.", "He tried again, naming what he did without excuses, and Jun began to forgive him."],
      text: [
        "The joke had taken Mateo four seconds to type. It was a picture of Jun tripping over a hurdle at the track meet, with a caption that seemed hilarious at the time. By the next morning, half the grade had seen it, and Jun was not answering messages.",
        "Mateo drafted an apology at lunch. \"Sorry if you were offended,\" he wrote. \"It was just a joke, and everyone knows you're a great runner.\" He read it over, felt relieved, and pressed send.",
        "Jun's reply arrived in one line. \"That's not an apology. That's an explanation of why I shouldn't be upset.\"",
        "Mateo's ears burned. He wanted to argue. Instead, he reread his own message slowly, the way a stranger might. \"Sorry if.\" \"Just a joke.\" Every sentence was a small shield he had raised to protect himself. None of them said what he had actually done.",
        "After school he found Jun by the bike racks. His prepared speech evaporated, so he said the plain thing. \"I posted something that made people laugh at you. I did it without thinking about how it would feel. It was wrong, and I took it down. I'm sorry.\"",
        "Jun was quiet for a while. \"It's going to take me a minute,\" he said at last. \"But that one counted.\" They walked their bikes to the corner, not talking much. It was, Mateo thought, a beginning.",
      ],
      focus: [["hi·lar·i·ous", "extremely funny"], ["of·fend·ed", "hurt or upset by something"], ["re·lieved", "glad that a worry is over"], ["e·vap·o·rat·ed", "disappeared like water drying up"]],
      questions: [
        { q: "What had Mateo posted?", c: ["A picture of Jun tripping, with a joke caption", "A message about a test", "A video of the whole race", "A drawing of the school"], a: 0, k: "detail" },
        { q: "Why did Jun reject the first apology?", c: ["It was too long", "It made excuses instead of admitting what Mateo did", "It arrived too late", "It was sent to the whole group"], a: 1, k: "inference" },
        { q: "What does \"evaporated\" mean in this story?", c: ["Grew louder", "Was written down", "Disappeared", "Became funnier"], a: 2, k: "vocab" },
        { q: "Which sentence best states the theme?", c: ["Jokes should never be shared", "Friends should forgive instantly", "Messages are better than talking in person", "A real apology names the harm and does not defend the person apologizing"], a: 3, k: "main" },
      ],
    },
    {
      id: "g7f", grade: 7, kind: "facts", scene: "ocean", title: "The Clockmaker and the Sea", emoji: "⏱️", names: ["John", "Harrison", "British", "London", "English"],
      points: ["Sailors could not measure how far east or west they were, and ships were wrecked.", "Knowing the exact time at home would solve it, but no clock could keep time at sea.", "John Harrison, a self-taught clockmaker, spent decades building one that could."],
      text: [
        "For centuries, sailors on the open ocean faced a deadly puzzle. They could measure how far north or south they were by the height of the sun or the stars. But they had no reliable way to know how far east or west they had traveled. Ships missed islands, ran out of fresh water, or smashed onto rocks their captains believed were miles away.",
        "In principle, the solution was simple. Earth turns at a steady rate, so every hour of difference between local time and the time at home equals a fixed distance east or west. A navigator who carried a clock set to home time could work out the ship's position with a little arithmetic.",
        "In practice, no such clock existed. The best timepieces of the day relied on swinging pendulums, which were useless on a rolling deck. Heat, cold and damp sea air made metal parts swell and shrink. An error of only a few minutes could put a ship dozens of miles off course.",
        "In 1714, the British government offered an enormous prize for a solution. Most experts expected astronomers to win it. Instead, the answer came from John Harrison, a carpenter's son who had taught himself to build clocks. He worked on the problem for more than forty years, inventing new mechanisms to cancel out motion and temperature.",
        "His fourth timekeeper looked like an oversized pocket watch. On a voyage across the Atlantic in 1761, it lost only about five seconds. The age of accurate navigation had begun.",
      ],
      focus: [["re·li·a·ble", "able to be trusted"], ["nav·i·ga·tor", "the person who works out a ship's route"], ["pen·du·lums", "weights that swing back and forth in clocks"], ["mech·a·nisms", "working parts of a machine"]],
      questions: [
        { q: "What could sailors not measure reliably before Harrison's clock?", c: ["How deep the water was", "How far east or west they were", "How far north or south they were", "How fast the wind was blowing"], a: 1, k: "detail" },
        { q: "Why were pendulum clocks useless at sea?", c: ["They were too expensive", "Sailors could not read them", "The motion of the ship upset the swinging pendulum", "They needed sunlight"], a: 2, k: "inference" },
        { q: "What does \"reliable\" mean?", c: ["Old-fashioned", "Costly", "Complicated", "Able to be trusted"], a: 3, k: "vocab" },
        { q: "What is the central idea of the passage?", c: ["A self-taught clockmaker solved a navigation problem that had cost many lives", "Astronomers are better than carpenters", "Ships in the 1700s were poorly built", "The British government liked giving prizes"], a: 0, k: "main" },
      ],
    },

    /* ---------------- Grade 8 ---------------- */
    {
      id: "g8c", grade: 8, kind: "story", scene: "city", title: "The Correction", emoji: "📰", names: ["Imani", "Leo", "Coach", "Varga"],
      points: ["Imani's article accused a coach of cutting a player unfairly, based on one source.", "She learned she had left out a key fact and had not asked the coach for his side.", "She printed a correction on the front page, where the original had run."],
      text: [
        "The article was the best thing Imani had ever written, and for three days it made her the most talked-about editor the school paper had ever had. Under the headline \"Benched for Speaking Up,\" it told how a sophomore had been cut from the soccer team one week after criticizing the coach's training methods. The player's quotes were vivid. The timeline was damning.",
        "On the fourth day, Leo, the paper's photographer, set a sheet of paper on her desk. It was the team's attendance log. The sophomore had missed nine of the last twelve practices.",
        "\"Did you know?\" Leo asked.",
        "She had not known, because she had not asked. She had interviewed exactly one person. She had sent Coach Varga a single message late on the night before the deadline, and when he had not replied by morning, she had written that he \"declined to comment.\"",
        "Imani considered her options with a cold feeling in her chest. The story was not exactly false. Every quote in it was accurate. She could run a small clarification on page six, where few readers would notice it. Her reputation would survive.",
        "But she kept returning to a sentence from the journalism handbook, one she had always found rather obvious: the reader is owed the whole truth, and at the same volume as the error.",
        "The next issue carried a correction above the fold on page one. It was longer than she wanted and blunter than was comfortable. Coach Varga never thanked her. Two teachers, however, began returning the paper's calls.",
      ],
      focus: [["crit·i·ciz·ing", "saying what is wrong with something"], ["viv·id", "clear and full of life"], ["clar·i·fi·ca·tion", "a statement that makes something clearer"], ["rep·u·ta·tion", "what people think of someone"]],
      questions: [
        { q: "What key fact was missing from Imani's article?", c: ["The coach's name", "The score of the last game", "The player had missed most of the recent practices", "The date of the tryouts"], a: 2, k: "detail" },
        { q: "Why was it misleading to write that the coach \"declined to comment\"?", c: ["He had actually given a long interview", "He did not work at the school", "The player had asked her to write it", "He had been given almost no time to respond"], a: 3, k: "inference" },
        { q: "What does \"reputation\" mean?", c: ["What people think of someone", "A printed mistake", "A school rule", "A photograph"], a: 0, k: "vocab" },
        { q: "Why did Imani put the correction on page one?", c: ["There was no room on page six", "She believed a correction should be as visible as the original mistake", "Leo insisted on it", "The coach demanded it"], a: 1, k: "inference" },
      ],
    },
    {
      id: "g8d", grade: 8, kind: "facts", scene: "desert", title: "The Man Who Moved the Continents", emoji: "🌍", names: ["Alfred", "Wegener", "South", "America", "Africa", "Atlantic", "Greenland", "German"],
      points: ["Wegener noticed matching coastlines, fossils and rocks on continents separated by oceans.", "Most geologists rejected his idea because he could not explain what moved the continents.", "Decades later, mapping of the ocean floor supplied the mechanism and confirmed the core of his theory."],
      text: [
        "Look at a map of the world, and you may notice that the bulge of South America would fit rather neatly into the hollow of Africa. Schoolchildren spot this all the time. In 1912, a German scientist named Alfred Wegener proposed that the fit was no coincidence. The continents, he argued, had once been joined in a single landmass and had slowly drifted apart.",
        "Wegener assembled an impressive body of evidence. Fossils of the same ancient reptiles and plants turned up on both sides of the Atlantic, in places no animal could have swum between. Distinctive rock formations ended at one coast and resumed, like a torn newspaper, on another. Traces of ancient glaciers lay in regions that are now tropical.",
        "Nevertheless, most geologists dismissed him, and some did so with scorn. Their central objection was reasonable. Wegener could not explain what force could possibly push a continent through solid ocean floor. The mechanisms he suggested were far too weak, and physicists said so. It did not help that he was trained in weather science, an outsider to geology.",
        "Wegener died on an expedition in Greenland in 1930, his theory still widely rejected.",
        "The missing piece arrived in the 1950s and 1960s, when researchers mapped the deep ocean floor. They discovered long underwater mountain ranges where molten rock rises and new crust forms, spreading outward on both sides. The continents were not plowing through the sea floor. They were riding on enormous moving plates.",
        "Wegener had been wrong about the mechanism and right about the motion. His story is a reminder that evidence can outrun explanation, sometimes by half a century.",
      ],
      focus: [["co·in·ci·dence", "two things happening together by chance"], ["dis·tinc·tive", "easy to recognize; unlike others"], ["ob·jec·tion", "a reason for disagreeing"], ["ex·pe·di·tion", "a journey made for a purpose"]],
      questions: [
        { q: "What was the main objection to Wegener's idea?", c: ["He had no evidence at all", "The continents did not fit together", "Fossils had not been discovered yet", "He could not explain what force moved the continents"], a: 3, k: "detail" },
        { q: "Why does the author compare the rock formations to a torn newspaper?", c: ["To show that the two edges match as if they had once been one piece", "To show that the rocks were thin", "To suggest that Wegener read a great deal", "To show that the evidence was destroyed"], a: 0, k: "inference" },
        { q: "What does \"coincidence\" mean?", c: ["A careful plan", "Two things happening together by chance", "A scientific law", "A long journey"], a: 1, k: "vocab" },
        { q: "Which statement best expresses the central idea?", c: ["Outsiders should not propose theories", "Geologists are usually wrong", "A well-supported idea was rejected for decades until its mechanism was found", "Maps of the ocean floor are hard to make"], a: 2, k: "main" },
      ],
    },
    {
      id: "g8e", grade: 8, kind: "story", scene: "city", title: "Second Chair", emoji: "🎻", names: ["Dahlia", "Rhys", "Ms", "Okafor"],
      points: ["Dahlia lost the first-chair seat to a newcomer and resented him.", "When his string snapped in the concert, she handed him her own violin without thinking.", "She realized the orchestra's sound mattered more to her than her own seat."],
      text: [
        "For two years, the first chair of the violin section had belonged to Dahlia. Then Rhys transferred in from another district, auditioned behind a screen like everyone else, and took it from her by what Ms. Okafor called, with unnecessary honesty, a comfortable margin.",
        "Dahlia moved one seat to the left and began keeping a private list of his faults. His vibrato was showy. He tapped his foot. He smiled during difficult passages, which struck her as a kind of boasting.",
        "The spring concert ended with a piece that opened on a long violin solo, eight exposed measures with nothing beneath them but silence. Four bars in, with a sound like a small firecracker, Rhys's top string snapped.",
        "What Dahlia did next took less than two seconds, and she did not experience it as a decision. She thrust her own violin into his hands and took his broken one into her lap. Rhys caught the phrase almost where he had dropped it. The melody wavered once and then rose, on her instrument, as steadily as if nothing had happened.",
        "She sat through the rest of the solo holding a violin she could not play, and something in her chest quietly rearranged itself. She had not saved him out of generosity. She had done it because the music was about to break, and she could not bear to hear it break. Somewhere along the way, the sound of the whole had become more important to her than the name on a chair.",
        "Afterward, Rhys tried to thank her. \"Your foot was tapping again,\" she told him. But she was nearly smiling.",
      ],
      focus: [["trans·ferred", "moved from one place to another"], ["mar·gin", "the amount by which one thing beats another"], ["ex·posed", "uncovered; with nothing to hide behind"], ["gen·er·os·i·ty", "willingness to give"]],
      questions: [
        { q: "What happened during Rhys's solo?", c: ["His string snapped", "He forgot the notes", "The lights went out", "Dahlia played over him"], a: 0, k: "detail" },
        { q: "According to the story, why did Dahlia hand over her violin?", c: ["She wanted Ms. Okafor to notice her", "She could not stand to hear the music fall apart", "Rhys asked her for it", "She hoped to win back her seat"], a: 1, k: "inference" },
        { q: "What does \"exposed\" mean in the third paragraph?", c: ["Played very fast", "Written in a low key", "With nothing to hide behind", "Repeated many times"], a: 2, k: "vocab" },
        { q: "What does Dahlia come to understand?", c: ["Rhys is a worse player than she thought", "She should quit the orchestra", "First chair is the only seat that matters", "She cares more about the orchestra's music than about her own rank"], a: 3, k: "main" },
      ],
    },
    {
      id: "g8f", grade: 8, kind: "facts", scene: "city", title: "The Bridge That Danced", emoji: "🌉", names: ["Tacoma", "Narrows", "Bridge", "Washington", "Galloping", "Gertie", "November"],
      points: ["The Tacoma Narrows Bridge was unusually slender and moved in the wind from the day it opened.", "In November 1940 a steady wind set it twisting until the roadway tore apart.", "Engineers learned to test designs for wind and to build stiffer, more open decks."],
      text: [
        "When the Tacoma Narrows Bridge opened in the state of Washington in July of 1940, it was the third-longest suspension bridge in the world and, by the standards of the day, a thing of beauty. Its roadway was remarkably slender, a thin ribbon of steel and concrete stretched between two towers. It was also, as drivers soon discovered, alive.",
        "Even in a moderate breeze, the deck rose and fell in long, rolling waves. Motorists watched the cars ahead of them sink out of sight and reappear. Local people nicknamed the bridge Galloping Gertie, and some drove across purely for the thrill.",
        "On the morning of November 7, barely four months after the opening, a steady wind of about forty miles an hour was blowing through the Narrows. The familiar rolling motion suddenly changed. The deck began to twist, one side of the roadway lifting as the other dropped, in swings that grew more violent with each cycle. After roughly an hour, a long section of the center span tore loose and plunged into the water below. Remarkably, no person was killed.",
        "The investigation that followed transformed bridge engineering. The designers had calculated carefully for the weight of traffic and for the sideways push of wind. They had not anticipated that a steady wind flowing around a narrow, solid-sided deck could feed a twisting motion, pumping more energy into it with every swing.",
        "Since then, major bridge designs have been tested as scale models in wind tunnels. Decks are built deeper and stiffer, and many have open trusses or slots that let the wind pass through. The replacement bridge, completed in 1950, still stands. It does not gallop.",
      ],
      focus: [["sus·pen·sion", "hanging from cables"], ["mod·er·ate", "not strong and not weak"], ["an·tic·i·pat·ed", "expected ahead of time"], ["in·ves·ti·ga·tion", "a careful search for the facts"]],
      questions: [
        { q: "How long after opening did the bridge collapse?", c: ["Four days", "About four months", "Four years", "Ten years"], a: 1, k: "detail" },
        { q: "What had the designers failed to anticipate?", c: ["The weight of heavy trucks", "Earthquakes in the region", "That a steady wind could feed a growing twisting motion", "That the towers would rust"], a: 2, k: "detail" },
        { q: "What does \"anticipated\" mean?", c: ["Repaired", "Measured twice", "Ignored on purpose", "Expected ahead of time"], a: 3, k: "vocab" },
        { q: "Why does the author end with the sentence \"It does not gallop\"?", c: ["To show that the lessons of the collapse were learned and applied", "To suggest the new bridge is less beautiful", "To show that people miss the old bridge", "To explain how wind tunnels work"], a: 0, k: "inference" },
      ],
    },
  ];
  more.forEach(function (p) { C.passages.push(p); });
  /* How to say the few words in the reading material that the pronouncing dictionary does not
     have (names and rare words), in the listening's own sound letters. */
  C.morePron = {
    waggle: ["w'@gxl"], octopuses: ["'Aktxp,UsIz"], unscrew: ["xnskr'u"], priya: ["pr'ix"], noor: ["n'Ur"], jada: ["J'edx"], tiptoed: ["t'Ipt,od"],
    thickest: ["T'Ikxst"], starchy: ["st'ArCi"], epperson: ["'EpRsxn"], moonlit: ["m'unl,It"], fingertip: ["f'IGgRt,Ip"], fingernail: ["f'IGgRn,el"],
    sunlit: ["s'xnl,It"], thunderous: ["T'xndRxs"], hiker: ["h'YkR"], surtsey: ["s'Rtsi"], seabirds: ["s'ib,Rdz"], featureless: ["f'iCRlxs"],
    hatchling: ["h'@ClIG"], anika: ["xn'ikx"], metalworker: ["m'Etxlw,RkR"], gutenberg: ["g'utxnb,Rg"], trailhead: ["tr'elh,Ed"], abara: ["xb'Arx"],
    hieroglyphs: ["h'Yrxgl,Ifs", "h'YRxgl,Ifs"], champollion: ["S,@mpoly'on", "S,AmpAly'An"], jeanfranois: ["J'Anfr,Answ'A", "J'infr,@nsw'A"],
    timepieces: ["t'Ymp,isIz"], timekeeper: ["t'Ymk,ipR"], clockmaker: ["kl'Akm,ekR"], imani: ["Im'Ani"], varga: ["v'Argx"], blunter: ["bl'xntR"],
    wegener: ["v'egxnR", "w'EgxnR"], landmass: ["l'@ndm,@s"], swum: ["sw'xm"], okafor: ["ok'AfAr"], vibrato: ["vIbr'At,o"], showy: ["S'oi"],
    firecracker: ["f'YRkr,@kR"], wavered: ["w'evRd"], gertie: ["g'Rti"], trusses: ["tr'xsIz"], ladybug: ["l'edib,xg"],
  };
})(typeof window !== "undefined" ? window : globalThis);
