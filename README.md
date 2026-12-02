# Story Trail

Reading practice that listens, from first letter sounds to eighth-grade passages.

Story Trail hears a child read out loud, catches the exact sounds they get wrong, and builds the next lesson around them: reading rules taught over several screens, two-sound lessons for sounds a reader mixes up, missed words that come back until they stick, and decodable stories.

## Privacy

Everything runs in the browser on the reader's own computer.

- The listening model and Pip's voice download once (about half a gigabyte) and are kept by the browser.
- A child's voice is never uploaded or recorded anywhere.
- Progress is saved in the browser. Grown-ups can download a backup file and restore it on another computer. Nothing about the readers is stored in this repository.
- New stories are optional and use the grown-up's own Claude API key, which stays on the device. Story requests include age, interests and practice words, never names or audio.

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
- `curriculum.js`, `engine.js`, `lessons.js`, `app.js`: the scope and sequence, the per-reader plan, the lessons and the screens.

## How Pip speaks

- Everything Pip says is made on the device, one sentence at a time, trimmed of the model's own silence, and kept in the browser so it starts at once the next time.
- The voice model is weak on very short things said alone (a lone "Sat." or one beat of a word). Those are made behind a short lead-in sentence ("Now listen. Sat.") and the lead-in is cut off at the stop between the two, which is found in the sound itself. Measured with the listening model, this turns garbled short words into clean ones.
- The listening model hears "or" and "ar" as one vowel, so the dictionary writes them the same way; when Pip speaks exact sounds, the spelling decides which one is said (corn is not "carn").
- Pip does not make bare letter sounds: the voice model cannot say a lone sound cleanly. Letters are taught with key words ("S, like sun").
