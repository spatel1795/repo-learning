# Coding standards

Judgement rules for the Standards review. Mechanical rules belong in `eslint` or `tests/`, not here; project rules live in `AGENTS.md`.

## Blocking

- **Parallel lists.** Two lists of the same set (step fields, Refs, rules, shipped files) are a blocking finding unless a test ties them together. Example: `tests/step-markdown.test.js` ties `stepMarkdown` to the fields `cli/lib/render/steps.js` renders.
