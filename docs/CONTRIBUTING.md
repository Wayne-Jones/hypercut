# Contributing to Hypercut

This document outlines the version tracking and commit conventions used in this project.

## Version Tracking

This project uses **Conventional Commits** and **Release-Please** to automatically track changes, generate changelogs, and manage versions.

### Version Bumping Rules

Release-Please automatically determines the appropriate version bump based on commit types:

- **MAJOR** (`feat!:` or `BREAKING CHANGE:` footer) → Increment major version (e.g., 1.0.0 → 2.0.0)
- **MINOR** (`feat:`) → Increment minor version (e.g., 1.0.0 → 1.1.0)
- **PATCH** (`fix:`, `chore:`, `docs:`) → Increment patch version (e.g., 1.0.0 → 1.0.1)

### Commit Message Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Examples

```bash
# New feature
feat(openspec): add project scaffolding proposal

# Bug fix
fix(api): resolve authentication token expiration

# Documentation
docs(README): update installation instructions

# Refactoring
refactor(openspec): simplify change verification flow

# Breaking change
feat(api): add rate limiting endpoint

BREAKING CHANGE: Existing /api/limit routes are now deprecated
```

## Workflow

### 1. Make Your Changes

1. Create a branch: `git checkout -b feature/your-feature`

### 2. Commit with Conventional Commits

1. Write a clear commit message following the format above
2. The pre-commit hook will automatically:
   - Run `oxfmt` to auto-format your code
   - Run `oxlint` to lint your code
   - Validate your commit message format
3. If any checks fail, fix the issues and commit again

### 3. Create Release PR

1. Push your commits to the repository
2. Release-Please will automatically create a release PR
3. Review the PR in GitHub
4. Merge the PR when ready

### 4. After Merging

After the release PR is merged to `main`, Release-Please will automatically:

- Update the version in `package.json`
- Create a git tag (e.g., `v1.1.0`)
- Generate the changelog in `CHANGELOG.md`
- Create a GitHub Release

## Pre-commit Hooks

The following hooks are configured:

- **pre-commit**: Runs `oxfmt`, `oxlint`, and validates commit message format

## Tools

This project uses the following tools:

- **commitlint**: Validates commit message format
- **oxlint**: Lints JavaScript/TypeScript code
- **oxfmt**: Auto-formats code
- **Release-Please**: Automates version tracking, tags, changelogs, and releases

## Best Practices

- Always write clear, descriptive commit messages
- Use the correct type for your changes
- Keep the scope specific and meaningful
- Document breaking changes clearly with `BREAKING CHANGE:` footer
- Follow the pattern consistently across all commits
- One logical change per commit (atomic commits)
- Use imperative mood in commit messages
