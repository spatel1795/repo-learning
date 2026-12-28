# repo-learning

A Claude Code plugin that turns a code repo into a **self-contained, offline HTML course**, for getting up to speed on a new team, a new application, or an unfamiliar codebase.

> Preview: `repolearn init` creates a unique course. `cite`, `check` and `build` work locally. Authoring with Claude Code can send selected Source to a model provider. Study works offline.

```sh
node cli/repolearn.js build examples/sample-course --repo examples/sample-repo --out out
open out/index.html     # works from file://, no server
```

## What the learner gets

- **Learn → Practice → Wrap up** lessons built from the repo's real files and flows
- **Code panel** on the right that opens the exact lines a lesson talks about
- **Interactive practice**: bug hunts, layer sort + clickable repo map, decision cards, PR review
- **Self-check grading**: reveal an expert answer and tick a checklist, or complete evidence tasks. No model grades anything at runtime.
- Voice dictation, opt-in BeeLine gradient reading, text size, light/dark theme, notes and highlights, progress tracking (saved in the browser, with backup/restore)

## How it works

```
scope approval → explorer → planner → writer → check + reviews → build → learner review
```

The skill writes a **CourseFolder**. `repolearn check` validates it against the schemas and the repo; `repolearn build` renders it. You can also write a CourseFolder by hand (`repolearn init`) and never use the skill. See [GLOSSARY.md](GLOSSARY.md) and [docs/adr](docs/adr).

## Layout

| Path | Role |
|---|---|
| `.claude-plugin/` | Plugin manifest |
| `skills/repo-learning/` | Direct tour and multi-Lesson workflows |
| `agents/` | Exploration, planning, writing, assessment design, curriculum critique and CLI review |
| `cli/` | `repolearn init / check / build / cite` |
| `evals/` | Plugin eval cases (triggers, privacy cancel/restrict, repair budget, critic, goal vs richer lesson) |
| `schemas/` | JSON Schemas for the CourseFolder |
| `runtime/` | Browser code copied into every site: `shell/`, `interactions/`, `self-check/` |
| `examples/` | `sample-repo` (original FastAPI app) and `sample-course` (hand-written fixture) |
| `docs/` | ADRs, plan, research, porting and provenance notes |

## Authoring setup (plugin)

**Prerequisites:** Node.js `^22.22.2 || ^24.15.0 || >=26`, git 2.31+, [Claude Code](https://code.claude.com/docs) v2.1.269+.

```sh
git clone https://github.com/spatel1795/repo-learning.git
cd repo-learning
npm ci
claude --plugin-dir "$(pwd)"
```

**Example prompts (should invoke `repo-learning`):**

- “Give me a quick offline tour of this repo—I need to find where checkout rules live.”
- “Author a one-lesson course for `examples/sample-repo` without touching the hand-written fixture.”

**Negative triggers (should not start authoring):**

- “Fix this TypeScript null error in my component.”
- “Write a unit test for this function.”

**Recovery:** If `check` blocks, run `node cli/repolearn.js check <course> --repo <source> --json`. Use `repolearn cite` for every Ref hash; never edit hashes by hand. See `skills/repo-learning/SKILL.md` for privacy disclosure before Source access and the repair budget.

Confirm or narrow the proposed scope before exploration, or cancel. If the skill does not start, invoke `/repo-learning:repo-learning` with your request. Review the built Lesson once by opening its `index.html` in a browser. Multi-Lesson courses also have an outline review. If a role lacks permission, stop and review the host permissions for the named destination before resuming; don't reinitialize an existing course.

**Plugin evals** (`claude plugin eval . --ablation none --trust-plugin --no-publish` in this repo; uses model usage). Cases cover positive/negative triggers, privacy **cancel** and **restrict**, finite repair budget with an unresolved Block, Curriculum critic, and choosing the primary goal over a richer Lesson. Privacy cases use `evals/**/fixtures/`, not `examples/sample-repo`. Results stay local under `evals/results/` (gitignored). `npm run eval:critic` runs the Curriculum critic cases and fails when any case falls below the pass threshold in `evals/pass-rate.js`. The critic's newcomer rubric comes from paired comparisons recorded in `evals/eye-exam/pairs.json`; change a rubric item only with new pairs there. Pass one `--case` per `claude plugin eval` call; it keeps only the last. Flags after `npm run eval:critic --` reach the gate script, not the eval.

See the [integrated trial](docs/first-trial.md) and [offline browser checks](runtime/docs/practice-file-url.md).

**Browser tests** (`npm run test:browser`; system Chrome, not in `npm run ci`): by default, specs for plugin-generated courses under `out/generated-tour` and `out/generated-parcel` **skip** when those builds are missing—only the hand-authored **practice control** course and shared storage specs run. For a mandatory integrated trial (#18/#19), build both generated outputs first, then:

```sh
REQUIRE_GENERATED=1 npm run test:browser
```

`REQUIRE_GENERATED=1` is enforced only in `tests/browser/generated-build.js` (both tour and parcel lesson paths must exist). Override paths with `GENERATED_COURSE_OUT`, `GENERATED_PARCEL_OUT`, and `GENERATED_LESSON` (tour lesson id). In a fresh clone, run `bash evals/integrated-run.sh` for scaffold/build command lines—that script is checkout handoff only and is not shipped in the npm package.

Do not overwrite `examples/sample-course/`.

## Publishing

Follow the [pre-PR review](AGENTS.md#pre-pr-review) locally. Markdown guides the review; `npm run ci` runs the checks.

Releases are manual. On the release branch, run `npm version minor --no-git-tag-version` for the first `0.1.0` release. Commit the manifest and lockfile together. After merging, use a clean, updated `main`, run `npm ci` and repeat the review. Inspect `npm pack --dry-run` for unintended files. Only when ready to publish publicly, sign in with `npm login`, verify `npm whoami` and run `npm publish --access public`. Published versions cannot be reused.

## Provenance

Source material for any generated course stays out of this repo. See [docs/PROVENANCE.md](docs/PROVENANCE.md).
