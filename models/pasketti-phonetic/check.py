"""Does the converted model say what the original says, and what its outside testers published?
Runs the original (PyTorch) and each browser build on the outside test's public clips:
16 synthetic-voice sentences and 5 recordings of one five-year-old (github.com/vooks/pasketti-spike),
whose published transcripts are the answer key."""
import sys, os, json, time, glob
import numpy as np, torch, librosa, onnxruntime as ort
from transformers import WavLMForCTC

SPIKE = "/home/claude/work/pasketti/spike"
vocab = json.load(open("src/vocab.json")); inv = {v: k for k, v in vocab.items()}
def decode(ids):
    out, prev = [], -1
    for i in ids:
        if i != prev and i != 0: out.append(" " if inv[i] == "|" else inv[i])
        prev = i
    return "".join(out).strip()
def norm(x): return ((x - x.mean()) / (x.std() + 1e-7)).astype(np.float32)[None, :]
def edit(a, b):
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[len(b)]

clips = []
for folder, key in [("samples/tts", "results/tts/transcripts.json"), ("clips", "results/clips/transcripts.json")]:
    pub = json.load(open(os.path.join(SPIKE, key)))
    for name in sorted(pub):
        wav, _ = librosa.load(os.path.join(SPIKE, folder, name), sr=16000, mono=True)
        clips.append((folder.split("/")[-1] + "/" + name, wav, pub[name]))
print(len(clips), "clips,", round(sum(len(c[1]) for c in clips) / 16000, 1), "seconds")

model = WavLMForCTC.from_pretrained("src").eval()
ref = {}
t0 = time.time()
for name, wav, pub in clips:
    with torch.no_grad(): lg = model(torch.from_numpy(norm(wav))).logits[0].numpy()
    ref[name] = (decode(lg.argmax(-1)), lg)
print("original: %.0f s" % (time.time() - t0))
same = sum(ref[n][0] == pub for n, _, pub in clips)
print("original vs published transcripts: %d of %d identical" % (same, len(clips)))
for n, _, pub in clips:
    if ref[n][0] != pub: print("   differs:", n, "| published:", pub, "| here:", ref[n][0])

def build(label, path):
    so = ort.SessionOptions(); so.intra_op_num_threads = 2
    s = ort.InferenceSession(path, so, providers=["CPUExecutionProvider"])
    ident = chars = errs = frames = agree = 0; secs = took = 0.0; worst = []
    for name, wav, pub in clips:
        t = time.time(); lg = s.run(None, {"input_values": norm(wav)})[0][0]; took += time.time() - t; secs += len(wav) / 16000
        got = decode(lg.argmax(-1)); r = ref[name][0]
        ident += got == r; e = edit(got, r); errs += e; chars += len(r)
        frames += lg.shape[0]; agree += int((lg.argmax(-1) == ref[name][1].argmax(-1)).sum())
        if e: worst.append((e, name, r, got))
    print("%s: same transcript as the original on %d of %d clips; %d of %d sounds differ (%.1f%%); same top sound in %.1f%% of frames; %.2fx" % (label, ident, len(clips), errs, chars, 100 * errs / chars, 100 * agree / frames, took / secs))
    for e, name, r, got in sorted(worst, reverse=True)[:6]: print("   %s | original: %s | this build: %s" % (name, r, got))

for label, path in [("full precision", "out/onnx/model.onnx"), ("q8 (convolutions full)", "out/onnx/model_quantized.onnx"), ("q8 split", "out/split/onnx/model_quantized.onnx"), ("q4", "out/onnx/model_q4.onnx"), ("q4 split", "out/split/onnx/model_q4.onnx")]:
    if os.path.exists(path): build(label, path)
    else: print(label, ": not built")
