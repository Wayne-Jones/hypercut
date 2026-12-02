# Tasks

## 1. Audio groundwork

- [ ] 1.1 Extract 16 kHz mono WAV once per source and reuse it for VAD, Whisper, and diarization; verify a single extraction per job in the step log
- [ ] 1.2 Run built-in VAD first, compute speech coverage, and skip transcription below the configured threshold; verify a sparse-speech source completes with captions marked not applicable and clips renderable

## 2. Transcription

- [ ] 2.1 Transcribe with the pinned binary, built-in VAD enabled, and word-level timestamps; verify every word carries start and end milliseconds on a real podcast
- [ ] 2.2 Cache the transcript keyed by source hash and reuse it on re-analysis; verify the second run performs no transcription work
- [ ] 2.3 Store the transcript in a words table with millisecond times; verify caption slices cut on word boundaries for a candidate window

## 3. Diarization

- [ ] 3.1 Add the ONNX segmentation model and VAD model to the pinned fetch set with checksums; verify both verify and load on CPU
- [ ] 3.2 Run diarization inside the CPU feature-extraction step concurrently with Whisper on the GPU; verify wall time is the max of the two stages, not the sum
- [ ] 3.3 Degrade to a single-track fallback when the model fails, recording the degradation; verify a forced model failure does not fail the job
- [ ] 3.4 Confirm at least two distinct speaker tracks on a two-speaker podcast sample during the spike

## 4. Binding and geometry

- [ ] 4.1 Sample frames at about 1 fps and detect faces with YuNet during feature extraction; verify detections persist per source
- [ ] 4.2 Bind faces to tracks using mouth-aspect-ratio variance and mark ambiguous spans as split-screen; verify a two-cam sample binds correctly and a crosstalk span records split-screen
- [ ] 4.3 Emit the crop timeline per clip (spans, rectangles, layout mode) applying the safe-area margins; verify a face near the source edge lands inside the safe area
- [ ] 4.4 Consume the same stored geometry in the review Player and a test render; verify both produce identical framing for one clip
- [ ] 4.5 Re-slice the geometry on a boundary edit without recomputation; verify the timeline is re-sliced and no video analysis reruns

## 5. Frame rate and captions

- [ ] 5.1 Render a clip from a VFR source at constant frame rate clamped to the configured range; verify in-range fps is preserved and 120 fps clamps to the maximum
- [ ] 5.2 Build caption data as transcript slice plus edit overlay with edits winning; verify a corrected word appears in the burned caption and an unedited clip matches the transcript verbatim

## 6. Integration checks

- [ ] 6.1 Run a full analysis on a 60-minute podcast; verify transcript-before-scoring order, diarization on the CPU lane, and geometry stored before preview
- [ ] 6.2 Run the same on a sparse-speech gaming clip; verify ASR was skipped and the job still produces renderable candidates

## Workflow follow-up

- Archive the change once the spike validates the diarization ONNX export on real two-speaker content and the geometry round-trips through preview and render.
