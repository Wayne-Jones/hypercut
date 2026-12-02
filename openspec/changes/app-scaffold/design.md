# Design

## Context

See `proposal.md` - Why. Constraints that shape the approach:

- Windows-first machine contract (`local-runbook`); Node 26 bundles SQLite with FTS5 enabled, so no native database dependency.
- Toolchain settled and verified in the stack decisions: pnpm 12.25.1, TypeScript 7.0.2, oxlint 1.96 with type-aware rules, oxfmt 0.81, Vitest 5, Playwright 1.65.
- React Compiler is enabled through `@vitejs/plugin-react` 6.3.0 (`compiler: true`), which delegates to `oxc-transform-react`; the plugin's peer range excludes the newest binding, so the binding is pinned exactly at 0.156.0.
- All eight capability changes assume this structure exists; none of them owns "create the workspace".

## Goals / Non-Goals

**Goals:**

- A tree where install, gates, and the smoke test all pass with no manual steps on the target machine.
- Contract drift made impossible by construction: one schema, two consumers.
- Exact pins, so every later measurement is attributable to a known toolchain.
- Cross-platform-safe scripts from day one - no shell one-liners with environment-variable syntax.

**Non-Goals:**

- Any pipeline behavior, any endpoint beyond health, any UI beyond a marker page.
- CI (no remote repository exists) and container packaging (out of scope).
- The data-directory contract and its values (`local-runbook` owns those).
- Installing deferred libraries: `@techstark/opencv-js` (candidate-detection), Remotion (composition work), `onnxruntime-node` (transcription-reframe).

## Decisions

### D1. Four workspaces, fixed now

`apps/server` (Hono API, job runner, pipeline steps), `apps/web` (React + Vite + Tailwind + TanStack Query), `packages/shared` (Zod contracts), `packages/composition` (the future Remotion composition).

The composition package is declared now, dependency-free, with a marker component. Preview runs in the browser and render runs on the server, and both must import the same components - declaring the boundary today prevents a structural move after render code exists.

### D2. TypeScript 7 via project references

One base config; each workspace extends it; the root typecheck walks references. The typecheck gate is CLI-only by design: editor integration varies, the gate does not.

### D3. Exact pins and install-time enforcement

`packageManager` already pins pnpm 12.25.1 in the root manifest. `.npmrc` sets `engine-strict=true` so the engines range (Node >= 26) fails install instead of warning. Dependencies install with exact versions: hono 4.13, `@hono/node-server` 2.1, `@hono/zod-openapi` 1.6, zod 4, pino 10, react 19.3, vite 8.4, tailwind 4.3, `@tanstack/react-query` 5, vitest 5, playwright 1.65, oxlint 1.96 with the type-aware bridge, oxfmt 0.81 (pinned - still 0.x), typescript 7.0.2.

### D4. React Compiler wiring

The web workspace configures the Vite plugin with `compiler: true`; `oxc-transform-react` is pinned exactly at 0.156.0 because the plugin's peer range excludes newer bindings. A marker render in the web workspace exercises the pipeline end to end, and an out-of-range binding fails install loudly rather than silently disabling the compiler.

### D5. Dev-time network defaults

Recorded default: API on 127.0.0.1:8787 (configurable through the accessor); Vite dev server on loopback with a proxy for API paths. These are dev conveniences - boot-time loopback enforcement belongs to `local-runbook`. The scaffold's obligation is narrower: never introduce a second port.

### D6. The gate command

One root script runs, in order: oxfmt check, oxlint (type-aware), typecheck, unit tests - recursively across workspaces. Playwright runs separately because it boots processes; keeping it out of the default gate keeps the gate fast enough to run after every edit.

### D7. Configuration accessor

One module exports a frozen, validated configuration built from environment variables with recorded defaults (port, log level, pass-through of the data-directory override). Values owned by other capabilities are read through the same accessor but defined by those changes - the pattern is central here, the values are not.

### D8. Lifecycle-script policy

pnpm 12 blocks dependency build scripts by default. The allow-list starts empty: the scaffold's dependency set ships prebuilt bindings and needs no build scripts. Establishing the policy now - where entries live, how blocked scripts surface - means the first native dependency (`onnxruntime-node`, arriving with `transcription-reframe`) lands as a reviewed allow-list entry rather than a surprise.

### D9. Repository baseline

`.gitignore` covers `node_modules/`, build outputs, runtime data directories, model and binary caches, and `.env`. The final task creates the initial commit containing source, configs, and the spec set - the repository currently has zero commits, so nothing is recoverable until this lands.

## Risks / Trade-offs

- **TypeScript 7 tooling edges** → the runtime path is unaffected (the test runner transforms independently of the compiler), and the typecheck gate uses the pinned compiler, keeping the gate deterministic even if editor tooling lags.
- **Oxc binding pin friction** → the exact pin is the point; updates are a deliberate act that must respect the plugin's peer range, and the gate catches a silent mismatch.
- **Tailwind 4 CSS-first configuration** → differs from v3-style config files; the marker page exercises it so setup errors surface at gate time, not in later capabilities.
- **Blocked-script surprises** → the policy plus an install verification make the first allow-list entry a visible decision.
- **Playwright process orchestration on Windows** → the config boots both processes with explicit cleanup; if that proves flaky, the fallback is a small compose script, not shell one-liners.
- **Gate runtime cost** → the four gates on a scaffold tree run in seconds; if they slow down as code lands, caching comes later, never gate removal.

## Migration Plan

No existing code. Sequence: workspace manifests and configs, shared package, server health, web page, composition marker, gates, smoke test, baseline commit - each step ending with the gate command green. Rollback is deleting the added files; the spec set is untouched.

## Open Questions

- Whether the dev proxy should extend to production-like local runs or wait for `local-runbook`'s single-port story (recorded: dev-only proxy now).
- Playwright browser channel (bundled Chromium vs system Chrome) - recorded as bundled for determinism; revisited only if a machine constraint forces it.
