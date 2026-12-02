/* Story Trail voice worker: Pip's voice, made on this device by a small speech model. */
import { KokoroTTS, env } from "./vendor/kokoro.web.js";

const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
env.wasmPaths = new URL("./vendor/", import.meta.url).href;
let tts = null, loading = null, cancelBelow = 0;
const queue = [];
let busy = false, urgentAt = 0;
function post(m, transfer) { self.postMessage(m, transfer || []); }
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
    if (at < 0) at = queue.findIndex(function (j) { return j.pri; });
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
  if (m.type === "bump") { const j = queue.find(function (q) { return q.id === m.id; }); if (j) j.now = true; return; }
  if (m.type === "say") { queue.push(m); pump(); }
};
