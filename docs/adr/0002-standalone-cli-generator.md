# 0002: Standalone Node CLI generator

**Status**: superseded by [0004](0004-skill-authors-cli-checks-and-builds.md)

Distribution is a Node CLI (`repolearn`), not a Claude Code plugin. Pipeline: analyze → curriculum → author → rubric gate → render. Model calls go through an `LlmClient` seam with `anthropic` and `ollama` adapters and a `fake` for tests.

**Why**: usable by anyone, in CI, without a particular agent host. Analyze, plan, gate, and render are deterministic and fully testable without a model.

**Consequence**: we own model plumbing (retries, schema validation). A Claude Code skill wrapper can be added later as a thin caller of `generate()`.
