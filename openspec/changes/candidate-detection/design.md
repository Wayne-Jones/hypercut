# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- Inputs already exist by the time detection runs: transcript with word timings and speaker tracks (`transcription-reframe`), motion/loudness/scene-cut features (feature extraction).
- Detection is deterministic only - every model call belongs to `clip-scoring`, which consumes the shortlist.
- Weights are runtime config tuned through the harness's replay, not constants; the spec fixes the structure, not the numbers.
- Probe windows (`hype-eval-harness`) are generated per video and must not collide with candidates.

## Goals / Non-Goals

**Goals:**

- One profile registry serving three content types without code branches in the pipeline.
- An honest candidate set: deduped, bounded, threshold-gated, legitimately empty.
- Feature snapshots that make the harness's offline replay possible.
- Zero model invocations in this capability.

**Non-Goals:**

- Scoring quality or prompt content (`clip-scoring`).
- Probe injection, decisions, metrics (`hype-eval-harness`).
- Machine-learned detection; all ranking here is deterministic.
- Auto content-type classification.

## Decisions

### D1. The profile registry is data, not code

Three profiles ship as versioned configuration: window strategy and stride, dominant feature set, weights, threshold, frame budget, safe-area margins. Adding a fourth content type is a config entry, not a pipeline change. Every score records the config version so the harness can attribute label drift to weight changes.

Recorded starting values: podcast and general use uniform stride (about 45 s windows, 20 s stride); gaming anchors windows on motion or audio spikes with padding. Frame budgets: 2 / 8-10 / 5 frames, long edge capped at 768 px.

### D2. Gaming windows are event-anchored

A fixed grid misses the moment in a stream where the interesting thing lasts eight seconds between quiet stretches. Gaming windows anchor on detected events - motion spike, scene cut, loudness peak - and pad outward to the profile's min/max window. Podcast and general stay on stride because their signal is distributed, not spiky.

### D3. Dedupe by overlap plus dominant feature

Windows with intersection-over-union above the threshold sharing the same dominant feature merge: the union range becomes the candidate, the higher score wins. Order of operations matters - merge *before* the cap, so the cap counts distinct moments, not fragmented copies of one moment. Without this, a single laughter burst can consume three preview slots as near-identical cards.

### D4. The shortlist is detection's output boundary

Detection ranks all windows deterministically and emits the top K (recorded: 30) with features persisted. `clip-scoring` takes the shortlist as its input contract. This is the seam that lets the LLM's role change later without touching detection.

### D5. The cap formula has a floor and a ceiling

Recorded: `min(12, max(4, duration_minutes / 5))`. The floor keeps short videos from feeling empty when candidates exist; the ceiling protects the reviewer's attention budget and bounds the vision pass. The cap is a limit, not a quota - the threshold decides how many pass.

### D6. The threshold starts as a placeholder

Until the harness accumulates roughly 50 decisions, the threshold is an absolute placeholder score. Calibration (score bucket against observed keep rate) replaces it with a measured value. This is written down so nobody mistakes the placeholder for a tuned number.

### D7. Feature extraction and detection share the extractor version

Features are computed during feature extraction (`transcription-reframe`'s CPU step) and consumed here; both sides record the extractor version so the harness can exclude snapshots from mismatched extractors during replay.

## Risks / Trade-offs

- **Motion features saturate on music-heavy content** → loudness is not the dominant feature for podcast; per-profile feature sets keep a saturated feature from dominating the wrong type.
- **Event anchoring fires on every kill in a dense match** → per-profile max window counts and the cap keep the shortlist sane; sensitivity is config.
- **Stride misses an event that starts between windows** → stride is shorter than window length, so windows overlap by design; the gap-detection scenario in tasks covers it.
- **Cold-start threshold publishes junk or nothing** → the placeholder is calibrated early via the harness; zero-result jobs are legitimate and visible.
- **Probe collision** → probes are placed first (harness owns placement), detection skips ranges near them; the adjacency rule is asserted in both capabilities' tasks.

## Migration Plan

No existing data. Ship the registry with the three profiles, run against one video of each type using stored features only, and verify the funnel counts before `clip-scoring` consumes the shortlist. Rollback is deleting the registry and candidate rows.

## Open Questions

- Exact stride, window, and pad values per profile after real-content testing.
- Gaming event sensitivity for different genres (fighting games spike constantly).
- Whether the shortlist size should vary by profile rather than being global.
