/* Story Trail listening worker. Runs the listening model on short stretches of a child's reading,
   entirely on this device: the audio never leaves it. Also works out how to say names and rare
   words that are not in the dictionary. */
import { AutoModelForCTC, Tensor, env } from "./vendor/transformers.min.js";
import { phonemize } from "./vendor/phonemizer.js";

const MODEL = "robg/speako-phoneme-recognizer";
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = new URL("./vendor/", import.meta.url).href;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (self.navigator.hardwareConcurrency || 2) - 1)) : 1;

let model = null, loading = null;
function post(m, transfer) { self.postMessage(m, transfer || []); }
function load() {
  if (loading) return loading;
  loading = (async function () {
    const t0 = performance.now();
    model = await AutoModelForCTC.from_pretrained(MODEL, {
      dtype: "q8", device: "wasm",
      progress_callback: function (p) { if (p && p.status === "progress" && p.file && /onnx/.test(p.file)) post({ type: "progress", loaded: p.loaded, total: p.total }); },
    });
    /* One short run so the first real word is not slow. */
    const warm = new Float32Array(16000);
    for (let i = 0; i < warm.length; i++) warm[i] = Math.sin(i / 12) * 0.01;
    const w0 = performance.now();
    await model({ input_values: new Tensor("float32", warm, [1, warm.length]) });
    post({ type: "ready", ms: Math.round(performance.now() - t0), rtf: (performance.now() - w0) / 1000, threads: env.backends.onnx.wasm.numThreads, isolated: !!self.crossOriginIsolated });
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
    if (m.type === "load") { await load(); return; }
    if (m.type === "run") {
      await load();
      const t0 = performance.now(), x = normalize(m.audio);
      const out = await model({ input_values: new Tensor("float32", x, [1, x.length]) });
      const lg = out.logits, data = new Float32Array(lg.data);
      post({ type: "result", id: m.id, logits: data, T: lg.dims[1], V: lg.dims[2], ms: performance.now() - t0, seconds: m.audio.length / 16000 }, [data.buffer]);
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
