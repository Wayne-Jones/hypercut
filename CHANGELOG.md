# Changelog

All notable changes to this project will be documented in this file.

## [0.1.1](https://github.com/Wayne-Jones/hypercut/compare/v0.1.0...v0.1.1) (2026-12-04)


### Bug Fixes

* **readme:** dummy patch update ([df2faca](https://github.com/Wayne-Jones/hypercut/commit/df2faca53af96ee6ee012ab77b684a0931cda6d6))
* **readme:** dummy patch update to trigger release-please ([fcaed08](https://github.com/Wayne-Jones/hypercut/commit/fcaed08105d0c2dda658f7d3f7b9c5ecdc010ada))

## 0.1.0 (2026-12-04)

### Features

- add Playwright smoke tests for app integration [skip ci] ([10fee30](https://github.com/Wayne-Jones/hypercut/commit/10fee300e3e8ec13560ad5ab73126c110d7dd792))
- add Playwright smoke tests for app integration [skip ci] ([e2fec39](https://github.com/Wayne-Jones/hypercut/commit/e2fec398e92cf982b76c20d091a5790246c60750))
- **composition:** add composition package with marker component ([ecbf25d](https://github.com/Wayne-Jones/hypercut/commit/ecbf25db9e16ae1c61a22077250aa6d6c292acc0))
- **foundation:** add pnpm workspace, root tsconfig, .npmrc, and baseline gitignore ([758a3b7](https://github.com/Wayne-Jones/hypercut/commit/758a3b779f09b83f0299fc7aebe659500f1abf28))
- **server:** add server workspace with hono, health endpoint, and config test ([8ea417a](https://github.com/Wayne-Jones/hypercut/commit/8ea417aee058146213f0d4f86e26bd28e968532f))
- **server:** complete server vertical with typed config and tests ([42ba9fd](https://github.com/Wayne-Jones/hypercut/commit/42ba9fd9163957801dedaab921141358402cbb4d))
- **shared:** add shared package with zod contracts and config defaults ([e1d645e](https://github.com/Wayne-Jones/hypercut/commit/e1d645e85943db06cb37af556392578c2086be64))
- **web:** configure playwright multi-server webServer ([8dda982](https://github.com/Wayne-Jones/hypercut/commit/8dda982e2a7f9f631c673d2582298cf1601bf8cd))
- **web:** initialize web app with Vite, React, Tailwind, TanStack Query ([d89fdeb](https://github.com/Wayne-Jones/hypercut/commit/d89fdeb88f907ed6174695a64b73449d709deb4f))
- **web:** integrate composition marker into web app ([bb6c98b](https://github.com/Wayne-Jones/hypercut/commit/bb6c98bf677f1d98988e61a03decd6e97c87fd5a))

### Bug Fixes

- **husky:** improve pre-commit hook error handling for formatting and linting ([ba7fb9e](https://github.com/Wayne-Jones/hypercut/commit/ba7fb9e4fe364a36ae9e4f235ca78170216c8615))
- **server:** change test script to vitest run and add oxlint-disable for no-console ([ef704a8](https://github.com/Wayne-Jones/hypercut/commit/ef704a8c848eab2ffbcb62e9be49a9bb5ccc845c))
- **shared:** add default export condition for playwright spec loader ([10b7cd3](https://github.com/Wayne-Jones/hypercut/commit/10b7cd3005a4fcb1cee6e1aa806a30f6f178ea33))
- **web:** bind vite dev server to 127.0.0.1 for playwright readiness probe ([875b092](https://github.com/Wayne-Jones/hypercut/commit/875b09292c5049746a4fd1e6c14a74558385035f))

## [0.1.0] - Unreleased

### Added

### Changed

### Deprecated

### Removed

### Security

### Notes

---

This is the initial changelog. As you make commits with conventional commit format,
the `git-cliff` tool will automatically generate changelog entries.

For version tracking:

- **MAJOR** (breaking changes): Increment major version (e.g., 1.0.0 → 2.0.0)
- **MINOR** (new features): Increment minor version (e.g., 1.0.0 → 1.1.0)
- **PATCH** (bug fixes, docs, chore): Increment patch version (e.g., 1.0.0 → 1.0.1)

When a PR is merged to `main`, update the version in `package.json` accordingly.
