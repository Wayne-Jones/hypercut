# Proposal

## Why

One global weight set cannot serve three content types whose dominant signals differ - a talking head is static on motion, and game audio saturates loudness. A detector that forces a fixed output count produces filler, and one that never merges overlapping windows shows the same moment three times. Detection must produce an honest, bounded, deduplicated candidate set shaped by the declared content profile.

## What Changes

- Introduce a **content profile registry** - podcast/talking-head, gaming, general - selected explicitly at upload, carrying each type's window strategy, feature set, weights, and frame budget as configuration.
- Generate windows **per profile**: uniform stride for podcast and general; **event-anchored** windows (motion/audio spike plus padding) for gaming.
- **Rank every window deterministically** and emit a ranked shortlist for LLM scoring; no model call happens in detection.
- **Deduplicate before publishing**: overlapping windows sharing a dominant feature merge into one candidate.
- Enforce a **bounded preview count** derived from video duration, with floor and ceiling.
- Admit candidates by an **absolute threshold** with a legitimate zero-result, and **never place a candidate adjacent to a probe window** (`hype-eval-harness`).
- Persist every candidate's **feature vector and extractor version**, so scoring changes can be replayed offline.

Out of scope: LLM scoring (`clip-scoring`), probe injection and decisions (`hype-eval-harness`), and the transcript/features themselves (`transcription-reframe`).

## Capabilities

### New Capabilities

- `candidate-detection`: owns content profiles, window generation, deterministic feature scoring, dedupe, bounded publication, and the feature snapshots that make offline replay possible.

### Modified Capabilities

None. No existing spec covers detection.

## Impact

- New tables: candidates with feature snapshots.
- Profile configuration file, versioned, consumed by `clip-scoring` (rubric and frame budget) and the review UI (type display).
- Threshold starts as a placeholder until the harness accumulates ~50 decisions, then is calibrated.
