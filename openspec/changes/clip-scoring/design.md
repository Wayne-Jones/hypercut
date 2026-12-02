# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- The runtime (`local-inference-runtime`) supplies grammar-constrained decoding, the pinned 4B vision model, the retry, and the VRAM ceiling; this capability owns what is asked and how answers are combined.
- Shortlist, transcript slices, and frame budgets arrive from `candidate-detection` and `transcription-reframe`.
- The 4B model without constrained output is materially flaky; the schema is not optional.
- Scoring runs after transcription on the GPU lane, sequential per job.

## Goals / Non-Goals

**Goals:**

- One comparable final score per candidate, on one scale, with provenance.
- The LLM's cost bounded by construction: two passes over shrinking sets.
- Every emitted field has exactly one consumer: scores feed the blend, rationale feeds the card, hook feeds the hype template, suggestions feed the reviewer.
- Cost observability from day one, so the recorded funnel sizes can be revisited with numbers.

**Non-Goals:**

- Ranking-only output; per-candidate scores are required for calibration.
- Prompt engineering iterations (tasks cover the first rubric; the harness tunes it).
- Editing hook text in the review UI (deferred; the field is nullable and the template tolerant).
- Streaming partial scores mid-candidate.

## Decisions

### D1. Two passes, shrinking sets, one blend

Text scoring runs on the whole shortlist (recorded: 30) because deterministic features under-rank transcript-great podcast moments; the vision pass runs on the top subset (recorded: 12) because frames are the expensive token cost. Each pass emits the same schema; the final score blends deterministic, text, and (where present) vision contributions with versioned weights.

The alternatives were rejected on cost or coverage: scoring every window with the LLM multiplies the slowest call by ~6; re-ranking only the top 12 lets quiet-audio podcast moments die in the prefilter; deterministic-only wastes the vision model the project chose to keep.

### D2. The output schema is the contract

Per candidate: rubric dimension scores (0-100 integers), a rationale within a length limit, nullable hook text, and nullable boundary suggestions (start/end inside the window). The schema is declared in this capability and enforced by the runtime's grammar constraint - the same object validates the response and feeds the blend, so there is no second parsing path.

### D3. Fallback keeps the pipeline honest

A candidate whose LLM responses both violate the schema keeps its deterministic score, is flagged as fallback, and remains visible. The flag matters: silently substituting a deterministic score would poison calibration (the harness would read model scores that were never model scores). Zero or null would exclude the candidate from ranking for the wrong reason.

### D4. Rubrics come from the profile registry

Each profile declares its rubric dimensions and their guidance. Gaming dimensions weight motion-adjacent signals; podcast dimensions weight speech-adjacent ones. The rubric is data, versioned with the profile, so the harness can attribute keep-rate shifts to rubric changes.

### D5. Blend weights are versioned config, snapshotted per score

Recorded starting weights are equal thirds where all three signals exist, renormalized when vision is absent. Every score stores the blend version, mirroring `hype-eval-harness`'s snapshot discipline: tuning later never rewrites what a decision saw.

### D6. Frames are extracted at scoring time, within budget

Frames are pulled from the source at the candidate's window using the profile's frame budget and resolution cap (long edge 768 px recorded), as JPEG in memory - no intermediate files, no reuse of the extraction step's samples, which are lower-rate and lower-resolution by design.

### D7. Vision-disabled is a first-class mode

The projector can be dropped after the harness compares text-only against vision. When disabled, the funnel runs text-only and no candidate errors - the mode is exercised in tasks so it is not a code path that rots.

### D8. Cost records live on the job

Each scoring run appends per-stage counts, tokens, and durations to the job's records (`job-orchestration` events carry them). This is the data that later justifies resizing the funnel from 30/12 to something measured.

## Risks / Trade-offs

- **4B rubric adherence drifts across a long session** → grammar constraint plus the retry; the fallback flag surfaces systematic failures.
- **Rubric misaligned with user taste** → the harness's calibration curve measures exactly this; weights and rubric are the two levers replay can turn.
- **Vision token cost balloons on dense frames** → budget and resolution caps are profile config; cost records make the effect visible.
- **Hook text quality varies** → nullable and template-scoped; the reviewer sees it in preview before approving, so bad hooks die at review, not in production.
- **Long transcript slices threaten context** → slices are trimmed to the window plus a small margin; the recorded 8k context holds a window's words plus frames with headroom.
- **Suggestions adopted silently by a future "auto-trim" feature** → the never-auto-applied requirement is the guardrail; adoption is always a reviewer event.

## Migration Plan

No existing data. Define the schema, wire the text pass against the runtime's constrained endpoint with the spike's recorded latency, then add the vision pass behind the frame-budget config. The fallback flag is exercised from the first run by forcing one schema violation. Rollback is removing the scoring step; candidates keep their deterministic scores.

## Open Questions

- Rubric dimension names and count per profile (start with three to five).
- Whether hook text should be reviewer-editable in the UI (deferred).
- Exact blend weights and whether the vision contribution should be a gate (veto) rather than a weighted term.
