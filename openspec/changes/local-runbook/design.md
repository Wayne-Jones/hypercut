# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- One Windows machine, one user, no services, no autostart, no cloud.
- `local-inference-runtime` already owns device, model, and VRAM checks at startup; this capability owns everything else and composes with those checks rather than duplicating them.
- The recorded FFmpeg decision: system install, any version at or above the 7.1 gate, resolved version recorded.
- The pinned artifact set now includes the LLM, projector, Whisper model, VAD model, and diarization model.

## Goals / Non-Goals

**Goals:**

- Boot fails fast, loudly, and with a remedy, on every environmental defect.
- One check implementation serving two entry points (doctor and server boot).
- Versions recorded at boot become the first diagnostic for "it worked yesterday."

**Non-Goals:**

- Installing or managing FFmpeg, drivers, or runtimes (the runbook documents; the operator installs).
- Log rotation, shipping, or retention.
- Auto-updates of binaries or models.
- Windows service registration, scheduled tasks, or autostart.
- Non-Windows hosts.

## Decisions

### D1. One check table, two entry points

Every preflight check is a row in one table: name, check, failure message with remedy. The server boot runs it; the doctor command runs the same rows and prints resolved values. No second implementation to drift.

### D2. The FFmpeg gate is a floor with version recording

The check resolves FFmpeg and ffprobe from PATH, requires the configured minimum (recorded: 7.1), and stores the full resolved version string. Any newer version passes. Rationale: the risk on Windows is a stale binary deposited by another installer, not a too-new one; recording the exact version makes "which encoder built this clip" answerable from the job record.

### D3. The driver gate names the CUDA expectation

The check requires an NVIDIA driver whose reported CUDA support covers the pinned binary builds (recorded: CUDA 12.4 builds). Failure names the found driver state and the expectation. The CPU-fallback development path documented in `local-inference-runtime` remains the remedy for machines without a usable GPU.

### D4. The data directory defaults to the user profile

Recorded default: `%LOCALAPPDATA%\Hypercut`, overridable by environment variable. Layout: `sources/`, `jobs/`, `clips/`, `models/`, `bin/`, `logs/`. First run creates and reports it; boot refuses an unwritable location rather than degrading.

### D5. Logs are structured JSON to console and file

pino writes to both transports with a configurable level. No rotation in MVP - the file grows slowly at single-user volume, and the runbook documents manual cleanup. The absence of rotation is a recorded decision, not an omission.

### D6. Provisioning extends the existing fetch script

The single provisioning command extends `fetch-models` with the VAD and diarization models and the toolchain verification (runtime major, package manager version). Binaries and models are checksum-verified; a mismatch names the file and refetches or fails - never loads.

## Risks / Trade-offs

- **Multiple FFmpeg installations shadowing each other** → the gate resolves and records the one actually used; the failure message shows both found and required versions.
- **winget absent** → the runbook documents the winget command and a direct-download alternative.
- **Driver update breaks a pinned CUDA build** → the recorded versions make the breakage diagnosable in one look; the runtime's fail-fast turns it into a named error, not a hang.
- **Antivirus interference with fetched binaries** → the runbook documents a folder exclusion.
- **Manual start forgotten after reboot** → acceptable for MVP; autostart is a recorded non-goal.

## Migration Plan

No existing state. Add the check table and doctor command, and extend provisioning. Rollback is deleting the checks; they are additive.

## Open Questions

- Exact driver minimum for the pinned CUDA builds, confirmed during the inference spike.
- Whether the doctor command should also dry-run the VRAM ceiling check (currently runtime-owned at model load).
- Log level default (recorded: info) and whether debug persists per-run.
