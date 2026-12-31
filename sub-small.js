/* Story Trail, small steps: lessons for ages 3 and 4 (version 27), and "My name" for every young child.

   Why it exists. A three-year-old used the lessons written for ages 3 to 6. Her father (Dec 30, 2026):
   science and STEM went over her head, reading was not much help, and spelling told her about the
   first letter of a word without showing it. "They need to see, they need examples."

   How a small-steps lesson is built:
   1. SHOW. One short sentence at a time, and every sentence has its own picture, which moves.
   2. EXAMPLES before any question: three or more of the same idea.
   3. TOUCH. The child makes it happen (drops the key in the water, stacks the blocks).
   4. ASK with two pictures. A wrong tap shows the right one, says why, and lets the child tap it.
   5. TOGETHER. One thing to do with real objects and a grown-up.
   What is expected follows the Head Start Early Learning Outcomes Framework for 36 to 48 months:
   enjoying rhyme, hearing with help that words start the same, the letters of the child's own name,
   a few familiar letters, small numbers, and noticing and sorting everyday things. No blending of
   sounds, no reading of sentences.

   Frames:  ["What Pip says.", "🍎", "🍌:roll", ...]
     "🍎"            a picture             "🍎:roll"    the picture, moving (MOVES)
     "🍎:grow:apple" with its word         "=S"         a big letter, capital and small
     "~s:🧦:sock"    a picture and its word with the first letter picked out
   Picks:   ["Question?", "🍎|Apple", "🍌|Banana", "Why it is so."]   the right one first
   The top half has no screen code, so the tests can run it without a browser. */
(function () {
  "use strict";
  const RR = window.RR, SUB = RR.subjects, shuffle = SUB.shuffle, one = SUB.one;
  const SM = (SUB.sm = { sets: {}, MOVES: ["pop", "sink", "float", "roll", "slide", "fall", "grow", "shrink", "bounce", "shake", "spin", "hop", "fly", "glow", "sleep"] });
  const cap = function (s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); };

  /* ================= The lessons ================= */
  SM.sets.science = [
    { id: "s1", t: "Sink or Float", p: "🛁", bg: "water", show: [
      ["Look! Water.", "💧:bounce"], ["A duck is on top. It floats!", "🦆:float"], ["A key goes down. It sinks!", "🔑:sink"], ["A leaf floats.", "🍃:float"], ["A rock sinks.", "🪨:sink"]],
      touch: { q: "Tap each one. What will it do?", bg: "water", items: [["🔑", "sink", "Down it goes! The key sinks."], ["🍃", "float", "It stays on top! The leaf floats."], ["🪨", "sink", "Splash! The rock sinks."], ["🦆", "float", "The duck floats."]] },
      picks: [["Which one floats?", "🦆|Duck", "🪨|Rock", "The duck stays on top. It floats."], ["Which one sinks?", "🔑|Key", "🍃|Leaf", "The key goes down. It sinks."]],
      together: { t: "Bath time test", need: ["water in a sink or tub", "a spoon", "a bottle cap", "a leaf"], steps: ["Hold up the spoon. Ask: will it sink or float?", "Let your child drop it in and look.", "Do the same with the cap and the leaf."] } },
    { id: "s2", t: "Big and Small", p: "🐘", show: [
      ["An elephant is big.", "🐘:grow"], ["A mouse is small.", "🐭:shrink"], ["A tree is big.", "🌳:grow"], ["An ant is small.", "🐜:shrink"], ["Big elephant. Small mouse.", "🐘:grow", "🐭:shrink"]],
      picks: [["Which one is big?", "🐘|Elephant", "🐭|Mouse", "The elephant is big."], ["Which one is small?", "🐜|Ant", "🌳|Tree", "The ant is small."], ["Which one is big?", "🚌|Bus", "🐞|Bug", "The bus is big."]],
      together: { t: "Big and small hunt", need: [], steps: ["Find something big in this room. Stretch your arms out wide.", "Find something small. Hold it in one hand."] } },
    { id: "s3", t: "Animal Sounds", p: "🐮", show: [
      ["A cow says moo.", "🐮:shake"], ["A dog says woof.", "🐶:bounce"], ["A cat says meow.", "🐱:shake"], ["A duck says quack.", "🦆:hop"]],
      touch: { q: "Tap an animal. Hear what it says.", items: [["🐮", "shake", "Moo! says the cow."], ["🐶", "bounce", "Woof! says the dog."], ["🐷", "shake", "Oink! says the pig."], ["🐑", "hop", "Baa! says the sheep."]] },
      picks: [["Who says moo?", "🐮|Cow", "🐶|Dog", "The cow says moo."], ["Who says quack?", "🦆|Duck", "🐱|Cat", "The duck says quack."]],
      together: { t: "Guess my animal", need: [], steps: ["Make an animal sound. Your child guesses the animal.", "Now your child makes a sound, and you guess."] } },
    { id: "s4", t: "Baby Animals", p: "🐣", show: [
      ["A big hen. A baby chick.", "🐔:pop", "🐥:hop"], ["A big dog. A baby puppy.", "🐕:pop", "🐶:hop"], ["A big cat. A baby kitten.", "🐈:pop", "🐱:hop"], ["Babies grow big.", "🐥:grow"]],
      picks: [["Which one is the baby?", "🐥|Chick", "🐔|Hen", "The chick is the baby."], ["Whose baby is the chick?", "🐔|Hen", "🐕|Dog", "The chick is the hen's baby."]],
      together: { t: "When you were a baby", need: ["a photo of your child as a baby"], steps: ["Look at the photo together. Say: you were a baby!", "Ask: what can you do now that a baby cannot?"] } },
    { id: "s5", t: "See, Hear, Smell, Touch", p: "👀", show: [
      ["We see with our eyes.", "👀:pop", "🌈:glow"], ["We hear with our ears.", "👂:pop", "🔔:shake"], ["We smell with our nose.", "👃:pop", "🌸:grow"], ["We touch with our hands.", "✋:pop", "🧸:bounce"]],
      touch: { q: "Tap each one.", items: [["👀", "pop", "Eyes see. Blink your eyes!"], ["👂", "shake", "Ears hear. Touch your ears!"], ["👃", "bounce", "A nose smells. Touch your nose!"], ["✋", "shake", "Hands touch. Wave your hand!"]] },
      picks: [["What do we see with?", "👀|Eyes", "👂|Ears", "We see with our eyes."], ["What do we smell with?", "👃|Nose", "✋|Hand", "We smell with our nose."]],
      together: { t: "Close your eyes", need: ["something soft", "something that makes a sound"], steps: ["Your child closes their eyes and touches the soft thing. Ask: how does it feel?", "Make the sound. Ask: what do you hear?"] } },
    { id: "s6", t: "Hot and Cold", p: "🔥", show: [
      ["Fire is hot. Do not touch!", "🔥:shake"], ["Ice is cold. Brrr!", "🧊:shake"], ["The sun is hot.", "☀️:glow"], ["A snowman is cold.", "⛄:pop"], ["Hot soup. Cold ice cream.", "🍲:pop", "🍦:pop"]],
      picks: [["Which one is cold?", "🧊|Ice", "🔥|Fire", "Ice is cold."], ["Which one is hot?", "☀️|Sun", "⛄|Snowman", "The sun is hot."], ["Which one is cold?", "🍦|Ice cream", "🍲|Soup", "Ice cream is cold."]],
      together: { t: "Feel the cold", need: ["an ice cube in a bowl"], steps: ["Touch the ice. Say: brrr, cold!", "Leave it in the bowl. Come back later and see what happened."] } },
    { id: "s7", t: "Day and Night", p: "🌙", show: [
      ["The sun is up. It is day.", "☀️:glow"], ["We play in the day.", "☀️:glow", "🛝:pop"], ["The moon is up. It is night.", "🌙:glow"], ["We sleep at night.", "🌙:glow", "😴:sleep"]],
      picks: [["What do we see in the day?", "☀️|Sun", "🌙|Moon", "The sun is up in the day."], ["What do we do at night?", "😴|Sleep", "🛝|Play outside", "We sleep at night."]],
      together: { t: "Look out of the window", need: [], steps: ["Look outside. Ask: is it day or night?", "Look again at bedtime. What is different?"] } },
    { id: "s8", t: "Rain, Sun, Snow", p: "🌧️", show: [
      ["Rain falls down. Drip, drop!", "🌧️:pop", "💧:fall"], ["We need an umbrella.", "☂️:grow"], ["Snow falls down. It is cold.", "❄️:fall"], ["We need a coat.", "🧥:pop"], ["The sun is out! We wear a hat.", "☀️:glow", "👒:pop"]],
      picks: [["It is raining. What do we need?", "☂️|Umbrella", "🕶️|Sunglasses", "An umbrella keeps the rain off."], ["It is cold. What do we wear?", "🧥|Coat", "🩳|Shorts", "A coat keeps us warm."]],
      together: { t: "Weather window", need: [], steps: ["Look out of the window. Is it sunny, rainy or cloudy?", "Choose together what to wear outside."] } },
    { id: "s9", t: "Seeds Grow", p: "🌱", show: [
      ["This is a tiny seed.", "🌰:pop"], ["It gets water.", "🌰", "💧:fall"], ["It gets sun.", "🌰", "☀️:glow"], ["Up comes a little plant!", "🌱:grow"], ["Now it is a flower!", "🌻:grow"]],
      touch: { q: "Tap to help it grow.", inOrder: true, items: [["💧", "fall", "Water for the seed."], ["☀️", "glow", "Sun for the seed."], ["🌱", "grow", "A little plant!"], ["🌻", "grow", "A big flower!"]] },
      picks: [["What does a plant need?", "💧|Water", "🧦|Sock", "A plant needs water."], ["What does the seed grow into?", "🌻|Flower", "🐟|Fish", "The seed grows into a flower."]],
      together: { t: "Water a plant", need: ["a plant, inside or outside", "a small cup of water"], steps: ["Touch the soil. Is it dry or wet?", "Let your child pour the water."] } },
    { id: "s10", t: "Where Animals Live", p: "🐟", show: [
      ["A fish lives in the water.", "🐟:float", "🌊:pop"], ["A bird lives in a nest.", "🐦:hop", "🪺:pop"], ["A bee lives in a hive.", "🐝:fly", "🍯:pop"], ["We live in a house.", "🧒:hop", "🏠:pop"]],
      picks: [["Who lives in the water?", "🐟|Fish", "🐦|Bird", "The fish lives in the water."], ["Where does a bird live?", "🪺|Nest", "🌊|Water", "A bird lives in a nest."]],
      together: { t: "Animal watch", need: [], steps: ["Go outside or to a window. Look for a bird or a bug.", "Ask: where is it going?"] } },
    { id: "s11", t: "Fast and Slow", p: "🐢", show: [
      ["A rabbit is fast. Hop, hop!", "🐇:roll"], ["A turtle is slow.", "🐢:slide"], ["A race car is fast. Zoom!", "🏎️:roll"], ["A snail is slow.", "🐌:slide"]],
      picks: [["Who is slow?", "🐢|Turtle", "🐇|Rabbit", "The turtle is slow."], ["Which one is fast?", "🏎️|Race car", "🐌|Snail", "The race car is fast."]],
      together: { t: "Fast and slow walk", need: [], steps: ["Walk across the room slowly, like a turtle.", "Now go fast, like a rabbit!"] } },
    { id: "s12", t: "Light and Dark", p: "💡", show: [
      ["The lamp is on. It is light!", "💡:glow"], ["A candle makes light.", "🕯️:glow"], ["The sun makes light.", "☀️:glow"], ["Stars make light too.", "⭐:glow", "⭐:glow"]],
      picks: [["Which one makes light?", "💡|Lamp", "👟|Shoe", "The lamp makes light."], ["Which one makes light?", "☀️|Sun", "🪨|Rock", "The sun makes light."]],
      together: { t: "Flashlight fun", need: ["a flashlight or phone light"], steps: ["Turn off the lamp. Shine the light on the wall.", "Put your hand in the light. Look at the shadow!"] } },
  ];

  SM.sets.stem = [
    { id: "t1", t: "Stack It Up", p: "🧱", show: [
      ["One block.", "🟦:pop"], ["Two blocks. Up, up!", "🟦", "🟥:bounce"], ["Three blocks. A tower!", "🟦", "🟥", "🟨:bounce"]],
      stack: { n: 5, e: ["🟦", "🟥", "🟨", "🟩", "🟧"], q: "Tap to stack the blocks." },
      picks: [["Which one can we stack?", "🟦|Block", "⚽|Ball", "A block is flat, so it stacks."], ["Which one is a tower?", "🗼|Tower", "🚗|Car", "This is a tower."]],
      together: { t: "Build a tower", need: ["blocks, cups or boxes"], steps: ["Take turns putting one on top.", "Count together as it grows.", "Knock it down, and build it again!"] } },
    { id: "t2", t: "It Can Roll", p: "⚽", show: [
      ["A ball is round. It rolls!", "⚽:roll"], ["A wheel is round. It rolls!", "🛞:roll"], ["An orange is round. It rolls!", "🍊:roll"], ["A box has corners. It will not roll.", "📦:shake"]],
      touch: { q: "Tap to push. Will it roll?", items: [["⚽", "roll", "The ball rolls!"], ["📦", "shake", "The box will not roll."], ["🍊", "roll", "The orange rolls!"], ["📚", "shake", "The books will not roll."]] },
      picks: [["Which one rolls?", "⚽|Ball", "📦|Box", "The ball is round, so it rolls."], ["Which one will not roll?", "📚|Books", "🍊|Orange", "Books are flat. They do not roll."]],
      together: { t: "Roll it", need: ["a ball", "a book or a box"], steps: ["Sit on the floor. Push the ball. Does it roll?", "Push the book. Does it roll?"] } },
    { id: "t3", t: "Wheels Go", p: "🚗", show: [
      ["A car has wheels.", "🚗:roll"], ["A bus has wheels.", "🚌:roll"], ["A bike has two wheels.", "🚲:roll"], ["Wheels go round and round.", "🛞:spin"]],
      picks: [["Which one has wheels?", "🚗|Car", "🐟|Fish", "A car has wheels."], ["Which one has wheels?", "🚲|Bike", "🌳|Tree", "A bike has wheels."]],
      together: { t: "Wheel hunt", need: [], steps: ["Find a toy with wheels, or look at a car outside.", "Count the wheels together."] } },
    { id: "t4", t: "What Comes Next?", p: "🔴", show: [
      ["Red.", "🔴:pop"], ["Red, blue.", "🔴", "🔵:pop"], ["Red, blue, red.", "🔴", "🔵", "🔴:pop"], ["Red, blue, red, blue!", "🔴", "🔵", "🔴", "🔵:pop"], ["Now a dog and a cat. Dog, cat, dog, cat!", "🐶", "🐱", "🐶", "🐱:pop"]],
      picks: [["Red, blue, red. What is next?", "🔵|Blue", "🔴|Red", "Red, blue, red, blue.", ["🔴", "🔵", "🔴"]], ["Dog, cat, dog. What is next?", "🐱|Cat", "🐶|Dog", "Dog, cat, dog, cat.", ["🐶", "🐱", "🐶"]]],
      together: { t: "Clap and stomp", need: [], steps: ["Clap, stomp, clap, stomp. Do it together.", "Stop after a clap. Ask: what comes next?"] } },
    { id: "t5", t: "Put Them Together", p: "🧺", show: [
      ["An apple. A banana. They are food.", "🍎:pop", "🍌:pop"], ["A shoe. A hat. We wear them.", "👟:pop", "🎩:pop"], ["A car. A bus. They go.", "🚗:roll", "🚌:roll"]],
      picks: [["Which one is food?", "🍎|Apple", "👟|Shoe", "We eat an apple. It is food."], ["Which one do we wear?", "🧦|Socks", "🍌|Banana", "We wear socks."], ["Which one goes?", "🚌|Bus", "🧢|Cap", "A bus goes."]],
      together: { t: "Sock sort", need: ["some clean socks"], steps: ["Find two socks that match.", "Make a pile of big socks and a pile of small socks."] } },
    { id: "t6", t: "Tall and Short", p: "🦒", show: [
      ["A giraffe is tall.", "🦒:grow"], ["A cat is short.", "🐈:pop"], ["A tree is tall.", "🌲:grow"], ["A flower is short.", "🌷:pop"]],
      picks: [["Which one is tall?", "🦒|Giraffe", "🐈|Cat", "The giraffe is tall."], ["Which one is short?", "🌷|Flower", "🌲|Tree", "The flower is short."]],
      together: { t: "How tall are you?", need: ["blocks or books"], steps: ["Stand back to back with someone. Who is taller?", "Build a stack as tall as your child's knee."] } },
    { id: "t7", t: "Things That Go", p: "🚂", show: [
      ["A car goes on the road.", "🚗:roll"], ["A boat goes on the water.", "⛵:float"], ["A plane goes in the sky.", "✈️:fly"], ["A train goes on the track. Choo choo!", "🚂:roll"]],
      touch: { q: "Tap to make it go!", items: [["🚗", "roll", "Vroom! The car goes."], ["⛵", "float", "Splash! The boat goes."], ["✈️", "fly", "Up, up! The plane flies."], ["🚂", "roll", "Choo choo! The train goes."]] },
      picks: [["Which one goes in the sky?", "✈️|Plane", "🚗|Car", "A plane goes in the sky."], ["Which one goes on the water?", "⛵|Boat", "🚂|Train", "A boat goes on the water."]],
      together: { t: "Be a train", need: [], steps: ["Line up behind your child. You are a train!", "Go fast. Go slow. Stop at the station."] } },
    { id: "t8", t: "Tools Help Us", p: "🔨", show: [
      ["A hammer goes bang, bang!", "🔨:bounce"], ["Scissors cut paper.", "✂️:shake"], ["A spoon helps us eat.", "🥄:pop"], ["A brush paints.", "🖌️:slide"]],
      picks: [["What cuts paper?", "✂️|Scissors", "🥄|Spoon", "Scissors cut paper."], ["What do we eat soup with?", "🥄|Spoon", "🔨|Hammer", "We eat soup with a spoon."]],
      together: { t: "Kitchen helper", need: ["a spoon", "a bowl"], steps: ["Let your child stir something in the bowl.", "Ask: what is the spoon doing?"] } },
    { id: "t9", t: "First, Then", p: "🧦", show: [
      ["First, a sock.", "🧦:pop"], ["Then, a shoe.", "🧦", "👟:pop"], ["First, we wash.", "🧼:shake"], ["Then, we eat.", "🧼", "🍽️:pop"]],
      picks: [["We put on a sock. What is next?", "👟|Shoe", "🛏️|Bed", "First the sock, then the shoe.", ["🧦"]], ["Our hands are clean. What is next?", "🍽️|Eat", "🧼|Wash", "First we wash, then we eat.", ["🧼"]]],
      together: { t: "Say it as you do it", need: [], steps: ["Next time you get dressed, say: first the sock, then the shoe.", "Ask your child: what comes next?"] } },
    { id: "t10", t: "Build a House", p: "🏠", show: [
      ["A house has walls.", "🧱:pop", "🧱:pop"], ["A house has a door.", "🚪:pop"], ["A house has a window.", "🪟:pop"], ["Now it is a house!", "🏠:grow"]],
      touch: { q: "Tap to build the house.", inOrder: true, items: [["🧱", "pop", "Walls!"], ["🚪", "pop", "A door!"], ["🪟", "pop", "A window!"], ["🏠", "grow", "You built a house!"]] },
      picks: [["Where do we go in?", "🚪|Door", "🪟|Window", "We go in the door."], ["Which one is a house?", "🏠|House", "🚗|Car", "This is a house."]],
      together: { t: "Blanket house", need: ["a blanket", "two chairs"], steps: ["Put the blanket over the chairs.", "Climb in! Read a book inside."] } },
  ];

  SM.sets.history = [
    { id: "h1", t: "Baby, Then Big", p: "👶", show: [
      ["First, you were a baby.", "👶:pop"], ["You grew and grew.", "👶", "🧒:grow"], ["Look how big you are!", "🧒:bounce"], ["Mom and Dad were babies too!", "👶:pop", "👶:pop"]],
      picks: [["What were you first?", "👶|Baby", "🧒|Big kid", "First you were a baby."], ["Who is bigger?", "🧒|Big kid", "👶|Baby", "The big kid is bigger."]],
      together: { t: "Baby pictures", need: ["photos of your child"], steps: ["Look at a baby photo together.", "Tell your child one thing they did as a baby."] } },
    { id: "h2", t: "My Family", p: "👨‍👩‍👧", show: [
      ["This is a family.", "👨‍👩‍👧:pop"], ["Some families are big. Some are small.", "👨‍👩‍👧‍👦:pop", "👩‍👦:pop"], ["Families hug.", "🤗:bounce"], ["Families eat together.", "🍽️:pop"]],
      picks: [["Which one is a family?", "👨‍👩‍👧|Family", "🚗|Car", "This is a family."], ["Who is the baby?", "👶|Baby", "👵|Grandma", "This is the baby."]],
      together: { t: "Who is in your family?", need: [], steps: ["Say each person's name together. Hold up one finger for each.", "Draw your family. Any scribble counts!"] } },
    { id: "h3", t: "People Who Help", p: "🚒", show: [
      ["A firefighter puts out fires.", "🧑‍🚒:pop", "🚒:roll"], ["A doctor helps us feel better.", "🧑‍⚕️:pop", "🩹:pop"], ["A farmer grows our food.", "🧑‍🌾:pop", "🌽:grow"], ["A teacher helps us learn.", "🧑‍🏫:pop", "📚:pop"]],
      picks: [["Who puts out fires?", "🧑‍🚒|Firefighter", "🧑‍🌾|Farmer", "A firefighter puts out fires."], ["Who helps when you are sick?", "🧑‍⚕️|Doctor", "🧑‍🚒|Firefighter", "A doctor helps you feel better."]],
      together: { t: "Be a helper", need: [], steps: ["Pretend to be a firefighter. Whoosh goes the hose!", "Do one real job together, like putting toys away."] } },
    { id: "h4", t: "Old and New", p: "🐎", show: [
      ["Long ago, people rode horses.", "🐎:roll"], ["Now we ride in cars.", "🚗:roll"], ["Long ago, people lit candles.", "🕯️:glow"], ["Now we turn on a lamp.", "💡:glow"]],
      picks: [["What did people ride long ago?", "🐎|Horse", "🚗|Car", "Long ago, people rode horses."], ["What do we turn on now?", "💡|Lamp", "🕯️|Candle", "Now we turn on a lamp."]],
      together: { t: "Ask Grandma or Grandpa", need: [], steps: ["Ask an older person: what toy did you play with?", "Is it like your toys?"] } },
    { id: "h5", t: "Our Flag", p: "🇺🇸", show: [
      ["This is our flag.", "🇺🇸:pop"], ["It has red.", "🔴:pop"], ["It has white.", "⚪:pop"], ["It has blue.", "🔵:pop"], ["It has stars.", "⭐:pop", "⭐:pop", "⭐:pop"]],
      picks: [["Which one is on our flag?", "⭐|Star", "🌙|Moon", "Our flag has stars."], ["Which color is on our flag?", "🔵|Blue", "🟢|Green", "Our flag has blue."]],
      together: { t: "Flag hunt", need: [], steps: ["Next time you go out, look for a flag.", "Point to the stars. Point to the red stripes."] } },
  ];

  SM.sets.bible = [
    { id: "b1", t: "God Made the World", p: "🌍", show: [
      ["God made the light.", "☀️:glow"], ["God made the sky.", "☁️:slide"], ["God made the sea.", "🌊:shake"], ["God made the trees and flowers.", "🌳:grow", "🌸:grow"], ["God said it was good!", "🌍:glow"]],
      picks: [["What did God make to shine?", "☀️|Sun", "🧦|Sock", "God made the sun to shine."], ["Who made the world? God did! Which one did God make?", "🌊|Sea", "🚗|Car", "God made the sea."]],
      together: { t: "Thank you, God", need: [], steps: ["Look outside. Point to something God made.", "Say together: thank you, God!"] } },
    { id: "b2", t: "God Made the Animals", p: "🦁", show: [
      ["God made the fish.", "🐟:float"], ["God made the birds.", "🐦:fly"], ["God made the lion.", "🦁:shake"], ["God made every animal!", "🐘:pop", "🐑:pop", "🐢:pop"]],
      touch: { q: "Tap an animal God made.", items: [["🐟", "float", "God made fish to swim."], ["🐦", "fly", "God made birds to fly."], ["🐇", "hop", "God made rabbits to hop."], ["🦁", "shake", "God made lions to roar."]] },
      picks: [["Which animal can fly?", "🐦|Bird", "🐘|Elephant", "God made birds to fly."], ["Which animal can swim?", "🐟|Fish", "🦁|Lion", "God made fish to swim."]],
      together: { t: "Move like an animal", need: [], steps: ["Hop like a rabbit. Roar like a lion.", "Say: God made them, and God made you!"] } },
    { id: "b3", t: "God Made Me", p: "🧒", show: [
      ["God made you!", "🧒:bounce"], ["God made your eyes.", "👀:pop"], ["God made your hands.", "👐:shake"], ["God loves you.", "❤️:glow"]],
      picks: [["Who does God love?", "🧒|Me", "🪨|A rock", "God loves you!"], ["What did God give you to see with?", "👀|Eyes", "👐|Hands", "God gave you eyes to see."]],
      together: { t: "God made me", need: ["a mirror"], steps: ["Look in the mirror together.", "Say: God made your eyes. God made your smile. God loves you."] } },
    { id: "b4", t: "Noah's Big Boat", p: "🌈", show: [
      ["God told Noah: build a big boat.", "👴:pop", "🔨:bounce"], ["The animals came in, two by two.", "🐘", "🐘", "🦒", "🦒"], ["It rained and rained.", "🌧️:shake", "💧:fall"], ["The boat was safe.", "🚢:float"], ["God made a rainbow!", "🌈:glow"]],
      picks: [["What did Noah build?", "🚢|Boat", "🚗|Car", "Noah built a big boat."], ["What did God put in the sky?", "🌈|Rainbow", "✈️|Plane", "God put a rainbow in the sky."]],
      together: { t: "Rainbow", need: ["crayons and paper"], steps: ["Draw a rainbow together.", "Say: God keeps His promises."] } },
    { id: "b5", t: "Baby Moses", p: "🧺", show: [
      ["This is baby Moses.", "👶:pop"], ["His mom put him in a basket.", "🧺:pop", "👶:pop"], ["The basket floated by the river.", "🧺:float"], ["His sister watched him.", "👧:pop", "👀:pop"], ["A princess found him. He was safe!", "👸:pop", "👶:bounce"]],
      picks: [["Where did baby Moses sleep?", "🧺|Basket", "🚗|Car", "Baby Moses was in a basket."], ["Who found the baby?", "👸|Princess", "🦁|Lion", "A princess found him."]],
      together: { t: "Rock the baby", need: ["a doll or toy", "a basket or box"], steps: ["Put the toy in the basket. Rock it gently.", "Say: God took care of Moses. God takes care of you."] } },
    { id: "b6", t: "David and His Sheep", p: "🐑", show: [
      ["David was a boy.", "👦:pop"], ["He took care of sheep.", "👦", "🐑:hop", "🐑:hop"], ["He sang songs to God.", "🎵:bounce", "👦"], ["God was with David.", "❤️:glow", "👦"]],
      picks: [["What did David take care of?", "🐑|Sheep", "🐟|Fish", "David took care of sheep."], ["What did David do for God?", "🎵|Sing", "😴|Sleep", "David sang to God."]],
      together: { t: "Sing to God", need: [], steps: ["Sing a song you both know from church or home.", "Clap along!"] } },
    { id: "b7", t: "Daniel and the Lions", p: "🦁", show: [
      ["Daniel loved God.", "👨:pop", "❤️:glow"], ["Daniel prayed.", "🙏:pop"], ["Daniel was with lions.", "🦁:shake", "🦁:shake"], ["God kept Daniel safe.", "👼:glow", "🦁:sleep"], ["The lions did not hurt him!", "👨:bounce", "🦁:sleep"]],
      picks: [["What animals were there?", "🦁|Lions", "🐑|Sheep", "Daniel was with lions."], ["What did Daniel do every day?", "🙏|Pray", "🚲|Ride a bike", "Daniel prayed to God."]],
      together: { t: "Pray like Daniel", need: [], steps: ["Fold your hands. Thank God for one thing.", "Then roar like a lion!"] } },
    { id: "b8", t: "Jonah and the Big Fish", p: "🐋", show: [
      ["God said: go, Jonah!", "👨:pop"], ["Jonah went the other way.", "⛵:slide"], ["A big fish swallowed Jonah!", "🐋:grow"], ["Jonah prayed to God.", "🙏:pop", "🐋"], ["The fish let him out!", "👨:hop", "🐋"], ["This time, Jonah went.", "👨:roll"]],
      picks: [["What swallowed Jonah?", "🐋|Big fish", "🐱|Cat", "A big fish swallowed Jonah."], ["What did Jonah do inside the fish?", "🙏|Pray", "⚽|Play ball", "Jonah prayed to God."]],
      together: { t: "Big fish game", need: ["a blanket"], steps: ["Hide under the blanket. You are inside the big fish!", "Pop out. Say: God heard Jonah!"] } },
    { id: "b9", t: "Baby Jesus Is Born", p: "⭐", show: [
      ["Mary had a baby.", "👩:pop", "👶:pop"], ["His name is Jesus.", "👶:glow"], ["He slept in a manger.", "👶:sleep", "🌾:pop"], ["Angels sang!", "👼:fly", "🎵:bounce"], ["Shepherds came to see Him.", "🐑:hop", "👨:pop"]],
      picks: [["What is the baby's name? Jesus! Which one is baby Jesus?", "👶|Baby Jesus", "🐑|Sheep", "This is baby Jesus."], ["Who sang in the sky?", "👼|Angels", "🐟|Fish", "Angels sang when Jesus was born."]],
      together: { t: "Sing for Jesus", need: [], steps: ["Rock a pretend baby in your arms.", "Sing a quiet Christmas song together."] } },
    { id: "b10", t: "Jesus Loves Children", p: "❤️", show: [
      ["The children came to see Jesus.", "👧:hop", "👦:hop"], ["Some people said: go away.", "✋:shake"], ["Jesus said: let them come!", "👐:pop"], ["He hugged the children.", "🤗:bounce"], ["Jesus loves you!", "❤️:glow"]],
      picks: [["Who came to see Jesus?", "👧|Children", "🐘|Elephants", "The children came to Jesus."], ["What did Jesus do?", "🤗|Hug them", "✋|Send them away", "Jesus hugged the children."]],
      together: { t: "Big hug", need: [], steps: ["Give each other a big hug.", "Say: Jesus loves you!"] } },
    { id: "b11", t: "Jesus Stops the Storm", p: "⛵", show: [
      ["Jesus was in a boat.", "⛵:float"], ["The wind blew! The waves were big!", "💨:slide", "🌊:shake"], ["His friends were scared.", "😨:shake"], ["Jesus said: be still.", "✋:pop"], ["The storm stopped!", "☀️:glow", "⛵:float"]],
      picks: [["What was Jesus in?", "⛵|Boat", "🚗|Car", "Jesus was in a boat."], ["Jesus said, be still. What happened?", "☀️|The storm stopped", "🌊|Bigger waves", "The storm stopped!"]],
      together: { t: "Be the storm", need: [], steps: ["Rock side to side and make wind sounds.", "Say: be still! Everyone freezes."] } },
    { id: "b12", t: "Jesus Shares Lunch", p: "🍞", show: [
      ["Many people were hungry.", "👩:pop", "👨:pop", "👧:pop"], ["A boy had bread and fish.", "👦:pop", "🍞:pop", "🐟:pop"], ["He gave it to Jesus.", "👐:pop", "🍞:hop"], ["Jesus thanked God.", "🙏:pop"], ["Now everyone could eat!", "🍞:pop", "🍞:pop", "🍞:pop", "🐟:pop"]],
      picks: [["What did the boy have?", "🍞|Bread", "🎩|Hat", "The boy had bread and fish."], ["Who thanked God for the food? Jesus! What do we do?", "🙏|Say thank you", "😴|Go to sleep", "We say thank you to God."]],
      together: { t: "Share a snack", need: ["a snack"], steps: ["Thank God for the food.", "Let your child share it with someone."] } },
  ];

  /* ---------- Letters: three things for each one ---------- */
  /* sound: Pip's bare letter sound is good enough to play on its own (checked on the family's laptop,
     Dec 28, 2026). For the others the words themselves carry the sound. */
  const LET = {
    s: ["☀️ sun", "🧦 sock", "🐍 snake", 1], m: ["🌙 moon", "🐭 mouse", "🥛 milk", 1], b: ["⚽ ball", "🐻 bear", "🛏️ bed", 1], t: ["🌳 tree", "🐢 turtle", "🐯 tiger", 1],
    p: ["🐷 pig", "🍕 pizza", "🐧 penguin", 1], d: ["🐶 dog", "🦆 duck", "🚪 door", 1], c: ["🐱 cat", "🚗 car", "🐮 cow", 1], h: ["🎩 hat", "🏠 house", "🐴 horse", 1],
    g: ["🐐 goat", "🍇 grapes", "🎁 gift", 1], k: ["🔑 key", "🪁 kite", "👑 king", 1], w: ["💧 water", "🐺 wolf", "🍉 watermelon", 1], f: ["🐟 fish", "🦊 fox", "🐸 frog", 0],
    l: ["🦁 lion", "🍃 leaf", "🍋 lemon", 0], n: ["👃 nose", "🪺 nest", "🥜 nut", 0], r: ["🐰 rabbit", "🌈 rainbow", "💍 ring", 0], j: ["🫙 jar", "🧃 juice", "🪼 jellyfish", 0],
    a: ["🍎 apple", "🐜 ant", "🐊 alligator", 0], e: ["🥚 egg", "🐘 elephant", "✉️ envelope", 0], o: ["🐙 octopus", "🦦 otter", "🍊 orange", 0], i: ["🐞 insect", "🦎 iguana", "🍦 ice cream", 0],
    v: ["🚐 van", "🎻 violin", "🌋 volcano", 0], y: ["🪀 yo-yo", "🧶 yarn", "💛 yellow", 1], z: ["🦓 zebra", "0️⃣ zero", "⚡ zap", 0], u: ["☂️ umbrella", "⬆️ up", "🦄 unicorn", 0],
    q: ["👸 queen", "🪶 quill", "🤫 quiet", 0], x: ["🩻 x-ray", "🎶 xylophone", "❌ x", 0],
  };
  const ORDER = "smbtpdchgkwfnlraeojivyzuqx".split("");
  const W = function (s) { const k = s.indexOf(" "); return { e: s.slice(0, k), w: s.slice(k + 1) }; };
  SM.LET = LET;
  /* What letters this child meets, in order: the letters of their own name first. */
  SM.letterOrder = function (r) { const own = SM.nameOf(r).toLowerCase().split("").filter(function (c, i, a) { return LET[c] && a.indexOf(c) === i; }); return own.concat(ORDER.filter(function (c) { return own.indexOf(c) < 0; })); };
  /* Words that begin with nearly the same sound are never put against each other. */
  const LIKE = { c: "kqs", k: "cq", q: "kc", g: "j", j: "g", s: "cz", z: "s", i: "e", e: "i", a: "", u: "", y: "", x: "" };
  function foil(l, rng, k) { const a = "sbmtpdhgfl".split("").filter(function (c) { return c !== l && (LIKE[l] || "").indexOf(c) < 0; }), c = one(rng, a); return { l: c, w: W(LET[c][k % 3]) }; }
  function letterLesson(l, r, rng) {
    const D = LET[l], U = l.toUpperCase(), ws = [W(D[0]), W(D[1]), W(D[2])], own = SM.nameOf(r)[0].toLowerCase() === l, name = SM.nameOf(r);
    const word = function (w) { return "~" + l + ":" + w.e + ":" + w.w; };
    const show = [["This is the letter " + U + ".", "=" + l]];
    if (D[3]) show.push([[{ text: U + " says" }, { sound: l, alt: ws[0].w }, { sound: l, alt: ws[0].w }], "=" + l]);
    if (own) show.push([name + " starts with " + U + ".", "=" + l, "#" + name]);
    ws.forEach(function (w) { show.push([[{ text: cap(w.w) + "." }, { text: cap(w.w) + " starts with " + U + "." }], word(w)]); });
    show.push([cap(ws[0].w) + ", " + ws[1].w + ", " + ws[2].w + ". They all start with " + U + "!", word(ws[0]), word(ws[1]), word(ws[2])]);
    const f1 = foil(l, rng, 0), f2 = foil(l, rng, 1), other = foil(l, rng, 0).l;
    return { id: "L" + l, t: "The letter " + U, p: ws[0].e, letter: l, show: show,
      picks: [
        { q: "Find the letter " + U + ".", c: ["=" + l, "=" + other], why: "This is " + U + "." },
        { q: "Which one starts with " + U + "?", vis: ["=" + l], c: [word(ws[0]), "~" + f1.l + ":" + f1.w.e + ":" + f1.w.w], names: [ws[0].w, f1.w.w], why: cap(ws[0].w) + " starts with " + U + ". Look, here is the " + U + "." },
        { q: "Which one starts with " + U + "?", vis: ["=" + l], c: [word(ws[1]), "~" + f2.l + ":" + f2.w.e + ":" + f2.w.w], names: [ws[1].w, f2.w.w], why: cap(ws[1].w) + " starts with " + U + ". Look, here is the " + U + "." },
      ],
      trace: U,
      together: { t: "Find an " .replace("an ", "AEFHILMNORSX".indexOf(U) >= 0 ? "an " : "a ") + U, need: ["a cereal box, book or mail"], steps: ["Look for the letter " + U + " together. Point to it and say its name.", "Draw a big " + U + " in the air with your finger."] } };
  }
  SM.sets.spelling = function (r) { return SM.letterOrder(r).map(function (l) { return { id: "L" + l, t: "The letter " + l.toUpperCase(), p: W(LET[l][0]).e, make: function (rng) { return letterLesson(l, r, rng); } }; }); };

  /* ---------- Getting ready to read: the name, rhymes, first sounds by ear, songs and stories ---------- */
  const RHYME = [["🐱 cat", "🎩 hat"], ["🐶 dog", "🐸 frog"], ["⭐ star", "🚗 car"], ["🐝 bee", "🌳 tree"], ["🦊 fox", "📦 box"], ["🌙 moon", "🥄 spoon"], ["🐭 mouse", "🏠 house"], ["🐍 snake", "🎂 cake"], ["👑 king", "💍 ring"], ["🐐 goat", "⛵ boat"], ["🛏️ bed", "🔴 red"], ["🐻 bear", "🍐 pear"]];
  const START = "s m b t p d h f l n r c".split(" ");
  SM.RHYME = RHYME;
  SM.PRE = ["rhyme", "song", "first"];
  function preLesson(kind, k, r, rng) {
    if (kind === "rhyme") {
      const at = function (i) { return RHYME[(k * 2 + i) % RHYME.length].map(W); }, A = at(0), B = at(1), C = at(2), pairs = [A, B, C];
      const show = [["Some words sound the same at the end.", "👂:bounce"]];
      pairs.forEach(function (p) { show.push([[{ text: cap(p[0].w) + "." }, { text: cap(p[1].w) + "." }, { text: cap(p[0].w) + ", " + p[1].w + ". They rhyme!" }], p[0].e + ":pop:" + p[0].w, p[1].e + ":pop:" + p[1].w]); });
      return { t: "Rhyme time", p: "🎵", show: show, picks: pairs.slice(0, 3).map(function (p, i) { const no = pairs[(i + 1) % 3][1]; return { q: cap(p[0].w) + ". What rhymes with " + p[0].w + "?", vis: [p[0].e + "::" + p[0].w], c: [p[1].e + "|" + cap(p[1].w), no.e + "|" + cap(no.w)], why: cap(p[0].w) + ", " + p[1].w + ". They rhyme!" }; }), act: "listen",
        together: { t: "Rhyme with me", need: [], steps: ["Say: cat, hat, bat. Ask your child to say one more. Silly words count!", "Read a rhyming book at bedtime. Stop before the rhyme and let your child say it."] } };
    }
    if (kind === "song") return { t: "Sing and listen", p: "🎶", show: [["Let's get ready to sing!", "🎶:bounce"], ["Clap your hands!", "👏:bounce"]], picks: [], song: true, act: "listen",
      together: { t: "Name song", need: [], steps: ["Sing the letters of " + SM.nameOf(r) + " to any tune you like.", "Clap once for each letter."] } };
    const l = START[k % START.length], ws = [W(LET[l][0]), W(LET[l][1]), W(LET[l][2])], f1 = foil(l, rng, 1), f2 = foil(l, rng, 2);
    const v = function (w) { return w.e + ":pop:" + w.w; };
    return { t: "Same start", p: ws[0].e, show: [
        ["Listen to how words start.", "👂:bounce"], [cap(ws[0].w) + ".", v(ws[0])], [cap(ws[1].w) + ".", v(ws[1])],
        [cap(ws[0].w) + ", " + ws[1].w + ". They start the same!", v(ws[0]), v(ws[1])], [cap(ws[2].w) + " starts the same too!", v(ws[0]), v(ws[1]), v(ws[2])]],
      picks: [[f1, 0, 1], [f2, 1, 2]].map(function (x) { return { q: "What starts like " + ws[x[1]].w + "?", vis: [ws[x[1]].e + "::" + ws[x[1]].w], c: [ws[x[2]].e + "|" + cap(ws[x[2]].w), x[0].w.e + "|" + cap(x[0].w.w)], why: cap(ws[x[1]].w) + ", " + ws[x[2]].w + ". They start the same!" }; }), act: "listen",
      together: { t: "Silly start", need: [], steps: ["Say three words that start the same, like " + ws.map(function (w) { return w.w; }).join(", ") + ".", "Ask: what else starts like that? Help with a hint."] } };
  }

  /* ================= My name =================
     The letters of their own name are the first ones children learn, and the ones they learn best
     (Head Start framework, 36 to 48 months: letters in their own name). Five steps, each only after
     the one before is easy:
     1 see it and copy it   2 copy with some letters missing   3 build it alone, starting with the first letter
     4 build it with extra letters mixed in   5 write it */
  SM.NAME_STEPS = ["See my name", "Fill in my name", "Build my name", "Find my letters", "Write my name"];
  SM.nameOf = function (r) { const n = String((r && r.name) || "").trim().split(/\s+/)[0].normalize("NFD").replace(/[^A-Za-z]/g, ""); return n ? n[0].toUpperCase() + n.slice(1).toLowerCase() : "Me"; };
  SM.canName = function (r) { return SM.nameOf(r).length >= 2 && String(r.name || "").trim().split(/\s+/)[0].normalize("NFD").replace(/[\u0300-\u036f'’.-]/g, "").length === SM.nameOf(r).length; };
  const OTHERS = ["Sam", "Mia", "Ben", "Lucy", "Tom", "Ruby", "Dan", "Kate", "Finn", "Olive"];
  SM.namePlan = function (r, st, rng) {
    const name = SM.nameOf(r), n = name.length, lv = Math.max(1, Math.min(5, st.lv || 1)), steps = [];
    const other = one(rng, OTHERS.filter(function (o) { return o[0] !== name[0] && o !== name; }));
    const ghosts = lv === 1 ? name.split("").map(function () { return 1; }) : lv === 2 ? name.split("").map(function (_, i) { return i === 0 || (n > 2 && i % 2 === (st.n || 0) % 2) ? 1 : 0; }) : null;
    steps.push({ t: "nameshow", name: name, lines: SM.nameLines(name) });
    if (lv <= 2) steps.push(pick({ q: "Which one says " + name + "?", c: ["#" + name, "#" + other], names: [name, other], quiet: true, why: "This says " + name + ". It starts with " + name[0] + "." }, "n:which"));
    if (lv >= 2 && lv <= 4) { const f = one(rng, "SMBTPDHGKLRAZ".split("").filter(function (c) { return c !== name[0]; })); steps.push(pick({ q: "What letter does " + name + " start with?", c: ["=" + name[0].toLowerCase(), "=" + f.toLowerCase()], quiet: true, why: name + " starts with " + name[0] + "." }, "n:first")); }
    const extra = lv === 4 ? shuffle(rng, "bcdfgkmoprstuw".split("").filter(function (c) { return name.toLowerCase().indexOf(c) < 0; })).slice(0, 2) : [];
    steps.push({ t: "namebuild", name: name, ghosts: ghosts, extra: extra, peek: lv === 3, key: "n:build" });
    if (lv >= 5) { const per = 3, from = ((st.w || 0) * per) % n; for (let i = 0; i < Math.min(per, n); i++) { const k = (from + i) % n; if (k < from) break; steps.push({ t: "trace", l: name[k], say: k === 0 ? name + " starts with a big " + name[0] + "." : "Next in " + name + ": " + name[k].toUpperCase() + "." }); } }
    else if (lv >= 3) steps.push({ t: "trace", l: name[0], say: name + " starts with a big " + name[0] + "." });
    steps.push(together({ t: "My name at home", need: lv >= 3 ? ["paper", "a crayon"] : [], steps: lv >= 3 ? ["Write " + name + " in big letters. Your child traces over them with a finger, then a crayon.", "Hang it on their door."] : ["Say the letters together: " + name.toUpperCase().split("").join(", ") + ". Clap for each one.", "Look for the letter " + name[0] + " on a sign, a book or a box."] }));
    return steps;
  };
  SM.nameLines = function (name) { return [{ text: "Let's spell your name!", id: "all" }].concat(name.split("").map(function (c, i) { return { text: c.toUpperCase() + ".", id: "n" + i, gap: 500 }; }), [{ text: "That says " + name + "!", id: "yes", gap: 500 }]); };

  /* ================= Turning a lesson into steps ================= */
  function pick(p, key) {
    if (Array.isArray(p)) p = { q: p[0], c: [p[1], p[2]], why: p[3], vis: p[4] || null };
    return { t: "pick", q: p.q, c: p.c, names: p.names || p.c.map(function (x) { return x[0] === "=" ? x[1].toUpperCase() : x.split("|")[1] || ""; }), quietOpts: !!p.quiet || p.c[0][0] === "=", vis: p.vis || null, why: p.why, a: 0, key: key };
  }
  function together(d) { return { t: "do", title: d.t, need: d.need || [], steps: d.steps, pic: "🤝", say: "Now do this one with a grown-up. " + d.t + "." }; }
  function framesOf(show) { return show.map(function (f) { return { say: f[0], items: f.slice(1) }; }); }
  function stepsOf(l, again) {
    const s = [];
    s.push({ t: "show", title: l.t, bg: l.bg || null, frames: framesOf(l.show) });
    if (l.touch) s.push(Object.assign({ t: "touch" }, l.touch));
    if (l.stack) s.push(Object.assign({ t: "stack" }, l.stack));
    (l.picks || []).forEach(function (p, i) { s.push(pick(p, l.id + ":" + i)); });
    if (l.trace) s.push({ t: "trace", l: l.trace, say: "Now draw a big " + l.trace + ". Use your finger." });
    if (l.together && !again) s.push(together(l.together));
    return s;
  }
  SM.stepsOf = stepsOf;
  SM.list = function (id, r) { const x = SM.sets[id]; return typeof x === "function" ? x(r) : x || []; };
  SM.state = function (r, id) { const st = SUB.state(r, id); st.sm = st.sm || { done: {} }; return st.sm; };
  /* The next lesson: one that was hard comes straight back (twice at most), then the next new one, then the oldest. */
  SM.next = function (id, r) {
    const sm = SM.state(r, id), all = SM.list(id, r), d = sm.done;
    const hard = all.filter(function (l) { const x = d[l.id]; return x && x.of >= 2 && x.ok / x.of < 0.5 && x.n < 3; })[0];
    if (hard) return { lesson: hard, again: true, hard: true };
    const fresh = all.filter(function (l) { return !d[l.id]; })[0];
    if (fresh) return { lesson: fresh, again: false };
    return { lesson: all.slice().sort(function (a, b) { return d[a.id].at - d[b.id].at; })[0], again: true };
  };
  SM.plan = function (id, r, now, rng) {
    const nx = SM.next(id, r), l = nx.lesson.make ? nx.lesson.make(rng) : nx.lesson, sm = SM.state(r, id), steps = [];
    /* One look back at an older lesson. */
    const old = SM.list(id, r).filter(function (x) { return sm.done[x.id] && x.id !== l.id; });
    if (old.length) { const o = one(rng, old), O = o.make ? o.make(rng) : o, i = Math.floor(rng() * O.picks.length); steps.push(Object.assign(pick(O.picks[i], O.id + ":" + i), { lead: "Do you remember?" })); }
    stepsOf(l, false).forEach(function (s) { steps.push(s); });
    return { title: l.t, pic: l.p, steps: steps, minutes: 4, lesson: l.id, letter: l.letter || null, small: true, sub: id, again: nx.again, note: nx.hard ? "Let's look at this one again." : null };
  };
  /* The same lesson is planned when the page opens and when it starts, so what Pip got ready is what Pip says. */
  SM.rngFor = function (r, id) { let h = 7; String(r.id + id).split("").forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return SUB.rng((h + SUB.state(r, id).n * 7919) >>> 0); };
  SM.finish = function (id, r, plan, res, now) {
    const sm = SM.state(r, id);
    let ok = 0, of = 0;
    plan.steps.forEach(function (s, i) { const x = res[i]; if (!x || x.ok == null || !s.key || s.key.indexOf(plan.lesson + ":") !== 0) return; of++; if (x.ok) ok++; });
    const d = sm.done[plan.lesson] || (sm.done[plan.lesson] = { n: 0 });
    d.n++; d.at = now; d.ok = ok; d.of = of;
    /* Letters met here are remembered on the reading side too, for the day the child moves on. */
    if (plan.letter && r.letters) { const L = r.letters[plan.letter] || (r.letters[plan.letter] = [0, 0]); L[0] += of; L[1] += ok; }
    return { ok: ok, of: of, msg: "" };
  };
  SM.status = function (id, r) {
    const nx = SM.next(id, r), all = SM.list(id, r), d = SM.state(r, id).done, at = all.indexOf(nx.lesson), from = Math.max(0, Math.min(at - 3, all.length - 9));
    return { level: "Small steps (ages 3 and 4)", title: nx.lesson.t, pic: nx.lesson.p, sub: nx.again ? "One of your lessons comes back today." : "Watch, touch, and find it.", minutes: 4,
      trail: all.slice(from, from + 9).map(function (l) { return { name: l.t, pic: l.p, state: l === nx.lesson ? "now" : d[l.id] ? "done" : "next" }; }) };
  };

  /* The subjects children 3 and 4 share with the others: small steps in place of the usual plan. */
  ["spelling", "science", "history", "bible", "stem"].forEach(function (id) {
    const def = SUB.by[id];
    if (!def) return;
    const was = { plan: def.plan, finish: def.finish, status: def.status, warm: def.warm };
    def.plan = function (r, now, rng) { return SUB.small(r) ? SM.plan(id, r, now, rng) : was.plan(r, now, rng); };
    def.finish = function (r, plan, res, now) { return plan.small ? SM.finish(id, r, plan, res, now) : was.finish(r, plan, res, now); };
    def.status = function (r, now) { return SUB.small(r) ? SM.status(id, r) : was.status(r, now); };
    def.warm = function (r) { return SUB.small(r) ? SM.plan(id, r, Date.now(), SUB.rng(7)).steps.slice(0, 2) : was.warm ? was.warm(r) : []; };
  });

  /* Two that are not in the row of subjects: the reading page of a small-steps child, and My name. */
  SUB.by.pre = {
    id: "pre", name: "Reading", icon: "📖", hidden: true, about: "",
    init: function () { return { k: 0 }; },
    plan: function (r, now, rng) {
      const st = SUB.state(r, "pre"), k = st.k || 0, kind = SM.PRE[k % 3], l = preLesson(kind, Math.floor(k / 3), r, rng), steps = [];
      l.id = "P" + k;
      /* The name opens every lesson: once through, together. */
      if (SM.canName(r)) steps.push({ t: "nameshow", name: SM.nameOf(r), lines: SM.nameLines(SM.nameOf(r)), quick: true });
      stepsOf(l, false).forEach(function (s) { if (s.t === "do" && l.act) steps.push({ t: "act", type: l.act }); steps.push(s); if (s.t === "show" && l.song) steps.push({ t: "act", type: "song" }); });
      return { title: l.t, pic: l.p, steps: steps, minutes: 5, lesson: l.id, small: true, sub: "pre" };
    },
    finish: function (r, plan, res) { const st = SUB.state(r, "pre"); let ok = 0, of = 0; plan.steps.forEach(function (s, i) { const x = res[i]; if (x && x.ok != null && s.key) { of++; if (x.ok) ok++; } }); st.k = (st.k || 0) + 1; return { ok: ok, of: of, msg: "" }; },
    status: function (r) { const k = SUB.state(r, "pre").k || 0, T = { rhyme: ["Rhyme time", "🎵"], song: ["Sing and listen", "🎶"], first: ["Same start", "👂"] }; const t = T[SM.PRE[k % 3]]; return { level: "Getting ready to read (ages 3 and 4)", title: t[0], pic: t[1], sub: "Your name, a word game and a story.", minutes: 5, trail: [] }; },
    warm: function (r) { return SUB.by.pre.plan(r, Date.now(), SUB.rng(7)).steps.slice(0, 2); },
    levels: function () { return [{ id: "small", name: "Getting ready to read (ages 3 and 4)" }, { id: "full", name: "Learning to read (letters and first words)" }]; },
    levelOf: function (r) { return SUB.small(r) ? "small" : "full"; },
    setLevel: function (r, id) { r.small = id === "small"; },
  };
  SUB.by.myname = {
    id: "myname", name: "My name", icon: "✨", hidden: true, about: "",
    init: function () { return { lv: 1, w: 0, good: 0 }; },
    plan: function (r, now, rng) { const st = SUB.state(r, "myname"), name = SM.nameOf(r); return { title: SM.NAME_STEPS[(st.lv || 1) - 1], say: "your name, " + name, pic: "✨", steps: SM.namePlan(r, st, rng), minutes: 3, lesson: "name", small: true, sub: "myname" }; },
    /* Two easy days in a row (built with no more than one wrong tap) move on to the next step. */
    finish: function (r, plan, res) {
      const st = SUB.state(r, "myname"); let ok = 0, of = 0, built = false;
      plan.steps.forEach(function (s, i) { const x = res[i]; if (!x || x.ok == null || !s.key) return; of++; if (x.ok) ok++; if (s.t === "namebuild") built = x.ok; });
      if (st.lv >= 5) st.w = (st.w || 0) + 1;
      st.good = built && ok >= of - 1 ? (st.good || 0) + 1 : 0;
      let msg = "";
      if (st.good >= 2 && st.lv < 5) { st.lv++; st.good = 0; msg = "Next time: " + SM.NAME_STEPS[st.lv - 1] + "."; }
      return { ok: ok, of: of, msg: msg };
    },
    status: function (r) { const st = SUB.state(r, "myname"); return { level: "Step " + st.lv + " of 5", title: SM.NAME_STEPS[st.lv - 1], pic: "✨", sub: "", minutes: 3, trail: SM.NAME_STEPS.map(function (t, i) { return { name: t, state: i + 1 < st.lv ? "done" : i + 1 === st.lv ? "now" : "next" }; }) }; },
    warm: function (r) { return SUB.by.myname.plan(r, Date.now(), SUB.rng(7)).steps.slice(0, 2); },
    levels: function () { return SM.NAME_STEPS.map(function (t, i) { return { id: String(i + 1), name: t }; }); },
    levelOf: function (r) { return String(SUB.state(r, "myname").lv); },
    setLevel: function (r, id) { const st = SUB.state(r, "myname"); st.lv = +id; st.good = 0; },
  };

  /* ---------- Capital letters, stroke by stroke (the small ones are in letterart.js) ---------- */
  if (RR.art) RR.art.caps = {
    A: ["M50,12 L22,96", "M50,12 L78,96", "M32,66 L68,66"], B: ["M30,12 L30,96", "M30,12 C80,12 80,52 30,52", "M30,52 C88,52 88,96 30,96"], C: ["M76,28 C66,8 24,6 24,54 C24,102 66,100 76,80"],
    D: ["M30,12 L30,96", "M30,12 C94,12 94,96 30,96"], E: ["M30,12 L30,96", "M30,12 L74,12", "M30,52 L66,52", "M30,96 L74,96"], F: ["M30,12 L30,96", "M30,12 L74,12", "M30,52 L66,52"],
    G: ["M76,28 C66,8 24,6 24,54 C24,102 76,102 76,58", "M76,58 L54,58"], H: ["M26,12 L26,96", "M74,12 L74,96", "M26,54 L74,54"], I: ["M50,12 L50,96", "M34,12 L66,12", "M34,96 L66,96"],
    J: ["M64,12 L64,74 C64,102 28,102 28,76"], K: ["M30,12 L30,96", "M74,12 L30,56", "M42,45 L76,96"], L: ["M32,12 L32,96", "M32,96 L74,96"],
    M: ["M22,96 L22,12", "M22,12 L50,62", "M50,62 L78,12", "M78,12 L78,96"], N: ["M26,96 L26,12", "M26,12 L74,96", "M74,96 L74,12"], O: ["M50,12 C14,12 14,96 50,96 C86,96 86,12 50,12"],
    P: ["M30,12 L30,96", "M30,12 C86,12 86,56 30,56"], Q: ["M50,12 C14,12 14,96 50,96 C86,96 86,12 50,12", "M58,76 L80,102"], R: ["M30,12 L30,96", "M30,12 C84,12 84,54 30,54", "M46,54 L76,96"],
    S: ["M74,26 C64,6 28,8 28,32 C28,56 76,48 76,74 C76,100 32,102 24,80"], T: ["M50,12 L50,96", "M22,12 L78,12"], U: ["M26,12 L26,66 C26,106 74,106 74,66 L74,12"],
    V: ["M22,12 L50,96", "M50,96 L78,12"], W: ["M16,12 L33,96", "M33,96 L50,32", "M50,32 L67,96", "M67,96 L84,12"], X: ["M24,12 L76,96", "M76,12 L24,96"], Y: ["M24,12 L50,54", "M76,12 L50,54", "M50,54 L50,96"], Z: ["M26,12 L74,12", "M74,12 L26,96", "M26,96 L74,96"],
  };

  /* ================= Screens (browser only from here) ================= */
  const P = RR.platform || null;
  if (!P || typeof document === "undefined" || !RR.lessons || !SUB.STEP.card) return;
  const el = P.el, S = P.S, Voice = P.Voice, Sfx = P.Sfx, Coach = P.Coach, pause = P.pause, kit = RR.lessons.kit, STEP = SUB.STEP;
  const lines = function (x) { return (Array.isArray(x) ? x : [x]).map(function (y) { return typeof y === "string" ? { text: y } : Object.assign({}, y); }); };

  /* One thing on the stage (the little language at the top of this file). */
  function thing(spec) {
    if (spec[0] === "=") return el("div", { class: "smletter" }, [el("b", { text: spec[1].toUpperCase() }), el("span", { text: spec[1].toLowerCase() })]);
    if (spec[0] === "#") return el("div", { class: "smname", style: "--n:" + (spec.length - 1) }, spec.slice(1).split("").map(function (c, i) { return el("span", { class: i ? "" : "first", text: c }); }));
    if (spec[0] === "~") { const p = spec.slice(1).split(":"); return el("div", { class: "smthing" }, [el("span", { class: "smemo mv-pop", text: p[1] }), wordOf(p[0], p[2])]); }
    if (spec.indexOf("|") > 0) { const p = spec.split("|"); return el("div", { class: "smthing" }, [el("span", { class: "smemo", text: p[0] }), el("span", { class: "smword", text: p[1] })]); }
    const p = spec.split(":");
    return el("div", { class: "smthing" }, [el("span", { class: "smemo" + (p[1] ? " mv-" + p[1] : ""), text: p[0] }), p[2] ? el("span", { class: "smword", text: p[2] }) : null]);
  }
  function wordOf(l, w) { return el("span", { class: "smword" }, [el("b", { class: "hl", text: w[0] }), w.slice(1)]); }
  SM.thing = thing;

  /* ---------- Saying things to a three-year-old (version 28) ----------
     Version 27 gave Pip a whole show as one long speech. Pip starts a speech only once all of it can
     be said without a wait, so a lesson began with many seconds of nothing. Now each picture is a
     little speech of its own: it starts as soon as it is ready, the picture appears as Pip says it,
     and then there is time to look before the next one. The rest is made meanwhile. */
  const LOOK = 1300;
  async function sayEach(run, groups, on, hold, live, count) {
    /* (Voice tells of a line as it starts only when the line has an id) */
    groups = groups.map(function (g, k) { return g.map(function (l, i) { return i || l.id ? l : Object.assign({}, l, { id: "f" + k }); }); });
    if (Voice.prime) groups.forEach(function (g) { try { Voice.prime(g, { pri: 3, max: 12 }); } catch (e) { /* only a head start */ } });
    for (let k = 0; k < groups.length; k++) {
      let shown = false; const t0 = Date.now(), show = function () { if (!shown && live()) { shown = true; on(k); } };
      if (k === 0) show();                                   /* never an empty screen */
      let said = 0, counted = false;
      Voice.lineCb = function (e) { show(); if (e && e.ms) said += e.ms; if (count && e && e.id === "count") { counted = true; count(e.ms || 0); } };
      await Voice.say(groups[k], { quiet: true });
      if (!live()) return false;
      show();                                                /* (no voice: the pictures still go by) */
      if (count && !counted) count(0);
      await pause(Math.max(typeof hold === "function" ? hold(k, said) : hold, 1500 - (Date.now() - t0)));
      if (!live()) return false;
    }
    Voice.lineCb = null;
    return true;
  }
  SM.sayEach = sayEach;
  /* The numbers in a math picture come up one by one, over as long as Pip takes to count them. */
  const counter = function (stage) { return function (ms) { const t = Array.prototype.slice.call(stage.querySelectorAll(".tick:not(.now)")), each = ms ? ms / Math.max(1, t.length) : 450; t.forEach(function (n, i) { n.style.animationDelay = Math.round(i * each) + "ms"; }); stage.classList.add("counting"); }; };

  /* 2. Everything a lesson will say, in the order it is said, made ahead of time. */
  SM.speech = function (plan, r) {
    const out = [[SUB.introLine(SUB.by[plan.sub] || { name: "" }, r, plan)]];
    plan.steps.forEach(function (st) {
      if (st.t === "show") st.frames.forEach(function (f) { out.push(lines(f.say)); });
      else if (st.t === "nameshow") out.push(st.lines);
      else if (st.t === "pick") out.push([st.lead, st.q].concat(st.quietOpts ? [] : st.names.map(function (n) { return cap(n) + "."; }), ["Yes! " + st.why, "Look.", st.why, "Now you tap it."]).filter(Boolean));
      else if (st.t === "stack") { const w = [st.q]; for (let n = 1; n < st.n; n++) w.push(cap(SUB.words(n)) + "!"); out.push(w.concat([cap(SUB.words(st.n)) + "! What a tall tower! Now knock it down.", "Crash! You did it!"])); }
      else if (st.t === "trace") out.push([st.say + " Watch.", "Now you draw it. Start at the green dot.", "You drew " + st.l.toUpperCase() + "!"]);
      else if (st.t === "namebuild") out.push(["Now you spell it. Tap the letters.", "First, find the " + st.name[0] + "."].concat(st.name.split("").map(function (c) { return c.toUpperCase() + "."; }), [st.name + "! You spelled your name!"]));
      else if (st.t === "do") out.push([st.say]);
      else out.push(SUB.linesOf(st, true));
    });
    out.push(["Great work, " + r.name + "! Pick a sticker for your sticker book."]);
    return out;
  };
  SM.ahead = function (plan, r, later) {
    if (!Voice.prime) return;
    const was = S.reader; S.reader = r;                      /* made at this reader's pace */
    try { SM.speech(plan, r).forEach(function (g, i) { Voice.prime(g, later ? { later: true, max: 30 } : { pri: i < 4 ? 2 : 1, max: 30 }); }); } finally { S.reader = was; }
  };
  /* While nobody is in a lesson, the next lesson of every subject is got ready, and kept on the computer. */
  const warmed = {};
  SM.idle = function (r) {
    /* (a child of five to seven: the math lesson, which is shown now, and the Bible verse) */
    (SUB.small(r) ? ["pre", "myname", "math", "spelling", "science", "stem", "bible", "history"] : ["math", "bible"]).forEach(function (id) {
      if (!SUB.by[id] || (id === "myname" && !SM.canName(r)) || (S.settings.subsOff || {})[id]) return;
      const sig = r.id + "|" + id + "|" + SUB.state(r, id).n + "|" + (r.speed || 0) + "|" + JSON.stringify((S.settings.pace || {})["3-4"] || {});
      if (warmed[r.id + id] === sig) return;
      warmed[r.id + id] = sig;
      try { const pl = SUB.by[id].plan(r, Date.now(), SM.rngFor(r, id)); pl.sub = pl.sub || id; SM.ahead(pl, r, true); } catch (e) { /* only a head start */ }
    });
  };

  /* 1. Show: a picture for every sentence, appearing as it is said. "Again" plays it over. */
  STEP.show = async function (run, st) {
    const stage = el("div", { class: "smstage" + (st.bg ? " bg-" + st.bg : "") + (st.math ? " math" : "") }), next = el("button", { class: "btn big", type: "button", text: st.btn || "Next", "data-primary": true }), again = el("button", { class: "btn quiet big", type: "button", text: "🔁 Again" });
    kit.act([st.lead ? el("p", { class: "muted sublead", text: st.lead }) : null, el("h2", { class: "smtitle", text: st.title }), stage, el("div", { class: "row center" }, [again, next])]);
    let turn = 0;
    const draw = function (k) { const f = st.frames[k]; stage.textContent = ""; if (st.math) return board(stage, f); stage.classList.toggle("many", f.items.length > 2); f.items.forEach(function (s) { stage.appendChild(thing(s)); }); };
    const play = async function () {
      const my = ++turn; again.disabled = true;
      const all = await sayEach(run, st.frames.map(function (f) { return lines(f.say); }), draw, LOOK, function () { return my === turn && !run.cancelled && stage.isConnected; }, st.math ? counter(stage) : null);
      if (!all) return;
      again.disabled = false; next.disabled = false; next.classList.add("ready");
    };
    next.disabled = true;
    again.addEventListener("click", function () { Sfx.wake(); play(); });
    run.expect = null;
    play();
    /* Only if the voice never finishes. */
    const safety = setTimeout(function () { next.disabled = false; again.disabled = false; }, 90000);
    try { await kit.click(run, next); } finally { turn++; clearTimeout(safety); Voice.lineCb = null; }
    return {};
  };

  /* A math picture with its number sentence under it (version 28). */
  function board(stage, f) { stage.textContent = ""; stage.classList.remove("counting"); const v = SUB.draw(f.vis); if (v) stage.appendChild(v); if (f.expr) stage.appendChild(el("div", { class: "mexpr", text: f.expr })); }
  /* Do it together: Pip sets the problem up, picture by picture, and the child finishes it. */
  STEP.guide = async function (run, st) {
    const stage = el("div", { class: "smstage math" }), skip = el("button", { class: "btn quiet", type: "button", text: "I know it" });
    kit.act([el("h2", { class: "smtitle", text: st.title }), stage, el("div", { class: "row center" }, [skip])]);
    run.expect = { t: "guide" };
    let over = false;
    const live = function () { return !over && !run.cancelled && stage.isConnected; };
    try {
      await kit.until(run, new Promise(function (resolve) {
        skip.addEventListener("click", function () { Voice.stop(); resolve(); }, { once: true });
        sayEach(run, st.frames.map(function (f) { return lines(f.say); }), function (k) { board(stage, st.frames[k]); }, LOOK, live, counter(stage)).then(resolve);
        setTimeout(resolve, 60000);                          /* only if the voice never finishes */
      }));
    } finally { over = true; Voice.lineCb = null; }
    const out = await (STEP[st.ask.t])(run, st.ask);
    return { ok: null, helped: out && out.ok };
  };

  /* 3. Touch: each tap makes something happen, and Pip says what. Nothing can be wrong. */
  STEP.touch = function (run, st) {
    return kit.until(run, new Promise(function (resolve) {
      const stage = el("div", { class: "smstage" + (st.bg ? " bg-" + st.bg : "") }), done = {}; let busy = true, n = 0;
      const btns = st.items.map(function (x, i) { const b = el("button", { class: "smtap", type: "button", text: x[0], "aria-label": x[2] }); b.addEventListener("click", function () { tap(i); }); return b; });
      const ready = function () { busy = false; const k = st.inOrder ? n : -1; btns.forEach(function (b, i) { b.disabled = !!done[i] && st.inOrder; b.classList.toggle("ready", st.inOrder ? i === k : !done[i]); }); };
      const tap = function (i) {
        if (busy || (st.inOrder && i !== n)) return;
        busy = true; Sfx.wake(); Sfx.tone([[520 + i * 60, 0.09]]);
        btns.forEach(function (b) { b.classList.remove("ready"); });
        /* It moves as Pip says so (or after a second, if Pip is still getting ready). */
        let moved = false; const move = function () { if (moved || !stage.isConnected) return; moved = true; Voice.lineCb = null; stage.textContent = ""; stage.appendChild(thing(st.items[i][0] + ":" + st.items[i][1])); };
        Voice.lineCb = move; setTimeout(move, 1000);
        if (!done[i]) { done[i] = 1; n++; btns[i].classList.add("hit"); }
        Promise.all([Voice.say(st.items[i][2], { quiet: true }).then(function () { return pause(700); }), pause(2300)]).then(function () {
          if (run.cancelled || !stage.isConnected) return;
          if (n >= btns.length) { kit.star(run); Sfx.good(); P.burst(stage, 14); Coach.cheer(); return setTimeout(function () { resolve({ ok: null }); }, 900); }
          ready();
        });
      };
      run.expect = { t: "touch", next: function () { return busy ? null : btns.filter(function (b, i) { return !done[i]; })[0]; } };
      kit.act([el("p", { class: "prompt", text: st.q }), stage, el("div", { class: "row center smtaps" }, btns)]);
      stage.appendChild(el("span", { class: "smhint", text: "👇" }));
      if (Voice.prime) Voice.prime([st.q].concat(st.items.map(function (x) { return x[2]; })), { pri: 3, max: 24 });
      Promise.race([Voice.say(st.q, { quiet: true }), pause(9000)]).then(ready);
    }));
  };

  /* Blocks: tap to stack, Pip counts, then knock them down. */
  STEP.stack = function (run, st) {
    return kit.until(run, new Promise(function (resolve) {
      const tower = el("div", { class: "smtower" }), stage = el("div", { class: "smstage towerstage" }, [tower]), num = el("div", { class: "smcount", text: "" });
      const b = el("button", { class: "smtap ready", type: "button", text: st.e[0], "aria-label": "Stack a block" }); let n = 0, busy = true, fell = false;
      stage.appendChild(num);
      const go = function () {
        if (busy) return; busy = true; Sfx.wake(); b.classList.remove("ready");
        if (n < st.n) {
          tower.insertBefore(el("span", { class: "smblock mv-drop", text: st.e[n % st.e.length] }), tower.firstChild); n++; num.textContent = String(n); Sfx.tone([[380 + n * 60, 0.1]]);
          b.textContent = n < st.n ? st.e[n % st.e.length] : "💥";
          Promise.all([Voice.say(n < st.n ? cap(SUB.words(n)) + "!" : cap(SUB.words(n)) + "! What a tall tower! Now knock it down.", { quiet: true }), pause(500)]).then(function () { busy = false; b.classList.add("ready"); });
        } else if (!fell) {
          fell = true; tower.classList.add("fell"); Sfx.tone([[300, 0.1], [220, 0.12], [150, 0.2]]);
          Promise.all([Voice.say("Crash! You did it!", { quiet: true }), pause(1200)]).then(function () { kit.star(run); P.burst(stage, 16); Coach.cheer(); setTimeout(function () { resolve({ ok: null }); }, 700); });
        }
      };
      b.addEventListener("click", go);
      run.expect = { t: "touch", next: function () { return busy ? null : b; } };
      kit.act([el("p", { class: "prompt", text: st.q }), stage, el("div", { class: "row center smtaps" }, [b])]);
      Promise.race([Voice.say(st.q, { quiet: true }), pause(8000)]).then(function () { busy = false; });
    }));
  };

  /* 4. Two pictures. After a wrong tap the right one glows while Pip says why. */
  STEP.pick = async function (run, st) {
    const idx = SUB.shuffle(run.rng, [0, 1]), ans = idx.indexOf(0);
    const vis = st.vis ? el("div", { class: "smvis" }, st.vis.map(thing).concat(st.vis.length > 1 ? [el("span", { class: "smq", text: "?" })] : [])) : null;
    run.expect = { t: "q" };
    const first = await kit.ask(run, {
      lead: st.lead || null, prompt: st.q, extra: vis, kind: "smpick", showRight: true, answer: ans, say: [st.q],
      choices: idx.map(function (i) { return { label: st.names[i], node: thing(st.c[i]) }; }),
      options: st.quietOpts ? [] : idx.map(function (i) { return st.names[i]; }),
      onRight: function () { return "Yes! " + st.why; }, onWrong: function () { return ["Look.", st.why, "Now you tap it."]; },
    });
    return { ok: first, key: st.key };
  };

  /* The name, letter by letter. */
  function tiles(name, cls) { return name.split("").map(function (c, i) { return el("span", { class: "ntile" + (i ? "" : " first") + (cls ? " " + cls : ""), text: c }); }); }
  function sized(node, n) { node.style.setProperty("--n", n); return node; }
  STEP.nameshow = async function (run, st) {
    const T = tiles(st.name), row = sized(el("div", { class: "nrow" }, T), st.name.length), next = el("button", { class: "btn big", type: "button", text: "Next", "data-primary": true });
    kit.act([el("div", { class: "pic smface", text: run.reader.avatar }), row, el("p", { class: "muted", text: "Say the letters with Pip." }), next]);
    next.disabled = true; run.expect = null;
    const lit = function (e) { const id = (e && e.id) || ""; T.forEach(function (t, i) { t.classList.toggle("lit", id === "n" + i || id === "yes"); if (id === "n" + i) t.classList.add("met"); }); };
    const live = function () { return !run.cancelled && row.isConnected; };
    /* Letter by letter, each lit as it is said, with a beat after it to say it too. */
    const say = function (L) { return sayEach(run, L.map(function (l) { return [Object.assign({}, l, { gap: 0 })]; }), function (k) { lit({ id: L[k].id }); }, 650, live); };
    const go = (async function () {
      if (!(await say(st.lines))) return;
      if (!st.quick) { await pause(300); if (!live() || !(await say([{ text: "Again! Say it with me.", id: "all" }].concat(st.lines.slice(1))))) return; }
      T.forEach(function (t) { t.classList.add("met"); t.classList.remove("lit"); });
    })();
    kit.gate(next, go, st.name.length * 60 + 200);
    try { await kit.click(run, next); } finally { Voice.lineCb = null; }
    return {};
  };
  /* Build it: letters to tap in order. ghosts[i]: the letter shows faintly in its place. */
  STEP.namebuild = function (run, st) {
    return kit.until(run, new Promise(function (resolve) {
      const name = st.name, n = name.length; let pos = 0, miss = 0, here = 0, busy = true;
      const slots = name.split("").map(function (c, i) { return el("span", { class: "nslot" + (i ? "" : " first") + (st.ghosts && st.ghosts[i] ? " faint" : ""), text: st.ghosts && st.ghosts[i] ? c : "" }); });
      const bag = SUB.shuffle(run.rng, name.split("").concat(st.extra || []).map(function (c, i) { return { c: c, i: i }; }));
      const bt = bag.map(function (x) { const b = el("button", { class: "ntile tap", type: "button", text: x.c, "aria-label": x.c }); b.addEventListener("click", function () { tap(b, x.c); }); return b; });
      const mark = function () { slots.forEach(function (s, i) { s.classList.toggle("now", i === pos); }); };
      const hint = function () { slots[pos].textContent = name[pos]; slots[pos].classList.add("faint"); };
      const right = function () { return bt.filter(function (b) { return !b.disabled && b.textContent === name[pos]; })[0]; };
      const tap = function (b, c) {
        if (busy || b.disabled || pos >= n) return;
        Sfx.wake();
        if (c !== name[pos]) {
          miss++; here++; busy = true; Sfx.bad(); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); hint();
          const r = right(); if (here >= 2 && r) r.classList.add("glow");
          return void Promise.all([Voice.say([{ text: "That is " + c.toUpperCase() + "." }, { text: "We need " + name[pos].toUpperCase() + ". It looks like this." }], { quiet: true }), pause(700)]).then(function () { busy = false; });
        }
        bt.forEach(function (x) { x.classList.remove("glow"); });
        b.disabled = true; b.classList.add("used"); slots[pos].textContent = c; slots[pos].classList.remove("faint"); slots[pos].classList.add("full"); Sfx.tone([[440 + pos * 55, 0.09]]);
        pos++; here = 0; mark();
        if (pos < n) { Voice.say(c.toUpperCase() + ".", { quiet: true }); return; }
        busy = true; slots.forEach(function (s) { s.classList.add("lit"); });
        if (miss <= 1) kit.star(run);
        kit.star(run); Sfx.win(); P.burst(slots[0].parentNode, 30); Coach.cheer();
        Promise.race([Voice.say([{ text: c.toUpperCase() + "." }, { text: name + "! You spelled your name!" }], { quiet: true }), pause(8000)]).then(function () { setTimeout(function () { resolve({ ok: miss <= 1, key: st.key }); }, 900); });
      };
      const model = st.peek ? sized(el("div", { class: "nrow mini" }, tiles(name)), n) : null;
      run.expect = { t: "tiles", next: function () { return busy ? null : right(); }, wrong: function () { return busy ? null : bt.filter(function (b) { return !b.disabled && b.textContent !== name[pos]; })[0]; } };
      kit.act([el("p", { class: "prompt", text: "Spell your name!" }), model, sized(el("div", { class: "nrow" }, slots), n), sized(el("div", { class: "nrow bag" }, bt), bag.length)]);
      mark();
      Promise.race([Voice.say([{ text: "Now you spell it. Tap the letters." }, { text: "First, find the " + name[0] + "." }], { quiet: true }), pause(9000)]).then(function () { busy = false; });
    }));
  };
  /* Trace a letter with a finger or the mouse: watch it, then trace it. Skipping is always fine. */
  STEP.trace = async function (run, st) {
    if (!kit.writePad) return {};
    const pad = kit.writePad(st.l), label = el("p", { class: "prompt", text: "Watch. This is how we draw " + st.l + "." });
    const again = el("button", { class: "btn quiet", type: "button", text: "🔁 Watch again" }), next = el("button", { class: "btn quiet", type: "button", text: "Skip", "data-primary": true });
    kit.act([label, el("div", { class: "padrow" }, [pad.wrap]), el("div", { class: "row center" }, [again, next])]);
    requestAnimationFrame(pad.size); window.addEventListener("resize", pad.size); run.expect = null;
    let tracing = false;
    const watch = function () { return Promise.all([pad.watch(), Voice.say(st.say + " Watch.", { quiet: true })]); };
    again.addEventListener("click", function () { Sfx.wake(); watch().then(function () { if (tracing) pad.setMode("trace"); }); });
    try {
      const skip = new Promise(function (res) { next.addEventListener("click", function () { res("skip"); }); });
      if ((await kit.until(run, Promise.race([watch(), skip]))) === "skip") return {};
      tracing = true; pad.setMode("trace"); label.textContent = "Now you draw it. Start at the green dot.";
      Voice.say("Now you draw it. Start at the green dot.", { quiet: true });
      const did = await kit.until(run, Promise.race([skip, new Promise(function (res) { pad.onLift = function () { const cov = pad.coverage(13); pad.markDone(cov, 0.4); if (cov.every(function (c) { return c >= 0.4; })) res(true); }; })]));
      if (did !== true) return {};
      kit.star(run); Sfx.good(); P.burst(pad.wrap, 16); Coach.cheer();
      await kit.until(run, Promise.race([Voice.say("You drew " + st.l.toUpperCase() + "!", { quiet: true }), pause(3500)]));
      return { drew: true };
    } finally { pad.onLift = null; window.removeEventListener("resize", pad.size); }
  };
  /* An activity from the reading lessons (the alphabet song, story time). */
  STEP.act = async function (run, st) { run.expect = { t: "act" }; const f = kit.A && kit.A[st.type]; if (f) await f({ type: st.type }, run); run.expect = null; return {}; };

  /* The card on a young child's reading page. */
  SM.nameCard = function (r) {
    if (!SM.canName(r)) return null;
    const st = SUB.state(r, "myname"), name = SM.nameOf(r);
    return el("section", { class: "card namecard" }, [
      sized(el("div", { class: "nrow mini" }, tiles(name)), name.length),
      el("div", { style: "flex:1;min-width:200px" }, [el("h2", { text: "My name" }), el("p", { class: "muted", text: "Step " + st.lv + " of 5: " + SM.NAME_STEPS[st.lv - 1] + " · about 3 minutes" })]),
      el("button", { class: "btn green big", type: "button", id: "nameGo", text: "Spell my name", onclick: function () { SUB.start(r, "myname"); } }),
    ]);
  };
})();
