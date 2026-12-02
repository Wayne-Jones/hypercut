# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- One GPU shared by Whisper and the LLM, sequential per job (`local-inference-runtime`); diarization must not touch it.
- The CPU lane already runs motion and loudness extraction concurrently with transcription (`job-orchestration` lanes) - diarization belongs in that lane, not the GPU step.
- Content types: podcast/talking-head, gaming, general. Diarization runs for podcast only.
- Word timings are needed twice: caption slices for scoring/preview, and word-level caption highlight at render.
- The stored source keeps VFR (`media-ingest`); only render decides frame rate.

## Goals / Non-Goals

**Goals:**

- One ASR pass per unique video, ever.
- Preview and render share geometry by construction, not by convention.
- No Python, no new service; the diarization dependency is one ONNX model on CPU.
- Every degrade path (no speech, diarization failure, ambiguous speaker) is explicit and recorded.

**Non-Goals:**

- Translation or multi-language captions.
- Karaoke-style caption animation (the template's business later; the data supports it).
- Speaker identity across videos - tracks are per source, unnamed.
- Cross-gpu or batch diarization.

## Decisions

### D1. One 16 kHz mono WAV, one Whisper pass

Audio is extracted once and fed to the pinned `whisper-cli` with its built-in VAD (Silero model, fetched and checksummed with the rest of the model set) and word-level timestamps. Language is auto-detected; no `.en` model. The exact output flags are pinned during the inference spike rather than assumed from documentation.

### D2. VAD decides before ASR runs

Speech coverage comes from VAD segments before transcription starts. Below the recorded threshold (5% of duration), transcription is skipped, captions are marked not applicable, and gaming-style sources with almost no speech save the entire ASR cost. The threshold is configuration, not code.

### D3. Diarization is a CPU-lane feature

The ONNX segmentation model runs through `onnxruntime-node` with the CPU provider - the Windows CUDA gap is irrelevant at this model size. It executes inside the feature-extraction step, concurrent with Whisper on the GPU. An hour-long podcast costs a few minutes of CPU that was otherwise idle.

The model revision is pinned and checksummed like every other artifact. Its provenance is a community ONNX export of the standard segmentation model; the single-track fallback exists exactly because a community export can disappoint.

### D4. Binding is visual, cheap, and allowed to fail

Faces are detected with YuNet (already in the stack) on frames sampled at about one per second during feature extraction. A face binds to a track when its mouth-aspect-ratio variance is high while the track is active and low while it is not. Comparable variance across faces marks the span ambiguous and the geometry records split-screen for it.

This is a deliberate substitute for an embedding-plus-clustering pyannote stack: within a clip we need "who is talking now," not global identity. The zero-dependency escape hatch - motion evidence alone, no diarization model - is documented as the fallback if the ONNX path proves unreliable on real content.

### D5. Geometry is a timeline, not a rectangle

Each clip stores an ordered list of spans: time range, crop rectangle or split-screen marker, and layout mode. Computed once from source resolution and the bound tracks, it is consumed by the Player and the renderer as the same bytes. A boundary edit re-slices the timeline from stored geometry - the expensive analysis never reruns.

### D6. Safe margins are config, enforced at geometry time

Recorded margins (roughly top 12%, bottom 20% of the 9:16 frame for platform UI) are applied when the crop rectangle is computed, so a bound face near the source edge is pulled inside the safe area rather than clipped. Margins are per-profile configuration.

### D7. CFR belongs to render only

The stored source keeps VFR; the player handles it. The render step applies the fps filter with the clamp (24-60 recorded) per clip. Analyzing at source timing avoids resampling frames nobody views; clamping at render bounds output size and platform caps.

### D8. Caption data is transcript slice plus an edit overlay

Caption data is built from the words table filtered to the clip range, with reviewer edits (owned by `hype-eval-harness`) layered on top - edited text always wins. The same JSON feeds the Player's live captions and the template's burned-in render.

## Risks / Trade-offs

- **Community ONNX export quality** → pinned revision, checksum, and the single-track fallback; the spike includes a two-speaker podcast sample before the dependency is accepted.
- **Nodding listener misbound as speaker** → variance threshold plus the ambiguity rule; worst case is split-screen, which is never wrong-looking.
- **VAD threshold too aggressive on quiet gaming comms** → threshold is config; the recorded value is a starting point, and skipped ASR is visible in the job record.
- **Whisper hallucination on music/silence** → VAD segments bound what Whisper sees, which is the main mitigation.
- **120 fps sources inflate render time** → the clamp bounds it; analysis stays at source timing so detection cost is unaffected.
- **Diarization adds minutes to hour-long podcasts** → it runs concurrently with Whisper on the CPU lane; total wall time is the max of the two, not the sum.

## Migration Plan

No existing data. Extend `fetch-models` with the two models, run the spike sample, then wire transcription before detection exists - the transcript is consumable by the harness's placeholder scorer immediately. Rollback is removing the step and tables; the source rows are untouched.

## Open Questions

- Exact VAD coverage threshold and mouth-variance floor after real-content testing.
- Whether general-type videos should also diarize (interviews); recorded as podcast-only for now.
- Whether diarization should run on a downmixed or per-channel basis for stereo sources.
