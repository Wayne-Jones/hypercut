# Tasks

## 1. Data model

- [ ] 1.1 Create `clip_decisions`, `caption_edits`, and `probe_clips` tables with the columns named in design D1-D2; verify by inspecting the schema after migration
- [ ] 1.2 Confirm decisions are append-only — no update or delete path exists — and that `score_at_decision` is written from the value visible at decision time; verify by changing a clip's current score and confirming the stored snapshot is unchanged

## 2. Decision API

- [ ] 2.1 Implement decision submission accepting keep or reject plus an optional reason; verify a reject without a reason is rejected with a validation error and nothing is stored
- [ ] 2.2 Implement caption edit submission storing original text, corrected text, and time range; verify an edit does not create or modify a content decision
- [ ] 2.3 Implement boundary adjustment as a caption edit that also flags the clip for re-render; verify the clip is marked stale after the boundary moves

## 3. Probe injection

- [ ] 3.1 Generate one or two probe windows per video, randomly positioned, 15-45 seconds, outside existing candidate ranges; verify probes never overlap a real candidate
- [ ] 3.2 Mark probes with `is_probe` and expose the badge flag to the review UI; verify probe decisions are excluded from every ranking query and included in probe miss rate

## 4. Metrics

- [ ] 4.1 Implement keep rate per content type, calibration buckets, probe miss rate, and caption edits per 100 words as separate response fields; verify no combined score is returned
- [ ] 4.2 Apply a minimum decision count per calibration bucket and report the count alongside the rate; verify a bucket below the floor reports a count and no rate

## 5. Replay

- [ ] 5.1 Persist each candidate's feature vector and extractor version at scoring time; verify a stored candidate can be re-scored without invoking a model
- [ ] 5.2 Generate a before-and-after report comparing keep rate and probe miss rate across a scoring change; verify the report states both the previous and new values and excludes rows with a mismatched extractor version

## 6. Review UI

- [ ] 6.1 Add keep and reject hotkeys and a required reason picker on reject; verify a reject cannot be completed without a reason
- [ ] 6.2 Add the word strip for caption correction and boundary dragging; verify correcting a word and dragging a boundary produce distinct records
- [ ] 6.3 Show the probe badge and remove caption editing from probe clips; verify a probe clip cannot be rendered

## 7. Integration checks

- [ ] 7.1 Run the full loop against a placeholder scorer that emits fixed scores; verify decisions, probe rejections, and metrics populate end to end
- [ ] 7.2 Verify the harness still produces metrics when the detector is absent, and that swapping in real scores requires no schema change

## Workflow follow-up

- Archive the change once the placeholder-scorer loop runs end to end and metrics render from stored decisions.
