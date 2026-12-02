# Tasks

## 1. Output contract

- [ ] 1.1 Declare the scoring response schema (dimension scores, rationale, nullable hook text, nullable boundary suggestions) shared by both funnel passes; verify the runtime's grammar constraint accepts it end to end
- [ ] 1.2 Verify a schema violation triggers exactly one retry and a second violation flags the candidate as fallback with its deterministic score intact

## 2. Funnel passes

- [ ] 2.1 Implement text scoring over the full shortlist; verify all shortlisted candidates are text-scored before any vision call
- [ ] 2.2 Implement the vision pass on the top subset with frames pulled within the profile's budget and resolution cap; verify a gaming candidate sends no more than its frame count
- [ ] 2.3 Verify vision-disabled mode completes text-only with zero image content sent

## 3. Scores and provenance

- [ ] 3.1 Enforce the single 0-100 scale across dimensions, blend, storage, events, and API; verify no out-of-scale value is readable anywhere
- [ ] 3.2 Blend deterministic, text, and vision contributions with versioned weights and snapshot the version per score; verify a weight edit changes new scores only
- [ ] 3.3 Store a one-line rationale per scored candidate within the length limit; verify it renders on the review card

## 4. Rubric and hook

- [ ] 4.1 Declare per-profile rubric dimensions in the registry and use them in prompts; verify a gaming candidate is evaluated on gaming dimensions
- [ ] 4.2 Generate nullable hook text per candidate; verify presence in the schema and absence from non-hook template renders

## 5. Suggestions

- [ ] 5.1 Store boundary suggestions as proposals requiring reviewer adoption; verify an unadopted suggestion never moves a boundary and adoption records a reviewer event

## 6. Cost observability

- [ ] 6.1 Record per-stage generation counts, tokens, and durations on the job; verify a completed run reports all stages

## 7. Integration checks

- [ ] 7.1 Run the full funnel on a 60-minute podcast; verify funnel sizes, fallback behavior on one forced violation, and score snapshots joinable to harness decisions
- [ ] 7.2 Run the funnel with vision disabled and compare candidate ordering; verify no errors and recorded cost reflects text-only

## Workflow follow-up

- Archive the change once the funnel runs end to end against the pinned runtime with fallback, blend versions, and cost records verified.
