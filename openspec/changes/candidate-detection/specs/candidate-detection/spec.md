# Spec Delta

## Purpose

Owns the turn from transcript and features into a bounded, deduplicated, ranked candidate set - the deterministic half of the scoring funnel.

## ADDED Requirements

### Requirement: Content type is explicit

The system SHALL require a content type at upload from the known profile set, SHALL reject unknown types, and SHALL NOT auto-classify content.

#### Scenario: Type provided

- **WHEN** an upload declares the podcast profile
- **THEN** the profile's window strategy, features, and budgets apply to all its analysis

#### Scenario: Unknown type

- **WHEN** a submission declares an unknown type
- **THEN** it is rejected naming the known set

### Requirement: Window strategy follows the profile

The system SHALL generate candidate windows according to the declared profile's strategy.

#### Scenario: Stride windows

- **WHEN** a podcast is analyzed
- **THEN** windows are generated at the profile's stride across the full duration

#### Scenario: Event-anchored windows

- **WHEN** a gaming video is analyzed
- **THEN** windows are anchored on detected motion or audio events with profile padding, not on a fixed grid

### Requirement: Output is bounded

The system SHALL cap published candidates by a duration-derived formula with a configured floor and ceiling.

#### Scenario: Long video

- **WHEN** a 60-minute video is analyzed
- **THEN** no more than the ceiling number of previews are published

#### Scenario: Short video

- **WHEN** a short video is analyzed
- **THEN** at least the floor number of candidates are considered for publication when any exist

### Requirement: Ranking precedes any model call

The system SHALL score every window with deterministic features, order windows by that score, and emit only the top-ranked shortlist for model scoring.

#### Scenario: Shortlist emitted

- **WHEN** 180 windows are generated
- **THEN** only the configured shortlist size proceeds to scoring, all carrying stored features

### Requirement: Overlapping windows are merged before publication

The system SHALL merge overlapping windows that share a dominant feature into a single candidate before publication.

#### Scenario: One moment, three windows

- **WHEN** a single event spans three overlapping windows
- **THEN** one candidate is published covering the union range

### Requirement: Features are snapshotted

The system SHALL persist each candidate's feature vector and the extractor version that produced it.

#### Scenario: Replay later

- **WHEN** scoring weights change after analysis
- **THEN** candidates can be re-scored from stored features without touching video or models

### Requirement: Publication is threshold-gated with a legitimate zero

The system SHALL publish only windows scoring above the configured threshold, and SHALL complete with zero candidates when nothing qualifies.

#### Scenario: Nothing qualifies

- **WHEN** every window scores below the threshold
- **THEN** the job completes with zero candidates rather than forced filler

### Requirement: Candidates keep their distance from probes

The system SHALL NOT place a candidate adjacent to a probe window defined by `hype-eval-harness`.

#### Scenario: Probe placed first

- **WHEN** a probe window exists on a video
- **THEN** no candidate overlaps or abuts it

### Requirement: Weights are configuration

The system SHALL drive profile weights, thresholds, strides, and budgets from versioned configuration, and SHALL record the configuration version with every score.

#### Scenario: Weights change

- **WHEN** a profile's weights are edited
- **THEN** no code changes and newly scored candidates record the new configuration version
