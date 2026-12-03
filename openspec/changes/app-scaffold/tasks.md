# Tasks

## 1. Workspace foundation

- [x] 1.1 Create pnpm-workspace.yaml declaring the four workspaces and the lifecycle-script allow-list policy; verify install recognizes every workspace
- [x] 1.2 Add .npmrc with engine-strict and exact-version defaults; verify install under an unsupported runtime major fails naming the requirement
- [x] 1.3 Create the base tsconfig and per-workspace configs with project references; verify the root typecheck walks all workspaces and passes on stubs

## 2. Shared package

- [x] 2.1 Initialize packages/shared with zod and the placeholder contracts (health response, marker payload); verify both applications import it and typecheck
- [x] 2.2 Prove contract enforcement by introducing a deliberate misuse in one consumer; verify the typecheck gate fails naming the file, then revert

## 3. Server vertical

- [x] 3.1 Initialize apps/server with hono, @hono/node-server, @hono/zod-openapi, and pino; implement the health endpoint bound to loopback returning the shared schema; verify it responds
- [x] 3.2 Add the typed configuration accessor with recorded defaults; verify unset variables return defaults and an invalid value fails naming the variable
- [x] 3.3 Add one unit test in apps/server; verify the gate runs it

## 4. Web vertical

- [ ] 4.1 Initialize apps/web with vite, react, Tailwind (CSS-first), and TanStack Query; render a page importing the shared marker; verify it displays in the browser
- [ ] 4.2 Enable the React Compiler through the Vite plugin with the exact oxc-transform-react pin; verify the page renders without compiler errors and that an out-of-range binding fails install
- [ ] 4.3 Configure the dev proxy from the web dev server to the API; verify an API fetch from the page succeeds in dev

## 5. Composition package

- [ ] 5.1 Initialize packages/composition dependency-free with a marker component; verify apps/web imports and renders it

## 6. Quality gates

- [ ] 6.1 Wire the root gate command running format check, type-aware lint, typecheck, and unit tests across all workspaces; verify all four pass on the scaffold tree
- [ ] 6.2 Prove failure visibility by adding a formatting violation, a lint violation, and a type error one at a time; verify each gate fails naming the file, then revert

## 7. Smoke test

- [ ] 7.1 Configure Playwright at the root to boot the server and web pair; add a smoke test that reaches health through the dev proxy and asserts the shared schema shape; verify it passes

## 8. Repository baseline

- [ ] 8.1 Add .gitignore covering dependencies, build outputs, runtime data, model and binary caches, and .env; verify version control stays clean after install, gates, and the smoke test
- [ ] 8.2 Create the initial commit containing source, configuration, and the spec set; verify the commit exists and the tree is clean

## Workflow follow-up

- Archive the change once a fresh clone passes install, gates, and the smoke test with no manual steps.
