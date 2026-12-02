# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- One reviewer, one machine, no labeling team.
- Scores come from `local-inference-runtime`, but the harness must work against a placeholder scorer so it can be built before the detector exists.
- Decision volume will be small for months: tens per week, not thousands.
- The system must be able to answer "did that change help?" without re-running inference.

## Goals / Non-Goals

**Goals:**

- Keep precision and recall separately measurable with one reviewer.
- Keep the ranking dataset and the caption dataset physically separate.
- Make a scoring change evaluable in seconds, offline.
- Make every metric attributable to a cause via rejection reasons.

**Non-Goals:**

- Training or fine-tuning a model.
- Multi-reviewer agreement, adjudication, or inter-annotator statistics.
- Detector implementation or prompt content.
- Dashboards beyond the four required metrics.

## Decisions

### D1. Two axes stored as separate tables

`clip_decisions` holds content judgement; `caption_edits` holds corrections. They are not columns on the clip row.

The alternative - a single status enum such as `approved` / `rejected` / `edited` - collapses two orthogonal facts into one and permanently destroys the ability to say "good moment, bad caption." That is the most common real outcome, and it is the one a single status cannot represent.

### D2. Decisions are events, not state

Each decision is an append-only row with `score_at_decision`, `reasons`, and `captions_state` captured at the time. Current state is the latest event.

Rationale: joining to the current score retroactively rewrites history and silently invalidates the calibration curve. Re-decision is also signal - it marks the clips the model was least sure about.

### D3. Fixed rejection reason set

`not_interesting`, `duplicate`, `cut_starts_mid_sentence`, `bad_audio`, `wrong_scene`.

The reason distribution is the diagnostic: `not_interesting` dominating means recall is the problem; `cut_starts_mid_sentence` dominating means boundaries are; `bad_audio` means normalization is. Without it, every failure looks like the same number.

### D4. Probes are visible, short, and excluded

One or two probe clips per video, randomly positioned, drawn from the video's own duration distribution, 15-45 seconds, labelled `is_probe`.

They are shown with a badge rather than disguised. Disguising them improves the sample and is dishonest to the reviewer; a visible badge risks reviewer bias, which is acceptable and documented. Probe decisions are excluded from the ranking dataset by a `WHERE NOT is_probe` filter, never by convention.

### D5. Metrics computed on read

Four queries over a table with fewer than 100,000 rows. No materialization, no cache invalidation, no background job. Materialization is a correctness risk for no measurable gain at this volume.

- Keep rate = keeps / decisions, per content type
- Calibration = keep rate grouped into ten score buckets
- Probe miss rate = rejected probes / probes
- Caption edit rate = edits per 100 transcript words

### D6. Replay instead of re-inference

Candidates persist their feature vector at scoring time. A scoring change re-scores stored vectors offline, producing the before-and-after report without touching a model.

This is what makes tuning cheap enough to actually happen: a weight change costs milliseconds instead of a full re-run, so the loop closes in minutes rather than hours.

### D7. Review interaction

Content decision by hotkey (`K` / `X`), caption editing behind a word strip, neither blocking the other. Caption corrections and boundary moves are the same gesture - dragging a word - because both are operations on words with timings.

## Risks / Trade-offs

- **Probe fatigue** → cap at two per video, 15-45 seconds, and never place a probe adjacent to a real candidate.
- **Reviewer approves everything** → the required reason set only applies to rejects, so track the keep ratio per session and flag runs above 90% as suspect rather than treating them as success.
- **Small samples make calibration noisy** → report decision count per bucket and refuse to render a bucket below a minimum count.
- **Probe visibility biases the sample** → documented; the badge is the honest trade.
- **Caption edits hide ASR failure** → the edit rate is the ASR metric, so a high edit rate is the signal, not a nuisance.
- **Feature snapshots drift from the current extractor** → store the extractor version alongside the vector and exclude mismatched rows from replay.

## Migration Plan

No existing data. Create tables, then enable the review UI behind a flag while the detector still emits placeholder candidates. Existing clips gain `is_probe = false` by default.

## Open Questions

- Minimum decision count before metrics are displayed as meaningful rather than as counts; the bucket floor is the only firm rule for now.
