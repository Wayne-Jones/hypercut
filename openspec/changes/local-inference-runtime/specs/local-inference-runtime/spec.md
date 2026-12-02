# Spec Delta

## Purpose

Owns the local model runtime on the target Windows machine: what loads, how much VRAM it may consume, how failures surface, and what its measured cost is.

## ADDED Requirements

### Requirement: Pinned model artifacts

The system SHALL pin every model, projector, and runtime binary to a specific revision and verify its checksum before use.

#### Scenario: Checksum mismatch

- **WHEN** a pinned model file fails checksum verification
- **THEN** startup fails naming the file, and the model is not loaded

#### Scenario: Unpinned reference

- **WHEN** a model path resolves to a floating reference such as `latest`
- **THEN** startup fails naming the unpinned reference

### Requirement: Startup validation

The system SHALL verify device availability, model files, projector presence, and disk space at startup, and SHALL refuse to start when any check fails, naming the failed check.

#### Scenario: Missing model file

- **WHEN** the server starts and a required model file is absent
- **THEN** startup fails with an error naming the missing file and no server socket is opened

#### Scenario: No usable CUDA device

- **WHEN** the server starts without a usable CUDA device and text-only CPU mode is not configured
- **THEN** startup fails with an error naming the device check

### Requirement: Model residency

The system SHALL load each model at most once per process and SHALL reuse the loaded model for every candidate and clip in every job.

#### Scenario: Many candidates in one job

- **WHEN** a job scores ten candidates
- **THEN** each model is loaded once and load time is not incurred per candidate

### Requirement: VRAM budget enforcement

The system SHALL load all configured models at startup and SHALL fail fast when combined allocation exceeds the configured VRAM ceiling, rather than failing during a job.

#### Scenario: Ceiling exceeded

- **WHEN** combined allocation exceeds the configured ceiling
- **THEN** startup fails reporting the measured allocation and the ceiling

#### Scenario: Within ceiling

- **WHEN** combined allocation is below the ceiling
- **THEN** startup succeeds and the measured allocation is exposed through the health endpoint

### Requirement: Sequential model execution

The system SHALL NOT execute transcription and scoring concurrently within a job.

#### Scenario: Job needs both

- **WHEN** a job requires transcription and scoring
- **THEN** transcription completes before scoring begins

### Requirement: Schema-constrained scoring output

The system SHALL constrain scoring responses to the declared JSON schema and SHALL retry at most once before returning a deterministic fallback.

#### Scenario: First response violates schema

- **WHEN** the model returns output that violates the schema
- **THEN** the system retries once with the same schema

#### Scenario: Retry also violates schema

- **WHEN** the retry violates the schema
- **THEN** the candidate receives the deterministic fallback score and the failure is recorded

### Requirement: Image input requires a projector

The system SHALL reject requests containing image input when no projector is configured, and SHALL NOT silently drop the images.

#### Scenario: Images without projector

- **WHEN** a scoring request includes image content and no projector is configured
- **THEN** the request fails with a named error identifying the missing projector

### Requirement: Runtime cost is measured

The system SHALL record tokens per second, prefill duration, time to first token, and peak VRAM for a fixed prompt and fixed image set, and SHALL persist the result as a run artifact.

#### Scenario: Spike completes

- **WHEN** the measurement spike completes
- **THEN** a result artifact records all four metrics alongside the model identifiers and binary release tags used
