"""Say each calibration word (right, and as its near neighbours) in Pip's voice model, then let both
listening models hear every clip. Writes logits for the judging script. Nothing here is a real child."""
import json, os, sys, time
import numpy as np, onnxruntime as ort, librosa

cases = json.load(open("cases.json"))
ipas = []
for c in cases:
    for s in [c["ipa"]] + [w["ipa"] for w in c["wrong"]]:
        if s not in ipas: ipas.append(s)
VOC = json.load(open("hf/Kokoro-82M-v1.0-ONNX/tokenizer.json"))["model"]["vocab"]
so = ort.SessionOptions(); so.intra_op_num_threads = 2
tts = ort.InferenceSession("hf/Kokoro-82M-v1.0-ONNX/onnx/model_quantized.onnx", so, providers=["CPUExecutionProvider"])
voices = {v: np.fromfile("hf/Kokoro-82M-v1.0-ONNX/voices/%s.bin" % v, dtype=np.float32).reshape(-1, 1, 256) for v in ["af_heart", "am_michael"]}
# variants: (name, voice, speed given to the voice model, factor the recording is then sped up by)
# "small" = Heart slowed, then played 1.25x faster: pitch and resonances both rise, as with a smaller speaker.
VARIANTS = [("heart", "af_heart", 0.95, 1.0), ("michael", "am_michael", 0.95, 1.0), ("small", "af_heart", 0.95 / 1.25, 1.25)]
rng = np.random.default_rng(7)
def say(ipa, voice, speed, fac):
    ids = ([0] + [VOC[ch] for ch in ipa if ch in VOC] + [0])[:510]
    n = min(max(len(ids) - 2, 0), 509)
    wav = tts.run(None, {"input_ids": np.array([ids], dtype=np.int64), "style": voices[voice][n], "speed": np.array([speed], dtype=np.float32)})[0][0]
    a = librosa.resample(wav.astype(np.float32), orig_sr=int(24000 * fac), target_sr=16000)
    pad = np.zeros(4000, dtype=np.float32)
    a = np.concatenate([pad, a, pad])
    return (a + rng.normal(0, 0.0005, len(a))).astype(np.float32)
def norm(x): return ((x - x.mean()) / (x.std() + 1e-7)).astype(np.float32)[None, :]

clips, t0 = [], time.time()
for vi, (name, voice, speed, fac) in enumerate(VARIANTS):
    for i, ipa in enumerate(ipas):
        clips.append((name, ipa, say(ipa, voice, speed, fac)))
        if i % 100 == 0: print("voice", name, i, "of", len(ipas), "%.0fs" % (time.time() - t0), flush=True)
print("spoken:", len(clips), "clips, %.0f s of sound, in %.0f s" % (sum(len(c[2]) for c in clips) / 16000, time.time() - t0), flush=True)
del tts

MODELS = [("old", "hf/speako-phoneme-recognizer/onnx/model_quantized.onnx"), ("kid", "/home/claude/work/kidmodel/out/onnx/model_quantized.onnx")]
for label, path in MODELS:
    s = ort.InferenceSession(path, so, providers=["CPUExecutionProvider"])
    index, off, t0 = [], 0, time.time()
    with open("logits_%s.f32" % label, "wb") as f:
        for i, (name, ipa, a) in enumerate(clips):
            lg = s.run(None, {"input_values": norm(a)})[0][0].astype(np.float32)
            f.write(lg.tobytes()); index.append({"v": name, "ipa": ipa, "T": int(lg.shape[0]), "V": int(lg.shape[1]), "at": off}); off += lg.size
            if i % 200 == 0: print(label, i, "of", len(clips), "%.0fs" % (time.time() - t0), flush=True)
    json.dump(index, open("logits_%s.json" % label, "w"), ensure_ascii=False)
    print(label, "done in %.0f s" % (time.time() - t0), flush=True)
    del s
print("ALL DONE", flush=True)
