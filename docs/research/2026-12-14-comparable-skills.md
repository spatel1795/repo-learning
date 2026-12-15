# Comparable tools and skills: gap check (2026-12-14)

What this checks: the plan for a Claude Code plugin that turns a repo into an offline, interactive HTML onboarding course. The skill and its sub-agents write the course, and a small Node CLI (`init` / `check` / `build`) validates and builds it. I compared it with published tools and with the official Claude Code guidance. Every claim links to a source. Anything I could not verify is marked **unverified**.

## Summary: top 5 gaps, ranked

1. **Nothing tests whether the skill writes good courses.** `check --json` confirms that a course is *valid*. Nothing measures whether the skill produces a *good* one, or whether it does better than plain Claude. **Change:** add an `evals/` suite for `claude plugin eval`, using `examples/sample-repo` as the fixture. Each case has the agent run `repolearn check --json > result.json`. Grade it with a `regex` grader on that file plus `tool_used: Skill`, and track the with/without-plugin delta (Δ). Add skill-creator style should-trigger and should-not-trigger prompts to tune the description. [1][2][3]
2. **Repo content is treated as trusted.** Agents read untrusted repo text, which allows indirect prompt injection. `marked` does not sanitize its HTML output, which allows XSS. `build` copies cited lines verbatim, so a cited line can carry a secret into the course. **Change:** (a) limit Explorer and writers to read-only tools (`tools: Read, Grep, Glob`) and tell them that repo text is data, not instructions. (b) Sanitize rendered HTML with DOMPurify and put a `<meta>` CSP (`default-src 'none'` plus only what the course needs) in every page. (c) Run a secret scanner (gitleaks or secretlint) over cited lines inside `check`, and make a finding blocking. (d) Canonicalize each ref path, and reject absolute paths, `..`, and symlinks that point outside the repo. [4][5][6][7][8][9]
3. **The planned interactions likely fail WCAG 2.2 AA.** "Layer sort" and "order a trace" are usually built with drag. SC 2.5.7 (AA) requires a single-pointer way to do anything that uses drag. The plan also says nothing about keyboard use, screen readers, or reduced motion. **Change:** make WCAG 2.2 AA a design rule. Give every drag interaction a keyboard and click alternative (move up/down buttons). Respect `prefers-reduced-motion`. Give the code panel and repo map text equivalents. Ship the BeeLine-style gradient **off by default**, because independent evidence for it is mixed. [10][11][12]
4. **The plan detects drift but has no way to repair it.** Content hashes show that a lesson is stale. The plan has no step that maps a repo change to the affected lessons and regenerates only those. **Change:** record the source commit SHA in `course.json`, as CodeTour's git-ref tours do. Optionally store a line pattern with each ref so `check` can re-find moved code. Add `check --since <ref>` to list affected lessons, plus a skill mode that re-runs the writers for those lessons only. Offer a CI job that fails PRs that cause drift, as CodeTour Watch and Swimm Auto-sync do. [13][14]
5. **The learning features lean on low-utility techniques.** Highlights and notes are both "highlighting," which a major review rates *low* utility. Practice testing and spaced (distributed) practice rate *high*. Self-checks are retrieval practice, but nothing schedules them again later. **Change:** add a local spaced-review queue in localStorage that resurfaces past self-check prompts at growing intervals. Start each lesson with 2–3 interleaved review prompts from earlier lessons, in the style of Orbit's "mnemonic medium." [15][16]

## Comparable tools

| Name | What it does | What we can borrow |
|---|---|---|
| [PocketFlow Tutorial-Codebase-Knowledge](https://github.com/The-Pocket/PocketFlow-Tutorial-Codebase-Knowledge) | LLM pipeline that turns a repo into a beginner tutorial in chapters | Size caps: include/exclude globs, `--max-size` (default 100KB), `--max-abstractions` (default 10). LLM response caching. Output language option |
| [DeepWiki](https://docs.devin.ai/work-with-devin/deepwiki) | Hosted wiki generated from a repo, with diagrams and Q&A | `.devin/wiki.json` lets the repo owner steer content with `repo_notes` and listed `pages`. Hard page cap (30) |
| [deepwiki-open](https://github.com/AsyncFuncAI/deepwiki-open) | Open-source DeepWiki clone with diagrams and "codemap" guided tours | Architecture diagrams in the output (feature list per README; internals not checked) |
| [CodeTour](https://github.com/microsoft/codetour) | VS Code tours as JSON `.tour` files, with steps tied to file and line | Tours tied to a git ref, `pattern` anchors that follow moved lines, `>>` runnable commands, CI drift checks |
| [Swimm Auto-sync](https://docs.swimm.io/features/keep-docs-updated-with-auto-sync/) | Docs tied to code, updated in CI | Fixes routine drift automatically, flags larger changes, can block PRs |
| [Repomix](https://github.com/yamadashy/repomix) | Packs a repo into one file for an LLM | Per-file token counts, a `--token-budget` limit, Tree-sitter compression, Secretlint exclusion, split output |
| [Orbit](https://github.com/andymatuschak/orbit) | Spaced-repetition prompts embedded in prose | Review prompts placed inside the lesson text |
| [Claude Code "Learning" output style](https://code.claude.com/docs/en/output-styles) | Built-in style that leaves `TODO(human)` code for the user to write | A "write this piece yourself" task type for the evidence tasks |
| [anthropics/skills: skill-creator](https://github.com/anthropics/skills) | Writes, evaluates, and benchmarks skills | Runs with and without the skill, grader output in `grading.json`, benchmark stats, description tuning for triggering |

## Findings by area

### Evals
- `claude plugin eval` runs each case 3× with the plugin and 3× without, and reports WITH, W/OUT, and Δ. Graders can be `regex`, `tool_used`, `tool_order`, `file_exists`, `llm`, or `baseline`. "There are no custom-code graders." To check a build, ask Claude to write the result to a file and grade that file. [1]
- skill-creator splits ~20 trigger queries 60/40 into train and test, and picks the description by test score. [2]
- Best practices: "Create evaluations BEFORE writing extensive documentation". Have at least three evaluations, and test with Haiku, Sonnet, and Opus. [3]
- Gap: the plan has none of this. `check` is a validator, not an eval.

### UI / accessibility
- SC 2.5.7 Dragging Movements (AA) requires a non-drag alternative. [10] SC 2.3.3 (AAA) recommends `prefers-reduced-motion`. [11]
- BeeLine: an independent 2022 study found second-graders read *slower* with the gradient. Positive claims come mostly from the vendor. [12]
- Voice dictation: the Web Speech API may send audio to a server unless `processLocally = true`. That breaks the "offline, no backend" promise. [17] **Change:** set `processLocally` and fall back to "unavailable," not to the remote service.
- Gap: there is no a11y check in CI. (I did not verify which tool to pick.)

### Hardening
- OWASP LLM01: indirect injection comes "from external sources, such as websites or files." Mitigations include least privilege, separating untrusted content, and human approval. [4] Claude Code advises "Avoid piping untrusted content directly to Claude" and suggests sandboxes or VMs. [5]
- `marked` "does not sanitize the output HTML" and recommends DOMPurify. [6]
- CSP can be set with `<meta http-equiv>`, but not every feature works that way. For example, report-only policies cannot be set in `<meta>`. [7]
- gitleaks scans directories or stdin and outputs JSON or SARIF. Note that it is now in maintenance mode. [8] Repomix shows the same exclusion idea using Secretlint. [9]
- Path traversal: Claude Code's own plugin validator rejects paths containing `..` "which could be a path traversal attempt". The `refs` resolver should copy that rule. [18]
- The provenance denylist only protects *this* tool's repo. It does nothing for secrets in the *target* repo ending up in a course.

### Staleness
- CodeTour: a tour tied to a commit or tag "will never get out of sync". `pattern` anchors follow line content, and CI can watch for drift. [13] Swimm blocks PRs or opens issues when docs fall behind. [14]
- The plan's hashes detect drift. The missing pieces are a re-anchoring step, regenerating only the affected lessons, and a CI hook.

### Learning science
- Dunlosky et al. 2013 rate practice testing and distributed practice *high*, and highlighting and rereading *low*. [15]
- Gap: there is no spacing or interleaving, and highlights get prominent UI space. Keep highlights as a convenience, and spend effort on review prompts. [16]

### Scale / context limits
- Comparable tools cap their input: PocketFlow by file size and abstraction count, DeepWiki by page count, Repomix by token budget and compression. [19][20][9]
- Gap: the plan sets no budget for the Explorer. **Change:** `init` should honor `.gitignore` plus include/exclude globs. Split the Explorer by top-level directory, with each part writing to `notes/`. Cap the lesson count in `course.json`.

### Packaging / versioning
- A top-level `bin/` puts commands on PATH, but "claude.ai and Cowork don't install a plugin that has this directory". The repo already has `bin/repolearn.js` at its root. [18] **Change:** move the CLI to `scripts/` or a `cli/` folder, and call it through `${CLAUDE_PLUGIN_ROOT}`, or publish it to npm.
- If you set `version`, users stay on that version until you change the string. If you leave it out, users track commit SHAs. [21]
- Auto-installed Node dependencies need `package-lock.json` (v2/v3) with exact registry pins. Lifecycle scripts do not run, and the install times out after 60s. [21]
- `${CLAUDE_PLUGIN_ROOT}` changes on every update, so keep persistent state in `${CLAUDE_PLUGIN_DATA}`. [18]
- Run `claude plugin validate --strict` in CI. [18]

### Skill-authoring conventions (conflicts?)
- SKILL.md should stay under 500 lines, with reference files one level deep. Write descriptions in third person. Skill `name` must not contain `claude` or `anthropic`. [3][22]
- Plugin subagents **ignore** `hooks`, `mcpServers`, and `permissionMode`. Per-agent guardrails therefore have to live in `tools`/`disallowedTools` or in the plugin-level `hooks/hooks.json`. [23]
- Subagents can nest up to three levels by default. An orchestrator that spawns writers works, but leave `Agent` out of the writers' `tools`. [23]
- Consider `disable-model-invocation: true`, because course generation is expensive and should be started on purpose. [22]
- I found no direct conflict. The one thing to fix is the `bin/` placement above.

## Already strong compared with these tools
- Exact work goes to a script and judgment work to the model, with a validate-fix loop (`check --json` until clean). This matches the official "plan-validate-execute" and "feedback loops" guidance. [3]
- Named refs with path, line range, and hash detect drift more precisely than CodeTour line numbers or the PocketFlow and DeepWiki outputs. [13][19]
- A human approves the outline and a sample lesson before writing scales up. None of the generators I found has a stop like this.
- The course is fully offline with no runtime model, which DeepWiki (hosted) and deepwiki-open (server) are not. Self-checks and evidence tasks are retrieval practice, a high-utility technique. [15]
- The provenance guardrail has no equivalent in the comparable tools I checked.

## Sources
1. https://code.claude.com/docs/en/plugin-evals
2. https://raw.githubusercontent.com/anthropics/skills/main/skills/skill-creator/SKILL.md
3. https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices
4. https://genai.owasp.org/llmrisk/llm01-prompt-injection/
5. https://code.claude.com/docs/en/security
6. https://marked.js.org/
7. https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
8. https://github.com/gitleaks/gitleaks
9. https://github.com/yamadashy/repomix
10. https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
11. https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
12. https://doaj.org/article/b48617b6416f4030ae9bf57ab79d1318 (Koornneef & Kraal 2022); https://behavioralscientist.org/speed-reading-apps-open-research-questions/
13. https://github.com/microsoft/codetour
14. https://docs.swimm.io/features/keep-docs-updated-with-auto-sync/
15. Dunlosky et al. 2013, doi:10.1177/1529100612453266 (abstract via https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:26173288&resultType=core&format=json)
16. https://github.com/andymatuschak/orbit
17. https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API
18. https://code.claude.com/docs/en/plugins-reference
19. https://github.com/The-Pocket/PocketFlow-Tutorial-Codebase-Knowledge
20. https://docs.devin.ai/work-with-devin/deepwiki
21. https://code.claude.com/docs/en/plugins/loading
22. https://code.claude.com/docs/en/skills
23. https://code.claude.com/docs/en/sub-agents
