# Plan

Decisions behind this plan: [ADR 0004](adr/0004-skill-authors-cli-checks-and-builds.md). Gap research: [docs/research/2026-12-14-comparable-skills.md](research/2026-12-14-comparable-skills.md).

## Slice 1: a fixture course you can open (done)

Finish line: `repolearn build examples/sample-course --repo examples/sample-repo --out out/` produces a site that opens from `file://` with the ported shell features working.

1. `examples/sample-repo/`: a tiny original FastAPI app (library book checkout: routes, service, data store; about 6 files).
2. `examples/sample-course/`: 2 hand-written lessons. One is the "rich" lesson that uses every Interaction type, a Self-check, and an Evidence task (Interactions can be static placeholders in this slice).
3. `schemas/`: derived from the fixture.
4. `repolearn init` and `repolearn check`, with all block and warn rules in `cli/README.md`, including secret scanning and Ref path checks. `course.json` records the repo commit.
5. `repolearn build` with DOMPurify, CSP, and the shell port: theme, text size, notes, progress, BeeLine (opt-in toggle), code panel. Keyboard-usable, screen-reader labels, honours reduced motion.

## Slice 2: Interactions

One at a time, each with its schema, a keyboard path, and a non-drag path (WCAG 2.2, 2.5.7): bug hunt, layer sort + map, decision cards, PR review. Then dictation (local processing only; show "unavailable" otherwise), search, glossary hover.

## Slice 3: the skill

Wire `skills/repo-learning/SKILL.md` and the four agents. Run it on `examples/sample-repo` and compare the result with the fixture course.

## Slice 4: quality over time

- `evals/` for `claude plugin eval`, including trigger tests.
- `check --since <ref>` and a CI drift job.
- Spaced review queue and lesson warm-up questions.
- Exploration budget for large repos.
- First pack.

## Before the first public release

- Remove the 27 vendored [engineering and productivity skills](https://github.com/mattpocock/skills/tree/4cf254eb8ad1036500595515332f8b3030c25cce/skills) in `.agents/skills/` and `.agents/skills/LICENSE`. Keep `skills/repo-learning/` and the research notes.
- The four writing experiments are inspiration only. Link to them, but write original prompts, examples and teaching materials. Do not vendor them or require them at runtime.
