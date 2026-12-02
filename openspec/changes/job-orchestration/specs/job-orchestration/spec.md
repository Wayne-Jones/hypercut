# Spec Delta

## Purpose

Owns the lifecycle of long-running work: how a job is admitted, persisted, scheduled against limited hardware lanes, observed, cancelled, recovered, and reported - so no pipeline operation runs inside an HTTP request.

## ADDED Requirements

### Requirement: Submission is asynchronous

The system SHALL accept a job submission, persist it, and return a job identifier and status location without performing any pipeline operation before responding.

#### Scenario: Large video submitted

- **WHEN** a job is submitted for a 60-minute video
- **THEN** the response returns a job identifier while the job is queued, and no encoding or model process has started

#### Scenario: Invalid submission

- **WHEN** a submission omits a required attribute or references an unknown source
- **THEN** the submission is rejected with a named validation error and no job is persisted

### Requirement: Persisted work survives restart

The system SHALL persist every job and every step before execution, and on startup SHALL transition each non-terminal job to a state that reflects reality rather than leaving it reported as running.

#### Scenario: Process killed mid-job

- **WHEN** the process is killed during transcription and then restarted
- **THEN** the job reports the interruption and continues from its first incomplete step

#### Scenario: No step is silently lost

- **WHEN** a job is recovered after restart
- **THEN** every step it had not completed is either executed or explicitly failed with a reason

### Requirement: Step granularity determines resume

The system SHALL treat each pipeline stage as an independently completable step, and SHALL NOT re-execute a step already recorded as complete.

#### Scenario: Restart after transcription

- **WHEN** a job is interrupted after transcription completed and feature extraction did not
- **THEN** the transcript is reused and only feature extraction is retried

#### Scenario: Concurrent execution of one step is impossible

- **WHEN** two workers observe the same pending step
- **THEN** at most one of them executes it

### Requirement: Work is scheduled by lane

The system SHALL constrain concurrent execution to configured lane capacities: one GPU step at a time across the whole system, at most two CPU steps, and at most one render step.

#### Scenario: Two videos submitted together

- **WHEN** two jobs each need a GPU step
- **THEN** the second GPU step waits until the first completes

#### Scenario: Independent lanes overlap

- **WHEN** a job has both transcription and feature extraction pending
- **THEN** the two steps run concurrently because they occupy different lanes

#### Scenario: Combined capacity is respected

- **WHEN** a render step is active while two CPU steps are pending
- **THEN** only one CPU step runs, so total concurrent heavy work does not exceed the configured cap

### Requirement: Steps within a job that share a lane are ordered

The system SHALL NOT schedule a transcription step and a scoring step concurrently for the same job.

#### Scenario: Job needs both

- **WHEN** a job requires transcription and scoring
- **THEN** transcription completes before scoring begins

### Requirement: Approved renders take priority

The system SHALL schedule a render step ahead of analysis steps that are waiting for the same contended capacity.

#### Scenario: New upload while renders are pending

- **WHEN** a new analysis job is queued while an approved clip is awaiting render
- **THEN** the approved render is scheduled first

### Requirement: Work blocked on a human holds no capacity

The system SHALL release lane capacity when a job is waiting for a review decision and SHALL resume scheduling when that decision arrives.

#### Scenario: Job awaiting review

- **WHEN** a job has emitted its candidates and is awaiting decisions
- **THEN** it occupies no lane and other jobs proceed

#### Scenario: Review resolves

- **WHEN** the final pending decision for a job is recorded
- **THEN** the job's remaining steps are scheduled

### Requirement: Render requires approval and resolved captions

The system SHALL schedule a render step only for a clip that is kept, and SHALL refuse to accept a keep decision for a clip whose captions are not yet available.

#### Scenario: Keep attempted before captions exist

- **WHEN** a keep decision is submitted for a clip whose caption state is pending
- **THEN** the decision is refused with a reason naming the missing captions

#### Scenario: Rejected clip is not rendered

- **WHEN** a clip is rejected
- **THEN** no render step is scheduled for it

#### Scenario: No clips kept

- **WHEN** every candidate for a job is rejected
- **THEN** the job completes with zero renders and does not remain awaiting review

### Requirement: Progress is streamed and resumable

The system SHALL publish job events as they occur, SHALL assign each event a resumable identifier, and SHALL deliver every event a reconnecting client missed exactly once.

#### Scenario: Reconnect mid-stream

- **WHEN** a client reconnects with the identifier of the last event it received
- **THEN** it receives exactly the events after that identifier, with no gaps and no duplicates

#### Scenario: Progress does not regress

- **WHEN** a client reconnects while a step is in progress
- **THEN** the reported progress is not lower than the last value it received

### Requirement: Candidates are published as they are scored

The system SHALL publish each candidate as soon as its score exists, ordered by score, without waiting for the remaining candidates in the job.

#### Scenario: First candidate arrives early

- **WHEN** the first candidate of a job is scored
- **THEN** it is published before the rest of the job's candidates are scored

#### Scenario: Published candidates are not lost

- **WHEN** a candidate was published before a client connected
- **THEN** the client can retrieve it through the job's recorded results

### Requirement: Cancellation terminates the process tree

The system SHALL cancel a job by terminating every process it spawned, then record the cancellation, release its lane, and leave no output that could be mistaken for a completed result.

#### Scenario: Cancel during render

- **WHEN** a job is cancelled while rendering
- **THEN** no child process of that job remains running once cancellation reports complete

#### Scenario: Cancel while queued

- **WHEN** a queued job is cancelled
- **THEN** it becomes cancelled without any step starting

#### Scenario: Repeated cancel

- **WHEN** cancellation is requested for an already cancelled job
- **THEN** the result is the same and no error is reported

#### Scenario: Partial artifacts

- **WHEN** a render is cancelled partway through
- **THEN** the partial output is not exposed as a finished clip

### Requirement: Failures are classified

The system SHALL distinguish retryable failures from terminal failures, SHALL retry a retryable step at most the configured number of times, and SHALL NOT retry a terminal failure.

#### Scenario: Transient runtime failure

- **WHEN** a step fails in a way classified as retryable and retries remain
- **THEN** the step is retried and the job continues if the retry succeeds

#### Scenario: Retries exhausted

- **WHEN** a retryable step fails and no retries remain
- **THEN** the job fails naming the failed step and the last error

#### Scenario: Unsupported input

- **WHEN** a step fails because the input is unreadable or unsupported
- **THEN** the failure is terminal, is not retried, and names the input

#### Scenario: One render fails

- **WHEN** the render of one approved clip fails while others succeed
- **THEN** only that clip is marked failed and the job is not failed overall

### Requirement: Stalled work is failed, not parked

The system SHALL fail a step that exceeds its configured time limit, release its lane, and record the timeout.

#### Scenario: Encoder hangs

- **WHEN** a step produces no completion within its time limit
- **THEN** the step fails with a timeout reason and its lane becomes available to other work

### Requirement: Admission control protects the disk

The system SHALL refuse a job at admission when free disk is below the configured reserve, naming the shortfall.

#### Scenario: Low disk

- **WHEN** a job is submitted and free disk is below the reserve
- **THEN** the submission is refused with the measured free space and the required reserve, and no artifacts are written

### Requirement: Reported progress is derived, not invented

The system SHALL report per-step completion counts and an overall progress value derived from them.

#### Scenario: Progress read

- **WHEN** a client reads job status while scoring is in progress
- **THEN** the response reports which steps are complete and the scoring step's completed count against its total
