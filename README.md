# repo-learning

A Claude Code plugin that turns a code repo into a **self-contained, offline HTML course**, for getting up to speed on a new team, a new application, or an unfamiliar codebase.

> Status: Slice 1. `repolearn init`, `check`, and `build` work on hand-written courses; Interactions render as static previews, and the skill is not wired up yet. See [docs/PLAN.md](docs/PLAN.md).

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
                 judgment (skill + agents)                         exactness (CLI)
repo ─▶ explorer ─▶ planner ─▶ [you: outline] ─▶ sample lesson ─▶ [you: sample]
                                                                   │
        lesson writers (parallel) ─▶ reviewer ◀──── check --json ──┤
                     │                                             │
                     ▼                                             ▼
               CourseFolder  ───────────────────────────────▶  build ─▶ static site
```

The skill writes a **CourseFolder**. `repolearn check` validates it against the schemas and the repo; `repolearn build` renders it. You can also write a CourseFolder by hand (`repolearn init`) and never use the skill. See [GLOSSARY.md](GLOSSARY.md) and [docs/adr](docs/adr).

## Layout

| Path | Role |
|---|---|
| `.claude-plugin/` | Plugin manifest |
| `skills/repo-learning/` | The skill: workflow and the two stops |
| `agents/` | `explorer`, `planner`, `lesson-writer`, `reviewer` |
| `cli/` | `repolearn init / check / build` |
| `schemas/` | JSON Schemas for the CourseFolder |
| `runtime/` | Browser code copied into every site: `shell/`, `interactions/`, `self-check/` |
| `examples/` | `sample-repo` (original FastAPI app) and `sample-course` (hand-written fixture) |
| `docs/` | ADRs, plan, research, porting and provenance notes |

## Publishing

Follow the [pre-PR review](AGENTS.md#pre-pr-review) locally. Markdown guides the review; `npm run ci` runs the checks.

Releases are manual. On the release branch, run `npm version minor --no-git-tag-version` for the first `0.1.0` release. Commit the manifest and lockfile together. After merging, use a clean, updated `main`, run `npm ci` and repeat the review. Inspect `npm pack --dry-run` for unintended files. Only when ready to publish publicly, sign in with `npm login`, verify `npm whoami` and run `npm publish --access public`. Published versions cannot be reused.

## Provenance

Source material for any generated course stays out of this repo. See [docs/PROVENANCE.md](docs/PROVENANCE.md).
