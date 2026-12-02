# Proposal

## Why

Per-candidate transcription cuts sentences at window edges, repeats decode work on overlapping windows, and leaves captions unavailable at review time; a 9:16 output with no reframe analysis is a blind center crop. This change makes one whole-video pass produce the word-timestamped transcript, the speaker timeline, and the crop geometry that preview and render both consume.

## What Changes

- Transcribe the **whole video once, before detection**, with word-level timestamps; adaptive skip when voice activity finds almost no speech.
- Use **whisper.cpp's built-in VAD** (Silero, ships with the pinned binary) - no extra dependency, and it suppresses hallucination on silence.
- Add **speaker diarization** for podcast content via a pinned ONNX segmentation model on **CPU** (no Python, no GPU impact), riding the CPU lane while Whisper uses the GPU.
- Produce a **speaker-following crop timeline** for podcasts: diarized voice tracks bound to tracked faces; split-screen where the active speaker is ambiguous.
- Compute **reframe geometry once** per clip and store it as a timeline, consumed identically by the in-browser preview and the final render.
- Apply **constant frame rate only at render**, clamped to 24-60 fps; the stored source keeps its variable frame rate.
- Derive **caption data** from the transcript slice with reviewer edits winning, burned in at render.

Out of scope: the caption visual template (owned by the render composition), scoring, and the review decision contract (`hype-eval-harness`).

## Capabilities

### New Capabilities

- `transcription-reframe`: owns the per-video perceptual groundwork - transcript, speaker tracks, and crop geometry - that detection, scoring, preview, and render all consume.

### Modified Capabilities

None. No existing spec covers transcription or reframing.

## Impact

- Extends the pinned model set: Silero VAD and the ONNX diarization segmentation model join `fetch-models` checksums.
- New dependency: `onnxruntime-node`, CPU execution provider only - the first dependency added back since the minimal-dependency audit.
- New tables: transcript words, speaker tracks, crop timelines.
- Feeds `candidate-detection` (transcript-aware features), `clip-scoring` (transcript slices), the review Player (caption and geometry data), and render (geometry, CFR, captions).
