"""Convert drivendata/pasketti-phonetic (WavLM Large, CTC, IPA) into builds a browser can run.

  python3 convert.py <src_dir> <out_dir> [--blank]

<src_dir> holds config.json, vocab.json and model.safetensors. With --blank the network is built
from config.json with random weights (to try the tooling without the real model).

Writes into <out_dir>/onnx/:
  model.onnx              full precision (the reference)
  model_quantized.onnx    "q8": the transformer's matrix multiplications in 8 bits; every
                          convolution (the layers that read the raw sound) kept at full precision
  model_q4.onnx           4-bit matrix weights, for the graphics chip
Each of the last two is also written split into pieces under 95 MB (<name>_data, _data_1, ...),
the layout Transformers.js loads with use_external_data_format: <number of pieces>.
"""
import sys, os, json, time, shutil
import numpy as np, torch, onnx, onnxruntime as ort
from transformers import WavLMForCTC, WavLMConfig

src, out = sys.argv[1], sys.argv[2]
blank = "--blank" in sys.argv
os.makedirs(os.path.join(out, "onnx"), exist_ok=True)
P = lambda name: os.path.join(out, "onnx", name)
torch.manual_seed(0)

t0 = time.time()
if blank:
    model = WavLMForCTC(WavLMConfig.from_pretrained(src))
else:
    model, info = WavLMForCTC.from_pretrained(src, output_loading_info=True)
    print("missing keys:", info["missing_keys"][:8], "| unexpected:", info["unexpected_keys"][:8], "| mismatched:", info["mismatched_keys"][:4])
model.eval()
print("loaded in %.0f s; parameters: %.1f M; head: %s" % (time.time() - t0, sum(p.numel() for p in model.parameters()) / 1e6, tuple(model.lm_head.weight.shape)))

def audio(seconds, seed):
    rng = np.random.default_rng(seed)
    n = int(16000 * seconds)
    t = np.arange(n) / 16000
    x = 0.4 * np.sin(2 * np.pi * 180 * t) * (np.sin(2 * np.pi * 2.5 * t) > 0) + 0.05 * rng.standard_normal(n)
    x = (x - x.mean()) / (x.std() + 1e-7)
    return x.astype(np.float32)[None, :]

# ---- 1. export ----
x = torch.from_numpy(audio(2.0, 1))
t0 = time.time()
with torch.no_grad():
    torch.onnx.export(model, (x,), P("model.onnx"), input_names=["input_values"], output_names=["logits"],
                      dynamic_axes={"input_values": {0: "batch", 1: "samples"}, "logits": {0: "batch", 1: "frames"}},
                      opset_version=17, do_constant_folding=True)
print("exported in %.0f s: %.0f MB" % (time.time() - t0, os.path.getsize(P("model.onnx")) / 1e6))

def run(path, x):
    so = ort.SessionOptions(); so.intra_op_num_threads = 2
    s = ort.InferenceSession(path, so, providers=["CPUExecutionProvider"])
    t = time.time(); y = s.run(None, {"input_values": x})[0]; return y, time.time() - t

def compare(name, path):
    rows = []
    for sec, seed in [(0.8, 2), (2.0, 1), (4.7, 3)]:
        xa = audio(sec, seed)
        with torch.no_grad(): ref = model(torch.from_numpy(xa)).logits.numpy()
        got, dt = run(path, xa)
        same = float((ref.argmax(-1) == got.argmax(-1)).mean())
        rows.append("%.1fs: frames %d, max diff %.4f, same top sound %.1f%%, %.2fx" % (sec, got.shape[1], float(np.abs(ref - got).max()), 100 * same, dt / sec))
    print(name, "|", " | ".join(rows))

compare("full precision", P("model.onnx"))

# ---- 2. q8: matrix multiplications only ----
from onnxruntime.quantization import quantize_dynamic, QuantType
t0 = time.time()
quantize_dynamic(P("model.onnx"), P("model_quantized.onnx"), op_types_to_quantize=["MatMul"], weight_type=QuantType.QUInt8, per_channel=False, extra_options={"MatMulConstBOnly": True})
print("q8 in %.0f s: %.0f MB" % (time.time() - t0, os.path.getsize(P("model_quantized.onnx")) / 1e6))
compare("q8 (convolutions full)", P("model_quantized.onnx"))

# ---- 3. q4: 4-bit matrix weights ----
try:
    from onnxruntime.quantization.matmul_nbits_quantizer import MatMulNBitsQuantizer
    t0 = time.time()
    q = MatMulNBitsQuantizer(onnx.load(P("model.onnx")), block_size=32, is_symmetric=True, accuracy_level=4)
    q.process()
    onnx.save(q.model.model, P("model_q4.onnx"))
    print("q4 in %.0f s: %.0f MB" % (time.time() - t0, os.path.getsize(P("model_q4.onnx")) / 1e6))
    compare("q4", P("model_q4.onnx"))
except Exception as e:
    print("q4 failed:", repr(e)[:300])

# ---- 4. split into pieces under 95 MB ----
def split(name, limit=95_000_000):
    from onnx.external_data_helper import set_external_data
    m = onnx.load(P(name))
    d = os.path.join(out, "split"); os.makedirs(os.path.join(d, "onnx"), exist_ok=True)
    files, sizes = [], []
    def loc(i): return name + "_data" + ("" if i == 0 else "_%d" % i)
    handles = {}
    for t in m.graph.initializer:
        raw = t.raw_data if t.HasField("raw_data") else None
        if raw is None or len(raw) < 4096: continue
        if not sizes or sizes[-1] + len(raw) > limit: sizes.append(0); files.append(loc(len(files)))
        f = files[-1]
        if f not in handles: handles[f] = open(os.path.join(d, "onnx", f), "wb")
        set_external_data(t, location=f, offset=sizes[-1], length=len(raw))
        handles[f].write(raw); sizes[-1] += len(raw)
        t.ClearField("raw_data"); t.data_location = onnx.TensorProto.EXTERNAL
    for h in handles.values(): h.close()
    onnx.save(m, os.path.join(d, "onnx", name))
    print(name, "split:", os.path.getsize(os.path.join(d, "onnx", name)) // 1000, "KB graph +", len(files), "pieces of", [round(s / 1e6) for s in sizes], "MB")
    compare(name + " (split)", os.path.join(d, "onnx", name))
    return len(files)

pieces = {}
for name in ["model_quantized.onnx", "model_q4.onnx"]:
    if os.path.exists(P(name)): pieces[name] = split(name)
json.dump(pieces, open(os.path.join(out, "pieces.json"), "w"))
print("done", pieces)
