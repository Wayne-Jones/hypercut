# Spec Delta

## Purpose

Owns the per-video perceptual groundwork: a word-timestamped transcript, speaker activity tracks, and per-clip reframe geometry - produced once, before any candidate exists, and shared by preview and render.

## ADDED Requirements

### Requirement: Transcription precedes scoring

The system SHALL produce a word-timestamped transcript for the whole video before any candidate is scored.

#### Scenario: Order assertion

- **WHEN** an analysis job runs on a video with speech
- **THEN** the transcript is complete before the first candidate is scored

### Requirement: Word-level timestamps

The system SHALL store every transcribed word with start and end times in milliseconds, and SHALL cut caption slices on word boundaries.

#### Scenario: Caption slice

- **WHEN** a caption slice is built for a candidate window
- **THEN** it begins and ends at word boundaries, never mid-word

### Requirement: Adaptive transcription

The system SHALL measure speech coverage before transcribing and SHALL skip transcription when coverage is below the configured threshold, recording the decision.

#### Scenario: Sparse-speech video

- **WHEN** speech coverage is below the threshold
- **THEN** no transcription runs, captions are marked not applicable, and clips remain renderable

#### Scenario: Speech-rich video

- **WHEN** speech coverage is above the threshold
- **THEN** a full transcript is produced

### Requirement: Transcripts are cached by content hash

The system SHALL key transcripts on the source's content hash and SHALL reuse a cached transcript instead of transcribing again.

#### Scenario: Re-analysis of the same upload

- **WHEN** analysis runs again on a source whose hash matches an existing transcript
- **THEN** no transcription runs and the cached transcript is used

### Requirement: Speaker activity tracks for podcast content

The system SHALL produce speaker activity tracks for podcast content, and SHALL degrade to a single-track fallback when diarization fails, without failing the job.

#### Scenario: Two-speaker podcast

- **WHEN** diarization runs on a two-speaker podcast
- **THEN** at least two tracks exist with distinct active spans

#### Scenario: Diarization failure

- **WHEN** the diarization model fails on an otherwise valid source
- **THEN** the job continues with a single-track fallback and the degradation is recorded

### Requirement: Voices are bound to faces

The system SHALL bind speaker tracks to detected faces using visual speech evidence, and SHALL fall back to a split-screen layout for spans where binding is ambiguous.

#### Scenario: Clear active speaker

- **WHEN** one face moves in sync with the active track
- **THEN** the crop follows that face for the span

#### Scenario: Ambiguous span

- **WHEN** two faces show comparable speech evidence during an active track
- **THEN** the geometry marks that span as split-screen instead of guessing

### Requirement: Geometry is computed once and shared

The system SHALL compute each clip's crop timeline once during analysis and SHALL use the same stored geometry for preview and final render.

#### Scenario: Preview matches render

- **WHEN** a clip is previewed and then rendered
- **THEN** both use the stored crop timeline without recomputation

#### Scenario: Boundary edit

- **WHEN** a reviewer moves a clip boundary
- **THEN** the crop timeline is re-sliced from stored geometry, not recomputed from video

### Requirement: Output respects safe areas

The system SHALL compose 9:16 output within the configured platform-safe margins.

#### Scenario: Face near frame edge

- **WHEN** a bound face sits near the source frame's edge
- **THEN** the crop places the face within the safe area rather than clipping it

### Requirement: Frame rate is constant only at render

The system SHALL preserve the source's frame rate at ingest and analysis, and SHALL render clips at a constant frame rate clamped to the configured range.

#### Scenario: In-range source

- **WHEN** a 59.94 fps source clip is rendered
- **THEN** the output is 59.94 fps constant

#### Scenario: High frame rate source

- **WHEN** a 120 fps source clip is rendered
- **THEN** the output is clamped to the configured maximum

### Requirement: Captions come from the transcript with edits applied

The system SHALL derive caption text from the transcript slice, SHALL apply reviewer edits in preference to raw transcript text, and SHALL burn captions into rendered output in the source language.

#### Scenario: Edited caption renders

- **WHEN** a reviewer corrected a word and the clip is rendered
- **THEN** the burned caption shows the corrected text

#### Scenario: Unedited caption

- **WHEN** no edits exist for a clip
- **THEN** the burned caption matches the transcript slice verbatim
