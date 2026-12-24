/* Test worker: runs one listening model on this device. Used only by the side-by-side test page. */
import { AutoModelForCTC, Tensor, env } from "https://atb209.github.io/story-trail/vendor/transformers.min.js";
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = "https://atb209.github.io/story-trail/vendor/";
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (self.navigator.hardwareConcurrency || 2) - 1)) : 1;
let model = null;
function post(m, tr) { self.postMessage(m, tr || []); }
function normalize(x) {
  let mean = 0;
  for (let i = 0; i < x.length; i++) mean += x[i];
  mean /= x.length || 1;
  let v = 0;
  for (let i = 0; i < x.length; i++) v += (x[i] - mean) * (x[i] - mean);
  const sd = Math.sqrt(v / (x.length || 1) + 1e-7), out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) out[i] = (x[i] - mean) / sd;
  return out;
}
self.onmessage = async function (e) {
  const m = e.data || {};
  try {
    if (m.type === "load") {
      if (m.host) { env.remoteHost = m.host; env.remotePathTemplate = m.template; }
      const t0 = performance.now(), opt = { dtype: m.dtype, device: m.device, progress_callback: function (p) { if (p && p.status === "progress" && p.file) post({ type: "progress", file: p.file, loaded: p.loaded, total: p.total }); } };
      if (m.ext) opt.use_external_data_format = m.ext;
      model = await AutoModelForCTC.from_pretrained(m.model, opt);
      const warm = new Float32Array(16000);
      for (let i = 0; i < warm.length; i++) warm[i] = Math.sin(i / 12) * 0.01;
      const w0 = performance.now();
      await model({ input_values: new Tensor("float32", warm, [1, warm.length]) });
      post({ type: "ready", ms: Math.round(performance.now() - t0), warm: Math.round(performance.now() - w0), threads: env.backends.onnx.wasm.numThreads, isolated: !!self.crossOriginIsolated });
      return;
    }
    if (m.type === "run") {
      const t0 = performance.now(), x = normalize(m.audio);
      const out = await model({ input_values: new Tensor("float32", x, [1, x.length]) });
      const lg = out.logits, data = new Float32Array(lg.data);
      post({ type: "result", id: m.id, logits: data, T: lg.dims[1], V: lg.dims[2], ms: performance.now() - t0, seconds: m.audio.length / 16000 }, [data.buffer]);
    }
  } catch (err) {
    post({ type: m.type === "run" ? "result" : "error", id: m.id, error: String(err && err.message || err) });
  }
};
