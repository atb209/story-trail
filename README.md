# Story Trail

Reading practice that listens, from first letter sounds to eighth-grade passages.

Story Trail hears a child read out loud, catches the exact sounds they get wrong, and builds the next lesson around them: reading rules taught over several screens, two-sound lessons for sounds a reader mixes up, missed words that come back until they stick, and decodable stories.

## Privacy

Everything runs in the browser on the reader's own computer.

- The listening model and Pip's voice download once (about half a gigabyte) and are kept by the browser.
- A child's voice is never uploaded or recorded anywhere.
- Progress is saved in the browser. Grown-ups can download a backup file and restore it on another computer. Nothing about the readers is stored in this repository.
- New stories are made on the device (`storymaker.js`): the reader picks who, where and what kind, and Pip fills a story frame using only words the reader's stop has taught (checked by the tests for every choice). No account or key is needed.

## Use it

Open the site in Chrome or Edge on a computer, press **Set up Pip's voice and listening**, and add a reader. Settings, the microphone test, the listening self-test and backups are under **Grown-ups**.

## How it is built

A static site with no server code.

- `ears-core.js`: sound-level judging. It lines the model's heard sounds up with the expected words and compares them sound by sound, so made-up words like "shaddy" for "shady" are caught.
- `ears-worker.js`: the phoneme recognizer ([robg/speako-phoneme-recognizer](https://huggingface.co/robg/speako-phoneme-recognizer), Apache-2.0) via [Transformers.js](https://github.com/huggingface/transformers.js) (Apache-2.0).
- `voice-worker.js`: Pip's voice ([Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), Apache-2.0) via [kokoro-js](https://github.com/hexgrad/kokoro) (Apache-2.0).
- `prons.js`: pronunciations from the CMU Pronouncing Dictionary (public domain).
- `vendor/phonemizer.js`: the phonemizer package (Apache-2.0, see `vendor/LICENSE-phonemizer.txt`), which contains eSpeak NG compiled to WebAssembly (GPL-3.0), for names and rare words.
- `coi-serviceworker.js` (MIT) turns on cross-origin isolation on GitHub Pages so the listening can use several threads.
- `sounds/clap.mp3`: a hand clap from the FluidR3 GM sound set by Frank Wen (MIT), by way of [WebAudioFont](https://github.com/surikov/webaudiofont).
- `letterart.js`: the Letter Friends. Each lowercase letter is drawn so its shape is a picture of its key word (s is a snake), with stroke paths for writing, a mouth picture and a body action for each sound.
- `curriculum.js`, `engine.js`, `lessons.js`, `app.js`: the scope and sequence, the per-reader plan, the lessons and the screens.

## How Pip speaks

- Everything Pip says is made on the device, one sentence at a time, trimmed of the model's own silence, and kept in the browser so it starts at once the next time.
- The voice model is weak on very short things said alone (a lone "Sat." or one beat of a word). Those are made behind a short lead-in sentence ("Now listen. Sat.") and the lead-in is cut off at the stop between the two, which is found in the sound itself. Measured with the listening model, this turns garbled short words into clean ones.
- The listening model hears "or" and "ar" as one vowel, so the dictionary writes them the same way; when Pip speaks exact sounds, the spelling decides which one is said (corn is not "carn").
- Pip speaks in Heart's own voice. (A brighter "mood", with a pitch lift, was tried in versions 15 and 16 and taken out: it sounded distorted.)
- Stops are exact. On a laptop with integrated graphics Pip makes speech only a little faster than she says it (measured on Intel Iris Xe: about 0.7 s plus 50 ms a letter), so a sentence that is not ready yet used to stretch the stop before it. Now a line starts only when the rest of it will be ready in time, using how fast this computer has been making speech (learned as Pip talks). While the speech is being made Pip shows three dots, and her mouth moves only while sound is playing.
- Speech is made ahead of time in order of need: the reply to the answer being given, then the next question, then replies that may not be needed. While the app sits on the home screen or a reader's page, Pip makes the sound-game questions and picture words and keeps them (up to 4,000 pieces), so lessons start at once; this is set aside as soon as a lesson starts.
- Vowel sounds are cut from words said slowly and kept as said (about a quarter second): stretching a short vowel sounded layered.
- Letter sounds (`lettersounds.js`):- Letter sounds (`lettersounds.js`): the voice model adds a vowel to a lone sound ("suh"), so each sound is cut out of a word Pip says well (s from "bus", m from "hum", the short vowels from "hat", "pet", "pit", "hot", "hut") and held by waveform-similarity overlap-add, so a hum keeps its pitch and a hiss stays a hiss. Quick sounds (b, p, t…) are kept short. They are made once on the device, in the background, and kept. A letter's sound is only played where the word really has it (not the y in "my" or the s in "is").

## Listening to the youngest readers

Speech recognizers learn from grown-ups' voices and do poorly on 3- and 4-year-olds, whose speech is still developing. So for readers 4 and under, Pip does not judge words sound by sound: a quarter second of voice counts as a try, Pip praises it and says the word back, and the word is neither marked right nor wrong. Stories are echo-read: Pip reads each sentence while pointing to the words, the child says it back, and nothing is scored. From age 5, Pip listens word by word again (with a second listen at a lowered pitch for young voices).

## How a lesson works

Every lesson has the same five parts, shown at the top of the screen: Warm up, Learn, Practice, Read, Celebrate.

- **Warm up**: the alphabet song (a music-box version of the traditional tune, with each letter lighting up), and a sound game.
- **Learn**: a Letter Friend, where the letter's shape is a picture that starts with its sound, so the sound is easier to remember (embedded picture mnemonics: Ehri et al. 1984; Roberts and Sadler 2019). Then how the mouth makes the sound, an action, and the letter's name. Then **Write it**: watch the letter being drawn, trace it, then write it freehand (freehand writing helps letter learning: Longcamp et al. 2005; James and Engelhardt 2012). Reading rules are taught over several screens.
- **Practice**: new words on sound tiles (Pip shows, then the child sounds them out), word building in sound boxes, and **word chains**, where one sound changes at a time (sat, sit, pit, pin), as in UFLI Foundations.
- **Read**: a little book with a cover naming the child as an author and a picture on every page. The first eight phonics stops have 24 built-in decodable books (checked by the tests to use only the letters and words taught so far), each with two questions; later stops use stories written for the reader. Every book goes on the child's bookshelf, where it can be read again, read to a grown-up, or printed as a paper book.
- **Celebrate**: a sticker, stars, what was learned today, "read my book to a grown-up", and a printable certificate when a stop on the trail is finished.

Grown-ups get a **Progress** tab (letters, sound skills, reading patterns, heart words, reading speed against grade norms, and things to try at home) and a **Letter sounds** tab, where they can hear Pip's sound for each letter and, if they like, record their own, which Pip then uses instead. Pip slides the sounds together to model blending ("sssaaat"). Recordings stay on the device and are not in the backup file.

The research behind each part is summarized in the About tab.
