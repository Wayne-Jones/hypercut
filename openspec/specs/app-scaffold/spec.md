# app-scaffold Specification

## Purpose

Owns the repository skeleton: workspace structure, toolchain pins and their enforcement, the lifecycle-script policy, quality gates, the shared contract boundary, the dev vertical, and the baseline that makes the repository recoverable.

## Requirements

### Requirement: Workspace layout builds as installed

The system SHALL be a pnpm workspace with the declared application and shared packages, and a fresh clone SHALL typecheck and build every workspace with no manual steps.

#### Scenario: Fresh clone

- **WHEN** a fresh clone runs install followed by the typecheck and build gates
- **THEN** every workspace passes

#### Scenario: No phantom scripts

- **WHEN** the root manifest's scripts are inspected
- **THEN** every script resolves to a file or workspace that exists

### Requirement: Toolchain versions are pinned and enforced at install

The system SHALL pin the runtime, package manager, and compiler to exact versions, and SHALL block installation on a mismatch.

#### Scenario: Wrong runtime major

- **WHEN** install runs under an unsupported runtime major
- **THEN** it fails naming the required version

#### Scenario: Wrong package manager

- **WHEN** install is invoked through a different package manager
- **THEN** the pinned manager declaration is enforced and installation does not proceed under the wrong one

### Requirement: Lifecycle scripts run only from an explicit allow-list

The system SHALL execute dependency lifecycle scripts only for explicitly allow-listed packages, and SHALL surface blocked scripts instead of running them silently.

#### Scenario: Unlisted native dependency

- **WHEN** a dependency with a lifecycle script is added without an allow-list entry
- **THEN** install completes but reports the script as blocked, and the script does not execute

#### Scenario: Allow-listed dependency

- **WHEN** an allow-listed dependency installs
- **THEN** its script runs and its build output is present

### Requirement: One command runs every quality gate

The system SHALL provide a single command that runs format check, type-aware lint, typecheck, and unit tests across all workspaces, and it SHALL pass on the scaffold tree.

#### Scenario: Gates on a clean tree

- **WHEN** the gate command runs on the scaffold tree
- **THEN** all four gates pass

#### Scenario: Type error introduced

- **WHEN** a file containing a type error is added
- **THEN** the typecheck gate fails naming the file

### Requirement: Shared contracts live in one place

The system SHALL define cross-boundary data contracts as schemas in the shared package, imported by both applications, and SHALL NOT duplicate contract types across workspaces.

#### Scenario: Contract consumed on both sides

- **WHEN** a shared contract changes
- **THEN** each application fails typecheck if its usage no longer conforms, and passes when it does

### Requirement: A minimal dev vertical runs and is smoke-tested

The system SHALL serve a health endpoint from the API workspace bound to loopback, serve a page from the web workspace in dev with API requests proxied, and exercise the pair with an automated end-to-end smoke test.

#### Scenario: Smoke test passes

- **WHEN** the smoke test runs
- **THEN** it boots the pair, reaches the health endpoint through the dev proxy, and asserts the response conforms to the shared schema

### Requirement: Environment configuration is typed and defaulted in one place

The system SHALL read configuration through a single typed accessor with recorded defaults, and SHALL NOT read environment variables ad hoc across the codebase.

#### Scenario: Unset variable

- **WHEN** a configured variable is unset
- **THEN** the accessor returns the recorded default

#### Scenario: Provided variable

- **WHEN** a variable is set to a valid value
- **THEN** the accessor returns the provided value

#### Scenario: Invalid variable

- **WHEN** a variable is set to a value that fails its validation
- **THEN** startup fails naming the variable

### Requirement: The repository baseline is committable

The system SHALL ignore generated artifacts, dependencies, runtime data, and machine-local caches, and SHALL establish the initial commit.

#### Scenario: Clean status after gates

- **WHEN** install, gates, and the smoke test have run
- **THEN** version control reports no generated artifacts as untracked

#### Scenario: Baseline exists

- **WHEN** the repository history is inspected after this change
- **THEN** the initial commit contains source, configuration, and the spec set
