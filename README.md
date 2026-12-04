# Hypercut

Local-first automatic clipping: upload a long video, get short vertical clips with captions - computed entirely on one Windows machine with one 8 GB GPU. No cloud, no accounts, no data leaving the machine.

<!-- dummy patch update -->

## Status

**Specification phase.** No application code exists yet. The repository currently holds the OpenSpec change set under [`openspec/`](./openspec) - eight changes that define the whole system as requirements, scenarios, and design decisions. When implementation starts, it follows those specs; this README is the map, not the contract.

## How it works

```
upload → probe & remux → transcribe → extract features → detect → score
   → review in-browser → approve → render → export
```

1. **Ingest** - admission limits, content hash, ffprobe record, lossless remux with a seekable index. Variable frame rate is preserved here.
2. **Transcribe** - whole video once, word-level timestamps, gated by voice activity (skipped when speech coverage is negligible). Cached by content hash.
3. **Extract** - CPU features: motion, loudness, scene cuts, and speaker diarization for podcasts - concurrent with transcription, which uses the GPU.
4. **Detect** - content-profile windows, deterministic ranking, overlap merging, a bounded preview set (roughly 8-12 for an hour of video).
5. **Score** - LLM text pass on the shortlist, vision pass on the top subset, blended into one 0-100 score with a rationale and optional hook text.
6. **Review** - watch candidates in the browser with live captions drawn from the transcript; make two independent decisions: keep/reject (with a reason) and captions ok/edit. Randomly placed probe clips measure what the detector missed.
7. **Render** - kept clips only. The crop timeline computed during analysis drives both the preview and the final render, so what was approved is what gets rendered.
8. **Export** - 9:16 vertical at the source frame rate (clamped to 24-60), captions burned in.

## Product shape

|                     | Decision                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| Content types       | Podcast/talking-head, gaming, general - selected explicitly at upload, each with its own signal profile |
| Output              | 9:16 vertical, source frame rate clamped to 24-60                                                       |
| Ingest              | Upload only; YouTube/Twitch URL ingest is a later phase                                                 |
| Review              | Human-in-the-loop previews before any render; rejections require a reason                               |
| Quality measurement | Accept/reject labels, calibration buckets, probe-based recall estimates                                 |
| Users               | One. Loopback-only. No auth surface.                                                                    |

## Hardware target

|         |                                                                                           |
| ------- | ----------------------------------------------------------------------------------------- |
| GPU     | 8 GB VRAM NVIDIA - LLM and Whisper both resident (~6.1 GB), executed sequentially per job |
| RAM     | 16 GB minimum                                                                             |
| OS      | Windows (developer machine is the deployment)                                             |
| Network | Loopback only; no network access at inference time                                        |

## Stack

| Layer              | Choice                                                                                             |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| Runtime / language | Node 26, TypeScript 7, pnpm 12                                                                     |
| API                | Hono 4.13 + Zod 4 + pino, served by `@hono/node-server`                                            |
| Frontend           | React 19, Vite 8, Tailwind 4.3, TanStack Query 5                                                   |
| LLM                | Qwen3.5-4B `Q4_K_M` + `mmproj-F16` vision projector via `llama-server` (pinned Windows CUDA build) |
| ASR                | Whisper `small` `q8_0` via `whisper-cli` (pinned Windows CUDA build), built-in VAD                 |
| Diarization        | pyannote segmentation ONNX on CPU (podcast content)                                                |
| Computer vision    | OpenCV 5 - face detection (YuNet), motion analysis                                                 |
| Video              | FFmpeg/ffprobe 7.1+ (system install), Remotion for final render and in-browser preview             |
| Storage            | SQLite (bundled with Node) - jobs, transcript, decisions, events                                   |
| Test / lint        | Vitest, Playwright, oxlint (type-aware), oxfmt                                                     |

## External artifacts (pinned)

Every binary and model is pinned by revision and verified by checksum at provisioning; nothing is fetched at inference time.

- llama.cpp and whisper.cpp - pinned release tags, Windows CUDA builds
- Qwen3.5-4B language model and vision projector - pinned repository revision
- Whisper small model, Silero VAD model, pyannote segmentation ONNX - pinned revisions
- FFmpeg/ffprobe - system install, minimum version gated at boot, resolved version recorded

## The specs

All planning lives in `openspec/changes/`. Each change contains a proposal, a behavior spec, a design, and a task list.

| Change                                                                  | Owns                                                                                                         |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [`local-inference-runtime`](./openspec/changes/local-inference-runtime) | Model provisioning, VRAM ceiling, sequential GPU execution, schema-constrained output, measured runtime cost |
| [`media-ingest`](./openspec/changes/media-ingest)                       | Admission limits, hashing, probing, seekable storage, retention, source abstraction                          |
| [`transcription-reframe`](./openspec/changes/transcription-reframe)     | Whole-video word-timestamped ASR, diarization, speaker-following crop timeline, captions                     |
| [`job-orchestration`](./openspec/changes/job-orchestration)             | Lanes and steps, crash-safe resume, streamed progress, cancellation, failure taxonomy                        |
| [`candidate-detection`](./openspec/changes/candidate-detection)         | Content profiles, window strategies, dedupe, bounded preview count, feature snapshots                        |
| [`clip-scoring`](./openspec/changes/clip-scoring)                       | Hybrid LLM funnel, constrained output schema, score blending, rationale and hook text                        |
| [`hype-eval-harness`](./openspec/changes/hype-eval-harness)             | Review decisions, reject reasons, probe clips, calibration, offline replay                                   |
| [`local-runbook`](./openspec/changes/local-runbook)                     | One-command provisioning, boot preflight with named failures, version recording, data and log contracts      |

Suggested implementation order: `local-inference-runtime` first (its measurements can invalidate downstream estimates), then `hype-eval-harness` and `job-orchestration` (the measurement loop and the execution backbone), then the pipeline capabilities in `media-ingest` → `transcription-reframe` → `candidate-detection` → `clip-scoring`.

## Principles

- **Local-first** - one machine, one user, loopback only; nothing leaves the box.
- **Specs are contracts** - behavior lives in requirements and scenarios, not in code samples; no second, untested copy of the codebase in prose.
- **Measured, not assumed** - the runtime is proven by a measurement spike before anything depends on it.
- **Minimal dependencies** - Redis, Postgres, queue libraries, and a video player library were all evaluated and dropped; SQLite and the browser's native `<video>` cover what they did.
- **WYSIWYG review** - preview and render consume the same stored geometry and caption data by construction.

## Potential future phases

- Authentication
- Multi-user support
- Cloud deployment
- Container orchestration
- Transcoding at ingest
- URL ingest (YouTube/Twitch) - the source abstraction is already in place; the legal posture differs per platform
