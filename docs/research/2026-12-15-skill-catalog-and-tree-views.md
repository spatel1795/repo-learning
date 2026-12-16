# Skill catalog, levels, and skill-tree views (2026-12-15)

What this checks: [GitHub issue #15](https://github.com/spatel1795/repo-learning/issues/15) — what selectable **skills** and **levels** phase one should expose, and which **skill-tree** views help learners pick branches and read progress without gating study. Claims cite primary sources; **[INFERENCE]** marks recommendations not owned by a source. Research only: no layout lock or UI build.

**Linked decisions (read 2026-12-15):** [wayfinder map #4](https://github.com/spatel1795/repo-learning/issues/4) (personal, offline, no global level, recommendations must not interrupt or gate); [Intake/Diagnostic #5](https://github.com/spatel1795/repo-learning/issues/5#issuecomment-7751014708) (goal-led intake, optional diagnostic, no overall rank); [Competency profile #10](https://github.com/spatel1795/repo-learning/issues/10#issuecomment-7753383699) (capability-level evidence, known assessment conditions, no visit credit); [Personal learning profile #14](https://github.com/spatel1795/repo-learning/issues/14#issuecomment-7756247161) (Core / Custom / Repo `{xxxx}` buckets, deterministic merge).

## What to borrow

| Primary source | What it distinguishes | Implication for phase one [INFERENCE] |
| --- | --- | --- |
| [SFIA 8 programming](https://sfia-online.org/en/sfia-8/skills/programming-software-development) | Programming defines levels 2–6, from simple programs through organisational policy. The framework's seven responsibility levels don't all apply to this skill. | Borrow increasing complexity, not professional seniority. |
| [UK Government Digital and Data skills](https://ddat-capability-framework.service.gov.uk/skills) | Four bands from awareness to expert; coding and scripting defines just the first two, distinguishing describing tools from working with code. | State what learners can do. Leave unsupported criteria absent rather than inventing a full ladder. |
| [MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development) | Modules group topics; focused skill checks differ from challenges integrating several features. | Let learners browse broadly but show precisely what each task checks. |
| [Microsoft Learn profile](https://learn.microsoft.com/en-us/training/support/learn-profile-manage) | A signed-in profile tracks activity, achievements and credentials and supports recommendations. | Keep useful history, but separate course activity from evidence. Here the profile is optional and local [D14]. |

## Skill-tree products: concrete lessons (primary sources)

These products gate or guide differently than phase one must; the borrowable parts are **visibility**, **ordering**, and **separating activity from demonstrated skill**.

| Product | Primary source | What it does | Lesson for repo-learning [INFERENCE] |
| --- | --- | --- | --- |
| **Exercism** concept syllabus | [config.json](https://exercism.org/docs/building/tracks/config-json), [Concepts](https://exercism.org/docs/building/tracks/concepts) | Concept exercises list `prerequisites` (concept slugs that must be unlocked before starting) and a recommended solve order; concepts sit on a **concept map** when shown to students. | Show prerequisite **relationships** and suggested order in catalog metadata, but **do not** lock Practice or Lessons behind them [D4], [D5]. Stable concept `slug` + UUID mirrors our need for stable skill IDs. |
| **Khan Academy** mastery | [How Mastery levels work](https://support.khanacademy.org/hc/en-us/articles/5548760867853-How-do-Khan-Academy-s-Mastery-levels-work), [Course and Unit Mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery) | Per-skill levels (`Not started` → `Attempted` → `Familiar` → `Proficient` → `Mastered`) change from exercises and mixed-skill assessments; levels can move **down** after mistakes; course “mastery %” counts only `Proficient`/`Mastered`. | Keep **per-level** evidence beside criteria [D10], not one badge per skill. Do **not** surface a global mastery percentage or rank [D4], [D10]. “Study selection” is not a Khan level—keep it separate. |
| **Duolingo** path (tree → path) | [Introducing the new Duolingo learning path](https://blog.duolingo.com/new-duolingo-home-screen-design/) | Replaced skill-tree crowns with a **guided path**: one linear sequence mixing new and review material (spaced repetition / “hover” interleaving); learners can still tap **completed (gold)** levels to revisit specific content; progress was migrated without loss. | Default **suggested path** from Intake goals is fine; **jump-ahead** and branch picks stay available [D4]. Label suggestions as “often useful next,” not “locked.” Revisit via explicit navigation, not forced scrolling/zoom on the path. |
| **roadmap.sh** | [About](https://roadmap.sh/about), [Get started](https://roadmap.sh/get-started) | Community roadmaps as **graphs**: browse role- or skill-based maps, click nodes for resources, optional progress tracking; entry pages seed paths by persona (“absolute beginner,” “self-taught,” etc.) without blocking other maps. | Intake can **goal-seed** 1–2 branches and a short suggested path; full **six-branch** catalog remains one click away. Progress on a roadmap is user-tracked interest—analogous to **study goal**, not competency evidence [D10]. |

**Cross-cutting [INFERENCE]:** Products that **gate** (Exercism prerequisites, Duolingo’s primary path progression) optimize curriculum completion. Phase one optimizes **non-gating exploration** with **prerequisite visibility** (text links or “suggested before”) and **strict separation** of (a) what the learner chose to study, (b) tour/visit progress, (c) what fresh tasks demonstrated under known rules [D5], [D10].

## First Core catalog [INFERENCE]

A **branch** groups related choices. A **skill** is one capability that changes what Practice to recommend. A **level** describes a more demanding use of that skill, not the number of attempts. These are proposed learner-facing distinctions, not additions to the [glossary](../../GLOSSARY.md). The scope comes from [the research question](https://github.com/spatel1795/repo-learning/issues/15) and [Intake](https://github.com/spatel1795/repo-learning/issues/5#issuecomment-7751014708), not a claim that either framework prescribes these 18 skills.

| Branch | Selectable skills (keep identities stable across courses) |
| --- | --- |
| Programming | Predict expression values; trace control flow; construct a small change |
| Algorithms and collections | Trace collection transformations; choose a data structure; compare growth in work as input increases |
| Software and system design | Assign module responsibilities; trace requests across components; reason about partial failures |
| Debugging | Reproduce a symptom; narrow down the failing component; identify the cause |
| Testing | Interpret assertions; design an edge case; choose regression checks |
| Evaluating AI-generated changes | Match a diff to the goal; identify unintended behavior; verify claims against code and tests |

Show the whole catalog from Intake. Mark separately what this course can assess. Selecting an uncovered skill records a request for authoring, not a promise that offline material exists. Never infer ability from that selection or lock another branch [D4], [D5], [D10].

### Stable IDs, scope keys, and merge rules [INFERENCE]

Deterministic matching for profile export/import [D14] needs IDs that never depend on display wording or repo metadata.

| Bucket | Skill identity | Scope key (when evidence applies) | Stored fields (max) |
| --- | --- | --- | --- |
| **Core** | `core/<branch-slug>/<skill-slug>` — e.g. `core/debugging/identify-cause`. Branch and skill slugs are kebab-case, ASCII, immutable once shipped. | `global` (implicit) | Skill ID + level ID + dated observations + assessment conditions only. |
| **Custom** | `custom/<skill-slug>` where `skill-slug` is derived from the learner **name** (NFKC, trim, lowercase, spaces → `-`, strip non `[a-z0-9-]`). | `scope/<scope-key>` — normalized language/framework tag, e.g. `lang/python`, `fw/fastapi`, `tool/pytest`; multiple tags joined with `+` in sorted order. | Same observation shape as Core; match on **skill ID + scope key**, never fuzzy name match [D14]. |
| **Repo `{xxxx}`** | Same skill IDs as Core (or Custom if the observation was custom-scoped). | `repo/<opaque-tag>` — 4–8 character tag from CSPRNG at first visit; **not** derived from path, remote, or repo name [D14]. | **Skill-level observations only** under that tag; zero repo name, path, remote, Source excerpts [D14]. |

**Level IDs:** `core/debugging/identify-cause/L1` … `L3` (or named slugs `single-defect`, `caller-vs-helper`, `competing-causes` embedded in the ID). Levels share the **same ordinal shape** across branches (see below) but each level’s **criterion text and offline grader** are skill-specific.

**UI keys [INFERENCE]:** Learner-facing labels stay English prose; all persistence and merge use the IDs above.

### Custom skills and Repo `{xxxx}` (learner-facing)

- **Custom:** Learner supplies a name + optional scope (e.g. “FastAPI routing,” “pytest fixtures”). Match exports by deterministic scope keys, not fuzzy names [D14]. Surface in the same tree under a **Custom** branch with a “requested by you” label **[INFERENCE]**.
- **Repo `{xxxx}`:** Evidence tied to an opaque tag selected at return visit; store **skill-level observations only** — no repo name, path, remote, or Source excerpts [D14]. UI shows `Repo {xxxx}` as a **scoped lens** on the same skill list (filter on `repo/<tag>`), not a duplicate catalog **[INFERENCE]**.

## Levels and evidence [INFERENCE]

### Shared progression shape vs skill-specific criteria

| Level index | Typical demand (shape) | Evidence rule |
| --- | --- | --- |
| **L1** | Single-step judgment on a small, prepared snippet | One keyed answer (choice, short sequence, or line pick). |
| **L2** | Multi-step trace or prediction on the same scenario | Answer must include **intermediate** state where the skill requires it (e.g. two list snapshots). |
| **L3** | Compare alternatives, evaluate a fix, or justify under counterexample | Must discriminate between plausible wrong options tied to the scenario. |

Each level can be attempted directly; success at L3 does not backfill L1–L2 [D10]. Comparable rechecks append history at that level only.

Show evidence **beside each criterion**. Preserve dates, initial baseline, hints and whether AI was allowed, never whether it was actually used. Label a hinted success as such. Visits, marked guesses, Self-checks and answers after a reveal cannot earn an unhinted demonstration [D10].

Unassessed means no relevant evidence. An unsuccessful attempt is an observation, not the same as unassessed. If comparable fresh tasks disagree, show **mixed evidence** with both results and offer a fresh check. Getting a filter right but missing the checkout diagnosis is not a contradiction: those are different capabilities [D10], [D14].

### Worked progressions (offline-checkable)

Prepared inputs and answer keys only. Each progression varies demand **within that single skill** rather than borrowing neighboring skills from the same branch. Core criteria use generic, non-spoiler scenarios; course-specific `Source` diagnoses (such as [`MemoryStore.active_loans`](../../examples/sample-repo/app/store/memory.py#L21-L22)) stay scoped to the course or `Repo {xxxx}` rather than leaking into transferable Core prompts [D8], [D10].

#### Algorithms and collections → Trace collection transformations

| Level | Fresh task | What the course can check |
| --- | --- | --- |
| L1 Predict one operation | Keep even values from `[1, 2, 4]`. | Select exactly `[2, 4]` in order. |
| L2 Trace a sequence | Double `[1, 2, 4]`, then keep values above 3. | Supply both intermediate `[2, 4, 8]` and final `[4, 8]`. |
| L3 Distinguish alternatives | Compare doubling before filtering with filtering before doubling. Choose a counterexample from `[1]`, `[2]`, `[4]`. | Choose `[2]` with outputs `[4]` vs `[]` for the two orderings. |

#### Debugging → Identify the cause

| Level | Fresh task | What the course can check |
| --- | --- | --- |
| L1 Single-defect line cause | Short helper counting unread messages with a concrete failing input/output pair. | Pick the single line that produces the wrong value (keyed line pick). |
| L2 Caller vs. helper cause | A limit guard calls a count helper; given three records with status flags, trace the returned count and the guard check. | Supply the helper's returned count and identify whether the guard or the helper causes the failure (keyed integer + choice). |
| L3 Discriminate competing causes | Given a symptom, two test observations, and four candidate root-cause explanations (threshold, write-path state, read-path filter, caller translation). | Select the single explanation consistent with both observations and rule out distractors (keyed choice). |

#### Evaluating AI-generated changes → Verify claims against code and tests

| Level | Fresh task | What the course can check |
| --- | --- | --- |
| L1 Single claim vs. one test | AI summary claims “handles empty input”; the single listed test passes a 3-item list. | Mark the claim **unsupported** by the listed test (keyed choice). |
| L2 Multi-claim audit | AI summary makes three claims (happy path, error status, post-reset edge case); short test snippets cover only two. | Select every **unsupported** claim (keyed multi-select). |
| L3 Spot a non-falsifying test | AI claims “tests prove closed records are excluded”; the test asserts `len(result) == 2` on a fixture where both total and open counts equal 2. | Identify why the test cannot catch the missing filter and pick the fixture that separates buggy from fixed code (keyed choice). |

#### Software and system design → Trace requests across components

| Level | Fresh task | What the course can check |
| --- | --- | --- |
| L1 Order of hops | Labelled route, service, and store handlers for a `POST` request. | Ordered list: **route → service → store**. |
| L2 Boundary payloads and return path | Trace which arguments cross each boundary on entry and how a domain error translates to an HTTP status on return. | Match boundary inputs and error-mapping site (keyed mapping / multiset match). |
| L3 Branching trace across paths | Given an early-return validation branch and a second non-HTTP caller of the same service, predict which downstream calls execute for a given input. | Select the exact sequence of executed calls (keyed sequence match). |

### Map scenario (#4): which Core skills this slice exercises

Scenario: explain and diagnose checkout refusal after all books returned; evaluate a proposed fix (e.g. raising the limit vs fixing `active_loans`) [D4].

| Branch / skill | In slice? | How it shows up |
| --- | --- | --- |
| Debugging / Reproduce a symptom | **Yes** | Replay `POST` checkout with fixture data after returns. |
| Debugging / Narrow down the failing component | **Yes** | Choose layer (route vs service vs store) before deep read. |
| Debugging / Identify the cause | **Yes** | Diagnose why `active_loans` counts returned loans (course-specific instantiation). |
| Evaluating AI / Match a diff to the goal | **Yes** | Compare “raise limit” vs “filter returned loans.” |
| Evaluating AI / Identify unintended behavior | **Partial** | If fix introduces logging or API change in the authored scenario. |
| Evaluating AI / Verify claims against code and tests | **Yes** | Audit AI summary + test list for return-then-checkout coverage. |
| Software design / Trace requests across components | **Yes** (tour + diagnosis) | Lesson path route → service → store ([checkout-flow](../../examples/sample-course/lessons/checkout-flow.json)). |
| Software design / Assign module responsibilities | **Partial** | “Rules in service, HTTP in route” wrap-up; light L1 only. |
| Software design / Reason about partial failures | **Partial** | Optional extension (e.g. book marked unavailable before loan save fails). |
| Testing / Interpret assertions | **Partial** | Read existing tests to see gap for returned loans. |
| Testing / Design an edge case | **Partial** | Authoring may ask for “all returned” case; not required for diagnosis. |
| Testing / Choose regression checks | **Outside** first slice unless fix evaluation includes test plan. |
| Programming / Trace control flow | **Partial** | Reading guards in `checkout()`; not expression-tracing drills. |
| Programming / Predict expression values | **Outside** unless Diagnostic add-on. |
| Programming / Construct a small change | **Partial** | Apply chosen patch in Practice if interaction supports edit+check. |
| Algorithms / Trace collection transformations | **Yes** (transferable foundation) | Optional shelf-filtering Practice and Diagnostic drill ([D8], [D10]); kept distinct from course-specific `active_loans` diagnosis. |
| Algorithms / Choose a data structure; compare growth | **Outside** this slice (optional post-investigation extension [D8]). |

**Course-specific vs transferable [D10]:** Tracing **this** checkout refusal to `active_loans` is **course-specific** evidence. Predicting a generic filter on a list remains **transferable** if tested as a separate capability.

## Non-gating skill-tree UX, Intake, and two personas [INFERENCE]

### Suggested dependencies without mandatory unlocks

- Render prerequisites as **“Suggested before”** text or optional outline links (Exercism-style visibility from [config.json `prerequisites`](https://exercism.org/docs/building/tracks/config-json), without Exercism-style locks).
- Never disable branch buttons, grey out skills, or show “locked” icons for unmet prerequisites [D4].
- **Study goal** (what Practice emphasizes) uses a dedicated control; changing it does not erase evidence and does not imply demonstration [D5], [D10].
- Optional **“Suggested path”** row (Duolingo-style ordering per [path redesign](https://blog.duolingo.com/new-duolingo-home-screen-design/)) lists the next **lessons** the course recommends; learners can skip to any Lesson from the map.

### Intake overwhelm: progressive disclosure

| Step | What the learner sees | Avoid |
| --- | --- | --- |
| 1. Goal | Intake questions only [D5] | Full 18×3 matrix |
| 2. Branch pick | Six branch cards; 1–2 highlighted from goal (roadmap.sh-style seeding [get-started](https://roadmap.sh/get-started)) | Auto-collapsing unchosen branches |
| 3. Branch detail | Skills in that branch (3 each); levels collapsed behind “Show criteria” | Rendering all 54 criteria |
| 4. Full catalog | Link “Browse all skills” → grouped outline or radial overview | Forcing overview before goal |

Selecting a skill marks **interest** and may queue authoring; it does not write evidence [D10].

### Persona journeys

**Beginner (AI-built repo, needs foundations):**

1. Intake: goal “fix why checkout fails”; optional short Diagnostic.
2. Skill tree: **Debugging** branch pre-expanded; study goal **Identify the cause** pinned (badge distinct from evidence dots).
3. Diagnostic may surface **Algorithms → Trace collection transformations** L1 as transferable drill; failure suggests syntax/filter reading, not “you cannot do Debugging” [D5], [D10].
4. Practice follows Debugging study goal even when session content is a filter exercise.
5. **Repo `{a3f2}`** lens: after return visit, learner toggles lens; sees same skills with **only** observations recorded under that tag; no repo metadata [D14].
6. **Custom** (e.g. “FastAPI dependencies” + `fw/fastapi`): appears under Custom; export merges on `custom/fastapi-dependencies` + `scope/fw/fastapi` [D14].

**Developer (short tour / reference):**

1. Intake: declines Diagnostic; selects **Software design → Trace requests across components** as study goal.
2. Opens **Lesson** checkout-flow directly; tour progress (sections viewed) shown separately—**no evidence** [D10].
3. Other branches stay one navigation action away; no rank or “complete the tree” prompt [D4].
4. Core profile may already show transferable Debugging evidence from another course; this course’s checkout diagnosis stays **course-local** unless exported as eligible transferable proof [D10], [D14].

**Coexistence of lenses [INFERENCE]:** One list component; filters: `Evidence: Core | Core + Custom | Repo {xxxx}`. Study-goal pin and “Assessed in this course” badges are independent of lens.

## Skill-tree views: radial vs non-radial

### Orthogonal states to encode (from #10, #14, #15)

| State | Meaning | Independent of |
| --- | --- | --- |
| `unassessed` | No relevant evidence for this level | Study goal |
| `not_relevant_to_goal` | Learner deprioritized topic [D10] | Demonstration |
| `needs_support` (`I don't know yet`) | May trigger help; not a gap score [D10] | Unassessed |
| `mixed_evidence` | Disagreeing comparable fresh results [D10] | Study goal |
| `demonstrated_hinted` | Fresh success with in-course hint [D10] | Study goal |
| `demonstrated_unhinted` | Fresh success without hint/reveal [D10] | Study goal |
| `study_goal_selected` | Learner chose to emphasize this skill/branch | Evidence |
| `assessed_in_course` | Offline material exists to check this level | Evidence presence |

Unsuccessful attempts render as **observation** (dated), not as `unassessed`. Tour/visit state stays off this matrix [D10].

### Encoding in each view [INFERENCE]

| State | Non-color cue (both views) | Radial overview + branch zoom | Non-radial (branch cards + master-detail / grouped outline) |
| --- | --- | --- | --- |
| `unassessed` | Hollow icon + “Unassessed” | Empty dot per level on spoke summary | Row text “Unassessed”; no dot fill |
| `not_relevant_to_goal` | “Not relevant” label + dimmed row (not hidden) | Dashed ring segment on branch | Secondary text; row remains focusable |
| `needs_support` | “I don’t know yet” + help icon | Question-mark badge on branch | Same badge in detail header |
| `mixed_evidence` | “Mixed” + two dated entries linked | Split/half-filled dot + “Mixed” | Detail panel lists both results |
| `demonstrated_hinted` | “With hint” text | Half-filled dot + H | Badge beside level |
| `demonstrated_unhinted` | “Demonstrated” + check | Filled dot + ✓ | Badge beside level |
| `study_goal_selected` | Pin icon “Studying” | Pin on spoke label (not dot) | Pin on skill row |
| `assessed_in_course` | “In this course” vs “Request authoring” | Icon on skill node | Tag in detail |

[W2] requires text or pattern—not color alone. [W4] favors tappable targets ≥24×24 CSS px for each level row.

### Comparison across tasks

| Criterion | Radial overview + dots + zoomable branch detail | Non-radial overview + master-detail / grouped outline |
| --- | --- | --- |
| **Find a branch** | Six spokes visible at once; good **orientation** [roadmap graph analogy] | Six headings in document order; faster for **known names** |
| **Read level criteria** | Zoom/activate spoke → detail; risk of hidden text until zoom | Expand branch → skill → levels in **one reading order** [W3] tree/disclosure |
| **Understand progress** | Dots per level compact; risk of **branch %** temptation—avoid aggregates [D10] | Rows per level; easier to compare dates in one scroll |
| **320 CSS px** | Spoke labels crowd; **[INFERENCE]** same reflowing list as non-radial via single column [W5] | Native reflow; minimal horizontal scroll [W5] |
| **Keyboard** | Must expose list surrogate: Tab to branch, Enter → detail; no drag to rotate [W6] | Disclosure buttons + links match [APG disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) |
| **Screen reader order** | Risk: coordinates before names—mitigate with **branch → skill → level → state** text [W3] | Natural DOM order: heading, button, panel |
| **Non-color cues** | Shape + text on every dot state | Text badges (table above) |
| **Zero-drag / zero-zoom** | **Required:** “Open Debugging detail” command equal to zoom; floating return focus [Duolingo jump arrow idea, optional] | Default path: no zoom at all |

At narrow width, **[INFERENCE]** both views should degrade to the **same** linear skill list; radial is optional chrome at wider breakpoints.

## Live prototype decision matrix (issue #13 / view trial) [INFERENCE]

Tie to [live trial #13](https://github.com/spatel1795/repo-learning/issues/13) and view comparison above. Layout stays unlocked; trial chooses **information architecture**, not pixel mock lock-in.

### Cohort

- Two within-subjects groups: **outline-first** vs **radial-first** (counterbalanced).
- Embedded personas: **beginner** script (accept Diagnostic) vs **developer** script (skip Diagnostic, tour-first).
- Devices: desktop keyboard; **320 CSS px** viewport; keyboard-only; one screen reader (NVDA or VoiceOver).

### Tasks (same catalog + seeded history)

| ID | Task | Pass criterion |
| --- | --- | --- |
| T1 | Open **Debugging** branch | Correct branch detail within 2 activations |
| T2 | Set **study goal** to **Identify the cause** | Goal pin visible; evidence dots unchanged |
| T3 | Read **L2 criterion** for **Trace requests across components** | Can state one observable requirement |
| T4 | Explain **mixed** vs **unassessed** on seeded card | Correct distinction per [D10] |
| T5 | Toggle **Repo `{xxxx}`** lens | Sees scoped evidence only; **no** repo name/path shown [D14] |
| T6 | Jump to **Algorithms** while Debugging study goal remains | No lock/error; study pin still Debugging |
| T7 | (A11y) Complete T1–T4 without drag or pinch-zoom | [W5], [W6] |
| T8 | (SR) Hear order **branch → skill → level → status** on one skill | Matches seeded states |

### Metrics

| Metric | How measured |
| --- | --- |
| Task success rate | T1–T6 binary per participant |
| Wrong-branch activations | Count before success on T1 |
| Time-on-task | T1–T4 medians |
| Study vs achievement confusion | Post-task: “Did selecting Debugging prove you can debug?” expect **No** |
| Preference / mental load | 5-point Likert + optional comment |
| SR completion | T8 pass rate |
| Narrow vs desktop gap | Δ success rate T1–T4 at 320px |

### Pass / fail thresholds (proposal)

| Gate | Threshold |
| --- | --- |
| Baseline usability | **Non-radial**: ≥80% success T1–T4 on desktop |
| Radial benefit | Radial-first not **>10 pp below** outline-first on T1–T4, **or** ≥60% report “easier to see all branches” without SR regressions |
| A11y | ≥80% success T7 on **both** variants at 320px |
| SR | 100% pass T8 for outline; radial must match or trial **fails radial for default** |
| Evidence integrity | ≥90% correct on study vs demonstration question |

### Questions only a live prototype can settle

1. Whether radial spokes improve **branch finding** enough to justify extra SR/zoom complexity.
2. Best **Intake disclosure** depth (goal + 2 branches vs immediate six-branch overview).
3. Whether **per-level dots** or **per-skill summary + expand** reduces confusion at 320px.
4. Focus restore when switching **Repo lens** and when returning from zoomed branch detail.
5. If optional branch-zoom animation helps orientation without harming users who need reduced motion ([WCAG 2.2 SC 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [`prefers-reduced-motion`](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html#c39)).

## What needs a live prototype (summary)

Start with the **grouped outline** as the comparison baseline [INFERENCE]. Run the matrix above before choosing radial as default. No comparative user trial has been run as of this note.

## Sources

[D4]: https://github.com/spatel1795/repo-learning/issues/4  
[D5]: https://github.com/spatel1795/repo-learning/issues/5#issuecomment-7751014708  
[D8]: https://github.com/spatel1795/repo-learning/issues/8#issuecomment-7756726161  
[D10]: https://github.com/spatel1795/repo-learning/issues/10#issuecomment-7753383699  
[D14]: https://github.com/spatel1795/repo-learning/issues/14#issuecomment-7756247161  

### Competency frameworks and learning products

- [SFIA 8 — Programming / software development](https://sfia-online.org/en/sfia-8/skills/programming-software-development)
- [UK Government DDaT — Skills](https://ddat-capability-framework.service.gov.uk/skills)
- [MDN Learn web development](https://developer.mozilla.org/en-US/docs/Learn_web_development)
- [Microsoft Learn — Manage your learner profile](https://learn.microsoft.com/en-us/training/support/learn-profile-manage)
- [Exercism — config.json](https://exercism.org/docs/building/tracks/config-json)
- [Exercism — Concepts](https://exercism.org/docs/building/tracks/concepts)
- [Khan Academy — How Mastery levels work](https://support.khanacademy.org/hc/en-us/articles/5548760867853-How-do-Khan-Academy-s-Mastery-levels-work)
- [Khan Academy — Course and Unit Mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery)
- [Duolingo — Introducing the new Duolingo learning path](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- [roadmap.sh — About](https://roadmap.sh/about)
- [roadmap.sh — Get started](https://roadmap.sh/get-started)

### Accessibility

- [W1] WCAG 2.2 Understanding 2.5.7 Dragging Movements — `https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html`
- [W2] WCAG 2.2 Understanding 1.4.1 Use of Color — `https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html`
- [W3] WAI-ARIA APG Tree View Pattern — `https://www.w3.org/WAI/ARIA/apg/patterns/treeview/`
- [W4] WCAG 2.2 Understanding 2.5.8 Target Size (Minimum) — `https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html`
- [W5] WCAG 2.2 Understanding 1.4.10 Reflow — `https://www.w3.org/WAI/WCAG22/Understanding/reflow.html`
- [W6] WCAG 2.2 Understanding 2.1.1 Keyboard — `https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html`
- [W7] WAI-ARIA APG Disclosure Navigation Menu — `https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/`
- [W8] WCAG 2.2 Understanding 2.3.3 Animation from Interactions — `https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html`