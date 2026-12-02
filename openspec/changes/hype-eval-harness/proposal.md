# Proposal

## Why

The project has no ground truth for detection quality: no operational definition of a good moment, no labeled set, and no measurement plan. Without them, scoring weights and prompts cannot be tuned, and a change that halves detection quality is indistinguishable from one that improves it.

Human review of proposed clips measures precision for free but cannot measure recall: it never observes the moments the detector failed to surface. This change builds the measurement loop, including the missing recall estimate.

## What Changes

- Split review into **two independent decisions**: whether a moment is worth keeping, and whether its captions are correct. A bad caption must never be recorded as a bad moment.
- Store every decision as an **append-only event** carrying a snapshot of the model score at decision time, so later scoring changes cannot retroactively rewrite history.
- Require a **rejection reason** from a fixed set, so failures are attributed to the detector, the boundary logic, the transcriber, or the audio.
- Inject **random probe clips** - one or two per video, flagged as probes - to estimate the moments the detector never surfaced. Probe decisions are excluded from the ranking dataset.
- Compute and expose **separate metrics** for detection and captions: keep rate by content type, a calibration curve of score against observed keep rate, caption edits per 100 words, and probe miss rate.
- Require a **before-and-after report** for any scoring change, so tuning is evidence-driven rather than anecdotal.

Out of scope: the detector itself, prompt content, and caption rendering. This change measures them.

## Capabilities

### New Capabilities

- `hype-eval-harness`: owns the review record, the two-decision contract, probe injection, the derived metrics, and the before-and-after reporting used to judge detector changes.

### Modified Capabilities

None. No existing spec covers review or measurement.

## Impact

- New tables: `clip_decisions`, `caption_edits`, `probe_clips`.
- New endpoints: decision submission, caption edit submission, metrics read.
- Review UI gains a reason picker, inline caption editing, and a probe badge.
- Detection must emit candidates with their scores and feature snapshot so decisions can be joined to them later.
- Depends on `local-inference-runtime` only for the score source; the harness can run against a placeholder scorer.
