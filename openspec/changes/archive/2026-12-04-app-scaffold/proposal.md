# Proposal

## Why

Eight capability changes specify behavior that must live somewhere: each needs a workspace to hold code, a pinned toolchain to compile it, and quality gates that keep it honest. The repo has a truthful root manifest and a complete spec set, but no structure to implement into. This change creates the skeleton every other change fills in, with gates that keep prose from substituting for verified behavior.

## What Changes

- Establish the pnpm workspace: `apps/server`, `apps/web`, `packages/shared`, `packages/composition`.
- Pin the toolchain exactly (Node 26, pnpm 12.25.1, TypeScript 7.0.2) and enforce it at install time.
- Install the core stack with exact versions; defer other libraries to their owning capabilities via a deferral ledger.
- Enable the React Compiler through the Vite plugin with the exact Oxc binding pin.
- Wire one-command quality gates - format check, type-aware lint, typecheck, unit tests - green on the scaffold tree.
- Establish the shared-schema boundary: cross-boundary contracts are Zod schemas in `packages/shared`, imported by both applications, never duplicated.
- Provide a minimal dev vertical - health endpoint, marker page, dev proxy - exercised by a Playwright smoke test.
- Establish the typed environment accessor and the repository baseline (`.gitignore`, initial commit), so the repo becomes recoverable for the first time.

Out of scope: any pipeline behavior, CI, container packaging, the data-directory contract's values (`local-runbook`), and model provisioning (`local-inference-runtime`).

## Capabilities

### New Capabilities

- `app-scaffold`: owns the workspace structure, toolchain pins and their enforcement, the lifecycle-script policy, quality gates, the shared contract boundary, the dev vertical, and the repository baseline.

### Modified Capabilities

None. No existing spec covers repository structure or tooling.

## Impact

- The first installable, testable, committable tree; unblocks `local-inference-runtime`, whose scripts and server code are the first to land in it.
- Records the dev-time port default and loopback posture that `local-runbook` enforces at boot.
- Deferral ledger: `@techstark/opencv-js` deferred to `candidate-detection`; Remotion dependencies to the composition work; `onnxruntime-node` to `transcription-reframe`.
