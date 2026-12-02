# Proposal

## Why

Every operation in this pipeline takes minutes, so none of it can run inside an HTTP request, and no single global gate can schedule it: one queue serializes GPU work against CPU work that could run in parallel, blocks the event stream and the UI for a job's duration, and leaves no durable record of what was running when the process died.

This change defines how long-running work is admitted, scheduled, observed, cancelled, and recovered, so that no pipeline operation runs inside a request and no job is lost to a restart.

## What Changes

- Introduce a **job record with per-step records** in SQLite, where the database is the queue and the status endpoint is a read of that state. No external queue, broker, or cache is introduced.
- Make submission **asynchronous**: accept, persist, return a job identifier, and do the work elsewhere. Nothing CPU- or GPU-bound executes in the request path.
- Schedule by **three lanes** - one GPU step, up to two CPU steps, one render step - instead of one global gate, so transcription and feature extraction overlap and an approved render does not wait behind a new analysis.
- Support **resume at step granularity**: a restart re-executes only incomplete steps, and no step ever runs twice concurrently.
- Expose progress as a **resumable event stream** that replays missed events after a reconnect, so the UI never has to poll and never reports progress backwards.
- Enforce a **human gate**: a render step is scheduled only for an approved clip whose captions are resolved.
- Make **cancellation** terminate the job's entire process tree and release its lane, leaving no orphaned encoder or browser process.
- Classify failures as **retryable or terminal**, retry a bounded number of times, isolate a failed render to its own clip, and fail a stalled step rather than holding a lane forever.
- Apply **admission control** on free disk, and give approved renders **priority** over analysis in a contended lane.

Out of scope: the pipeline steps themselves, scoring, and the review decision contract, which belongs to `hype-eval-harness`.

## Capabilities

### New Capabilities

- `job-orchestration`: owns admission, persistence, lane scheduling, step execution and resume, progress eventing, the human gate, cancellation, failure classification, stall detection, and recovery after restart.

### Modified Capabilities

None. No existing spec covers job lifecycle.

## Impact

- New tables: `jobs`, `job_steps`, `job_events`.
- New endpoints: job submission, job status, job event stream, job cancellation.
- New runtime component: the scheduler and step runner, which owns every child process the pipeline spawns.
- Replaces the single global queue and the synchronous completion response; anything that expected a 200 with a finished result must switch to the job contract.
- Constrains every later capability: steps must be individually restartable and must declare which lane they occupy.
