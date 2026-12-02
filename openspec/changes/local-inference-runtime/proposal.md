# Proposal

## Why

Local GPU inference has no proven path on the target machine: the ONNX Runtime Node package ships no CUDA execution provider for Windows, and no runtime has been measured against the actual 8 GB GPU with the chosen models resident. Until a runtime is proven, every time and memory estimate in the project is unverified.

This change establishes and measures the inference foundation before any pipeline code depends on it.

## What Changes

- Adopt **llama.cpp** (`llama-server`) as the LLM runtime, using prebuilt Windows CUDA binaries, running Qwen3.5-4B at `Q4_K_M` with the `mmproj-F16` vision projector.
- Adopt **whisper.cpp** (`whisper-cli`) as the ASR runtime, using prebuilt Windows CUDA binaries, running `whisper-small` at `q8_0`.
- Keep **both models resident** for the process lifetime and execute them **sequentially per job**; never reload per candidate or per clip.
- Enforce a **VRAM budget at startup**: load both models, verify total allocation is under the configured ceiling, and fail fast with a named reason if it is not.
- Require **structured output**: scoring responses conform to a JSON schema via grammar-constrained decoding, with one retry on failure and a deterministic fallback.
- Add a **measurement spike** that records tokens/second, prefill time, time-to-first-token, and peak VRAM for a fixed prompt and fixed image set, so the budget stops being an estimate.
- **Remove** `@huggingface/transformers` and ONNX Runtime from the inference path. They remain unused by the application.

Out of scope: prompt design, scoring quality, candidate detection, and caption formatting. This change only proves the runtime and records its cost.

## Capabilities

### New Capabilities

- `local-inference-runtime`: owns model provisioning, startup validation, VRAM budget enforcement, model residency, sequential execution, structured output guarantees, and the measurement spike that records runtime cost on the target hardware.

### Modified Capabilities

None. No existing spec covers inference.

## Impact

- New: `scripts/spike-llm.ts`, `scripts/fetch-models.ts`, `server/src/inference/` (client, health probe, schema bridge).
- Removed from dependencies: `@huggingface/transformers`.
- New external binaries (not npm packages): llama.cpp and whisper.cpp Windows CUDA builds, pinned by release tag.
- Configuration: model paths, VRAM ceiling, context size, projector path, and a text-only flag.
- Downstream: unblocks `hype-eval-harness` and every pipeline capability; replaces estimated end-to-end timings with measured ones.
