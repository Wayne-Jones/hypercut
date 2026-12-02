# Proposal

## Why

Scoring needs three decisions made once: one scale so scores are comparable, one schema so model output is parseable, and a decided role for the LLM so cost per video is bounded. This change fixes that role - a two-pass hybrid funnel over a deterministic shortlist - and pins the contract for everything the model emits.

## What Changes

- Adopt the **hybrid funnel**: deterministic shortlist → LLM text scoring on the top ~30 → vision pass on the top ~12 → one blended final score.
- Require **schema-constrained model output** (grammar-constrained decoding supplied by `local-inference-runtime`) with one retry and a flagged deterministic fallback.
- Enforce a **single 0-100 scale** for every score and dimension, everywhere.
- Derive the **scoring rubric from the content profile**, so a podcast is not judged by gaming signals.
- Blend deterministic and LLM scores with **versioned weights**, snapshotted per candidate so later tuning never rewrites history.
- Emit a **one-line rationale** per candidate for the review card, and **nullable hook text** consumed only by the hype template.
- Treat LLM boundary suggestions as **proposals requiring reviewer adoption**, never auto-applied.
- Respect the **per-type frame budget** from the profile registry, and support a **vision-disabled mode** that completes text-only.
- Record **per-stage generation counts, tokens, and durations** for budget observability.

Out of scope: the runtime mechanics of grammar-constrained decoding and model supervision (`local-inference-runtime`), window generation (`candidate-detection`), and review decisions (`hype-eval-harness`).

## Capabilities

### New Capabilities

- `clip-scoring`: owns the LLM evaluation of shortlisted candidates - the funnel passes, the output contract, the blend, and the observability of what scoring costs.

### Modified Capabilities

None. No existing spec covers scoring.

## Impact

- Defines the JSON schema that `local-inference-runtime` enforces with grammar-constrained decoding.
- Consumes the shortlist, transcript slices, and frame budgets from `candidate-detection` and `transcription-reframe`.
- Feeds `hype-eval-harness` the score that every decision snapshots.
- The hook text becomes a render template prop (hype template only).
