# Tasks

## 1. Artifact provisioning

- [ ] 1.1 Add `scripts/fetch-models.ts` that pins the llama.cpp release tag, the whisper.cpp release tag, each model repository revision, and a SHA-256 for every artifact; verify by running it into an empty directory and confirming every file exists and matches its checksum
- [ ] 1.2 Resolve binary and model paths to absolute paths under the configured data directory and reject floating references such as `latest`; verify a float reference fails startup with a named error

## 2. Runtime supervision

- [ ] 2.1 Launch `llama-server` as a supervised child process with pinned flags (full offload, flash attention, 8k context, projector path); verify `/v1/models` responds after launch
- [ ] 2.2 Add liveness and readiness probes; verify readiness is false before both models load and true after, and that liveness stays true throughout
- [ ] 2.3 Restart a crashed runtime and fail the in-flight job with a retryable error; verify by killing the child during a request and confirming the job fails cleanly instead of hanging

## 3. Scoring client

- [ ] 3.1 Implement the scoring request using the server's JSON-schema response format; verify a fixed prompt returns schema-valid output with no prose or code fences
- [ ] 3.2 Retry once on schema violation, then apply the deterministic fallback; verify with a forced violation that exactly one retry occurs and the fallback score is used
- [ ] 3.3 Reject image content when no projector is configured; verify the text-only configuration returns the named projector error rather than an empty result

## 4. Startup validation

- [ ] 4.1 Verify device, model files, projector, and free disk space before opening the server socket; verify each failure by hiding one artifact at a time and confirming the message names that check
- [ ] 4.2 Load both models at startup and enforce the VRAM ceiling; verify the failure message reports measured allocation alongside the ceiling, and that a within-budget run reports the allocation through health

## 5. Sequential execution

- [ ] 5.1 Serialize transcription before scoring in the job runner; verify with a test that asserts the observed call order

## 6. Measurement spike

- [ ] 6.1 Implement `scripts/spike-llm.ts` recording tokens per second, prefill duration, time to first token, and peak VRAM for a fixed prompt and a fixed five-frame image set; verify it writes a result artifact containing all four metrics
- [ ] 6.2 Run the spike on the target machine and record the results with the model identifiers and binary release tags; verify the recorded peak VRAM is below the configured ceiling

## 7. Integration checks

- [ ] 7.1 End-to-end: start the server, score one candidate with five frames, stop the server; verify health reported `model_loaded` and no out-of-memory error occurred
- [ ] 7.2 Document the provisioning, startup, and spike commands in a runbook; verify each command runs as written in a clean shell

## Workflow follow-up

- Archive the change after the spike results are recorded and the runbook commands verified.
