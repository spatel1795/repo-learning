# 0004: The skill writes the course; the CLI checks and builds it

**Status**: accepted. Supersedes [0002](0002-standalone-cli-generator.md).
[0005](0005-tour-review.md) supersedes the Reviewer tool allowance and the two-stop rule for direct tours.

## Decision

repo-learning is a **Claude Code plugin** with two halves and one seam between them:

- **Judgment** (skill + agents): read the repo, plan the course, write lessons, fix review findings. `skills/repo-learning/SKILL.md` drives the `explorer`, `planner`, `lesson-writer`, and `reviewer` agents.
- **Exactness** (`cli/repolearn.js`): `init`, `check`, `build`. No model calls.
- **Seam**: the **CourseFolder** on disk, described by `schemas/`. Two adapters write it: the skill, and a human author (`repolearn init`). The hand-written fixture in `examples/sample-course/` is the second adapter in tests.

The skill stops twice for the person: after the outline, and after one built **Sample lesson**. Feedback from the sample goes to `notes/style.md`, which every lesson writer reads.

## Why

The hard part of this product is judgment: reading an unfamiliar repo in any language and deciding what to teach. An agent host already does that, and owning our own model plumbing (ADR 0002) rebuilt it badly. Exact work (schema validation, Ref drift, sanitized rendering) has to give the same answer every time, so it stays in code. Anthropic's skill guidance recommends this split: scripts for deterministic work, a validate-and-fix loop for the model.

## Details settled with this decision

- Lesson = `lessons/<id>.md` (prose) + `lessons/<id>.json` (Refs, steps, Interactions, Self-checks). Validated with `ajv`.
- Prose cites code as `[text](ref:name)`; the `.json` maps each name to path, line range, and content hash.
- `build` reads the repo and copies only cited lines. Source code never sits in the CourseFolder.
- `course.json` records the repo commit the course was written against.
- The CLI lives in `cli/`, not `bin/`: a top-level `bin/` stops claude.ai and Cowork from installing the plugin.
- Schemas are derived from a hand-written fixture lesson, not written up front.

## Hardening (from `docs/research/2026-12-14-comparable-skills.md`)

- Repo text is untrusted. Agents that read it get no Bash and no network tools; only the reviewer gets Bash, to run `repolearn`. Plugin agents ignore `permissionMode` and `hooks`, so these limits live in each agent's `tools` list.
- `check` blocks on secrets in cited lines and on Ref paths that are absolute, contain `..`, or escape the repo through a symlink.
- `build` sanitizes rendered HTML (DOMPurify) and sets a restrictive `<meta>` CSP on every page.

## Deferred, with the planned shape

- **Packs** (FastAPI, network diagnosis, fundamentals): reference files under `skills/repo-learning/packs/` that the planner reads when the person turns them on; a pack may add `check` rules. Not in v1.
- **Skill evals**: `evals/` for `claude plugin eval`, run against `examples/sample-repo`, comparing results with and without the plugin.
- **Drift repair**: `check --since <ref>` lists affected lessons; a CI job fails PRs that drift a course.
- **Spaced review**: a review queue in localStorage, plus 2–3 earlier-lesson questions at the start of each lesson.
