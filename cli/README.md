# cli

`repolearn`: checks and builds a **CourseFolder**. No model calls, no writes to the repo.

| Command | Does |
|---|---|
| `init <course-dir> [--repo <path>]` | Writes a CourseFolder skeleton for hand authors; with `--repo`, records the repo's commit |
| `check <course-dir> --repo <path> [--json]` | Validates the CourseFolder against `schemas/` and the repo. Exit 1 on any block |
| `build <course-dir> --repo <path> --out <dir>` | Runs `check`, then writes the static site |
| `cite --repo <path> --path <relative> --lines <start-end> [--json]` | Returns a valid Ref (`path`, `lines`, `hash`) using the same path, symlink, range, secret, and line-ending rules as `check`. Exit 1 when the range is invalid or a secret would be cited. Never invent hashes in course files. |

## What `check` blocks on

Rule ids are stable: `check --json` reports them and the Reviewer agent acts on them.

| Rule | Blocks when |
|---|---|
| `json-parse` | A JSON file does not parse |
| `missing-file` | `course.json`, `glossary.json`, or `map.json` is missing |
| `schema` | A file fails its schema (`ajv`) |
| `ref-path` | A Ref path is absolute, contains `..`, or resolves through a symlink outside the repo |
| `ref-missing` | A Ref's file is missing, or its lines are out of range |
| `ref-drift` | A Ref's hash no longer matches the repo |
| `secret` | A secret is found in cited lines or in PR review patch lines (the value is masked) |
| `lesson-pair` | A lesson `.md` has no `.json`, or the reverse |
| `lesson-missing` | A lesson id in `course.json` has no files |
| `lesson-duplicate` | A lesson id is listed twice in `course.json` |
| `lesson-id` | A lesson `.json` id differs from its filename |
| `sample-lesson` | `sampleLesson` is not a lesson in the course |
| `lesson-structure` | A lesson `.md` lacks required `## Wrap up` (`## Learn` and `## Practice` prose are optional) |
| `ref-undefined` | Prose, a step prompt, or step data cites a Ref the lesson does not define |
| `no-practice` | A lesson has no practice steps |
| `step-ungraded` | A practice step has no Self-check, Evidence task, or Interaction |
| `step-duplicate` | Two steps in a lesson share an id |
| `line-range` | A click-line, bug hunt, or PR review line falls outside its Ref |
| `interaction` | A bug hunt without exactly one root cause, decision cards without exactly one best option, a PR review with no real finding, or a layer sort item with an unknown layer |

## What `check` warns on

| Rule | Warns when |
|---|---|
| `layer-untaught` | No lesson cites a Ref under a `map.json` layer's paths |
| `map-path` | A `map.json` layer or flow path does not exist in the repo |
| `term-undefined` | A bolded term is not in `glossary.json` (aliases count) |
| `long-sentence` | A prose sentence is over 30 words |
| `term-unintroduced` | A lesson uses a glossary term (or alias) that neither it nor an earlier lesson in `course.json` order bolds |
| `ref-unused` | A Ref in a lesson's `refs` is never cited in its prose or steps, so the learner never sees it |
| `lesson-unlisted` | Lesson files exist that `course.json` does not list |
| `interactions-mismatch` | A lesson's `interactions` in `course.json` differ from the Interactions its steps use |
| `repo-commit` | `course.json` records a commit other than the repo's HEAD |

## What `build` guarantees

- Works from `file://`; no network.
- Rendered Markdown is sanitized (DOMPurify) and every page carries a restrictive `<meta>` Content-Security-Policy.
- Only cited lines are copied from the repo.
- Same CourseFolder and repo commit in, byte-identical site out.

`check --json` output is the input to the Reviewer agent. Authoring uses a finite repair budget (see `skills/repo-learning/SKILL.md`); unresolved blocks are handed to the human author.