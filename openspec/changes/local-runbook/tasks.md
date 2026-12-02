# Tasks

## 1. Provisioning

- [ ] 1.1 Extend the provisioning command to fetch and checksum the VAD and diarization models alongside existing artifacts; verify a clean directory provisions fully and a corrupted file is named and refetched or refused
- [ ] 1.2 Verify toolchain versions during provisioning (runtime major, package manager); verify a wrong major is reported

## 2. Preflight

- [ ] 2.1 Build the shared check table (FFmpeg minimum, ffprobe, driver support, data directory, port, toolchain) used by both boot and doctor; verify each failure names itself and its remedy
- [ ] 2.2 Enforce the FFmpeg floor and record the resolved full version; verify a planted old FFmpeg fails boot with both versions in the message
- [ ] 2.3 Verify the driver check names the found state against the expected CUDA support
- [ ] 2.4 Verify boot against an unwritable data directory and an occupied port, each failing with a named message

## 3. Doctor and health

- [ ] 3.1 Expose the preflight as a standalone doctor command printing resolved values; verify it passes on a healthy machine and fails with the same messages as boot
- [ ] 3.2 Expose resolved tool versions through health; verify FFmpeg, ffprobe, both runtime binaries, and every loaded model appear

## 4. Environment contracts

- [ ] 4.1 Implement the data directory default, override, and first-run layout; verify a fresh override directory is created and reported
- [ ] 4.2 Configure structured logging to console and file with configurable level; verify a job's lines appear in both
- [ ] 4.3 Enforce loopback-only binding on the configurable port; verify a LAN-originated request is refused
- [ ] 4.4 Verify start and stop work in a clean shell with no service or autostart installed

## 5. Integration checks

- [ ] 5.1 On a machine matching the target, run provision, doctor, boot, one full job, and stop; verify every step needed no undocumented manual action
- [ ] 5.2 Break one environmental prerequisite (PATH FFmpeg, data dir permission), re-run boot, and verify the named failure and remedy are sufficient to fix it

## Workflow follow-up

- Archive the change once a clean machine goes from nothing to a healthy server with one completed job using only documented commands.
