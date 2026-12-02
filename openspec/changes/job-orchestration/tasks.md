# Tasks

## 1. Persistence

- [ ] 1.1 Create `jobs`, `job_steps`, and `job_events` tables with write-ahead logging enabled; verify by inspecting the schema and confirming a job and its steps survive a process restart
- [ ] 1.2 Record on each step its lane, status, attempt count, owning worker, and start time; verify the fields are populated after one completed step

## 2. Claim and step runner

- [ ] 2.1 Implement the claim as a conditional transition from pending to running; verify two simulated workers racing for the same step produce exactly one claimant
- [ ] 2.2 Implement the step runner that spawns a child process asynchronously with an argument array, absolute paths, and an abort signal; verify the event loop remains responsive while a step runs
- [ ] 2.3 On startup, reconcile steps left running by a dead worker into a retryable state; verify a simulated crash mid-step results in a retry rather than a job stuck at running

## 3. Scheduler

- [ ] 3.1 Enforce lane capacities of one GPU step, two CPU steps, and one render step; verify with three queued GPU steps that exactly one runs at a time
- [ ] 3.2 Reduce CPU capacity to one while a render step is active; verify two CPU steps become one running and one waiting
- [ ] 3.3 Serialize steps that share a lane within one job so transcription completes before scoring; verify the observed start order
- [ ] 3.4 Release lane capacity when a job becomes blocked on a decision, and resume it when the decision arrives; verify a second job starts while the first awaits review

## 4. Resume

- [ ] 4.1 Resume a job at its first incomplete step and reuse completed step outputs; verify a restart after transcription does not re-run transcription
- [ ] 4.2 Persist attempt counts so a crash loop cannot retry indefinitely; verify a step that crashes on every attempt stops after the configured limit

## 5. Events

- [ ] 5.1 Append each event with a per-job monotonic identifier and stream it to connected clients; verify a client receives events as a step progresses
- [ ] 5.2 Replay from the last received identifier on reconnect; verify a disconnect during candidate three results in exactly the following events, with no gaps or duplicates
- [ ] 5.3 Publish candidates individually as they are scored, ordered by score; verify the first candidate arrives before the last is scored
- [ ] 5.4 Prune events for terminal jobs at the configured retention; verify a completed job no longer serves an unbounded event history

## 6. Human gate

- [ ] 6.1 Refuse a keep decision while the clip's captions are pending, naming the reason; verify no state change occurs
- [ ] 6.2 Schedule a render step only for kept clips with resolved captions; verify a rejected clip never produces a render step
- [ ] 6.3 Complete a job with zero renders when every candidate is rejected; verify it does not remain blocked

## 7. Priority

- [ ] 7.1 Schedule render ahead of analysis when both are eligible for contended capacity; verify a queued analysis waits for a pending approved render

## 8. Cancellation

- [ ] 8.1 Spawn each step in its own process group and record the group against the step; verify the recorded group terminates the whole tree on demand
- [ ] 8.2 Cancel by terminating the process group, waiting for exit, then marking the step and job cancelled; verify no encoder or browser process from that job remains afterwards
- [ ] 8.3 Handle cancellation of a queued job and a repeated cancellation request; verify the first starts no step and the second reports success without error
- [ ] 8.4 Withhold partial output from cancelled renders; verify no cancelled clip is exposed as finished

## 9. Failure and stall

- [ ] 9.1 Classify failures as retryable, terminal, or isolated, and apply the retry policy; verify an unreadable input produces exactly one attempt and a transient failure produces a retry
- [ ] 9.2 Isolate a failed render so the job continues; verify one failed clip alongside three successful ones reports one clip failure and a completed job
- [ ] 9.3 Enforce per-step time limits using monotonic elapsed time and fail a stalled step; verify a deliberately hung step is failed within its limit and its lane is reused
- [ ] 9.4 Exempt a suspended host from spurious timeouts by reconciling on resume; verify a simulated suspend does not fail steps whose processes are still alive

## 10. Admission

- [ ] 10.1 Refuse a job at admission when free disk is below the configured reserve, naming measured free space and the reserve; verify no artifacts are written for a refused job
- [ ] 10.2 Return a job identifier from submission without starting pipeline work; verify the response completes before any child process exists

## 11. Integration checks

- [ ] 11.1 End to end: submit a video, observe streamed progress, keep one clip, receive its render, and confirm the job completes; verify every state appears on the stream exactly once
- [ ] 11.2 Run the same scenario and kill the process mid-transcription; verify the restart resumes, does not repeat the completed steps, and the stream remains consistent for a reconnecting client
- [ ] 11.3 Submit two videos at once and confirm the GPU lane serializes while CPU and render work proceeds; verify no step pair violates a lane limit in the recorded step log

## Workflow follow-up

- Archive the change once the crash-restart and cancellation scenarios pass against a real encoder, not only a stub.
