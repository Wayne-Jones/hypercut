# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- Single user, single machine, one API process. No broker, no second service.
- Three scarce resources: a GPU shared by transcription and scoring, CPU for decoding and encoding, and one browser-driven renderer.
- The process will be closed, suspended, and restarted at arbitrary points - laptops sleep.
- Work is minutes-scale, so every state must be observable while it is happening.
- Dependencies stay minimal: SQLite (bundled with the runtime) is the only persistence added.

## Goals / Non-Goals

**Goals:**

- No pipeline work inside a request; every entry point returns immediately.
- Nothing is lost on restart, and nothing runs twice.
- Concurrency matches the hardware rather than a single global gate.
- Cancellation actually stops the work, on Windows.
- Progress is truthful: streamed, resumable, monotonic.

**Non-Goals:**

- Multi-user, multi-machine, or distributed workers.
- Fair-share scheduling, quotas, or priorities beyond one render-over-analysis rule.
- Exactly-once side effects for external systems; there are none.
- Retrying a terminal failure.
- Resumability _within_ a step - a step either completed or it is retried from its start.

## Decisions

### D1. Jobs and steps are separate records

A `jobs` row holds the request, its state, and its inputs; a `job_steps` row exists per pipeline stage (`probe`, `transcribe`, `extract_features`, `score`, `render` per clip), each with its own status, attempt count, and timings.

A single status enum on the job was rejected: transcription and feature extraction run at the same time, so any linear list of stages misreports the job the moment two things overlap. Worse, a linear enum cannot express "resumed at scoring" without inventing per-stage columns.

Steps are also the unit of resume. This is the decision that makes restart cheap: a completed step is immutable, so recovery is "find incomplete steps" rather than "work out where we were".

### D2. The database is the queue

Work is claimed by transitioning a step from `pending` to `running` inside a transaction, conditioned on it still being `pending`. No in-memory queue, no `p-queue`, no Redis.

Rationale: the queue and the state are then the same object, so there is no reconciliation problem after a crash, and a second process could be added later without changing the model. At single-user volume the contention cost is irrelevant.

A `running` step also records the worker that owns it and the time it started. On startup, steps left `running` by a dead worker are candidates for retry rather than being trusted.

### D3. Three lanes with a combined cap

| Lane     | Capacity      | Steps                       |
| -------- | ------------- | --------------------------- |
| GPU      | 1 system-wide | `transcribe`, `score`       |
| CPU / IO | 2             | `probe`, `extract_features` |
| Render   | 1             | `render`                    |

Render is not in the CPU lane because it must never be displaced by analysis, but it is CPU-heavy, so while a render step is active the CPU lane runs at one. That keeps total heavy concurrency at three and avoids the oversubscription that makes a four-core-box feel broken.

GPU capacity is per system, not per job: two jobs must not transcribe simultaneously just because they are different jobs.

### D4. Blocked-on-human is a state, not a poll

A job whose analysis steps are complete and which has candidate decisions outstanding is `blocked`. It holds no lane, and the scheduler ignores it until a decision event arrives.

This is what makes the review loop affordable: the GPU is free while the reviewer thinks, so a second upload can be processing meanwhile.

### D5. Events are persisted, then streamed

Each event is appended to `job_events` with a monotonic identifier per job, then pushed to connected streams. A client reconnects by sending the last identifier it saw; the server replays from the table and switches to live delivery.

Rationale: an in-memory broadcaster drops everything across a restart and cannot answer "what did I miss". Persisting events also makes the stream testable without a client.

Terminal jobs prune their events after a configured retention, because the events are a progress log, not an audit trail.

### D6. Cancellation kills the tree

Every child process is spawned in its own process group and recorded against its step. Cancellation terminates the group, waits for exit, then marks the step and job cancelled.

On Windows this means terminating the tree rather than the direct child, because the encoder and the renderer's browser are grandchildren. A flag-based cancellation was rejected: it leaves an encoder writing to disk, which is the failure it was meant to prevent.

The step is marked cancelled only after the processes are confirmed gone, so the lane is never released while something still holds the GPU.

### D7. Failure taxonomy

| Class     | Examples                                                          | Behaviour                                       |
| --------- | ----------------------------------------------------------------- | ----------------------------------------------- |
| Retryable | runtime crash, transient allocation failure, lock contention      | retried up to the configured limit with backoff |
| Terminal  | unreadable input, unsupported codec, schema impossible to satisfy | no retry; job fails naming the input            |
| Isolated  | a single clip's render fails                                      | that clip fails; the job continues              |

The isolated class exists because a job that produced four good clips should not be reported as failed because the fifth hit a corrupt frame.

### D8. Timeouts are per step, measured monotonically

Each step type has a time limit derived from the input's duration, with a floor and a ceiling. Elapsed time is monotonic, so a system-suspend does not silently expire every running step; after a resume, steps whose child processes are gone are failed, and the rest continue.

### D9. Render priority is a single rule

When a lane has both a render step and analysis steps eligible, render wins. No scores, no fairness accounting, no aging.

Rationale: the user's approved output is the only work with a deadline that is theirs. One rule that is explainable beats a heuristic nobody can debug.

### D10. No synchronous child process calls

Child processes are spawned asynchronously with an argument array, absolute paths, and an abort signal. A synchronous call with a long timeout is the specific defect this capability exists to prevent: it blocks the event loop that is supposed to be streaming progress.

## Risks / Trade-offs

- **Orphaned renderer browsers** → the browser is a grandchild of the render step, so it must be in the terminated group; verify with a process-tree check after cancel.
- **SQLite writer contention between the scheduler and event appends** → write-ahead logging, short transactions, and event batching per step rather than per candidate.
- **Event table growth** → prune on terminal state with a bounded retention.
- **Restart storms re-running expensive steps** → steps are complete-or-not, so only the interrupted step repeats; retry counts are also persisted so a crash loop cannot retry forever.
- **A cancelled step whose process survives** → the step stays `cancelling` until the tree is confirmed dead, rather than optimistically reporting cancelled.
- **Lane starvation of analysis** → render has priority, so a burst of approvals delays analysis; acceptable because approvals are user-driven and bounded, and it is visible in the queue view.
- **Sleep/suspend** → monotonic timing plus a reconciliation pass on resume prevents a suspended laptop from marking all work timed out.
- **Two workers claiming one step** → claim is a conditional state transition, so the loser sees no affected row and moves on.

## Migration Plan

No existing data. Create the tables, then route the pipeline through the step runner one stage at a time, starting with `probe` (fast, low risk) so the scheduler can be exercised before GPU steps depend on it. Rollback is deletion of the scheduler and tables; nothing else has shipped.

## Open Questions

- Per-step retry limits and timeout values; start conservative and tune from observed durations once the inference spike reports real numbers.
- Whether the event stream should also push review-decision events or whether those are read from the jobs endpoint; decide when the review UI is built.
- Retention window for events and for cancelled jobs' partial artifacts.
