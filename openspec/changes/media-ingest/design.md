# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- Single user on loopback; uploads arrive from the same machine's browser.
- Largest permitted source is 90 minutes / 4 GB (recorded defaults, one env var each).
- The review player seeks over HTTP range requests; the render stage later decides frame rate.
- The data directory must survive the process being closed at any moment.
- Dependency budget: no multipart parser, no file-type sniffer, no download manager.

## Goals / Non-Goals

**Goals:**

- A source is trustworthy the moment its row exists: hashed, probed, seekable.
- Re-uploading the same video is free.
- Nothing partial is ever visible to the pipeline.
- Deletion is boring: only when nothing could still need the bytes.

**Non-Goals:**

- URL ingest (later phase; the resolver seam is built, the kinds are not).
- Transcoding, downscaling, or proxy generation.
- Resumable/multipart uploads; a failed 4 GB PUT is simply retried.
- Background disk-space enforcement beyond admission; the orchestrator's admission check and this one are the same rule.

## Decisions

### D1. Raw PUT streamed to a temp file, then atomically renamed

Bytes stream through a fixed pipeline to `<hash>.part` in the destination directory, are hashed on the way, and the file is renamed when the request ends successfully. An abort or cap overflow deletes the temp file.

No multipart parser exists in the dependency tree, and none is added: a single PUT carries metadata in headers and bytes in the body. Byte counting during the stream enforces the size cap before the disk ever holds more than one oversize file.

### D2. Content-addressed storage

Sources live at `sources/<hash prefix>/<hash>/source.mp4` with `probe.json` beside them. The hash is the identity used by the dedupe check, the transcript cache key in `transcription-reframe`, and the retention ledger.

A 4 GB hash costs about ten seconds and overlaps the upload itself, so it adds no wall time.

### D3. One ffprobe invocation, canonicalized record

Probe is a single JSON-mode ffprobe call. The record is canonicalized at write time: integer milliseconds, nominal fps as a float from the average rate, the VFR flag from a mismatch between average and real-time frame rates, and rotation from the display matrix. Consumers never re-interpret ffprobe output - this kills the docs' mixed time-unit bug at the boundary.

### D4. Remux to a faststart MP4, copy codecs only

Every source is remuxed with `-c copy -movflags +faststart` unless it is already a faststart MP4. This is seconds, lossless, and preserves VFR. When a codec cannot sit in an MP4 container, the source is rejected with a named codec reason rather than transcoded - the MVP accepts common camera/stream containers and nothing exotic.

### D5. Retention is a state machine on the source row

A source is deletable when: not starred, every render step of every job that consumed it is terminal-successful, and no retry is pending. Failed renders block deletion because a retry needs the bytes. Deletion removes the media file and marks the row; probe and hash records remain so the cache and history stay coherent.

### D6. Per-job working directories are separate from sources

Transient pipeline artifacts live under `jobs/<jobId>/` and are pruned on job completion; render outputs live under `clips/`. Source directories are immutable after creation, which is what makes dedupe and cache reuse safe.

### D7. Network posture lives here, enforced at runbook level

The API binds loopback only, on one configurable port. The runbook capability owns the preflight check; this capability simply never exposes an upload surface beyond the local machine.

### D8. The disk reserve is sized for the worst transient

Remux briefly holds two copies of the largest source, and a job's working directory adds scratch space. The reserve defaults to roughly three times the size cap, so admission is honest about the transient peak rather than the final size.

## Risks / Trade-offs

- **Antivirus scanning the temp file during upload** → document a folder exclusion in the runbook; the `.part` suffix avoids double-scanning on rename.
- **Windows path length** → shallow, hash-prefixed directories keep every path far under the limit.
- **Hash collision obsession** → SHA-256 over 4 GB media is not a realistic collision surface; dedupe trusts it.
- **Remux failure on odd containers** → rejected with the codec named, never transcoded; the rejection message names the remedy (re-encode externally).
- **Stale `.part` files after a hard crash** → startup sweeps the sources directory for part files older than the largest plausible upload and deletes them.

## Migration Plan

No existing data. Create the layout, then upload one real video end to end before any pipeline stage consumes it. Rollback is deleting the sources directory; nothing else has shipped.

## Open Questions

- Whether `.mkv` sources with subtitle tracks should strip or keep the tracks on remux (copy keeps them; players ignore them).
- Whether the size cap should also cap the remux transient or whether the reserve is enough.
