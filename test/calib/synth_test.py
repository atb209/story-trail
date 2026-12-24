import json, os, numpy as np, onnxruntime as ort, librosa
H = "/home/claude/work/calib/hf/Kokoro-82M-v1.0-ONNX/"
VOC = json.load(open(H + "tokenizer.json"))["model"]["vocab"]
so = ort.SessionOptions(); so.intra_op_num_threads = 2
tts = ort.InferenceSession(H + "onnx/model_quantized.onnx", so, providers=["CPUExecutionProvider"])
voice = np.fromfile(H + "voices/af_heart.bin", dtype=np.float32).reshape(-1, 1, 256)
rng = np.random.default_rng(11)
def say(ipa, fac=1.25):
    ids = ([0] + [VOC[ch] for ch in ipa if ch in VOC] + [0])[:510]
    wav = tts.run(None, {"input_ids": np.array([ids], dtype=np.int64), "style": voice[min(max(len(ids) - 2, 0), 509)], "speed": np.array([0.95 / fac], dtype=np.float32)})[0][0]
    a = librosa.resample(wav.astype(np.float32), orig_sr=int(24000 * fac), target_sr=16000)
    pad = np.zeros(4000, dtype=np.float32)
    a = np.concatenate([pad, a, np.zeros(9600, dtype=np.float32)])
    return (a + rng.normal(0, 0.0005, len(a))).astype(np.float32)
out = "/home/claude/kidmodel-branch/test/clips"; os.makedirs(out, exist_ok=True)
words = json.load(open("words.json")); index = []
for w in words:
    for kind, ipa in [("right", w["ipa"]), ("wrong", w["wrongIpa"])]:
        a = say(ipa); name = "%s%d_%s.f32" % (w["who"], w["n"], kind); a.tofile(os.path.join(out, name))
        index.append({"who": w["who"], "n": w["n"], "word": w["word"], "kind": kind, "said": w["word"] if kind == "right" else w["wrong"], "file": name, "sec": round(len(a) / 16000, 2)})
json.dump(index, open(os.path.join(out, "index.json"), "w"))
print(len(index), "clips", round(sum(i["sec"] for i in index), 1), "s")
