# Story Trail

Reading practice that listens, from first letter sounds to eighth-grade passages.

Story Trail hears a child read out loud, catches the exact sounds they get wrong, and builds the next lesson around them: reading rules taught over several screens, two-sound lessons for sounds a reader mixes up, missed words that come back until they stick, and decodable stories.

## Privacy

Everything runs in the browser on the reader's own computer.

- The listening model and Pip's voice download once (about 650 megabytes) and are kept by the browser.
- A child's voice is never uploaded or recorded anywhere.
- Progress is saved in the browser. Grown-ups can download a backup file and restore it on another computer. Nothing about the readers is stored in this repository.
- New stories are made on the device (`storymaker.js`): the reader picks who, where and what kind, and Pip fills a story frame using only words the reader's stop has taught (checked by the tests for every choice). No account or key is needed, and nothing in the app talks to a server.
- The first time saved progress from an older version is loaded, a copy of it is set aside in the browser before anything is changed.

## Use it

Open the site in Chrome or Edge on a computer, press **Set up Pip's voice and listening**, and add a reader. Settings, the microphone test, the listening self-test and backups are under **Grown-ups**. The site can be installed as an app (in Chrome: the install icon at the right of the address bar), which gives it its own window and icon.

## How it is built

A static site with no server code.

- `ears-core.js`: sound-level judging. It lines the model's heard sounds up with the expected words and compares them sound by sound, so made-up words like "shaddy" for "shady" are caught.
- `ears-worker.js`: the listening model, via [Transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0). Since version 22 it is [pasketti-phonetic](https://huggingface.co/drivendata/pasketti-phonetic) by DrivenData, taught on children's speech, converted for the browser (the converted files, the model's own card, its BigCode Open RAIL-M licence and a note of what was changed are in `models/pasketti-phonetic` on the branch `kid-model-test`; the app downloads them from there, so that branch must be kept). If it cannot be loaded, the model from before ([robg/speako-phoneme-recognizer](https://huggingface.co/robg/speako-phoneme-recognizer), Apache-2.0, taught on grown-ups) is used.
- `voice-worker.js`: Pip's voice ([Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), Apache-2.0) via [kokoro-js](https://github.com/hexgrad/kokoro) (Apache-2.0).
- `prons.js`: pronunciations from the CMU Pronouncing Dictionary (public domain).
- `vendor/phonemizer.js`: the phonemizer package (Apache-2.0, see `vendor/LICENSE-phonemizer.txt`), which contains eSpeak NG compiled to WebAssembly (GPL-3.0), for names and rare words.
- `coi-serviceworker.js` (MIT) turns on cross-origin isolation on GitHub Pages so the listening can use several threads.
- `sounds/clap.mp3`: a hand clap from the FluidR3 GM sound set by Frank Wen (MIT), by way of [WebAudioFont](https://github.com/surikov/webaudiofont).
- `letterart.js`: the Letter Friends. Each lowercase letter is drawn so its shape is a picture of its key word (s is a snake), with stroke paths for writing, a spoken tip for making the sound and a body action for each sound.
- `curriculum.js`, `passages.js`, `engine.js`, `lessons.js`, `app.js`: the scope and sequence, the grade 3 to 8 passages, the per-reader plan, the lessons and the screens.
- `tests/`: `node tests/engine.test.js` checks the content and the planning rules (about 27,000 checks); `node tests/browser.test.js` (needs Playwright and Chrome) runs whole sessions for a three-, a five- and a nine-year-old with stand-ins for the two models; `node tests/timing.js` reports how long planned sessions take with realistic speech lengths.
- `tests/ears.browser.js` (versions 22 and 23, needs Playwright and Chrome): the page with a stand-in listening worker that answers in the children's model's alphabet, so the alphabet, the strictness numbers, the judging of single words and of reading aloud, the fall-back to the model from before, and the one-time fresh start of each reader's hearing record are all checked in the real page.

## How Pip speaks

- Everything Pip says is made on the device, one sentence at a time, trimmed of the model's own silence, and kept in the browser so it starts at once the next time.
- The voice model is weak on very short things said alone (a lone "Sat." or one beat of a word). Those are made behind a short lead-in sentence ("Now listen. Sat.") and the lead-in is cut off at the stop between the two, which is found in the sound itself. Measured with the listening model, this turns garbled short words into clean ones.
- The listening model hears "or" and "ar" as one vowel, so the dictionary writes them the same way; when Pip speaks exact sounds, the spelling decides which one is said (corn is not "carn").
- Pip speaks in Heart's own voice. (A brighter "mood", with a pitch lift, was tried in versions 15 and 16 and taken out: it sounded distorted.)
- Stops are exact. On a laptop with integrated graphics Pip makes speech only a little faster than she says it (measured on Intel Iris Xe: about 0.7 s plus 50 ms a letter), so a sentence that is not ready yet used to stretch the stop before it. Now a line starts only when the rest of it will be ready in time, using how fast this computer has been making speech (learned as Pip talks). While the speech is being made Pip shows three dots, and her mouth moves only while sound is playing.
- Speech is made ahead of time in order of need: the reply to the answer being given, then the next question, then replies that may not be needed. While the app sits on the home screen or a reader's page, Pip makes the sound-game questions and picture words and keeps them (up to 4,000 pieces), so lessons start at once; this is set aside as soon as a lesson starts.
- Vowel sounds are cut from words said slowly and kept as said (about a quarter second): stretching a short vowel sounded layered.
- Letter sounds (`lettersounds.js`): the voice model adds a vowel to a lone sound ("suh"), so each sound is cut out of a word Pip says well (s from "bus", m from "hum", the short vowels from "hat", "pet", "pit", "hot", "hut") and held by waveform-similarity overlap-add, so a hum keeps its pitch and a hiss stays a hiss. Quick sounds (b, p, t…) are kept short. They are made once on the device, in the background, and kept. A letter's sound is only played where the word really has it (not the y in "my" or the s in "is").

## Listening to the youngest readers

Speech recognizers learn from grown-ups' voices and do poorly on young children, whose speech is still developing. So for readers Pip cannot make out, Pip does not judge words sound by sound: a quarter second of voice counts as a try, Pip praises it and says the word back, and the word is neither marked right nor wrong. What the child knows is checked by tapping instead: the letter for a sound, the word Pip says among words that look like it. This is always so at 4 and under, and is where 5- and 6-year-olds start (see version 21 below for how Pip decides after that).

## What changed in version 29: real letter sounds, and nothing asked before it is taught
- **Words are sounded out with sounds.** "kid" is k, i, d, then the three slid together, then the word; never "K, like key". Each letter makes the sound it has in that word (the s in "is" is zzz). Everywhere: new words, going back over a word, hints, tapping a letter, and Spelling, where each letter says its sound as it goes into its box.
- **41 sounds ship with the app** (`sounds/letters.bin`, index `Sounds.PACK`). Before, each computer cut them out of words, and the children's listening model could not recognise k, d, l, n, v and z among others. Each new one was picked from dozens of ways of saying it and is recognised as itself. Words with oi or oy are said slowly as a whole. A grown-up's own recording still comes first.
- **A question waits for the card that teaches it** (`SUB.taughtAt`). Before, one came after every second card: 20 questions in 20 lessons were asked too early, "What does a ruler measure?" among them.
- **Things are shown before they are leaned on** (`sub-meet.js`, ages 5 to 7): what a ruler, a scale, a crane, a lighthouse, a manger is. Cards are said a sentence at a time, the sentence marked, the picture turning to what it is about.
- Tests: `tests/sounds.browser.js`; order and pictures in `tests/small.test.js`.

## What changed in version 28: small steps start at once, and Pip slows down
- Each picture of a small-steps lesson is said on its own, so Pip starts as soon as the first line is ready (before, only when the whole show was). The picture appears as Pip says it, with over a second to look before the next.
- Ages 3 and 4: talking speed 0.8 (was 0.97), 0.8 seconds after a sentence (was 0.4). Ages 5 and 6: 0.65 seconds after a sentence (was 0.38), same speed. Grown-ups, Tune Pip still changes both.
- The next lesson of each subject is made ready while nobody is in a lesson, and kept.
- **Sounding out is not cut off** (age 5 and up). Only the word itself, heard right, is taken at once. Anything else waits for quiet (5 s after part of a word, 2.6 s after something as long as the word), and each new sound starts the wait again (`Ears.later`).
- **Math is taught before it is asked** (`sub-mathshow.js`, ages 3 to 7, the 37 skills up to Grade 1). First day: the idea in moving pictures, a problem worked, two done together, four alone. Every later day opens with one worked and one together. A problem missed alone is worked through. No opening quiz at these ages.
- Numbers counted aloud keep their commas ("one, two, three"); before, `SUB.speakable` dropped them and the count ran together.
- **The verse to say** goes slowly, a little bit at a time, with quiet after each bit for the child, then all together.
- **Stickers** offered and not picked rest for one turn. A sticker already in the book is offered only once all 80 are there.
- `tests/pace.browser.js` measures when Pip starts and how long the stops are, on a voice as slow as the family laptop's.

## What changed in version 27: small steps for ages 3 and 4, and My name
- **Small steps** (`sub-small.js`): children of 3 and 4 get their own lessons in Reading, Spelling, Science, STEM, History and Bible. One short sentence and one moving picture at a time, three examples before a question, two pictures to choose from, something to touch, and something to do with a grown-up. The letter being taught is always on screen and picked out in its words. Math stays at Pre-K until five.
- **My name**: a child up to six learns to spell their own name in five steps, from copying it to writing it.
- Grown-ups, Readers, "Kind of lessons" switches a child between small steps and the regular lessons.
- **Sticker book**: the stickers fit inside their albums.
- **Math moves on.** Saving the level picker no longer wipes progress. After three lessons on one skill a child goes on either way, and the skill comes back in review or as a lesson later. Dots can be tapped to count them.
- Tests: `tests/small.test.js`, and small-steps lessons in `tests/subjects.browser.js`.

## What changed in version 26: a fair reading clock, and each story against its marks
- **The clock counts time on the story only.** It runs from the first word of the story to the last. Talk before or after is left out, a stop counts for three seconds at most, and a paused microphone does not count (`E.readClock`). The session record keeps the old clock's number too (`was`).
- **Each story against its marks.** The checklist shows the last story, not an average of four sessions, because the trail moves on one story at a time. Grown-ups, Readers lists the last stories mark by mark and names what is holding the reader back (`E.stories`, `E.holdNote`). "Expect a step up soon" shows only when it is true. The marks themselves are unchanged.

## What changed in version 25: whose turn it is, and a quicker word review

- **A sign on every lesson screen**: "Listen to Pip" from the moment Pip is asked to speak until she has finished, "Your turn" the rest of the time, at once on pages she does not read.
- **Going over a word, from age 8**: the reader goes first, with the microphone already on. Only a word not read right is sounded out, once, and said back. Its parts are made while the reader is busy with something else.
- **Easy words are no longer gone over.** A word counts as plainly misread only when the sounds heard are another real word near it ("hoping" for "hopping"). In versions 23 and 24, "stopped" run into the next word ("stoppoosh") counted too. Words listed that way are cleared once.
- **Beginners are given time.** In "You read it. Then I read it" Pip went on after 2.2 seconds of quiet; now the child's own button, or twelve seconds of quiet. Pip then reads at about two words a second (speed 0.64, was 0.97).
- **Spelling a word right shows it at once**, with a button to go on. The praise was spoken only, and was often still being made.
- **Words to know, from age 8**: the page is the reader's own; a tap says a word.
- **Grade stories in large print** (1.85rem, was 1.3) in a wider, taller frame with smaller buttons. The larger print of version 23 had missed them.

## What changed in version 24: every subject checked against standards and research

- **Science and STEM** were checked against all 78 Next Generation Science Standards for kindergarten to grade 5 (`tests/standards.js` lists the lesson for each). 37 lessons fill the gaps: 24 for older children (there were 16), 12 more science and one STEM lesson for little learners. Lessons now come in themed units.
- **History** gains maps, government, money and choices, the first cities, China, Mali, Native peoples, and how historians know: 6 little lessons and 8 big ones.
- **Math** gains 16 skills that the Common Core has and the ladder lacked, among them the number line from kindergarten on. Practice on a skill met before is mixed with older skills. Every other lesson from age 6 ends with one minute of facts already known, against the child's own best (IES practice guide 2021: number lines and timed activities, both rated strong evidence).
- **The mouth pictures are gone** from the letter lessons: they were not lifelike and did not move. Pip still says how to make the sound.
- **Be the teacher**: a lesson with nothing to make ends with the child explaining it to someone.

## What changed in version 23: what the first day on the children's model showed

One family's three children used version 22 for a day. What follows comes from what they and their parent noticed and from the words-and-numbers record the app keeps of what Pip heard (never sound).

- **A fluent reader's reading aloud is followed.** A nine-year-old read a 123-word story at her own pace and almost none of it was checked: the model wrote her words down well, but the line-up put only 13 of them against the text. Sounds "outside the text" cost so little that calling a whole phrase a stray noise was cheaper than fitting it, and one bad guess carried the pointer a dozen words past her, out of reach. Now the edge of a stretch costs more with the children's model, a reader who has got away from the pointer is looked for across the next seventy words and the last ten, and a placement must fit the way reading does: household talk laid over a few words of the text costs 0.45 or more for each sound heard and leaves sounds over. On a made-up noisy reading (in `tests/engine.test.js`) most words line up; of fifty-six tries with unrelated talk, none is taken for the story. (`K.findLine` in `ears-core.js`.)
- **A word plainly read as another word is gone over at the end** (four at most). Words Pip was only unsure of are still put to the reader to find, as before.
- **The reading clock stops with the reader's last word**, not with the press on "I'm done".
- **A faint noise is not a try.** For a reader Pip does not judge by ear, a 0.6-second noise in a quiet room was cheered before the child had spoken. The listening now takes about half as long as the sound, so Pip listens first: a try is a stretch with a speech sound in it, or one that is plainly a voice by its loudness. When the listening cannot be asked, every stretch is a try, as before.
- **How well Pip hears a reader is counted once for each word asked**, from the best of what was said within ten seconds, and only when at least two speech sounds were heard. On version 22 every noise and half-word counted as a failed word, so a five-year-old the model heard well was set to tries. That record is gathered again.
- **The youngest reader's session fills its time.** A three-year-old's lesson ran a minute and a half: the plan was sized by a guess of how long each activity takes, and she is much quicker than the guess. Each reader's own pace is now learned from their sessions (`E.tempo`), a three- or four-year-old starts at 0.6 of the guess, and there are more kinds of activity to fill the time with.
- **Sounding out is smoother.** A blend ("mmmaaap") is now spoken in one go, slowly, with the stretchy sounds held, where it had been spliced together from separate letter sounds with jumps in loudness between them; the word itself follows, in place of a second, faster slide. Made through the page's own code on the family's laptop, ten such blends were each heard as their word by the children's model, with at most three jumps of 15 dB where a spliced "tap" had seven.
- **A long word's parts are ready before Pip starts on them.** Measured in a check tab on that laptop, one new piece of speech took 2.5 to 4.5 seconds to make whatever its length (a short sentence took 1.6 s when version 17 was measured, and the app still assumes about that), so the three parts of a long word arrived one by one and the stops between them were the time the voice took, not the stops that were set. Now Pip begins with words it has said before (they are kept), the new pieces are made meanwhile, the parts are waited for (nine seconds at most, with Pip seen to be thinking), and one sentence ("The word is ...") serves before and after the parts, so there is one piece fewer to make.
- **Less waiting on a new page.** The opening words of more kinds of activity are made ahead, the activity after next is made ahead too, and in the subjects the step after next.
- **A sticker after every subject lesson**, as after a reading session.
- **Story text is a little larger** for readers who read a page at their own pace.
- **Science and STEM are built out for little learners**: 44 science lessons (there were 12) and 36 STEM lessons (there were 10), on living things, the body, the Earth and sky, how things work, simple machines, building, flight, robots and the ideas of coding; most end with something to sort, put in order or try by hand with things found at home. There are 32 robot puzzles for little learners (there were 12): the new ones have walls to plan around and gems to fetch, and the last eight teach the loop. A lesson whose questions went badly is taught again before old lessons come round. A child of five or six who has finished the little lessons, and answered them well, goes on to the lessons for big learners; Pip still reads everything aloud at that age, and a grown-up can set the level back.

## What changed in version 22: a listening taught on children, and a word finder for a lived-in room

Two children on one family's laptop each said twelve words and read a short passage; the same sound went to the model from before and to a model taught on children's voices. The sound stayed in one browser tab and was gone when the tab closed; only the sounds each model reported, how each word was judged, and loudness numbers were looked at.

- **The children's model hears them.** At the old standard strictness it accepted 10 and 9 of the 12 words where the model from before accepted 4 and 5, and it heard 94% of the sounds of each passage against 67% and 83%. A word that was read as a different word was refused by both.
- **It is held to its own, lower numbers** (`K.STRICT_KID`): words said right came out 0 to 1.2 from a perfect fit, look-alike wrong words 3 or more.
- **It runs on the processor.** On the graphics chip it is faster on its own, but Pip's voice is made there and is nearly always at work while a child answers; sharing the chip made a one-second word take 1.9 s (and up to 7 s) and slowed the voice by half. On the processor it takes a steady 1.4 s and the voice is left alone. (`ears-worker.js` has the measurements.)
- **One word is now found by the level averaged over a tenth of a second.** In that room 20 of the 24 single words ran on to the 3.5-second limit: a bare laptop microphone jumps about from one 20 ms frame to the next, stray frames counted as voice, and a stretch began before the word and never found its pause, so Pip would have answered seconds late. Averaged, the room stays within a couple of dB of itself. Tried on the same recordings, every word came out as its own stretch of 0.6 to 1.6 seconds and the room alone gave none. More of the pause after a word is kept, so a quiet ending is not trimmed off. Reading aloud is found as before: the averaged level dropped quiet words between louder ones.
- **The first second of listening** no longer passes the room off as a voice while its level is being learned.
- What had been learned about how well the old model heard each reader (judged by ear, or tries) is gathered afresh for the new one. A grown-up's own choice is kept.

## What changed in version 21: listening that does not hold a reader back

Recordings made on one family's laptop, with the bare microphone and the browser-cleaned microphone captured side by side, showed what was going wrong. The sound never left the laptop and was thrown away after measuring; only loudness numbers and the sounds the model reported were looked at.

- **The listening model cannot make out a five-year-old.** Six clear words, eight listens each (two microphone paths, four amounts of lowering the voice): none accepted. The first sound was usually right, the vowel often wrong, the last sound lost. A grown-up's same words through the same microphone: all heard right. The second listen "with the voice lowered", added earlier for young voices, never turned a wrong word right and doubled the wait. It is gone.
- **The browser's sound clean-up made things worse.** With the noise filter, echo removal and automatic loudness on, the grown-up's words were heard right two times in four; from the bare microphone, four in four. Automatic loudness also turned the room up between words until everything ran together into eight-second stretches.
- **The listening ran behind the reader.** An eight-second stretch, listened to twice, held up everything after it for about 19 seconds. Answers arrived late and landed on the next question, and Back or Home seemed dead while the queue emptied.
- **A fluent reader was held to the listening's speed.** The page followed the listening word by word, the text moved to where the listening was, and "I'm done" woke only when most words had been heard. On that laptop the model takes longer than the speech itself, so it could never keep up. Words read correctly were also marked wrong (three in fifteen for a nine-year-old).

What changed:

- **The microphone is opened bare** (`Capture.open`): no noise filter, echo removal or automatic loudness, unless a grown-up turns the filter on in Grown-ups. Pip's own voice, every chime and the songs are kept out by hushing the listening while they play (`hushFor`).
- **A new voice finder** (`K.Vad` in `ears-core.js`, tested without a browser): the room's loudness is taken from the quietest twentieth of the last six seconds, a stretch ends after about half a second of quiet, a single word is never held longer than 3.5 seconds and reading is passed on in pieces of at most 5.
- **Nothing is judged late.** Each question has its own number; a stretch said to an earlier question is dropped, never judged against the next one. For a single word only the newest try waits. Stopping waits for the listening only so long (2.5 seconds for a word, 6 for a reading), and Back or Home drops whatever is waiting and answers at once.
- **Tries, for readers Pip cannot hear** (`E.earMode`): always at 4 and under; where 5- and 6-year-olds start; where 7 and up end only if the evidence says so. The evidence: whenever Pip has just said a word and the reader says it back, the word was almost surely said right, so whether the model matched it shows how well it hears this child (`E.noteEar`). After eight such words, 70% matched or more means words are judged by ear; under 45% means they become tries. A grown-up can fix the choice for each reader.
- **Progress by tapping** for those readers: "tap the word Pip says" (`A.wordtap`) with two look-alike words beside the right one, and the tap checks at the end of a rule lesson. Three in four right at a letter stop, four in five after, pass the stop. In reading, a 5- or 6-year-old reads each sentence first, then hears Pip read it while the words light up; nothing is marked.
- **Fluent readers read at their own pace** (`pacedRead` in `lessons.js`): the passage is laid out in pages that fit the window, the reader turns them, and nothing waits for the listening. The pace comes from the clock. Pip listens to as much as it can keep up with, then asks the reader to find, by tapping, up to six of the words it was not sure it heard. A word found counts as read (it was the listening's slip); only a word that cannot be found is a miss, and the share found wrong is taken to hold for the unsure words that were not asked (`E.pacedAccuracy`). If the listening heard too little to say, the reading is left unmarked and pace and questions carry the session: nobody is failed, or moved back, by a listener that could not hear them.
- **"What Pip heard"** (Grown-ups, under each reader): the last things the listening made of what that reader said: the word it was waiting for, the sounds it thought it heard, how long the voice lasted and how long the listening took. Words and numbers only; no sound is kept.
- **Nothing needs scrolling.** Every lesson screen is measured against the window when it is put up and whenever it changes (`Fit` in `lessons.js`): too tall, it is tightened, tightened again, and then scaled down until it fits, before the change is drawn. `tests/fit.browser.js` puts up every step of every subject's lessons, first level to last, for a young child and an older one, at five window sizes with the real fonts, and measures each one.
- **One voice at a time.** New speech used to start on top of a sentence still playing, so tapping "Read it to me" again and again stacked Pip's voice on itself. Now anything playing is cut as new speech starts, and "Read it to me" is one button that starts, pauses, and carries on from the sentence it stopped at.
- **Back.** Subject lessons have a Back button like the reading lessons (the step before; stars earned there are handed back first). The browser's own Back button goes back inside the app (out of a dialog, out of Grown-ups, and in a lesson it asks first) instead of leaving it.
- **Also fixed:** the stopping-at-periods practice showed the word "undefined" instead of its sentences.
- **Saved readers** move to a new shape once; a copy from before is set aside in the browser (`.before21`). Practice lists and miss counts that came from mishearing start clean for readers whose words are now tries and for fluent readers; stars, stickers, the stop on the trail, passes earned, letters met and history are kept.

## What changed in version 20: every subject has its own look

Each subject now has its own colour, backdrop and tab, so a child can tell at a glance where they are. Only the looks changed: the lessons, the saved progress, Pip and Pip's voice are the same in every subject.

- **Math** is blue: graph paper, counting cubes, a ruler for the ground. **Spelling** is honey yellow: honeycomb, sunflowers, a beehive and letter blocks. **Science** is green: rising bubbles, a seedling and glassware. **History** is terracotta: warm sand, a temple and pyramids. **Bible** is purple: first light, a rainbow, sheep in green pastures. **STEM** is teal on a dark workshop: circuit lines and turning gears. **Reading** keeps the backdrop that changes with the day.
- The colours are one line per subject in `styles.css` (keyed by `data-subject`): on `<body>` the line themes the whole page, on a tab it colours that tab. Buttons, the progress bar, the board's frame, answer cards and keys take the subject's colour.
- The drawings and floating things are in `sub-themes.js`, built from plain shapes. `app.setTheme(id)` puts a subject's look on; `app.setScene(...)` (Reading, the home screen, Grown-ups) takes it off again.
- Motion is small (gears turn, bubbles rise) and stops when the computer asks for reduced motion.
- Tests: the colour of every button and answer card is checked for easy reading (text contrast), no two subjects share a colour or a sky, and the browser tests check that each subject's page and lessons wear its look and that Reading and the home screen keep theirs.

## What changed in version 19: more subjects

Each child's page now has a row of subjects at the top: Reading, Spelling, Math, Science, History, Bible and STEM. Reading is unchanged. The others share one lesson runner (`subjects.js`) and follow the same rules as reading: teach first, ask second, give the reason with every answer, and bring questions back later, further apart each time (1, 3, 7, 16, 35 days).

- **Math** (`sub-math.js`): 110 skills from counting to algebra. From age 8, a new skill starts with three problems and no teaching; a child who gets all three moves straight to the next skill (up to three in a lesson). Otherwise Pip shows the idea and a worked example, then gives practice. A skill is mastered after two good lessons in a row, and mastered skills come back as a warm-up. Every problem is made fresh, with pictures (ten frames, blocks, clocks, coins, fraction bars, graphs, grids).
- **Spelling** (`sub-spelling.js`): 60 lists, from the first sound of a word to Greek and Latin roots. Early lists use sound boxes and letter tiles; from grade 3 each list teaches one rule and every word is heard in a sentence. A missed word is studied: look, say, cover, write, check.
- **Science, History, Bible, STEM** (`sub-science.js`, `sub-history.js`, `sub-bible.js`, `sub-stem.js`): short cards and questions in two age bands (ages 3 to 6, where Pip reads everything aloud, and ages 7 and up). Many lessons end with putting things in order, sorting, or something to try at home with a grown-up. STEM lessons include a robot puzzle: plan the arrows, press Go, fix the plan if it bumps.
- **Things to build** (`sub-build.js`, version 30): bridges, ball ramps, water pipes and blocks, 14 puzzles of each. One follows the robot puzzle in every STEM lesson that Pip reads aloud (ages 5 to 7), and the workshop on the STEM page has all of them, the robot, and a box of blocks with no plan. A test that fails is never counted wrong. After two that fail, the next thing to tap lights up. Tests: `tests/build.test.js`, `tests/build.browser.js`.
- **Letter sounds** (`sounds/letters.bin`, version 30): see `CREDITS.md`.
- **Bible verses** (`sub-bible-verses.js`) are written by a script (`tests/genverses.js`) from the public-domain text of the Berean Standard Bible and the King James Version, never typed from memory, and the tests compare every verse with the text again. Grown-ups choose the translation.
- **Grown-ups, Subjects tab**: turn subjects on or off, choose the Bible translation, and see each child's level and last lesson in every subject. Each subject's page has a grown-up link to change that child's level.
- Stars from every subject add to the same total. Reading sessions and their records are untouched, and a child's subject progress is kept in the same backup file.
- A copy of the site in a folder named `preview` keeps its own copy of the progress, so a new version can be tried without touching the real one.
- Tests: `node tests/subjects.test.js` (about 1.2 million checks: every math skill's answers and wrong choices, every word list, every lesson, the robot puzzles, the verses, and months of lessons for pupils of different ages and abilities) and `node tests/subjects.browser.js` (whole lessons in Chrome for each subject at ages 3, 5 and 9, with some answers wrong on purpose).

## What changed in version 18

Version 18 came out of three weeks of real use by three children (3, 5 and 9).

- **Sessions fit their time.** Each activity has a cost in minutes, and the day's plan takes activities in order of importance until the reader's time is used (5 minutes at three, 8 at five, 15 at nine). Earlier, a five-year-old's "8 minute" session ran 16 to 19 minutes.
- **Every letter is taught.** The first check now asks for a letter by its sound (never its name), and a letter the check found is still taught as a Letter Friend at its stop. Earlier, a child who could name the letters skipped straight to blending without being taught the sounds.
- **Fair listening for fluent readers.** Past the early stops, little words ("the", "of", "it") are not counted as misread inside a passage, and any word marked wrong gets a second chance on its own before it counts. Only words missed twice go on the practice list or send a reader back to an earlier rule.
- **Pace** is measured from when the words were said, and the pass mark is three quarters of the typical pace for the grade and season.
- **Readers 4 and under** move along the letter stops by letters taught and letters tapped, since their words are not judged by ear.
- **32 new passages** for grades 3 to 8 (46 in all), with stories and fact pieces taking turns; when a grade's passages have all been read, second readings take turns with made stories.
- Quiz answers appear in a fresh order each time; retelling works on the device (tell it, then tick the key points); ages move up by themselves; a backup reminder; the old story-key code is gone.

## How a lesson works

Every lesson has the same five parts, shown at the top of the screen: Warm up, Learn, Practice, Read, Celebrate.

- **Warm up**: the alphabet song (a music-box version of the traditional tune, with each letter lighting up), or a sound game.
- **Learn**: a Letter Friend, where the letter's shape is a picture that starts with its sound, so the sound is easier to remember (embedded picture mnemonics: Ehri et al. 1984; Roberts and Sadler 2019). Then how the mouth makes the sound, an action, and the letter's name. Then **Write it**: watch the letter being drawn, trace it, then write it freehand (freehand writing helps letter learning: Longcamp et al. 2005; James and Engelhardt 2012). Reading rules are taught over several screens.
- **Practice**: new words on sound tiles (Pip shows, then the child sounds them out), word building in sound boxes, and **word chains**, where one sound changes at a time (sat, sit, pit, pin), as in UFLI Foundations.
- **Read**: a little book with a cover naming the child as an author and a picture on every page. The first eight phonics stops have 24 built-in decodable books (checked by the tests to use only the letters and words taught so far), each with two questions; later stops use stories written for the reader. Every book goes on the child's bookshelf, where it can be read again, read to a grown-up, or printed as a paper book.
- **Celebrate**: a sticker, stars, what was learned today, "read my book to a grown-up", and a printable certificate when a stop on the trail is finished.

Grown-ups get a **Progress** tab (letters, sound skills, reading patterns, heart words, reading speed against grade norms, and things to try at home) and a **Letter sounds** tab, where they can hear Pip's sound for each letter and, if they like, record their own, which Pip then uses instead. Pip slides the sounds together to model blending ("sssaaat"). Recordings stay on the device and are not in the backup file.

The research behind each part is summarized in the About tab.
