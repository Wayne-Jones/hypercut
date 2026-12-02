# Proposal

## Why

An ingest without admission checks can fill the disk with a single upload; without integrity checks the pipeline builds on unverified bytes; without a seekable index the review player cannot scrub past the opening seconds. Ingest is where size limits, integrity, storage layout, and retention are decided once, so every later stage can trust its input.

## What Changes

- Accept uploads as a **single raw-body PUT**; no multipart parser. Rejected or aborted transfers leave no partial file.
- Apply **admission limits** - configurable duration and size caps plus a free-disk reserve - before any byte is written, refusing with a named reason.
- **Hash on arrival** and store content-addressed, so a re-upload is an instant dedupe and the transcript cache (owned by `transcription-reframe`) keys on the same hash.
- **Probe** every stored source with a complete record: duration, nominal fps, variable-frame-rate flag, dimensions, rotation, codecs, audio presence.
- **Remux, never transcode**: index moved to the front for seekability, frame timing untouched, variable frame rate preserved for a later per-clip decision.
- Store per-job working directories under a configurable data directory; **retain sources** until every kept clip is rendered, then delete unless starred.
- Reference sources by **source identifier with a resolver**, so a future URL-ingest kind slots in without touching the job model.

Out of scope: URL ingest (a later phase), transcoding, proxy generation, and the probe step's scheduling, which `job-orchestration` owns.

## Capabilities

### New Capabilities

- `media-ingest`: owns admission, integrity, probing, storage layout, retention, and the source abstraction between "user has a file" and "the system has a trusted, playable, analyzable source".

### Modified Capabilities

None. No existing spec covers ingest.

## Impact

- New endpoints: upload submission, byte upload, source status.
- New tables: `sources` with probe record and hash.
- Storage layout on disk: content-addressed source directories plus per-job working directories.
- Constrains `transcription-reframe` (hash-keyed cache), `job-orchestration` (the probe step's content), and `local-runbook` (disk reserve sizing).
