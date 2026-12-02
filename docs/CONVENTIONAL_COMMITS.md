# Conventional Commits

This repository uses [Conventional Commits](https://www.conventionalcommits.org/) for structured, semantic commit messages that enable automated changelog generation and version tracking.

## Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Type

The type must be one of:

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, minification)
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `chore`: Any change to files that are not mentioned in other categories
- `revert`: Reverts a previous commit

### Scope

The scope is a description of what this commit affects (e.g., `openspec`, `api`, `frontend`, `backend`). The scope should be short and descriptive.

### Description

The description should be a short, imperative description of the change. Use the imperative mood ("move the cursor", not "moving the cursor").

### Body

Optional. Provide additional context about the changes if necessary.

### Footer

Optional. Contains metadata for automatic processing, typically in the format `BREAKING CHANGE:` or `BREAKING:` followed by details about the breaking change.

## Examples

### Feature

```
feat(openspec): add project scaffolding proposal

Initial project scaffolding with openspec framework integration.
```

### Bug Fix

```
fix(api): resolve authentication token expiration

Users were experiencing 401 errors after token refresh.
```

### Documentation

```
docs(README): update installation instructions

Updated npm install commands for Windows and macOS.
```

### Refactor

```
refactor(openspec): simplify change verification flow

Removed redundant validation steps in verify-change workflow.
```

### Breaking Change

```
feat(api): add rate limiting endpoint

BREAKING CHANGE:
Existing /api/limit routes are now deprecated and will be removed in v2.0.0
```

**Note:** In commitlint 21.x, breaking changes must be on a new line after the header (not after a colon).

## Version Bumping Rules

When a PR is merged to `main`, update the version in `package.json`:

- **MAJOR** (`feat!:` or `BREAKING CHANGE:` on new line) → Increment major version (e.g., 1.0.0 → 2.0.0)
- **MINOR** (`feat:`) → Increment minor version (e.g., 1.0.0 → 1.1.0)
- **PATCH** (`fix:`, `chore:`, `docs:`) → Increment patch version (e.g., 1.0.0 → 1.0.1)

## Automatic Commands

This repository includes automated commands to help manage changes:

- `opsx-apply`: Create a new change artifact from a proposal
- `opsx-continue`: Continue working on an existing change
- `opsx-explore`: Explore requirements for a new feature
- `opsx-propose`: Propose a new change with all artifacts
- `opsx-sync`: Sync delta specs to main specs
- `opsx-verify`: Verify implementation matches spec
- `opsx-archive`: Archive a completed change

## Changelog Generation

Commit messages are automatically parsed to generate CHANGELOG.md using Release-Please. After a release PR is merged, Release-Please automatically creates the changelog and GitHub release.

## Best Practices

- Always write clear, descriptive commit messages
- Use the correct type for your changes
- Keep the scope specific and meaningful
- Document breaking changes clearly with `BREAKING CHANGE:` footer
- Follow the pattern consistently across all commits
- One logical change per commit (atomic commits)
- Use imperative mood in commit messages
