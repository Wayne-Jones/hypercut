# Spec Delta

## Purpose

Owns LLM evaluation of shortlisted candidates: the two-pass funnel, the output contract, the blend into one comparable score, and the observability of scoring cost.

## ADDED Requirements

### Requirement: Scoring runs as a two-pass funnel

The system SHALL score the deterministic shortlist with text first and SHALL run the vision pass only on the top-ranked subset of that result.

#### Scenario: Funnel order

- **WHEN** a job scores 30 shortlisted candidates
- **THEN** text scoring covers all 30 before vision runs on the configured top subset

### Requirement: Model output is schema-constrained

The system SHALL constrain every scoring response to the declared JSON schema, SHALL retry at most once on violation, and SHALL fall back to the deterministic score flagged as fallback when the retry also violates.

#### Scenario: First response valid

- **WHEN** the model returns schema-valid output
- **THEN** the candidate's LLM scores and rationale are recorded

#### Scenario: Both responses invalid

- **WHEN** the retry also violates the schema
- **THEN** the candidate carries its deterministic score flagged as fallback, and the failure is recorded

### Requirement: One score scale everywhere

The system SHALL express every score and rubric dimension on a single 0-100 scale in storage, events, and the API.

#### Scenario: Scale check

- **WHEN** any scored value is read through the API
- **THEN** it is an integer or bounded decimal on the 0-100 scale, never a 0-1 or 0-10 value

### Requirement: The rubric follows the content profile

The system SHALL evaluate candidates against the rubric of the declared content profile.

#### Scenario: Profile rubric applied

- **WHEN** a gaming candidate is scored
- **THEN** the rubric dimensions correspond to the gaming profile's dominant signals

### Requirement: The final score is a versioned blend

The system SHALL compute the final score as a configured blend of deterministic and LLM scores, SHALL version the blend weights, and SHALL snapshot the weights with every score.

#### Scenario: Weights change

- **WHEN** blend weights are edited
- **THEN** new scores record the new version and previously stored snapshots are unchanged

### Requirement: Every scored candidate has a rationale

The system SHALL store a one-line rationale per scored candidate and expose it in review.

#### Scenario: Rationale present

- **WHEN** a candidate is scored successfully
- **THEN** a rationale within the configured length limit is stored and displayed

### Requirement: Hook text is generated and template-scoped

The system SHALL attempt hook text generation per candidate as a nullable field, and SHALL render it only in the template designed for it.

#### Scenario: Hook text present

- **WHEN** the model returns hook text
- **THEN** it is stored as a short nullable string

#### Scenario: Hook never leaks into other templates

- **WHEN** a clip is rendered with a non-hook template
- **THEN** no hook card appears in the output

### Requirement: Boundary suggestions are never auto-applied

The system SHALL store model-suggested boundary adjustments as proposals and SHALL NOT change clip boundaries without a reviewer adopting the suggestion.

#### Scenario: Suggestion stored

- **WHEN** the model suggests tighter boundaries within the window
- **THEN** the suggestion is stored and shown for adoption

#### Scenario: Unadopted suggestion

- **WHEN** a reviewer never adopts a suggestion
- **THEN** the clip boundaries are unchanged

### Requirement: Vision respects the frame budget and can be disabled

The system SHALL limit image content per candidate to the profile's frame budget and resolution cap, and SHALL support a mode where no image content is sent.

#### Scenario: Budget respected

- **WHEN** a gaming candidate goes through the vision pass
- **THEN** no more than the profile's frame count is sent, each within the resolution cap

#### Scenario: Vision disabled

- **WHEN** vision is disabled by configuration
- **THEN** scoring completes text-only and no image content is sent

### Requirement: Scoring cost is observable

The system SHALL record per-stage generation counts, token usage, and durations for each scoring run.

#### Scenario: Cost read

- **WHEN** a scoring run completes
- **THEN** its record shows stages with counts, tokens, and durations
