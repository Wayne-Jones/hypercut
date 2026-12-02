# Spec Delta

## Purpose

Owns the machine contract: provisioning, boot preflight, version recording, network posture, and the data and log contracts that make the application runnable and diagnosable on one Windows machine.

## ADDED Requirements

### Requirement: One command provisions the machine

The system SHALL provide a single provisioning command that fetches or verifies every pinned artifact with checksums and reports anything missing or mismatched.

#### Scenario: Clean machine

- **WHEN** provisioning runs against an empty data directory
- **THEN** every pinned artifact is fetched, checksum-verified, and reported

#### Scenario: Corrupt artifact

- **WHEN** a previously fetched artifact fails its checksum
- **THEN** provisioning names the file and refetches or fails, never loads it

### Requirement: Boot preflight names its failures

The system SHALL verify toolchain versions, FFmpeg availability at the configured minimum, driver support, data directory writability, and port availability before serving, and SHALL refuse to start naming the failed check and its remedy.

#### Scenario: Old FFmpeg in PATH

- **WHEN** the resolved FFmpeg is below the configured minimum
- **THEN** boot fails naming the found version and the minimum

#### Scenario: Unwritable data directory

- **WHEN** the data directory cannot be created or written
- **THEN** boot fails naming the directory

#### Scenario: Port occupied

- **WHEN** the configured port is in use
- **THEN** boot fails naming the port

### Requirement: The preflight is runnable standalone

The system SHALL expose the boot checks as a standalone doctor command with the same checks and messages.

#### Scenario: Doctor run

- **WHEN** the doctor command runs on a healthy machine
- **THEN** every check passes with its resolved value shown

### Requirement: Resolved versions are recorded and exposed

The system SHALL record the resolved version of FFmpeg, ffprobe, both runtime binaries, every loaded model, and the toolchain at startup, and SHALL expose them through health.

#### Scenario: Health read

- **WHEN** health is queried on a running server
- **THEN** the response includes every resolved tool version

### Requirement: Network posture is loopback-only

The system SHALL bind only to the loopback interface on one configurable port and SHALL NOT accept connections from other machines.

#### Scenario: Remote connection

- **WHEN** a request arrives from another machine on the LAN
- **THEN** it is refused

### Requirement: The data directory has a contract

The system SHALL use a default data directory location, honor an override, create the layout on first run, and keep sources, job artifacts, clips, models, binaries, and logs in defined places.

#### Scenario: First run

- **WHEN** the server starts against an empty override directory
- **THEN** the full layout is created and reported

### Requirement: Logs are structured and local

The system SHALL write structured logs to the console and a file, with level configurable, and SHALL NOT require log rotation infrastructure.

#### Scenario: Log inspection

- **WHEN** an operation completes
- **THEN** its structured log lines appear in both the console and the file

### Requirement: Start and stop are manual

The system SHALL document manual start and stop commands and SHALL NOT install a service or autostart entry.

#### Scenario: Clean shell start

- **WHEN** the documented start command runs in a clean shell
- **THEN** the server starts and reports healthy without further steps

### Requirement: Toolchain versions are pinned

The system SHALL declare required runtime and package manager versions, and SHALL fail boot on a mismatch.

#### Scenario: Wrong runtime major

- **WHEN** the server starts on an unsupported runtime major
- **THEN** boot fails naming the required version
