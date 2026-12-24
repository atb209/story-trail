/* Story Trail STEM: how engineers and programmers think. Every lesson has three parts: a short
   idea, a robot puzzle on the screen (plan the arrows, press Go, fix the plan if it bumps), and
   often a build challenge for the kitchen table. The robot puzzles teach the heart of coding:
   put steps in order, repeat them, and debug. The build challenges follow the engineering
   design steps: ask, imagine, plan, make, test, improve. */
(function () {
  "use strict";
  const SUB = window.RR.subjects;
  const little = [
    { id: "lt1", t: "What Engineers Do", p: "👷", cards: [
      ["👷", "Engineers are people who solve problems by building things. They make bridges, cars, toys, and even playgrounds."],
      ["💭", "First an engineer asks, “What is the problem?” Then they think of ideas and make a plan."],
      ["🔧", "Next they build it and test it. If it does not work, they fix it and try again. That is how things get better!"]],
      qs: [["What do engineers do?", [["🔧", "Solve problems"], ["😴", "Sleep all day"], ["🍰", "Eat cake"]], "Engineers solve problems by building things."],
        ["What does an engineer do first?", [["❓", "Ask about the problem"], ["🏃", "Run away"], ["🎉", "Have a party"]], "First, find out what the problem is."],
        ["What if the first try does not work?", [["🔁", "Fix it and try again"], ["😭", "Give up"], ["🗑️", "Throw it all away"]], "Engineers fix it and try again."]],
      do: { t: "Tallest tower", p: "🏗️", need: ["10 plastic cups or blocks"], steps: ["How tall can you build a tower that stands by itself?", "Build it. Count how many cups high it is.", "If it falls, look at where it tipped. Make the bottom wider and try again."] } },
    { id: "lt2", t: "Strong Shapes", p: "🔺", cards: [
      ["🔺", "Some shapes are stronger than others. A triangle is a very strong shape. It does not bend or squish easily."],
      ["🌉", "Look at a bridge or the roof of a house. Can you find triangles? Builders use them to make things strong."],
      ["📄", "Folding makes things stronger too. A flat sheet of paper bends. Fold it like a fan, and it can hold much more."]],
      qs: [["Which shape is very strong?", [["🔺", "A triangle"], ["〰️", "A wiggly line"], ["☁️", "A cloud"]], "Triangles are strong and hard to squish."],
        ["Where can you find triangles?", [["🌉", "On a bridge"], ["🥛", "In a glass of milk"], ["🧦", "In a sock"]], "Bridges use triangles to stay strong."],
        ["What makes paper stronger?", [["📄", "Folding it"], ["💧", "Getting it wet"], ["✂️", "Cutting it up"]], "Folded paper can hold more."]],
      do: { t: "Paper bridge", p: "🌉", need: ["two sheets of paper", "two books", "coins"], steps: ["Lay one sheet flat between the two books, like a bridge.", "Put coins on it one at a time. How many before it falls?", "Now fold the other sheet back and forth like a fan and try again.", "Which bridge held more coins?"] } },
    { id: "lt3", t: "Patterns", p: "🔁", cards: [
      ["🔁", "A pattern is something that repeats. Red, blue, red, blue. Clap, stomp, clap, stomp."],
      ["👀", "When you find the part that repeats, you can tell what comes next."],
      ["💻", "Computers are very good at patterns. People who write computer programs look for patterns all the time."]],
      qs: [["What is a pattern?", [["🔁", "Something that repeats"], ["🎲", "Something mixed up"], ["🤫", "Something quiet"]], "A pattern repeats."],
        ["Red, blue, red, blue. What comes next?", [["🔴", "Red"], ["🔵", "Blue"], ["🟢", "Green"]], "The pattern is red, blue, so red comes next."],
        ["Clap, stomp, clap, stomp, clap. What comes next?", [["🦶", "Stomp"], ["👏", "Clap"], ["🦘", "Jump"]], "After clap comes stomp."]] },
    { id: "lt4", t: "Step by Step", p: "🧭", cards: [
      ["🧭", "To get something done, we follow steps in order. To brush your teeth: get the brush, add toothpaste, then brush."],
      ["🤖", "A robot or a computer does exactly what its steps say. A list of steps for a computer is called a program."],
      ["🔢", "The order matters! If you put on your shoes before your socks, it does not work."]],
      qs: [["What is a list of steps for a computer called?", [["💻", "A program"], ["🥪", "A sandwich"], ["🎈", "A balloon"]], "A list of steps for a computer is a program."],
        ["Which goes on first?", [["🧦", "Socks"], ["👟", "Shoes"]], "Socks go on before shoes."],
        ["Does the order of the steps matter?", [["👍", "Yes"], ["👎", "No"]], "Yes! The order matters."]] },
    { id: "lt5", t: "Sorting", p: "🗂️", cards: [
      ["🗂️", "Sorting means putting things that are alike into groups. You can sort by color, by shape, or by size."],
      ["🧺", "Sorting helps us find things fast. Socks go in one drawer. Spoons go in another."],
      ["🔍", "To sort, look closely. How are these things the same? How are they different?"]],
      qs: [["What does sorting mean?", [["🗂️", "Making groups"], ["🏃", "Running fast"], ["🎤", "Singing loud"]], "Sorting puts things that are alike into groups."],
        ["Which two belong together?", [["🍎", "Apple and banana"], ["🚗", "Apple and car"], ["👟", "Banana and shoe"]], "An apple and a banana are both fruit."],
        ["What can you sort by?", [["🎨", "Color"], ["💤", "Dreams"], ["🌬️", "Wind"]], "You can sort by color, shape or size."]],
      sort: { q: "Sort by shape. Is it round?", bins: ["Round", "Not round"], items: [["Ball", 0, "⚽"], ["Box", 1, "📦"], ["Orange", 0, "🍊"], ["Book", 1, "📕"], ["Cookie", 0, "🍪"], ["Ruler", 1, "📏"]] } },
    { id: "lt6", t: "Measuring", p: "📏", cards: [
      ["📏", "Measuring tells us how big something is. Is it long or short? Is it heavy or light?"],
      ["🖐️", "You can measure with anything, if you use the same thing each time. How many hands long is your table?"],
      ["⚖️", "A ruler measures how long. A scale measures how heavy. A clock measures time."]],
      qs: [["What does a ruler measure?", [["📏", "How long"], ["⚖️", "How heavy"], ["🌡️", "How hot"]], "A ruler measures how long something is."],
        ["What does a scale measure?", [["⚖️", "How heavy"], ["📏", "How long"], ["⏰", "What time"]], "A scale measures how heavy something is."],
        ["Which is longer?", [["🚌", "A bus"], ["🚲", "A bike"], ["🛴", "A scooter"]], "A bus is much longer than a bike."]],
      do: { t: "Measure with your hands", p: "🖐️", need: ["a table", "your hands"], steps: ["Put one hand flat at the edge of the table.", "Put your other hand next to it, then move the first hand over. Count each hand.", "How many hands long is the table?", "Ask a grown-up to measure with their hands. Why is their number smaller?"] } },
    { id: "lt7", t: "Ramps", p: "🎢", cards: [
      ["🎢", "A ramp is a slanted path. Things roll down a ramp without a push, because gravity pulls them down."],
      ["🚗", "A steep ramp makes a toy car go fast. A ramp that is almost flat makes it go slow."],
      ["⚽", "Round things roll. Flat things slide. A ball rolls down a ramp, but a block slides or stays put."]],
      qs: [["What pulls things down a ramp?", [["🌍", "Gravity"], ["🧲", "A magnet"], ["💨", "The wind"]], "Gravity pulls things down."],
        ["Which ramp makes a car go faster?", [["⛰️", "A steep ramp"], ["➖", "A flat ramp"]], "A steeper ramp makes the car go faster."],
        ["Which one rolls?", [["⚽", "A ball"], ["📦", "A box"], ["📕", "A book"]], "Round things roll."]],
      do: { t: "Ramp races", p: "🚗", need: ["a big book or board", "a few smaller books", "a toy car or a ball"], steps: ["Lean the big book on one small book to make a ramp.", "Let the car go at the top. Do not push. See how far it rolls.", "Add another book to make the ramp steeper. Try again.", "Did it go farther?"] } },
    { id: "lt8", t: "Wheels", p: "🚲", cards: [
      ["🚲", "Wheels make things easy to move. Bikes, cars, wagons and shopping carts all roll on wheels."],
      ["⭕", "A wheel is round, like a circle. It turns around a rod in its middle. The rod is called an axle."],
      ["📦", "It is hard to drag a heavy box. Put the box in a wagon, and the wheels make it easy."]],
      qs: [["What shape is a wheel?", [["⭕", "A circle"], ["🔺", "A triangle"], ["⬛", "A square"]], "A wheel is round, like a circle."],
        ["What is the rod in the middle of a wheel called?", [["➖", "An axle"], ["🥄", "A spoon"], ["🎩", "A hat"]], "The rod is called an axle."],
        ["Which is easier?", [["🛒", "Rolling a cart"], ["📦", "Dragging a box"]], "Wheels make moving things easier."]] },
    { id: "lt9", t: "Build a Boat", p: "⛵", cards: [
      ["⛵", "Boats float on water. A boat's shape helps it float: it is wide and hollow, like a bowl."],
      ["📦", "If a boat carries too much, it sinks lower and lower. Too much, and water comes over the side."],
      ["🔧", "Engineers test their boats. They ask: how much can it carry? How can I make it carry more?"]],
      qs: [["What shape helps a boat float?", [["🥣", "Like a bowl"], ["⚽", "Like a ball"], ["📏", "Like a stick"]], "A wide, hollow shape helps a boat float."],
        ["What happens if a boat carries too much?", [["⬇️", "It sinks"], ["⬆️", "It flies"], ["🎵", "It sings"]], "Too much weight makes a boat sink."],
        ["What do engineers do with their boats?", [["🧪", "Test them"], ["🙈", "Hide them"], ["🍽️", "Eat them"]], "Engineers test what they build."]],
      do: { t: "Foil boat challenge", p: "⛵", need: ["a square of kitchen foil", "a tub of water", "pennies"], steps: ["Shape the foil into a boat. Wide or narrow? You choose.", "Float it in the water.", "Add pennies one at a time. Count until it sinks.", "Now make a new shape. Can it hold more pennies?"] } },
    { id: "lt10", t: "Find the Mistake", p: "🐞", cards: [
      ["🐞", "Sometimes a plan does not work the first time. A mistake in a computer program is called a bug."],
      ["🔍", "Finding and fixing bugs is called debugging. Go through the steps one at a time and look for the one that is wrong."],
      ["💪", "Mistakes are not bad. They show us what to fix. Every engineer and every scientist makes mistakes, fixes them, and tries again."]],
      qs: [["What is a mistake in a computer program called?", [["🐞", "A bug"], ["🐟", "A fish"], ["🐦", "A bird"]], "A mistake in a program is called a bug."],
        ["What is fixing a bug called?", [["🔧", "Debugging"], ["🧁", "Baking"], ["🎨", "Painting"]], "Fixing bugs is called debugging."],
        ["What should you do when a plan does not work?", [["🔁", "Fix it, try again"], ["😭", "Cry and quit"], ["🙈", "Hide"]], "Find the mistake, fix it, and try again."]] },
  ];

  const big = [
    { id: "bt1", t: "The Design Process", p: "👷", cards: [
      ["👷", "Engineers use science and math to solve problems. They design bridges, phones, medicines, rockets and playgrounds. Whatever the problem, they follow a set of steps called the engineering design process."],
      ["❓", "First, ask: what is the problem? What must the solution do? Those are the criteria. What are the limits, such as time, cost and materials? Those are the constraints."],
      ["✏️", "Next, imagine: think up many ideas. Then plan: pick the best one and draw it. Then create: build a first version, called a prototype."],
      ["🔁", "Last, test and improve. Does it meet the criteria? What failed? Engineers expect the first try to have problems. Each test tells them what to change."]],
      qs: [["What is a prototype?", ["A first version built for testing", "The final product in a store", "A list of materials to buy"], "A prototype is a first version made to be tested."],
        ["What are constraints?", ["The limits on a design", "The best ideas", "The test results"], "Constraints are limits such as time, cost and materials."],
        ["What are criteria?", ["What the solution must do", "What the design costs", "Who built the design"], "Criteria are what a good solution must do."],
        ["What should you do after a test fails?", ["Find out why and improve the design", "Start a completely different project", "Hide the results from the team"], "A failed test shows what to change."],
        ["Which step comes right after imagining ideas?", ["Plan", "Test", "Ask"], "After imagining comes planning."]],
      order: { q: "Tap the steps of the design process in order.", items: ["Ask", "Imagine", "Plan", "Create", "Test and improve"], why: "Ask, imagine, plan, create, then test and improve." },
      do: { t: "Index card tower", p: "🏗️", need: ["10 index cards or playing cards", "a ruler", "about 12 inches of tape"], steps: ["Criteria: the tallest tower that stands for 10 seconds. Constraints: only these cards and this tape.", "Imagine three designs. Sketch the best one.", "Build it and measure its height.", "What was the weak point? Improve the design and build again."] } },
    { id: "bt2", t: "Algorithms", p: "🧭", cards: [
      ["📋", "An algorithm is a list of exact steps for doing a job. A recipe is an algorithm. So are the directions to a friend's house."],
      ["🤖", "A computer cannot guess what you mean. It follows its algorithm exactly, one step at a time, in order. If a step is missing or unclear, the result is wrong."],
      ["🔢", "The order of the steps is called the sequence. Change the sequence and you change the result: pouring the milk before getting a glass makes a mess."],
      ["⌨️", "Good algorithms are precise. “Move forward” is vague. “Move forward 3 steps” is exact. Writing an algorithm in a language a computer understands is called coding, or programming."]],
      qs: [["What is an algorithm?", ["A list of exact steps for a job", "A kind of computer screen", "A very large number"], "An algorithm is a list of exact steps."],
        ["Why must the steps be precise?", ["A computer cannot guess what you mean", "A computer gets bored easily", "Long steps cost more money"], "A computer does exactly what it is told, nothing more."],
        ["What is a sequence?", ["The order of the steps", "The speed of the computer", "The name of a program"], "The sequence is the order of the steps."],
        ["Which instruction is the most precise?", ["Turn right, then walk 4 steps", "Go over there somewhere", "Walk for a little while"], "It says exactly which way and how far."],
        ["What is writing instructions for a computer called?", ["Coding", "Decoding", "Sorting"], "It is called coding, or programming."]],
      do: { t: "Robot sandwich", p: "🥪", need: ["bread", "something to spread", "a plate", "a butter knife", "a grown-up to be the robot"], steps: ["Write down every step for making a sandwich.", "Read your steps to the grown-up. They must do exactly what the words say and nothing more.", "Where did it go wrong? That step was not precise enough.", "Fix your steps and run them again."] } },
    { id: "bt3", t: "Loops", p: "🔁", cards: [
      ["🔁", "Programs often need to do the same thing many times. Instead of writing a step over and over, a programmer uses a loop: an instruction to repeat."],
      ["👣", "“Step forward, step forward, step forward, step forward” can be written as “repeat 4 times: step forward.” The loop is shorter, and it is easier to change."],
      ["⬜", "A loop can hold more than one step. “Repeat 4 times: step forward, turn right” walks in a square."],
      ["🎵", "Look for loops in real life: the days of the week repeat, the chorus repeats in a song, and a washing machine repeats wash, rinse, spin."]],
      qs: [["What does a loop do?", ["Repeats instructions", "Stops the program", "Deletes a mistake"], "A loop repeats instructions."],
        ["“Repeat 3 times: clap twice.” How many claps in all?", ["6", "5", "3"], "3 times 2 claps is 6 claps."],
        ["“Repeat 4 times: step forward, turn right.” What shape is the path?", ["A square", "A triangle", "A straight line"], "Four equal sides and four turns make a square."],
        ["Why do programmers use loops?", ["Programs get shorter and easier to change", "Computers cannot count past ten", "Loops make the screen brighter"], "One loop replaces many repeated lines."],
        ["Which is a loop in real life?", ["The days of the week", "A single sneeze", "A falling leaf"], "The days of the week repeat again and again."]] },
    { id: "bt4", t: "Debugging", p: "🐞", cards: [
      ["🦋", "A bug is a mistake in a program. The word became famous in 1947, when engineers working with Grace Hopper found a real moth stuck inside a computer and taped it into their logbook."],
      ["🔧", "Debugging is finding and fixing bugs. Every programmer does it, every day. A program that does not work the first time is normal."],
      ["🔍", "To debug, go through the program one step at a time and predict what each step should do. The first place where the result differs from your prediction is where the bug is."],
      ["1️⃣", "Change one thing at a time, then test again. If you change many things at once, you will not know which change fixed it, or which one broke something new."]],
      qs: [["What is a bug?", ["A mistake in a program", "A very fast computer", "A kind of loop"], "A bug is a mistake in a program."],
        ["What was found inside a computer in 1947?", ["A moth", "A coin", "A spider web"], "A real moth was found and taped into the logbook."],
        ["What is the best way to find a bug?", ["Check the steps one at a time", "Delete everything and start over", "Run it again and hope"], "Go step by step and compare with what you expected."],
        ["Why change only one thing at a time?", ["So you know what fixed it", "So the computer stays cool", "So the program gets longer"], "Then you know exactly which change made the difference."],
        ["A robot should go right 3 squares but goes right 2. Where is the bug?", ["In the number of steps", "In the robot's color", "In the size of the screen"], "The plan has the wrong number of steps."]] },
    { id: "bt5", t: "If and Then", p: "🔀", cards: [
      ["🔀", "Programs make decisions with conditionals: if something is true, then do this; otherwise, do that."],
      ["☔", "You use conditionals all day. If it is raining, then take an umbrella. If the light is red, then stop; else, go."],
      ["✅", "The condition is the part that is checked. It must be either true or false. “Is the door open?” works as a condition. “What a nice door” does not."],
      ["🎮", "Conditionals let one program handle many situations. A game checks: if the player touches a coin, then add a point. If lives equal zero, then the game is over."]],
      qs: [["What does a conditional do?", ["Makes a decision", "Repeats a step", "Draws a picture"], "A conditional chooses what to do."],
        ["“If it is cold, wear a coat. Else, wear a T-shirt.” It is hot. What do you wear?", ["A T-shirt", "A coat", "Both"], "It is not cold, so the else part happens."],
        ["What must a condition be?", ["True or false", "A number over ten", "A whole sentence"], "A condition is either true or false."],
        ["“If the score is more than 10, say You win.” The score is 7. What happens?", ["Nothing is said", "It says You win", "The score becomes 10"], "7 is not more than 10, so the then part is skipped."],
        ["Which of these is a conditional?", ["If the alarm rings, then get up", "Walk forward five steps", "Repeat the song twice"], "It checks a condition and then acts."]] },
    { id: "bt6", t: "Binary: Counting with Two Digits", p: "💡", cards: [
      ["💡", "Inside a computer are billions of tiny switches. Each switch is either off or on. We write off as 0 and on as 1. One switch's worth of information is called a bit."],
      ["🔢", "Computers count with only those two digits. This is the binary system. We count in tens. Binary counts in twos: each place is worth twice the place to its right: 1, 2, 4, 8."],
      ["🧮", "So in binary, 1 is one, 10 is two, 11 is three, and 100 is four. To read 101, add the places that are on: one 4, no 2, and one 1 makes five."],
      ["💾", "Everything in a computer, every number, letter, picture and song, is stored as long strings of zeros and ones. Eight bits make one byte."]],
      qs: [["What is a bit?", ["One 0 or 1", "Eight numbers", "A small program"], "A bit is a single 0 or 1."],
        ["Which two digits does binary use?", ["0 and 1", "1 and 2", "0 and 9"], "Binary uses only 0 and 1."],
        ["What number is binary 11?", ["Three", "Eleven", "Two"], "One 2 plus one 1 makes three."],
        ["What number is binary 100?", ["Four", "One hundred", "Three"], "The third place is worth 4."],
        ["How many bits are in a byte?", ["Eight", "Two", "Ten"], "Eight bits make one byte."]] },
    { id: "bt7", t: "Strong Structures", p: "🌉", cards: [
      ["🏗️", "A structure must hold up its own weight and whatever it carries, called its load. Two forces act inside it. Compression squeezes material together. Tension pulls it apart."],
      ["🔺", "A triangle is the strongest simple shape. Push on a corner of a square made of sticks and it folds flat. A triangle cannot change shape unless a side breaks. That is why bridges, cranes and roof frames are full of triangles."],
      ["🌉", "An arch is strong too. It carries weight down and outward along its curve to the supports at each end. Roman arches built two thousand years ago are still standing."],
      ["📄", "Shape can matter more than material. A flat sheet of paper sags under its own weight. Roll it into a tube or fold it into a zigzag, and it can hold up a book."]],
      qs: [["What is a load?", ["The weight a structure carries", "The tallest part of a tower", "A kind of triangle"], "The load is the weight a structure must carry."],
        ["What does compression do?", ["Squeezes material together", "Pulls material apart", "Heats material up"], "Compression squeezes. Tension pulls."],
        ["Why are triangles used in bridges?", ["They cannot change shape easily", "They use the most material", "They are the easiest to paint"], "A triangle keeps its shape unless a side breaks."],
        ["Where does an arch send the weight?", ["Down to its supports", "Up into the air", "Into the middle only"], "An arch carries weight along its curve to the supports."],
        ["How can a sheet of paper be made stronger?", ["Roll or fold it", "Flatten it more", "Tear it in half"], "Rolling or folding changes the shape and adds strength."]],
      do: { t: "Paper columns", p: "📄", need: ["3 sheets of paper", "tape", "a stack of books"], steps: ["Tape one sheet into a tube with a round end, one with a square end, and one with a triangle end.", "Predict: which column will hold the most books?", "Stand each one up and add books one at a time until it crushes.", "Which shape won? Why might that be?"] } },
    { id: "bt8", t: "Choosing Materials", p: "🧱", cards: [
      ["🧱", "Everything is made of some material: wood, metal, glass, plastic, rubber, cloth, stone. Engineers choose a material for its properties: the ways it behaves."],
      ["🔎", "Some properties: hard or soft, stiff or flexible, strong or weak, heavy or light, waterproof or absorbent, see-through or not. Metal conducts heat well. Wood and plastic do not."],
      ["🍳", "The right material depends on the job. Windows are glass because it is see-through and waterproof. Tires are rubber because it grips and flexes. Pan handles are plastic or wood so they stay cool."],
      ["✈️", "Engineers also invent new materials. Concrete with steel rods inside is strong against both squeezing and pulling. Many modern airplanes use carbon fiber, which is strong but very light."]],
      qs: [["What is a property of a material?", ["A way the material behaves", "The price of the material", "The person who owns it"], "Properties are the ways a material behaves."],
        ["Why are windows made of glass?", ["It is see-through and waterproof", "It bends without breaking", "It soaks up the rain"], "Glass lets light in and keeps water out."],
        ["Why do pans have plastic or wooden handles?", ["They stay cool", "They are heavier", "They conduct heat well"], "Plastic and wood do not conduct heat well, so they stay cool."],
        ["Which material is flexible?", ["Rubber", "Glass", "Stone"], "Rubber bends and stretches."],
        ["Why is carbon fiber used in airplanes?", ["It is strong but light", "It is heavy and soft", "It is see-through"], "Carbon fiber is strong but very light."]],
      sort: { q: "Is it used because it keeps water out, or because it soaks water up?", bins: ["Keeps water out", "Soaks water up"], items: [["Raincoat", 0], ["Bath towel", 1], ["Umbrella", 0], ["Sponge", 1], ["Rubber boots", 0], ["Paper towel", 1]] } },
    { id: "bt9", t: "Testing and Data", p: "📊", cards: [
      ["📊", "Engineers do not guess whether a design works. They test it and collect data: measurements and observations written down."],
      ["⚖️", "A fair test changes only one thing at a time, called the variable. To find out whether wing length matters for a paper airplane, change the wings and keep the paper, the throw and the place the same."],
      ["🔁", "One try can be a fluke. So engineers repeat each test several times and find the average: add the results and divide by how many there are."],
      ["📈", "Data is easier to understand in a table or a graph. A bar graph makes it easy to see which design did best."]],
      qs: [["What is data?", ["Measurements and observations", "A kind of paper airplane", "The best design"], "Data is what you measure and observe."],
        ["In a fair test, what do you change?", ["One variable at a time", "Everything at once", "Nothing at all"], "Change one variable and keep the rest the same."],
        ["Why repeat a test several times?", ["One try can be a fluke", "To use up the paper", "To make the test unfair"], "Repeating shows whether a result is dependable."],
        ["Three throws go 4, 6 and 8 meters. What is the average?", ["6 meters", "8 meters", "18 meters"], "4 + 6 + 8 = 18, and 18 divided by 3 is 6."],
        ["What does a bar graph help you do?", ["Compare results at a glance", "Throw the plane farther", "Skip the testing"], "A graph makes results easy to compare."]],
      do: { t: "Paper airplane test", p: "✈️", need: ["3 sheets of paper", "a tape measure", "a pencil"], steps: ["Fold three planes that differ in one way only, such as wing width.", "Throw each plane three times from the same spot, the same way.", "Measure each flight and write it in a table.", "Find the average for each plane. Which design flew farthest?"] } },
    { id: "bt10", t: "How Things Fly", p: "✈️", cards: [
      ["✈️", "Four forces act on an airplane in flight. Weight pulls it down. Lift pushes it up. Thrust moves it forward. Drag holds it back."],
      ["⬆️", "Lift comes from the wings. As a wing moves forward, it pushes air downward, and the air pushes the wing up. The faster the plane moves, the more lift its wings make."],
      ["💨", "Thrust comes from engines or propellers. Drag is the resistance of the air. Planes are smooth and pointed, a shape called streamlined, to cut down drag."],
      ["⚖️", "To climb, a plane needs more lift than weight. To speed up, it needs more thrust than drag. When the forces balance, it flies level at a steady speed."]],
      qs: [["Which force pulls an airplane down?", ["Weight", "Lift", "Thrust"], "Weight, caused by gravity, pulls the plane down."],
        ["Which part of the plane makes lift?", ["The wings", "The wheels", "The windows"], "The wings push air down, and the air pushes them up."],
        ["What is drag?", ["The air's resistance", "The engine's push", "The pull of the moon"], "Drag is air resistance holding the plane back."],
        ["Why are planes streamlined?", ["To reduce drag", "To add weight", "To look bigger"], "A smooth, pointed shape cuts down drag."],
        ["What must be true for a plane to climb?", ["Lift is greater than weight", "Drag is greater than thrust", "Weight is greater than lift"], "More lift than weight makes the plane rise."]] },
    { id: "bt11", t: "Stored and Moving Energy", p: "🔋", cards: [
      ["🔋", "Energy can be stored, waiting to be used. Stored energy is called potential energy. A stretched rubber band, a wound-up spring and a ball held up high all have it."],
      ["🏃", "Energy of motion is called kinetic energy. Let go of the rubber band or drop the ball, and potential energy changes into kinetic energy."],
      ["🎢", "A roller coaster is an energy machine. A chain pulls the cars up the first hill, storing potential energy. On the way down it becomes kinetic energy, and the cars race along."],
      ["♨️", "Energy is never used up. It only changes form. When the coaster slows, its energy has turned into heat and sound through friction."]],
      qs: [["What is potential energy?", ["Stored energy", "Energy of motion", "Lost energy"], "Potential energy is stored energy."],
        ["What is kinetic energy?", ["Energy of motion", "Stored energy", "Sound energy only"], "Kinetic energy is the energy of motion."],
        ["Where does a roller coaster car have the most potential energy?", ["At the top of the tallest hill", "At the bottom of a hill", "Inside the station"], "The higher it is, the more energy is stored."],
        ["What happens to the energy when a coaster slows down?", ["It changes into heat and sound", "It disappears forever", "It turns into weight"], "Energy only changes form. Friction turns it into heat and sound."],
        ["Which of these is energy stored and waiting?", ["A stretched rubber band", "A marble rolling on the floor", "A top spinning on a table"], "The stretched band holds stored energy until it is let go."]],
      do: { t: "Marble coaster", p: "🎢", need: ["cardboard tubes cut in half lengthwise, or foam pipe cover", "tape", "a marble", "a chair"], steps: ["Tape the track from the chair seat down to the floor, with one hill in the middle.", "Let the marble go from the top. Does it get over the hill?", "If not, change one thing: make the start higher or the hill lower.", "Why must the start be higher than the hill?"] } },
    { id: "bt12", t: "Secret Codes", p: "🔐", cards: [
      ["🔐", "People have sent secret messages for thousands of years. A code that swaps each letter for another one is called a cipher."],
      ["🏛️", "The Roman leader Julius Caesar used a simple cipher: shift every letter a fixed number of places along the alphabet. With a shift of 1, A becomes B, B becomes C, and CAT becomes DBU."],
      ["🔑", "To decode the message, shift each letter back the same number of places. The number of places is the key. Anyone who knows the key can read the message."],
      ["🔒", "Computers use the same idea with much harder math. When you see a lock symbol in a web browser, the information you send is encrypted: scrambled so only the right computer can read it."]],
      qs: [["What is a cipher?", ["A way to hide a message by swapping letters", "A kind of screen used in old computers", "A very old alphabet from ancient Rome"], "A cipher swaps letters to hide a message."],
        ["With a shift of 1, what does CAT become?", ["DBU", "BZS", "TAC"], "C becomes D, A becomes B, and T becomes U."],
        ["With a shift of 1, the coded word is IBU. What is the real word?", ["HAT", "JCV", "HIT"], "Shift back: I to H, B to A, U to T."],
        ["What is the key in a shift cipher?", ["The number of places to shift", "The first letter of the message", "The longest word in the message"], "The key is how many places each letter moves."],
        ["What does encrypted mean?", ["Scrambled so only the right reader can read it", "Deleted from the computer for good", "Printed on paper and sent by mail"], "Encrypted information is scrambled for everyone but the right reader."]] },
  ];

  /* Robot puzzles. x counts squares from the left, y from the top. Little: one arrow, one step.
     Big: tapping an arrow in the plan makes it repeat 2 or 3 times (a loop), and there are only
     just enough cards, so loops are needed. */
  const L = function (w, h, start, goal, walls, gems) { return { w: w, h: h, start: start, goal: goal, walls: walls || [], gems: gems || [] }; };
  const puzzles = {
    little: [
      L(3, 1, [0, 0], [2, 0]),
      L(3, 2, [0, 1], [2, 1], [[1, 1]]),
      L(3, 3, [0, 2], [2, 0], [[1, 1]]),
      L(3, 3, [0, 0], [2, 2], [[1, 0], [1, 1]]),
      L(4, 2, [0, 0], [3, 1], [], [[1, 1]]),
      L(4, 3, [0, 1], [3, 1], [[1, 1], [2, 1]]),
      L(4, 3, [0, 0], [3, 2], [], [[3, 0]]),
      L(4, 3, [3, 2], [0, 0], [[2, 2], [1, 0]]),
      L(3, 3, [0, 0], [2, 0], [], [[1, 2]]),
      L(4, 4, [0, 3], [3, 0], [[1, 2], [2, 1]]),
      L(4, 4, [1, 3], [2, 0], [[1, 2], [2, 2], [2, 1]]),
      L(4, 4, [0, 0], [0, 3], [[0, 1], [1, 1]]),
    ],
    big: [
      L(5, 1, [0, 0], [4, 0]),
      L(4, 4, [0, 0], [3, 3], [[1, 0], [1, 2], [3, 2]]),
      L(5, 3, [4, 0], [0, 2], [[3, 1], [2, 1], [1, 1]]),
      L(5, 5, [0, 4], [4, 0]),
      L(5, 5, [0, 0], [4, 4], [[1, 0], [1, 1], [1, 2], [1, 3]]),
      L(5, 5, [0, 0], [4, 0], [[2, 0], [2, 1], [2, 2]]),
      L(5, 4, [0, 3], [4, 3], [[1, 3], [2, 3], [3, 3], [2, 1]]),
      L(5, 5, [2, 4], [2, 0], [[2, 2], [1, 2], [3, 2]], [[0, 0]]),
      L(5, 5, [0, 0], [0, 4], [], [[4, 0], [4, 4]]),
      L(6, 3, [0, 1], [5, 1], [[2, 1], [2, 0], [4, 1], [4, 2]]),
      L(5, 5, [0, 0], [2, 2], [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [1, 3], [2, 3]]),
      L(5, 5, [0, 2], [4, 2], [[2, 2]], [[2, 0], [2, 4]]),
    ],
  };
  puzzles.big.forEach(function (lv) { lv.repeat = true; });
  ["little", "big"].forEach(function (b) { puzzles[b].forEach(function (lv) { const s = SUB.robotSolve(lv); lv.max = (s ? s.length : 6) + (b === "little" ? 2 : 1); }); });

  const def = SUB.addContent({
    id: "stem", name: "STEM", icon: "🛠️", lessons: { little: little, big: big },
    about: little.length + " lessons for little learners and " + big.length + " for readers on how engineers and programmers think, " + (puzzles.little.length + puzzles.big.length) + " robot puzzles that teach steps, loops and debugging, and build challenges that use things found at home.",
    extra: function (r, l, st) {
      const band = def.bandOf(r), list = puzzles[band], n = (st.pz || 0) % list.length;
      return [{ t: "robot", level: list[n], key: "r:" + band + n, lead: "Robot puzzle " + (n + 1) + " of " + list.length, q: band === "big" ? "Plan a path to the star" + (list[n].gems.length ? ", picking up every gem" : "") + ". You have " + list[n].max + " cards." : "Help the robot get to the star" + (list[n].gems.length ? ". Pick up the gem on the way!" : "."),
        say: "Help the robot get to the star" + (list[n].gems.length ? ", and pick up the gem on the way" : "") + ". Tap the arrows to make a plan. Then tap Go." }];
    },
    onFinish: function (r, plan, res, now, st) { plan.steps.forEach(function (s, i) { if (s.t === "robot" && res[i]) st.pz = (st.pz || 0) + 1; }); },
  });
  def.puzzles = puzzles;
})();
