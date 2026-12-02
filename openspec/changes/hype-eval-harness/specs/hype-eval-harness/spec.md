# Spec Delta

## Purpose

Measures whether the moments the system surfaces, and the captions attached to them, are actually wanted - and whether a change to detection improved or regressed that measure.

## ADDED Requirements

### Requirement: Independent content and caption decisions

The system SHALL record the decision to keep or reject a moment separately from the decision that its captions are correct.

#### Scenario: Clip kept with corrected captions

- **WHEN** a reviewer keeps a clip and then corrects its captions
- **THEN** the content decision remains "keep" and the caption state becomes "edited"

#### Scenario: Caption fault does not reject content

- **WHEN** a reviewer corrects captions without rejecting
- **THEN** no rejection is recorded and the content decision is unchanged

### Requirement: Rejection reason required

The system SHALL require a reason from a fixed set whenever a moment is rejected.

#### Scenario: Reject without reason

- **WHEN** a reviewer rejects a moment without selecting a reason
- **THEN** the decision is not stored and the reviewer is prompted for a reason

#### Scenario: Reject with reason

- **WHEN** a reviewer rejects a moment with reason "not interesting"
- **THEN** the decision is stored with that reason

### Requirement: Decisions are append-only events

The system SHALL append decisions rather than overwrite them, and SHALL store the model score that was visible at decision time.

#### Scenario: Reviewer changes their mind

- **WHEN** a reviewer who rejected a clip later keeps it
- **THEN** both events are retained in order, and the latest event determines current state

#### Scenario: Later score change

- **WHEN** scoring weights change after a decision was made
- **THEN** the stored score snapshot is unchanged

### Requirement: Caption edits are recorded with their text

The system SHALL store each caption correction with the original text, the corrected text, and the affected time range.

#### Scenario: Word corrected

- **WHEN** a reviewer corrects a misheard word
- **THEN** the original and corrected text are both stored with the word's time range

#### Scenario: Boundary moved

- **WHEN** a reviewer moves the clip boundary by dragging a word
- **THEN** the new boundary is stored and the clip is marked for re-render

### Requirement: Probe clips estimate recall

The system SHALL inject at least one randomly positioned probe clip per video, mark it as a probe, and exclude probe decisions from the ranking dataset.

#### Scenario: Probe rejected

- **WHEN** a reviewer rejects a probe clip
- **THEN** the rejection is counted toward probe miss rate and is not used as a ranking label

#### Scenario: Probe kept

- **WHEN** a reviewer keeps a probe clip
- **THEN** it is counted as a probe hit and is not used to train ranking

### Requirement: Detection and caption metrics are reported separately

The system SHALL expose detection metrics and caption metrics as distinct values and SHALL NOT combine them into a single quality score.

#### Scenario: Metrics read

- **WHEN** metrics are requested
- **THEN** the response contains keep rate, calibration buckets, probe miss rate, and caption edits per 100 words as separate fields

#### Scenario: Content type breakdown

- **WHEN** metrics are requested after decisions exist for more than one content type
- **THEN** each metric is reported per content type

### Requirement: Calibration is observable

The system SHALL bucket decisions by the model score recorded at decision time and report the observed keep rate for each bucket.

#### Scenario: Calibration read

- **WHEN** calibration is requested and decisions span multiple score buckets
- **THEN** each bucket reports its decision count and observed keep rate

### Requirement: Scoring changes are evaluated before adoption

The system SHALL produce a before-and-after report comparing keep rate and probe miss rate across a scoring change.

#### Scenario: Report generated

- **WHEN** a scoring change is evaluated against the stored decision corpus
- **THEN** the report shows the previous and new values for keep rate and probe miss rate
