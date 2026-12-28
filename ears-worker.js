/* Story Trail listening worker. Runs the listening model on short stretches of a child's reading,
   entirely on this device: the audio never leaves it. Also works out how to say names and rare
   words that are not in the dictionary.

   Version 22: the model is one taught on children's voices (drivendata/pasketti-phonetic, WavLM
   Large, converted for the browser: see models/pasketti-phonetic on the branch named below). On the
   family's laptop, with the two children who read (Dec 28, 2026), it took 10 and 9 of their 12
   words where the model taught on grown-ups took 4 and 5, and heard 94% of the sounds of a passage
   read aloud against 67% and 83%.
   It is tried three ways, in this order, and the first that works is used:
     1. the children's model on the graphics chip (4-bit weights, 327 MB): about 0.6 s of work for
        a second of speech on that laptop;
     2. the children's model on the processor (8-bit weights, 356 MB): about as long as the speech;
     3. the model from before (taught on grown-ups), so that listening never just stops.
   The page is told which one it got ("ready": model, device), because each writes sounds down in
   its own alphabet and is held to its own strictness. */
import { AutoModelForCTC, Tensor, env } from "./vendor/transformers.min.js";
import { phonemize } from "./vendor/phonemizer.js";

/* The converted files are served straight from the repository, at one fixed commit (the branch
   kid-model-test holds it; it must be kept). The browser keeps them after the first download. */
const KID = { id: "pasketti-phonetic", host: "https://raw.githubusercontent.com/", path: "atb209/story-trail/7023576a784c148fe8bc748b16ae7a3f3922b2e1/models/{model}/" };
const GROWN = { id: "robg/speako-phoneme-recognizer", host: env.remoteHost, path: env.remotePathTemplate };
const WAYS = [
  { model: "kid", from: KID, device: "webgpu", dtype: "q4", parts: 4, size: 327e6 },
  { model: "kid", from: KID, device: "wasm", dtype: "q8", parts: 4, size: 356e6 },
  { model: "grown", from: GROWN, device: "wasm", dtype: "q8", parts: 0, size: 0 },
];
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = new URL("./vendor/", import.meta.url).href;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (self.navigator.hardwareConcurrency || 2) - 1)) : 1;

let model = null, loading = null, used = null;
function post(m, transfer) { self.postMessage(m, transfer || []); }
async function hasGpu() {
  try { return !!(self.navigator.gpu && await self.navigator.gpu.requestAdapter()); } catch (e) { return false; }
}
async function open(way) {
  const got = {};
  env.remoteHost = way.from.host; env.remotePathTemplate = way.from.path;
  const opt = {
    dtype: way.dtype, device: way.device,
    /* The weights come as several files: the bar shows all of them together, and never goes back. */
    progress_callback: function (p) {
      if (!p || p.status !== "progress" || !p.file || !/onnx/.test(p.file)) return;
      got[p.file] = [p.loaded || 0, p.total || 0];
      let loaded = 0, total = 0;
      Object.keys(got).forEach(function (k) { loaded += got[k][0]; total += got[k][1]; });
      post({ type: "progress", loaded: loaded, total: Math.max(total, way.size) });
    },
  };
  if (way.parts) opt.use_external_data_format = way.parts;
  const m = await AutoModelForCTC.from_pretrained(way.from.id, opt);
  /* One short run so the first real word is not slow, and to see that this way really works here
     (a graphics chip can accept a model and then fail to run it, or give back nothing sensible). */
  const warm = new Float32Array(16000);
  for (let i = 0; i < warm.length; i++) warm[i] = Math.sin(i / 12) * 0.01;
  const w0 = performance.now();
  const out = await m({ input_values: new Tensor("float32", warm, [1, warm.length]) });
  const data = out.logits.data;
  let fine = data.length > 0;
  for (let i = 0; i < data.length && fine; i += 7) if (!isFinite(data[i])) fine = false;
  if (!fine) { try { await m.dispose(); } catch (e) { /* nothing to free */ } throw new Error("the model gave no usable answer"); }
  return { m: m, rtf: (performance.now() - w0) / 1000 };
}
/* only: "kid-gpu" | "kid-cpu" | "grown" picks one way (for checks); otherwise the first that works. */
function load(only) {
  if (loading) return loading;
  loading = (async function () {
    const t0 = performance.now(), gpu = await hasGpu(), tried = [];
    for (const way of WAYS) {
      const name = way.model === "kid" ? (way.device === "webgpu" ? "kid-gpu" : "kid-cpu") : "grown";
      if (only && only !== name) continue;
      if (way.device === "webgpu" && !gpu) { tried.push(name + ": no graphics chip the browser can use"); continue; }
      try {
        const r = await open(way);
        model = r.m; used = way;
        post({ type: "ready", ms: Math.round(performance.now() - t0), rtf: r.rtf, threads: way.device === "wasm" ? env.backends.onnx.wasm.numThreads : 0, isolated: !!self.crossOriginIsolated, model: way.model, device: way.device, tried: tried });
        return;
      } catch (e) { tried.push(name + ": " + String(e && e.message || e).slice(0, 160)); }
    }
    throw new Error(tried.join("; ") || "no listening model could be loaded");
  })().catch(function (e) { loading = null; post({ type: "error", message: String(e && e.message || e) }); throw e; });
  return loading;
}
function normalize(x) {
  let mean = 0;
  for (let i = 0; i < x.length; i++) mean += x[i];
  mean /= x.length || 1;
  let v = 0;
  for (let i = 0; i < x.length; i++) v += (x[i] - mean) * (x[i] - mean);
  const sd = Math.sqrt(v / (x.length || 1) + 1e-7);
  const out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) out[i] = (x[i] - mean) / sd;
  return out;
}
self.onmessage = async function (e) {
  const m = e.data || {};
  try {
    if (m.type === "load") { await load(m.only); return; }
    if (m.type === "run") {
      await load();
      const t0 = performance.now(), x = normalize(m.audio);
      const out = await model({ input_values: new Tensor("float32", x, [1, x.length]) });
      const lg = out.logits, data = new Float32Array(lg.data);
      post({ type: "result", id: m.id, logits: data, T: lg.dims[1], V: lg.dims[2], ms: performance.now() - t0, seconds: m.audio.length / 16000, model: used ? used.model : "" }, [data.buffer]);
      return;
    }
    if (m.type === "g2p") {
      const out = {};
      for (const w of m.words) { try { out[w] = (await phonemize(w, "en-us")).join(" "); } catch (err) { out[w] = ""; } }
      post({ type: "g2p", id: m.id, ipa: out });
    }
  } catch (err) {
    post({ type: m.type === "run" ? "result" : "fail", id: m.id, error: String(err && err.message || err) });
  }
};
