# Matt Pocock skills: setup, agent docs, and engineering discipline (2026-12-15)

What this checks: how [mattpocock/skills](https://github.com/mattpocock/skills) expects a consumer repo to be wired, and what repo-learning already mirrors or lacks. Primary sources are the upstream GitHub repo (README, `SKILL.md` files, workflows, `CONTRIBUTING.md`, `SCOPE.md`, `AGENTS.md`) and the AIHero setup article. Recommendations for repo-learning are marked **[INFERENCE]**.

## Summary: top 5 gaps vs upstream, ranked

1. **No packaged install path for mattpocock skills in this repo.** Upstream ships plugin marketplaces, `npx skills@latest add`, and a mandatory `/setup-matt-pocock-skills` pass per repo [1][2]. Repo-learning has hand-authored `docs/agents/*` and an `## Agent skills` block in `AGENTS.md`, but no `setup-matt-pocock-skills` skill folder and no documented install pin. **[INFERENCE]** Document which mattpocock skills you adopt (at minimum `tdd`, `code-review`, `research`) and pin via `npx skills@…` or the Claude/Codex plugin, then re-run setup when seed templates change [1][3].
2. **Pre-PR review overlaps `code-review` but is not the same tool.** Local `AGENTS.md` defines a five-step pre-PR review (scope, standards, safety, evidence, verdict) with `npm run ci` and manual course checks [4]. Upstream `code-review` is two-axis (Standards vs Spec), parallel sub-agents, Fowler smell baseline, and requires `docs/agents/issue-tracker.md` from setup [5][6]. **[INFERENCE]** Keep pre-PR as the harness default; invoke `/code-review` when a fixed point and an issue/spec exist.
3. **TDD is embedded in AGENTS.md, not the upstream `tdd` skill.** Local workflow says "build one behavior at a time" and tests through public interfaces [4]. Upstream `tdd` adds explicit seam confirmation with the user, vertical slices, anti-patterns (tautology, mock drift, horizontal slicing), and defers refactoring to `code-review` [7]. **[INFERENCE]** Adopt the `tdd` skill for feature work; keep AGENTS.md safety/provenance rules that the skill does not cover.
4. **Comment policy is local, not a dedicated upstream skill.** There is no `no-comments` skill in mattpocock/skills [8]. Upstream guidance lives in `writing-for-agents` (single source of truth, positive instructions, environment as source of truth) and in repo `AGENTS.md` prose rules (no em-dashes) [9][10]. Local AGENTS.md already limits comments to non-obvious constraints [4]. **[INFERENCE]** Do not wait for a comment-stripping skill; align with `writing-for-agents` when editing skills and agent docs.
5. **Upstream CI on the skills repo does not translate to consumer-repo policy.** Observable upstream automation validates `SKILL.md` frontmatter on PR/push to `main`, auto-labels new issues, closes stale `needs-info`, and runs Changesets release versioning on `main` [11][12][13][14]. Branch protection, required reviews, and allowed merge strategies are **not** exposed via the public API for this repo (empty rulesets, 404 on branch protection) [15]. **[INFERENCE]** Repo-learning still needs its own `npm run ci`; copying mattpocock's workflows would only make sense if this repo shipped a skill marketplace.

## Setup (`setup-matt-pocock-skills`)

- **Purpose:** Per-repo config so shared skills stay identical; only `docs/agents/` and an `## Agent skills` pointer block vary [1][3].
- **Outputs:** `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, optional `docs/agents/triage-labels.md` when `triage` is installed, plus `## Agent skills` in `CLAUDE.md` or `AGENTS.md` [1][3].
- **Invocation:** User-only (`disable-model-invocation: true`); not auto-triggered [3]. AIHero documents the same and lists tracker options: GitHub, GitLab, local markdown under `.scratch/`, or freeform "other" [1].
- **Process:** Explore remotes and existing docs, propose defaults, confirm, then write. GitHub is default when `git remote` points at GitHub [3].
- **Label creation (version drift):** Current upstream `setup-matt-pocock-skills` says that when triage is installed and Section B ran on GitHub or GitLab, it should `gh label create` / `glab label create` for missing labels [3]. AIHero (Aug 2026) still states setup does **not** create labels and that wayfinder labels must be created by hand [1]. Treat AIHero as user-facing narrative; trust the pinned `SKILL.md` at install time and re-run setup after upgrades if behaviour drifts [1][3].
- **Known harness gap:** Setup prefers editing `CLAUDE.md` when it exists, even if the active harness reads `AGENTS.md` only [1][3]. Repo-learning uses `AGENTS.md` without a root `CLAUDE.md` [4], which matches the intended Codex-style path [3].
- **Local state:** Repo-learning already has `docs/agents/issue-tracker.md`, `triage-labels.md`, `domain.md`, and matching `## Agent skills` in `AGENTS.md` [4]. Issue tracker is GitHub `spatel1795/repo-learning` with canonical triage label names [4][16].

## Agent docs (`writing-for-agents`, `docs/agents/`, glossary)

- **Pointer model:** Skills and `AGENTS.md` lines are *context pointers*; wording controls when material loads [9]. Setup's `## Agent skills` block is the minimal index [3].
- **Information hierarchy:** In-file steps vs reference vs disclosed siblings; completion criteria must be checkable; avoid negation-only instructions [9].
- **Domain consumption:** `domain.md` tells skills to read `GLOSSARY.md` / ADRs before exploring, proceed silently if missing, and rely on `/domain-modeling` for lazy creation [3][17]. Repo-learning's `domain.md` and root `GLOSSARY.md` follow that layout [4][18].
- **Upstream maintainer docs:** `AGENTS.md` in mattpocock/skills governs bucket promotion, plugin manifests, docs pages on AIHero, invocation policy, and prose style (no em-dashes) [10]. Consumer repos do not copy that file wholesale; they copy the `docs/agents/` scaffold [3].
- **Install surfaces:** README documents Claude Code plugin, Codex/Copilot marketplaces, Gemini path installs, and `npx skills@latest add mattpocock/skills` with lockfile pinning [2].

## Review (`code-review`, `implement`, local pre-PR)

- **`code-review`:** Fixed-point diff (`git diff --merge-base`), untracked files included, parallel Standards and Spec sub-agents, Fowler ch.3 smell baseline unless repo docs override, no cross-axis reranking [5].
- **Spec source order:** Issue refs in commits → user path → `docs/` / `specs/` / `.scratch/` → ask [5].
- **`implement` closeout:** Commit on branch, then invoke `code-review` on session commits and commit fixes [6].
- **`pr` skill:** Body shape only (Summary visual, Evidence, Merge Danger); does not open PRs except where `implement-spec` or tracker workflow says otherwise [19].
- **Local pre-PR:** Broader than upstream review: provenance, CSP, `file://` checks, and `npm run ci` are explicit gates [4]. Course "review" interactions (PR comment judging) are product pedagogy, not mattpocock's `code-review` skill [20].

## Comments

- No dedicated comment-removal or `/no-comments` skill exists in the upstream repository [8].
- `writing-for-agents` says to state positive targets ("write one-line comments") instead of bans, and to treat `package.json` / layout as source of truth rather than duplicating them in agent docs [9].
- Upstream `AGENTS.md` forbids em-dashes in prose across skills and docs [10]. Local AGENTS.md instead caps comments to non-obvious constraints and drops paraphrase comments in pre-PR standards review [4].
- **[INFERENCE]** For repo-learning skill authoring, use `writing-for-agents` mechanics; keep human comment policy in `AGENTS.md` pre-PR step 2.

## TDD (`tdd` skill)

- Trigger: user asks for test-first, red-green-refactor, or integration tests [7].
- **Seams:** User must confirm public boundaries before any test; optional `codebase-design` vocabulary when the interface itself is uncertain [7].
- **Loop:** Red → green, one vertical slice; refactoring explicitly *not* in the loop (belongs to `code-review`) [7].
- **Anti-patterns:** Implementation-coupled tests, tautological expectations, mock drift, horizontal "all tests then all code" slicing [7].
- README positions `/tdd` as the fix for "code doesn't work" alongside types, browser access, and `/diagnosing-bugs` [2].
- **[INFERENCE]** Wire `implement` → `tdd` at agreed seams for CLI/runtime features; keep repo-learning's sample-course tests as the seam catalogue.

## GitHub CI, merge, and release (upstream skills repo)

### What the repository exposes

| Policy area | Observable in repo | Source |
|---|---|---|
| CI on PR and push to `main` | `check.yml` runs `npm ci` and `npm run check-frontmatter` | [11] |
| Issue triage automation | `triage-label.yml` adds `needs-triage` on `issues.opened` | [12] |
| Stale `needs-info` | Scheduled `actions/stale`: close after 14 days; relabel `needs-triage` on activity | [13] |
| Release | `release.yml` on push to `main`: Changesets action opens version PR, `npx changeset tag` on publish | [14] |
| Versioning | `package.json` version `1.3.2`, scripts `version` / `check-frontmatter` | [20] |
| Contributions | PRs collaborators-only; others file issues; AI-assisted issues must be short, one problem, repro-first | [21] |
| Scope bar | Issues need observed failure + philosophy fit; reactions do not count | [22] |

### What cannot be inferred from primary sources

- **Branch protection and required checks:** Public `rulesets` list is empty and `branches/main/protection` returns 404 for unauthenticated or public metadata callers [15]. Cannot state whether `Check` is required to merge, or who can bypass.
- **Allowed merge button (squash vs merge commit vs rebase):** `allow_*_merge` fields are `null` in the repository JSON from the API [15]. Cannot infer maintainer merge preferences.
- **Who counts as collaborator / CODEOWNERS:** `CONTRIBUTING.md` says PRs are collaborator-only [21] but does not list teams or review counts.
- **Release tagging cadence beyond Changesets:** Workflow creates a version PR and tags via Changesets [14]; cannot infer human approval rules, npm publish (package is `"private": true` [20]), or plugin marketplace propagation timing without release logs or marketplace docs.
- **Fork PR CI:** Workflows trigger on `pull_request` [11] but fork secrets policy and whether outside contributors get green CI are not documented in-repo.
- **Consumer-repo expectations:** Skills assume `gh` / `glab` and `docs/agents/*` [3]; they do **not** mandate consumer CI jobs, merge gates, or label bot behaviour.

## Comparison to repo-learning

| Area | mattpocock/skills consumer pattern | repo-learning today | Gap / note |
|---|---|---|---|
| Setup | Run once per repo via `/setup-matt-pocock-skills` [1][3] | Manual `docs/agents/*` aligned with templates [4][16] | No install/setup skill in tree; only custom `skills/repo-learning/` [23] |
| Agent index | `## Agent skills` → three docs [3] | Present in `AGENTS.md` [4] | Aligned |
| Glossary / ADR | Lazy domain modeling [17] | `GLOSSARY.md` + `docs/adr/` documented [18] | Aligned |
| Review | `code-review` + `implement` chain [5][6] | Pre-PR in `AGENTS.md` [4] | Complementary; spec axis needs GitHub issues linked in commits |
| TDD | Dedicated skill with seam contract [7] | Principles in AGENTS.md only [4] | **[INFERENCE]** Add `tdd` skill to install set |
| Comments | `writing-for-agents` + prose rules [9][10] | Pre-PR standards step [4] | No upstream strip-comments skill [8] |
| Upstream CI | Frontmatter check + issue bots + Changesets [11–14] | No `.github/workflows` in this checkout | Expected: consumer ≠ skills marketplace |
| Course skill | N/A | Draft `repo-learning` skill, CLI split [23] | Orthogonal to mattpocock engineering flow |

## Already strong compared with mattpocock defaults

- **Provenance and untrusted repo content** are first-class in local pre-PR and the repo-learning skill, stricter than generic engineering skills [4][23].
- **Offline / safety constraints** (CSP, sanitize, `file://`) have no counterpart in mattpocock's generic `code-review` or `tdd` skills [4][5][7].
- **`docs/agents/` scaffold** matches setup output without re-running the skill [3][4].

## Sources

1. https://www.aihero.dev/skills-setup-matt-pocock-skills
2. https://github.com/mattpocock/skills/blob/main/README.md
3. https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md
4. `AGENTS.md` in repo-learning (this workspace)
5. https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md
6. https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md
7. https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md
8. GitHub code search `no-comments repo:mattpocock/skills` → `total_count: 0` (API, 2026-12-15)
9. https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md
10. https://github.com/mattpocock/skills/blob/main/AGENTS.md
11. https://github.com/mattpocock/skills/blob/main/.github/workflows/check.yml
12. https://github.com/mattpocock/skills/blob/main/.github/workflows/triage-label.yml
13. https://github.com/mattpocock/skills/blob/main/.github/workflows/needs-info.yml
14. https://github.com/mattpocock/skills/blob/main/.github/workflows/release.yml
15. GitHub API `repos/mattpocock/skills/rulesets` → `[]`; `repos/mattpocock/skills/branches/main/protection` → 404; `repos/mattpocock/skills` merge flags `null` (2026-12-15)
16. `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md` in repo-learning
17. Seed `domain.md` in setup skill; local `docs/agents/domain.md`
18. `GLOSSARY.md` in repo-learning
19. https://github.com/mattpocock/skills/blob/main/docs/engineering/pr.md
20. https://github.com/mattpocock/skills/blob/main/package.json
21. https://github.com/mattpocock/skills/blob/main/CONTRIBUTING.md
22. https://github.com/mattpocock/skills/blob/main/SCOPE.md
23. `skills/repo-learning/SKILL.md` in repo-learning