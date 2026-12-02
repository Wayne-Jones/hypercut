# Spec Delta

## Purpose

Owns everything between a user's file and a trusted, playable, analyzable source: admission, integrity, probing, storage, and retention.

## ADDED Requirements

### Requirement: Admission limits are enforced before storage

The system SHALL refuse a submission that exceeds the configured duration or size caps, or that omits required attributes, before writing media bytes, naming the reason.

#### Scenario: Oversized file

- **WHEN** a submission declares or delivers a file larger than the configured cap
- **THEN** the upload is refused naming the cap, and no source is persisted

#### Scenario: Overlong video

- **WHEN** a probed duration exceeds the configured duration cap
- **THEN** the source is rejected naming the cap, and no analysis begins

### Requirement: Disk reserve at admission

The system SHALL refuse an upload when free disk is below the configured reserve sized for the largest permitted source, naming measured free space and the reserve.

#### Scenario: Low disk

- **WHEN** an upload arrives and free disk is below the reserve
- **THEN** the upload is refused with both numbers, and no artifacts are written

### Requirement: Integrity is established on arrival

The system SHALL compute a content hash while the upload streams to disk and SHALL treat the hash as the source's identity for dedupe and caching.

#### Scenario: Re-upload of identical content

- **WHEN** a file is uploaded whose hash matches an existing source
- **THEN** the existing source is returned without re-probing or re-storing

#### Scenario: Aborted transfer

- **WHEN** the client disconnects mid-upload
- **THEN** the partial file is discarded and no source row exists

### Requirement: Every stored source has a probe record

The system SHALL record duration, nominal frame rate, variable-frame-rate flag, dimensions, rotation, video codec, and audio codec for every stored source.

#### Scenario: Probe read

- **WHEN** a stored source is queried
- **THEN** its probe record contains every listed field

### Requirement: Unusable media is rejected with a reason

The system SHALL refuse media that cannot be decoded or that has no audio stream, naming the defect.

#### Scenario: Corrupt file

- **WHEN** a probed file yields no decodable video stream
- **THEN** the source is rejected naming the decode failure

#### Scenario: No audio

- **WHEN** a probed file has no audio stream
- **THEN** the source is rejected naming the missing audio

### Requirement: Stored sources are seekable

The system SHALL store every source with its index positioned for network seeking, using a lossless remux.

#### Scenario: Player seeks deep into a long source

- **WHEN** a review client seeks near the end of a 60-minute source
- **THEN** playback begins without downloading the preceding content

### Requirement: Ingest never re-encodes

The system SHALL NOT re-encode, rescale, or alter frame timing at ingest, and SHALL preserve variable frame rate in the stored source.

#### Scenario: Variable frame rate source

- **WHEN** a variable-frame-rate recording is ingested
- **THEN** it is stored with original timing and the variable-frame-rate flag set

### Requirement: Retention deletes sources only when safe

The system SHALL delete an unstarred source when every kept clip it produced is rendered and no step is pending, and SHALL retain a source while any of its renders could still be retried or while it is starred.

#### Scenario: Source deleted after renders

- **WHEN** all kept clips of a source are rendered and the source is unstarred
- **THEN** the stored source file is deleted and its probe record remains queryable

#### Scenario: Starred source survives

- **WHEN** a source is starred
- **THEN** retention does not delete it regardless of render state

#### Scenario: Failed render blocks deletion

- **WHEN** a render step is failed and retryable
- **THEN** the source is retained

### Requirement: Sources are referenced by identifier

The system SHALL reference sources by identifier with a resolver that returns a local path, and SHALL fail with a named error for an unknown or unresolvable source.

#### Scenario: Resolver called

- **WHEN** a pipeline stage requests a source path by identifier
- **THEN** it receives the local path of the stored media

#### Scenario: Unknown kind

- **WHEN** a source record references a resolver kind that does not exist
- **THEN** the resolution fails naming the kind

### Requirement: Upload transport is a single raw stream

The system SHALL accept media as one raw request body with metadata in headers or query parameters, and SHALL accept only connections from the local machine.

#### Scenario: Metadata supplied

- **WHEN** an upload is submitted with original filename and content type
- **THEN** both are stored on the source record
