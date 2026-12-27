# schemas

JSON Schemas (draft 2020-12) for the CourseFolder: the contract between the skill, `repolearn check`, `repolearn build`, and `runtime/`. Validated with `ajv`. Derived from the hand-written fixture in `examples/sample-course/` (ADR 0004).

| Schema | Validates |
|---|---|
| `course.schema.json` | `course.json`: id, title, repo name and commit, Sample lesson, parts with ordered lessons, an objective each, and the Interactions each uses |
| `glossary.schema.json` | `glossary.json`: terms, definitions, aliases |
| `map.schema.json` | `map.json`: layers with the repo paths they own, and flows through them |
| `lesson.schema.json` | `lessons/<id>.json`: Refs and practice steps (Self-check, Evidence task, or Interaction) |
| `interactions/*.schema.json` | Data for `bug-hunt`, `layer-sort-map`, `decision-cards`, `pr-review` |

Rules a schema cannot express (exactly one root cause, a layer that exists in `map.json`, a line inside its Ref) live in `repolearn check`; see `cli/README.md`.

## Lesson files

`lessons/<id>.md` holds the prose in stages: an optional `## Learn`, an optional `## Practice` intro, and required `## Wrap up`. The practice steps come from `lessons/<id>.json`, in order. Prose cites code as `[text](ref:name)`, and bolds a glossary term (`**Term**`) where it introduces it.

In Learn, a heading with one Ref link (for example `### 1. [The route](ref:create-loan)`) shows the cited excerpt underneath with its original Source line numbers. Links in prose open the Source panel without adding an inline block. Fenced examples do not have Source line numbers.

A Ref is `{ "path", "lines": [first, last], "hash" }`: a repo-relative path, 1-based inclusive lines, and `sha256:` of those lines joined with `\n`.
