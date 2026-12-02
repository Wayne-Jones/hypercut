# Tasks

## 1. Profile registry

- [ ] 1.1 Create the versioned profile configuration for the three types with window strategy, feature set, weights, threshold, frame budget, and margins; verify editing weights requires no code change
- [ ] 1.2 Require content type at upload and reject unknown values; verify an unknown type names the known set
- [ ] 1.3 Record the config version with every score; verify a weight edit changes the recorded version on new candidates only

## 2. Window generation

- [ ] 2.1 Generate stride windows for podcast and general profiles; verify a 60-minute source yields windows covering the full duration with the recorded overlap
- [ ] 2.2 Generate event-anchored windows for gaming with profile padding; verify a single mid-video event yields one anchored window, not a grid miss
- [ ] 2.3 Keep candidates clear of probe windows; verify with a planted probe that no candidate overlaps or abuts it

## 3. Deterministic scoring and shortlist

- [ ] 3.1 Score every window with its profile's feature set and order by score; verify all windows carry stored features and an extractor version
- [ ] 3.2 Emit the top-K shortlist as the scoring boundary; verify a 180-window run shortlists exactly the configured count

## 4. Dedupe and publication

- [ ] 4.1 Merge overlapping windows sharing a dominant feature before the cap; verify one event spanning three windows publishes one candidate covering the union
- [ ] 4.2 Enforce the duration-derived cap with floor and ceiling; verify a 60-minute source never exceeds the ceiling and a short source still considers at least the floor
- [ ] 4.3 Apply the threshold gate and support a zero-candidate completion; verify a below-threshold video completes with zero candidates and no filler

## 5. Snapshot integrity

- [ ] 5.1 Persist each candidate's feature vector, extractor version, and config version; verify re-scoring from stored features runs without touching video or models

## 6. Integration checks

- [ ] 6.1 Run one video of each profile type through detection; verify funnel counts (windows, shortlist, published) match the recorded values and logs
- [ ] 6.2 Verify the published set feeds `clip-scoring` as the shortlist contract, with the harness able to join decisions to stored features

## Workflow follow-up

- Archive the change once all three profiles produce bounded, deduplicated sets on real content and the shortlist contract holds end to end.
