/* Story Trail voice worker: Pip's voice, made on this device by a small speech model. */
import { KokoroTTS, env } from "./vendor/kokoro.web.js";

const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
env.wasmPaths = new URL("./vendor/", import.meta.url).href;
let tts = null, loading = null, cancelBelow = 0;
const queue = [];
let busy = false, urgentAt = 0;
function post(m, transfer) { self.postMessage(m, transfer || []); }

/* Pip's mood: Heart's voice blended a little with Bella's, a brighter, more upbeat voice from the
   same model. The model takes a "style" for each voice (256 numbers for each length of speech);
   mixing the two styles gives a voice between them. mood 0 is Heart alone. */
const BRIGHT = "af_bella";
let bright = null, brightLoading = null, mood = 0;
function brightStyle() {
  if (bright) return Promise.resolve(bright);
  if (brightLoading) return brightLoading;
  const url = "https://huggingface.co/" + MODEL + "/resolve/main/voices/" + BRIGHT + ".bin";
  brightLoading = (async function () {
    let cache = null, buf = null;
    try { cache = await caches.open("kokoro-voices"); const hit = await cache.match(url); if (hit) buf = await hit.arrayBuffer(); } catch (e) { /* no cache */ }
    if (!buf) { const r = await fetch(url); buf = await r.arrayBuffer(); if (cache) { try { await cache.put(url, new Response(buf.slice(0))); } catch (e) { /* full */ } } }
    bright = new Float32Array(buf);
    return bright;
  })().catch(function () { brightLoading = null; return null; });
  return brightLoading;
}
/* Called by the model for every piece: mix in the bright voice's style for the same length. */
function wrapModel() {
  if (!tts || tts.__moody) return;
  const model = tts.model;
  tts.model = function (inputs) {
    try {
      if (mood > 0 && bright && inputs && inputs.style && inputs.input_ids) {
        const len = inputs.input_ids.dims[inputs.input_ids.dims.length - 1];
        const row = 256 * Math.min(Math.max(len - 2, 0), 509), st = inputs.style.data;
        if (bright.length >= row + 256) for (let i = 0; i < 256; i++) st[i] = st[i] * (1 - mood) + bright[row + i] * mood;
      }
    } catch (e) { /* plain Heart */ }
    return model(inputs);
  };
  tts.__moody = true;
}
async function load(useGpu) {
  if (loading) return loading;
  loading = (async function () {
    const t0 = performance.now();
    let device = "wasm", dtype = "q8";
    if (useGpu && self.navigator.gpu) {
      try { const a = await self.navigator.gpu.requestAdapter(); if (a) { device = "webgpu"; dtype = "fp32"; } } catch (e) { /* no GPU */ }
    }
    try {
      tts = await KokoroTTS.from_pretrained(MODEL, { dtype: dtype, device: device, progress_callback: function (p) { if (p && p.status === "progress" && p.file && /onnx/.test(p.file)) post({ type: "progress", loaded: p.loaded, total: p.total }); } });
    } catch (e) {
      if (device !== "webgpu") throw e;
      device = "wasm"; dtype = "q8";
      tts = await KokoroTTS.from_pretrained(MODEL, { dtype: dtype, device: device });
    }
    wrapModel();
    const w0 = performance.now();
    await tts.generate("Hi.", { voice: "af_heart", speed: 1 });
    post({ type: "ready", ms: Math.round(performance.now() - t0), warm: Math.round(performance.now() - w0), device: device });
  })().catch(function (e) { loading = null; post({ type: "error", message: String(e && e.message || e) }); throw e; });
  return loading;
}
async function pump() {
  if (busy) return;
  busy = true;
  while (queue.length) {
    /* Speech that is wanted now goes first, then speech wanted soon, then speech for later. */
    let at = queue.findIndex(function (j) { return !j.keep || j.now; });
    if (at < 0) {
      /* the soonest wanted first (3: a reply, 2: the next question, 1: maybe), oldest first within each */
      let top = 0;
      queue.forEach(function (j, i) { if ((j.pri || 0) > top) { top = j.pri; at = i; } });
    }
    if (at < 0) {
      /* Only speech for later is waiting. One piece cannot be interrupted once begun, so it is
         started only after five quiet seconds, when nothing urgent is likely to arrive (a child's
         answer usually comes sooner, and Pip's reply must not wait behind a story sentence). */
      if (performance.now() - urgentAt < 5000) { await new Promise(function (r) { setTimeout(r, 400); }); continue; }
      at = 0;
    } else urgentAt = performance.now();
    const job = queue.splice(at, 1)[0];
    if (!job.keep && job.seq < cancelBelow) continue;
    const t0 = performance.now();
    try {
      await load(job.gpu);
      mood = Math.max(0, Math.min(0.7, Number(job.mood) || 0));
      if (mood > 0 && !(await brightStyle())) mood = 0;
      let audio;
      if (job.ipa) {
        const ids = tts.tokenizer(job.ipa, { truncation: true }).input_ids;
        audio = await tts.generate_from_ids(ids, { voice: job.voice, speed: job.speed });
      } else audio = await tts.generate(job.text, { voice: job.voice, speed: job.speed });
      if (!job.keep && job.seq < cancelBelow) continue;
      const data = new Float32Array(audio.audio);
      if (!job.keep || job.pri || job.now) urgentAt = performance.now();
      post({ type: "audio", id: job.id, seq: job.seq, audio: data, rate: audio.sampling_rate || 24000, ms: Math.round(performance.now() - t0) }, [data.buffer]);
    } catch (e) {
      post({ type: "audio", id: job.id, seq: job.seq, error: String(e && e.message || e) });
    }
  }
  busy = false;
}
self.onmessage = function (e) {
  const m = e.data || {};
  if (m.type === "load") { load(m.gpu).catch(function () {}); return; }
  if (m.type === "cancel") { cancelBelow = m.seq; for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].keep) queue.splice(i, 1); return; }
  if (m.type === "dropLater") { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].keep && !queue[i].pri && !queue[i].now) { post({ type: "audio", id: queue[i].id, seq: queue[i].seq, error: "dropped" }); queue.splice(i, 1); } return; }
  if (m.type === "bump") { const j = queue.find(function (q) { return q.id === m.id; }); if (j) j.now = true; return; }
  if (m.type === "say") { queue.push(m); pump(); }
};
