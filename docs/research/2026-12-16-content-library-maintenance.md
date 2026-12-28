# Content library maintenance across courses (2026-12-16)

[Issue #16](https://github.com/spatel1795/repo-learning/issues/16) asks which learner-facing materials belong in a shared **Content library**, which should stay external, and how to keep both trustworthy without regenerating every course. This note builds on the [reusable learning content](2026-12-16-reusable-learning-content.md) and [foundational teaching](2026-12-16-foundational-teaching.md) research, [ADR 0001](../adr/0001-static-offline-output.md) (static `file://` output), [ADR 0003](../adr/0003-no-runtime-model-grading.md) (no runtime model calls), [ADR 0004](../adr/0004-skill-authors-cli-checks-and-builds.md) (skill authors; CLI checks and builds), the resolved [three-tier authoring split](https://github.com/spatel1795/repo-learning/issues/9#issuecomment-7757240814) (library items snapshotted by revision into **CourseFolder** at build time), and [PROVENANCE](../PROVENANCE.md).

Factual claims below cite primary sources read in this session. **[INFERENCE]** marks synthesis and recommendations not owned by a single source.

## Summary [INFERENCE]

- Keep **stable computing concepts** (collection, predicate, filtering, comprehension structure) as **local original** or **licensed snapshots** with explicit revision IDs; treat **framework and language runtime docs** as **maintained links** or **version-pinned snapshots**, never “always latest,” when the learner’s **Source** is pinned to an older stack.
- At **build** time, copy selected library revisions into CourseFolder so existing courses and historical recheck comparisons do not silently change; refresh library content deliberately (Open edX–style preview/accept), not on learner open.
- **Licensing:** prefer original wording for shared library prose; snapshot MDN prose only with CC-BY-SA obligations (MDN documents CC-BY-SA 2.5 for prose, CC0/MIT for snippets by date); ideas and facts are not copyrightable expression under [17 U.S.C. §102(b)](https://www.law.cornell.edu/uscode/text/17/102).
- **Offline:** required explanations, Practice, and rechecks must need no network; optional external links are visibly marked, use `rel="noopener noreferrer"`, and never run on page load—matching repo CSP (`connect-src 'none'`).
- **Smallest viable upkeep:** one catalog + revision IDs + `repolearn check` gates; maintainer-only link/redirect checks on a schedule; Exercism-style immutability for graded variants; MDN-style PR review only when the catalog grows.

---

## 1. Decision table: local original vs snapshot vs link vs both

| Strategy | Best for | Trust / drift | Licensing & redistribution | Offline `file://` | Upkeep cost |
| --- | --- | --- | --- | --- | --- |
| **Local original** | Stable concepts; shelf-style exercises; definitions tied to generic data; anything that must grade deterministically | Meaning changes only when maintainers ship a new **revision**; no third-party redirect risk | Full control; must still avoid proprietary **Source** copy per [PROVENANCE](../PROVENANCE.md) | Fully offline when snapshotted into CourseFolder | Authoring + peer review when creating/editing; low recurring cost if catalog stays small |
| **Licensed snapshot** | Curated third-party prose (e.g. MDN paragraphs) where paraphrase would lose precision; code snippets with known license era | Frozen at snapshot revision; **meaning drift** in upstream does not affect built courses until maintainer bumps revision | Must comply with license (e.g. CC-BY-SA attribution + share-alike on adaptations—[CC BY-SA 4.0 §3](https://creativecommons.org/licenses/by-sa/4.0/legalcode.txt); MDN prose under [CC-BY-SA 2.5](https://raw.githubusercontent.com/mdn/content/main/LICENSE.md)) | Offline after copy into CourseFolder at build | Re-verify license notice on import; re-snapshot when intentionally updating |
| **Maintained external link** | Fast-moving framework APIs; official release notes; “read the canonical doc” pointers | Live destination can **redirect**, **404**, or change wording—latest doc may disagree with pinned **Source** | Generally no copy obligation if linking only **[INFERENCE]**; do not embed unclear-rights prose | **Not** available offline unless learner opens browser; must be optional | Automated link HEAD/GET checks in maintainer CI; human review when check fails |
| **Local original + external link** | Concept taught locally; API details deferred to vendor docs | Local grades stay stable; link carries version/API detail risk | Local part: original; link: no redistribution of their expression | Core path offline; link explicitly optional | Sum of local revision work + link monitoring |

**Stable vs changing material [INFERENCE]**

| Material type | Favor | Rationale |
| --- | --- | --- |
| Collection / predicate / filter semantics | Local original | Vocabulary is stable across Sources; already illustrated in [foundational teaching](2026-12-16-foundational-teaching.md) without repo specifics |
| Python list-comprehension *syntax pattern* on generic rows | Local original or CC0/MIT snippet | Expression in exercises can be original; facts about syntax are not protectable as expression ([17 U.S.C. §102(b)](https://www.law.cornell.edu/uscode/text/17/102)) |
| Django / React / asyncio *behavior for a pinned version* | Version-specific link or snapshot for *that* version | Upstream “latest” docs describe current defaults, not the tree the learner edits |
| MDN reference pages | Link for optional depth; snapshot only when a specific paragraph is bundled | MDN maintains redirects centrally ([CONTRIBUTING.md – Moving documents](https://raw.githubusercontent.com/mdn/content/main/CONTRIBUTING.md)) |

### Latest vs version-specific documentation

Following **latest** official docs while the **Source** pins an older stack can teach APIs, defaults, or migration paths the repository does not use.

| Case | Pinned reality | “Latest” doc hazard | Primary source |
| --- | --- | --- | --- |
| Python asyncio entry | Learner runs **Python 3.10** in CI; code uses `asyncio.get_event_loop()` patterns from older examples | **Python 3.12** docs mark `get_event_loop()` **deprecated** and steer toward `get_running_loop()` / explicit loop policy—learners may “fix” working pinned code incorrectly | [Python 3.12 `asyncio.get_event_loop`](https://docs.python.org/3.12/library/asyncio-eventloop.html#asyncio.get_event_loop) vs [Python 3.10 same page](https://docs.python.org/3.10/library/asyncio-eventloop.html#asyncio.get_event_loop) |
| React mount API | **Source** still on React 17 `ReactDOM.render` | **React 18+** docs center `createRoot`; legacy `render` warns and behaves as React 17 compatibility mode | [legacy `react-dom` `render`](https://legacy.reactjs.org/docs/react-dom.html#render); [`createRoot`](https://react.dev/reference/react-dom/client/createRoot) |
| Django feature additions | Deployed app on **Django 5.0** | **5.1** introduces PostgreSQL connection pools (`OPTIONS: {"pool": ...}`) and `LoginRequiredMiddleware`—examples from newer docs fail on a pinned 5.0 deploy | [Django 5.1 release notes](https://docs.djangoproject.com/en/5.1/releases/5.1/) |

**[INFERENCE]** Store `source_framework_version` (or doc URL template with version) in catalog metadata; generation/build selects links/snapshots matching `course.json`’s recorded **Source** commit context, not “current.”

---

## 2. Worked lifecycle: three library items

The traces below use illustrative IDs. They align with issue #16’s three examples and with the filtering shelf pattern in [foundational teaching](2026-12-16-foundational-teaching.md).

### Shared mechanics [INFERENCE]

| Concern | Mechanism |
| --- | --- |
| **Revision identity** | Opaque revision id (e.g. `filter-eq-shelves@3`) + content hash of learner-visible fields; build writes resolved revision into CourseFolder manifest |
| **Deduplication** | Catalog uniqueness on `(skill_tag, interaction_type, parameter_signature)`; variants share generator spec, distinct UUIDs for graded rows (cf. Exercism canonical test UUIDs—[problem-specifications README](https://raw.githubusercontent.com/exercism/problem-specifications/main/README.md)) |
| **Rollback** | Git history on library repo + manifest pointing at prior revision; rebuild course to re-snapshot |
| **Preserve courses** | [Issue #9 resolution](https://github.com/spatel1795/repo-learning/issues/9#issuecomment-7757240814): items **snapshotted by revision at build**—library HEAD can advance without mutating shipped folders |
| **Comparable evidence** | Immutable graded inputs per revision (Exercism: test cases immutable once added, with narrow exceptions—[problem-specifications README](https://raw.githubusercontent.com/exercism/problem-specifications/main/README.md)); changing criteria requires new revision, not in-place edit |

**Roles**

| Step | Owner | Automation |
| --- | --- | --- |
| Discovery / intake | Content maintainer or skill author | Catalog search by skill tags; no answer keys in discovery metadata ([reusable note](2026-12-16-reusable-learning-content.md)) |
| Pedagogical review | Human (outline/sample pattern from [SKILL.md](../../skills/repo-learning/SKILL.md)) | Spoiler checks, accessibility |
| Technical review | Human + `repolearn check` | Schema, refs, secrets |
| Inclusion | Build (`repolearn build`) | Deterministic assembly by compact reference |
| Correction | Maintainer PR | Triggers below |
| Retirement | Maintainer | Deprecate catalog entry; keep revisions for old manifests |

**Review triggers [INFERENCE]**

- New revision when: wrong key, ambiguous rubric, spoiler leak, license text incomplete, or post-trial evidence that transfer fails
- Link-only entries: scheduled link check failure, user report, or **Source** major version bump for that course family
- No automatic re-pull from upstream on learner activity

---

### Item A — Concept definition: “predicate (on a collection)”

| Phase | Actions |
| --- | --- |
| **Discovery** | Planner flags unfamiliar “predicate” during checkout-style investigation; catalog match `concept:predicate@1` |
| **Review** | Confirm definition does not use **Source** names; compare to [glossary pattern](../../examples/sample-course/glossary.json) (local original, not copied vendor prose) |
| **Inclusion** | Build snapshots `concept:predicate@1` into CourseFolder; lesson references catalog id |
| **Correction** | Editor fixes wording → `concept:predicate@2`; existing courses unchanged until rebuild |
| **Retirement** | Supersede by `@2`; keep `@1` for historical manifests |
| **Automation** | `check` validates JSON schema; optional lint for employer/product terms |

**Storage choice:** **Local original** — stable concept, no license encumbrance, full offline.

---

### Item B — Parameterized filtering exercise (answer keys + recheck variants)

Example: “Given books on shelves, predict survivors of `[book for book in books if book.shelf == N]`” with 2–3 unseen parameter sets ([foundational teaching](2026-12-16-foundational-teaching.md), [reusable note](2026-12-16-reusable-learning-content.md) variant budget).

| Phase | Actions |
| --- | --- |
| **Discovery** | Catalog entry `exercise:filter-eq-shelves@1` with parameters `{shelf, rows[]}` and finite variant set |
| **Review** | Pedagogy: no checkout diagnosis leak; keys for all variants; recheck variants not in discovery metadata |
| **Inclusion** | Build embeds variants `v1..v3` + answer keys into CourseFolder; runtime selects deterministically ([issue #9](https://github.com/spatel1795/repo-learning/issues/9#issuecomment-7757240814)) |
| **Correction** | Bug in key → new revision `@2`; **do not** mutate cases learners already saw (Exercism immutability principle) |
| **Retirement** | Mark exercise deprecated if conflates syntax with domain rule; retain revisions for audits |
| **Meaning drift** | Not applicable to local data; if rule text is borrowed from third-party docs, treat it as a licensed snapshot with its own revision |

**Storage choice:** **Local original** (parameters + keys). Optional **local + link** to version-pinned official Python documentation (`docs.python.org/<major.minor>/tutorial/datastructures.html#list-comprehensions`) for optional reading—not unversioned blog posts.

**Detection:** Regression via golden checks on each variant’s expected output; `check` fails if key missing for a bundled variant.

---

### Item C — External reference: “Python `asyncio` event loop” (version-aware)

| Phase | Actions |
| --- | --- |
| **Discovery** | Learner needs async debugging; catalog `ref:python-asyncio-loop` points to **versioned** docs URL derived from Source Python version |
| **Review** | Confirm link is official (`docs.python.org`); label **Optional — requires network** |
| **Inclusion** | Build stores URL + `retrieved_at` + `target_python` in manifest; HTML emits marked `<a target="_blank" rel="noopener noreferrer">` ([HTML `noreferrer`](https://html.spec.whatwg.org/multipage/links.html#link-type-noreferrer)) |
| **Correction** | Doc reshuffle: maintainer updates URL template or snapshot; **redirect detection** via maintainer job (compare final URL, title hash); Python minor bump may require new template row |
| **Retirement** | Remove from default catalog when unused; keep last-known-good URL in changelog for old manifests |
| **Broken link** | Maintainer CI records 404/timeout; course still works—link fails only if learner clicks |

**Storage choice:** **Maintained link** (default) + optional **licensed snapshot** of one short excerpt only if legal review approves CC-BY-SA compliance.

**Learner vs maintainer:** Learners never run link checks; CSP blocks background fetch ([`cli/lib/render/csp.js`](../../cli/lib/render/csp.js)). Maintainers run scheduled checks outside the course bundle.

---

## 3. Licensing and provenance

### What MDN (representative third-party doc) actually licenses

Per [MDN `LICENSE.md`](https://raw.githubusercontent.com/mdn/content/main/LICENSE.md):

- **Prose:** [CC-BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/)
- **Code examples on/after 2010-08-20:** [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode)
- **Older snippets:** [MIT](https://opensource.org/licenses/MIT) with attribution template

### CC-BY-SA obligations (4.0 text; structurally similar for 2.5)

When sharing licensed material (including modified form), you must retain creator attribution, copyright notice, license notice, disclaimer notice, and URI to source where practicable; indicate modifications; indicate license ([CC BY-SA 4.0 §3(a)](https://creativecommons.org/licenses/by-sa/4.0/legalcode.txt)). **Adapted material** triggers **ShareAlike**—derivative shared outputs must use a compatible license (§3(b)).

**[INFERENCE]** Bundling MDN prose into CourseFolder and redistributing zip files is **sharing**; track attribution file alongside snapshot. **Linking** without embedding avoids distributing their expression, but does not import their teaching content offline.

### CC0 / MIT snippets

CC0 affirms waiver of copyright to the extent possible ([CC0 legal code](https://creativecommons.org/publicdomain/zero/1.0/legalcode)). MIT requires copyright notice in copies ([MIT](https://opensource.org/licenses/MIT)).

### Ideas vs expression

[17 U.S.C. §102(b)](https://www.law.cornell.edu/uscode/text/17/102): copyright does not extend to any **idea, procedure, process, system, method of operation, concept, principle, or discovery**—only to expression. **[INFERENCE]** Teach “filter rows where predicate holds” in original words; do not paste MDN paragraphs without license handling.

### Unclear rights

**[INFERENCE]** If license or organizational policy is unclear: **link only** (optional), or **local original** written from specifications/behavior the learner can verify in **Source**—not from proprietary internal wiki copy.

### Continued offline use of downloaded snapshots

CC public licenses grant rights for the duration of applicable copyright ([CC BY-SA 4.0 §6](https://creativecommons.org/licenses/by-sa/4.0/legalcode.txt)—license ends on breach, but material already received under license remains licensable). **[INFERENCE]** A course zip built with attribution files remains compliant for offline use; updating content is a maintenance choice, not a license expiration.

### [PROVENANCE](../PROVENANCE.md) boundaries

Shared library content must not contain a private **Source**’s proprietary code, names, data, or copy. **Source**-specific glue stays in per-course authoring ([reusable note](2026-12-16-reusable-learning-content.md) — personalize connection only).

---

## 4. Offline `file://`, privacy, and link safety

| Rule | Grounding |
| --- | --- |
| Required explanations, Practice, rechecks work with **no network** | [ADR 0001](../adr/0001-static-offline-output.md); built pages use CSP with `connect-src 'none'` ([`csp.js`](../../cli/lib/render/csp.js)) |
| External links **optional**, labeled, never prefetched | **[INFERENCE]** No `fetch`, beacon, or analytics in course runtime; [W3C CSP `connect-src`](https://www.w3.org/TR/CSP3/#directive-connect-src) would block them even if added |
| Open in new context without opener/referrer leakage | `rel="noopener noreferrer"` ([HTML](https://html.spec.whatwg.org/multipage/links.html#link-type-noreferrer)) |
| Unavailable network | Learner sees local content; optional link fails at click—core path unaffected **[INFERENCE]** |
| Changed destination | Maintainer detects; learner may see stale URL until course rebuild—mitigate with versioned URLs and changelog |
| Maintainer link checks | Run in CI or scheduled job with network; **not** shipped inside learner CSP bundle **[INFERENCE]** |

---

## 5. Smallest viable maintenance workflow (two Sources)

Coordinate with [issue #9](https://github.com/spatel1795/repo-learning/issues/9#issuecomment-7757240814): compact catalog selection at authoring time; deterministic assembly at build; no assumed token savings ([reusable note](2026-12-16-reusable-learning-content.md)).

### Real first-party patterns (abbreviated)

| Project | Pattern | Relevant lesson |
| --- | --- | --- |
| [MDN `mdn/content`](https://github.com/mdn/content) | PR review, Prettier/Markdownlint, redirect tooling when moving pages ([CONTRIBUTING.md](https://raw.githubusercontent.com/mdn/content/main/CONTRIBUTING.md)) | Centralized redirect file; don’t hand-edit broken paths |
| [Exercism `problem-specifications`](https://github.com/exercism/problem-specifications) | Shared exercises; **immutable** canonical tests; 3 approving reviews for changes ([README](https://raw.githubusercontent.com/exercism/problem-specifications/main/README.md)) | Graded variants behave like immutable test cases |
| [Open edX](https://docs.openedx.org/en/latest/educators/how-tos/course_development/sync_a_library_update_to_your_course.html) | Library sync shows old vs new; **Accept** or **Ignore** | Deliberate update, not silent overwrite |
| [CPython devguide](https://raw.githubusercontent.com/python/devguide/main/documentation/start-documenting.rst) | Docs live in repo; community review via tracker/email | Long-lived reference material is versioned with the product |

### Source 1 — Python library checkout-style repo (filtering foundation)

**[INFERENCE] Minimal process**

1. **Catalog** (`content/`) — ~5 entries: predicate definition, shelf exercise `@rev`, 2 variant packs, optional versioned Python docs link template (not copied prose).
2. **Authoring** — Planner picks by compact id; writer only authors checkout connection ([reusable note](2026-12-16-reusable-learning-content.md)).
3. **Build** — `repolearn build` snapshots chosen revisions into `course/`; manifest lists ids + hashes.
4. **Check gates** — schema, spoiler rules, keys for all bundled variants, no secrets ([ADR 0004](../adr/0004-skill-authors-cli-checks-and-builds.md)).
5. **Upkeep (quarterly)** — maintainer link job on optional URLs; no change to graded variants unless new `@rev`; trial metrics for variant exhaustion.

**Cost drivers:** initial exercise authoring + human outline/sample stops; low recurring if links stable.

### Source 2 — React or Django app (version-sensitive APIs)

**[INFERENCE] Minimal process**

1. **Catalog** — reuse transferable filter exercise from Source 1 unchanged (`0` re-author per [issue #9](https://github.com/spatel1795/repo-learning/issues/9#issuecomment-7757240814)); add `ref:*` entries with **versioned** doc URL templates; zero embedded framework prose unless snapshot license filed.
2. **Authoring** — strong tier for Source-specific lessons; library ids for shared refreshers only.
3. **Build** — snapshot shared items; resolve doc URLs from `course.json` / recorded Python or framework version.
4. **Upkeep** — on major framework upgrade: run link checker; add new catalog row for new doc version; **do not** retro-edit old revisions; courses rebuild on demand.
5. **Meaning drift** — compare HTTP final URL + optional SHA of title/first paragraph in maintainer job; flag for human if changed.

**Cost drivers:** link/redirect monitoring; version matrix rows; occasional new `@rev` when API teaching genuinely changes.

### What to defer

Full MDN-style editorial CI, three-reviewer bars on every typo, and automatic sync from upstream (**[INFERENCE]**—Open edX’s accept/ignore is the model when scale demands it).

---

## 6. Open questions for a live trial

1. What minimum **manifest fields** (`revision`, `content_hash`, `license`, `optional_link`) does `repolearn check` need before library scale exceeds manual review?
2. When exhausted recheck variants force **review/replay** labeling ([issue #9](https://github.com/spatel1795/repo-learning/issues/9#issuecomment-7757240814)), does the trial add variants at **library** or **per-course** layer?
3. For MDN CC-BY-SA **2.5** prose snapshots, is paraphrase + link always cheaper than compliance packaging for offline zip redistribution?
4. Can maintainer link checks share infrastructure with `check --since` drift ([ADR 0004](../adr/0004-skill-authors-cli-checks-and-builds.md)) without blurring learner offline guarantees?
5. Does version-pinned doc URL templating cover enough Sources, or do some need **local original** API cards updated only on maintainer **Source** audits?
6. Break-even upkeep: does catalog reuse beat cost of **discovery + review + snapshot** for a second Source ([reusable note](2026-12-16-reusable-learning-content.md) measurement protocol)?

---

## 7. Primary source URLs read

1. https://github.com/spatel1795/repo-learning/issues/16  
2. https://github.com/spatel1795/repo-learning/issues/9#issuecomment-7757240814  
3. https://raw.githubusercontent.com/mdn/content/main/LICENSE.md  
4. https://raw.githubusercontent.com/mdn/content/main/CONTRIBUTING.md  
5. https://raw.githubusercontent.com/mdn/content/main/README.md  
6. https://creativecommons.org/licenses/by-sa/4.0/legalcode.txt  
7. https://creativecommons.org/licenses/by-sa/2.5/  
8. https://creativecommons.org/publicdomain/zero/1.0/legalcode  
9. https://opensource.org/licenses/MIT  
10. https://www.law.cornell.edu/uscode/text/17/102  
11. https://docs.python.org/3.12/library/asyncio-eventloop.html#asyncio.get_event_loop  
12. https://docs.python.org/3.10/library/asyncio-eventloop.html#asyncio.get_event_loop  
13. https://legacy.reactjs.org/docs/react-dom.html#render  
14. https://react.dev/reference/react-dom/client/createRoot  
15. https://docs.djangoproject.com/en/5.1/releases/5.1/  
16. https://docs.python.org/3.10/tutorial/datastructures.html#list-comprehensions  
17. https://html.spec.whatwg.org/multipage/links.html#link-type-noreferrer  
18. https://www.w3.org/TR/CSP3/#directive-connect-src  
19. https://raw.githubusercontent.com/exercism/problem-specifications/main/README.md  
20. https://docs.openedx.org/en/latest/educators/how-tos/course_development/sync_a_library_update_to_your_course.html  
21. https://raw.githubusercontent.com/python/devguide/main/documentation/start-documenting.rst  
22. https://raw.githubusercontent.com/PrairieLearn/PrairieLearn/master/docs/contentSharing.md  
23. https://docs.openedx.org/en/latest/educators/how-tos/course_development/add_a_problem_bank_to_your_course.html  

---

## Key findings (concise)

- **Four storage strategies** differ mainly in offline guarantees, license work, and drift risk; stable pedagogy favors **local original** snapshots at build time; moving targets favor **version-aware links** or intentional **licensed snapshots**.
- **Lifecycle** for definition, exercise, and external ref shares revision IDs, immutable graded variants, human review triggers, and maintainer-only link monitoring—aligned with Exercism immutability and Open edX accept/ignore.
- **Licensing** follows primary license texts (MDN split license, CC-BY-SA attribution/SA, CC0/MIT snippets, §102(b) ideas/facts); **PROVENANCE** forbids private **Source** payload in shared library.
- **Offline** is enforced by course CSP and optional marked links; no silent network from learner pages.
- **Smallest workflow:** small git catalog, `repolearn check`/`build`, quarterly link checks, deliberate revision bumps—tuned separately for a stable Python filtering **Source** vs a version-sensitive framework **Source**.