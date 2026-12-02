# Tasks

## 1. Upload path

- [ ] 1.1 Implement the raw PUT endpoint streaming to a `.part` file with on-the-fly hashing, byte counting, and atomic rename; verify an aborted upload leaves no `.part` file and no source row
- [ ] 1.2 Enforce the size cap during the stream and the duration cap from the probe; verify a 5 GB attempt is refused mid-stream naming the cap
- [ ] 1.3 Require filename and content type with the upload and store both; verify a submission missing content type is rejected naming the attribute

## 2. Probe and storage

- [ ] 2.1 Probe with one JSON ffprobe call and canonicalize the record (integer ms, float fps, VFR flag, rotation); verify every recorded field on a real phone recording
- [ ] 2.2 Remux copy-only with the index moved to the front unless already faststart MP4; verify a deep seek on the stored file returns media without sequential download
- [ ] 2.3 Reject undecodable media, audio-less media, and codecs that cannot sit in the container, each naming the defect; verify with a corrupt file, a silent video, and a ProRes MOV
- [ ] 2.4 Store content-addressed with the probe record beside the media; verify a re-upload of the same bytes returns the existing source without re-probing

## 3. Disk accounting

- [ ] 3.1 Refuse admission when free disk is below the reserve sized from the caps; verify the refusal names measured free space and the reserve
- [ ] 3.2 Sweep stale `.part` files at startup; verify a planted orphan from a simulated crash is removed

## 4. Retention

- [ ] 4.1 Implement the deletable condition (unstarred, all renders terminal-successful, no pending retry); verify deletion after a fully rendered job and retention while a retry is pending
- [ ] 4.2 Star and unstar a source; verify a starred source is never deleted and unstarring re-enables retention

## 5. Source abstraction

- [ ] 5.1 Resolve sources by identifier to a local path; verify the pipeline receives the path and an unknown resolver kind fails naming the kind

## 6. Integration checks

- [ ] 6.1 Upload a real 60-minute recording on loopback; verify probe, seekability, hash dedupe on a second upload, and no transient file left behind
- [ ] 6.2 Verify the stored source plays in the review player with correct rotation and duration matching the probe record

## Workflow follow-up

- Archive the change once a real upload round-trips through probe, remux, dedupe, and retention without manual cleanup.
