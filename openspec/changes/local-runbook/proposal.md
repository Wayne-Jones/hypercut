# Proposal

## Why

A local-first, single-machine application needs a machine contract: what must be installed, what is verified at boot, and what the operator does when a check fails. Cloud deployment machinery - reverse proxies, container orchestration, multi-worker scaling - does not apply here and must not present itself as current guidance.

## What Changes

- Provide **one-command provisioning** that fetches and checksums every pinned artifact - runtime binaries, LLM and projector models, VAD and diarization models - and verifies the toolchain.
- Enforce a **boot preflight with named failures**: FFmpeg/ffprobe at the configured minimum, CUDA driver support, data directory writable, port free, toolchain versions - reusing the identical checks via a standalone doctor command.
- **Record resolved versions** of every external tool at startup and expose them through health.
- Fix the **network posture**: loopback-only binding on one configurable port.
- Define the **data directory contract** (default location, override, layout) and the **log contract** (structured logs to console and file).
- Keep start/stop **manual** - no service, no autostart.

Out of scope: model supervision and VRAM enforcement (`local-inference-runtime`), which owns the inference-specific checks this preflight composes with.

## Capabilities

### New Capabilities

- `local-runbook`: owns machine provisioning, boot preflight, version recording, network posture, and the data and log contracts.

### Modified Capabilities

None. No existing spec covers environment or provisioning.

## Impact

- Extends `fetch-models` provisioning to the VAD and diarization models.
- Health gains resolved tool versions alongside the runtime's model fields.
- The recorded FFmpeg gate (7.1 minimum, any newer accepted) becomes a boot check.
