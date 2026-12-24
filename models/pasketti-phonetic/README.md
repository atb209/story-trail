# pasketti-phonetic, converted to run in a web browser

This folder holds a converted copy of [drivendata/pasketti-phonetic](https://huggingface.co/drivendata/pasketti-phonetic),
a speech recognition model built for children's speech by DrivenData (it writes down the sounds a child said, in IPA).
The model is theirs. Its own description is kept unchanged in `MODEL_CARD.md`, and its licence
(BigCode Open RAIL-M v1) in `LICENSE.md`. That licence, including the use restrictions in its
Attachment A, applies to these files and to any copy of them.

## What was changed

Nothing was retrained. The published weights (`model.safetensors`, sha256 `5b3eb5a1b7e03e25dc816ae891f18eeffa239d715a5868010b07973a077b5134`)
were exported to the ONNX format with PyTorch 2.6.0 and Transformers 4.57.6 (opset 17), and two smaller builds were made:

- `onnx/model_quantized.onnx`: the matrix multiplications of the transformer stored in 8 bits. Every
  convolution, including the layers that read the raw sound, is kept at full precision.
- `onnx/model_q4.onnx`: matrix weights stored in 4 bits (block size 32, symmetric), for running on a graphics chip.

Each build's weights are split into pieces under 95 MB (`<name>_data`, `<name>_data_1`, ...), the layout
Transformers.js loads with `use_external_data_format: 4`.

## How close the builds are to the original

Checked on the 21 public clips of an outside test of this model (github.com/vooks/pasketti-spike: 16 synthetic-voice
sentences and 5 recordings of one five-year-old; 329 sounds in all). The original model, run here, gives exactly the
transcripts that test published (21 of 21).

| Build | Size | Sounds that differ from the original |
|---|---|---|
| Full precision ONNX (not included: 1.26 GB) | 1263 MB | 0 of 329 |
| 8-bit (`model_quantized.onnx`) | 356 MB | 4 of 329 |
| 4-bit (`model_q4.onnx`) | 327 MB | 1 of 329 |

A converted model can differ from the original in ways a small check does not show. Results that matter should be
checked against the original.

The conversion script is `convert.py` in this folder.
