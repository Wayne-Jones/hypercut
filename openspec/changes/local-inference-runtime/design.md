# Design

## Context

See `proposal.md` - Why. The relevant constraints:

- Target machine is Windows, one NVIDIA GPU with 8 GB VRAM, 16 GB system RAM.
- Two models must coexist: a vision-capable 4B LLM and a small ASR model.
- The project has no application code yet; this change creates the first runtime boundary.
- No cloud, no model API keys, no network at inference time.

## Goals / Non-Goals

**Goals:**

- A runtime that actually uses the GPU on Windows, proven by measurement rather than assumption.
- A single HTTP boundary for scoring so the rest of the system never imports an inference library.
- Explicit, testable failure modes: missing model, wrong CUDA, over-budget VRAM, schema violation.
- Reproducibility: every artifact pinned and checksummed.

**Non-Goals:**

- Scoring quality, prompt wording, or candidate selection.
- Multi-GPU, multi-user, or remote inference.
- Quantization experiments beyond the chosen `Q4_K_M` and `q8_0`.
- Fine-tuning.
- macOS (Apple Silicon) support.

## Decisions

### D1. llama.cpp `llama-server` instead of ONNX Runtime / Transformers.js

ONNX Runtime publishes no CUDA execution provider for `win32`; only DirectML and CPU. A `device: 'cuda'` configuration therefore cannot work on the target machine, and `webgpu` does not exist in Node. llama.cpp publishes prebuilt Windows CUDA binaries, so the GPU path is available without a build toolchain.

Alternatives rejected:

- **Transformers.js on DirectML** — viable, but the ONNX exports of this model family are community conversions with low download counts, and the multimodal task binding is unverified.
- **node-llama-cpp** — no multimodal support. Its source tree contains no `mmproj` or image handling, so a vision requirement rules it out.
- **Ollama** — lowest effort, but adds a daemon outside the repo and a second model store; kept as a documented fallback, not the default.

### D2. HTTP boundary rather than in-process bindings

`llama-server` runs as a supervised child process exposing an OpenAI-compatible endpoint. The application composes prompts and parses JSON over `fetch`.

Consequences: no native module in the dependency tree, no ABI coupling to Node 26, and the runtime can be restarted without restarting the API. The trade-off is process supervision and an extra failure mode, handled by a health probe and restart supervisor.

### D3. Qwen3.5-4B at `Q4_K_M` with `mmproj-F16`, 8k context

Measured artifact sizes: language model 2.74 GB, projector 0.67 GB. With an 8k KV cache and CUDA context overhead the LLM occupies roughly 5.0-5.3 GB.

The 9B variant was rejected: 5.68 GB weights plus 0.92 GB projector, roughly 8.9 GB with KV and overhead, which does not fit the card without offloading layers and losing throughput.

Flags: full offload, flash attention enabled to reduce KV footprint, no `mlock` so page cache remains reclaimable, mmap left enabled.

### D4. whisper-small at `q8_0`

264 MB. Large enough to produce usable word timestamps, small enough to leave VRAM headroom. The `.en` variants are not used because content language is not fixed.

### D5. Both models resident, executed sequentially

Loading per job would cost more than the transcription itself at this model size. Both are loaded at startup and the job runner serializes them: transcription completes before scoring begins. This matches the single-GPU constraint and removes any question of VRAM contention.

Budget: roughly 6.1 GB of 8 GB, leaving headroom for driver and desktop compositor usage.

### D6. Grammar-constrained output

Scoring requests use the server's JSON-schema response format so the model cannot emit prose or markdown fences. One retry on violation, then a deterministic fallback, so a malformed response degrades one candidate rather than failing the job.

### D7. Pinning

Both binaries are pinned by release tag, both models by repository revision plus SHA-256. Floating references such as `latest` are rejected at startup, because a silent model change would invalidate every measurement in this change.

### D8. Health surface

`/health` reports `model_loaded`, `projector_loaded`, `vram_used_bytes`, `vram_ceiling_bytes`, and `cuda_available`. Readiness requires models loaded; liveness requires only the process. This exists so the failure modes above are observable rather than inferred from a 500.

## Risks / Trade-offs

- **CUDA build/driver mismatch** → check the driver version at startup and name the expected CUDA major; document a CPU fallback binary for development machines.
- **Two CUDA contexts inflate VRAM beyond the estimate** → load both at startup and fail fast; the ceiling is measured, not predicted.
- **Projector/model revision mismatch degrades silently** → pin both to the same repository revision and verify checksums.
- **`llama-server` crash during a job** → supervisor restarts it and the job fails with a retryable error rather than hanging.
- **Windows path and spawn pitfalls** → absolute paths, no shell invocation, no relative `cwd` dependence.
- **Prebuilt binary supply chain** → pin release tag and verify archive checksums before extraction.
- **4B quality is unknown** → explicitly out of scope; the eval harness decides whether it is sufficient.

## Migration Plan

No production data exists. Sequence: fetch and pin artifacts, run the measurement spike, record results, then wire the health probe and the scoring client. Rollback is deletion of the runtime directory and the fetched artifacts; nothing else depends on them yet.

## Open Questions

- Final context size (4k vs 8k) after measuring real prompt sizes; the budget allows either.
- Whether the projector is retained after the eval harness compares text-only against vision scoring.
