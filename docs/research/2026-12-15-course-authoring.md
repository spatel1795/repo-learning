# Course authoring: upstream writing skills vs repo-learning (2026-12-15)

This note proposes a Slice 3 experiment inspired by Matt Pocock’s writing and teaching skills. The four experimental skills are external references only. Claims about upstream skills cite commit `4cf254eb8ad1036500595515332f8b3030c25cce` on [mattpocock/skills](https://github.com/mattpocock/skills); claims about this repo cite commit `910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd`.

## What repo-learning is optimizing for

repo-learning is not a documentation site generator. It produces a **CourseFolder**—lessons, refs, glossary, map—that `repolearn check` and `repolearn build` turn into an offline HTML course tied to a **source** repository [G1][R1]. Judgment (reading the repo, ordering concepts, writing prose) stays with the skill and its agents; exactness (schema, ref drift, sanitization, secret scanning) stays in the CLI [R1]. That split matches Anthropic’s “scripts for deterministic work, validate-and-fix loop for the model” pattern already argued in [gap research from 2026-12-14](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/docs/research/2026-12-14-comparable-skills.md).

Slice 3’s finish line is narrow: wire the skill and four agents, run them on `examples/sample-repo`, and **compare** the output to the hand-written fixture in `examples/sample-course` [R2]. Slice 4 then adds evals, drift repair, and spaced review [R2]. This research is input to Slice 3 wiring and to how aggressively the agents should import ideas from perfect-docs and teach without duplicating those skills’ interactive templates.

## perfect-docs Learn: learning graph and problem-first arcs

**perfect-docs** defines **Learn** as the reader’s first journey: problems the library solves, then every **concept** in **learning-graph** order—directed edges when B requires A, no cycles [U1]. Forward mentions (using a concept before its home heading) are explicit failures to minimize [U2]. Each section runs a **problem-first arc**: pain without the concept, name the concept, a concise working example, then what it unlocks [U2]. Depth a first-timer can skip lives in closed **asides** [U2].

repo-learning’s lesson shell already rhymes with that arc but names it differently. The glossary defines a **Lesson** as Learn → Practice → Wrap up [G1]. The hand fixture’s `checkout-flow` lesson walks a single request through layers in Learn, then moves practice to interactions [R3]. `repolearn check` **blocks** if `## Learn` or `## Wrap up` is missing; Practice is required in spirit via graded steps [R4].

| perfect-docs Learn | repo-learning CourseFolder |
| --- | --- |
| Learning graph in working notes (not committed) [U2] | `map.json`, `glossary.json`, `notes/` from **explorer** [R5][R6] |
| Concept **home** = one heading; elsewhere links only [U1] | Glossary term homes + bold-on-first-use; `term-undefined` warns [R4][R3] |
| Problem-first arc per section [U2] | Encouraged in prose; not a separate automated rule yet |
| Examples checked against source in CI [U3] | Ref line hashes + `ref-drift` block; build copies cited lines only [R1][R4] |
| Style review for hedging, synonyms, duplicate facts [U4] | `notes/style.md` after Sample lesson approval [R1][R7]; long-sentence warn [R4] |

**Gap:** perfect-docs treats reading order and forward mentions as first-class design objects before writing [U2]. repo-learning’s **planner** writes `course.json` (parts, objectives, interaction list) and picks the **sample lesson** by richness of interactions and refs [R8], but nothing in the repo yet encodes “no forward mentions” or “breadth-before-depth” as machine-checkable rules. The honest analogue is human review at the **outline stop** and comparison against the fixture in Slice 3.

**Borrow (conceptually, not by copying skill text):** have the explorer emit a lightweight `notes/learning-graph.md` (concept nodes, edges, proposed lesson order) for the planner and the human outline review—still disposable notes, like perfect-docs’ graph sketch [U2], not a new schema field until Slice 4 evals need it.

## writing-fragments, writing-shape, writing-beats: explore vs exploit

The three writing skills split **explore** (widen material without structure) from **exploit** (commit to a path and mine the pile) [U5][U6][U7].

- **writing-fragments** appends heterogeneous **fragments** to one file—claims, vignettes, leading words—separated by `---`, no inner headings [U5]. It explicitly refuses outlines [U5].
- **writing-shape** and **writing-beats** share **grounding**: a concept must be prerequisite or introduced before a later block/beat may use it [U6][U7]. They differ in pacing: shape grows paragraph-by-paragraph; beats offer choose-your-own-adventure next steps with user picks [U6][U7].

repo-learning maps cleanly onto that split:

| Writing skill phase | repo-learning agent / artifact |
| --- | --- |
| Explore, unstructured pile | **explorer** → `notes/` (plus map and glossary) [R5][R6] |
| Exploit, committed structure | **planner** → `course.json` [R8] |
| Exploit, grounded prose | **lesson-writer** per lesson, reading `notes/style.md` and the approved sample [R9][R7] |
| Exploit, validate loop | **reviewer** → `check --json` until clean [R10][R4] |

**lesson-writer** already states the grounding rule in disguise: every repo claim cites a **Ref** [R9], which forces the reader to see the evidence before trusting the sentence. It does not yet say “list grounded concepts per lesson” the way beats/shape do [U6][U7].

**Tension:** writing-beats and writing-shape are interactive, `disable-model-invocation: true`, and expect a human in the loop every beat or paragraph [U6][U7]. repo-learning’s skill stops twice—for outline and for the **sample lesson**—then parallelizes remaining lessons [R11]. That is closer to **shape** (batch after style lock) than **beats** (continuous co-writing). For Slice 3, treat beats-style branching as out of scope; the Sample lesson stop is the single high-bandwidth human grounding event ADR 0004 already chose [R1].

**Borrow:** after the sample lesson, extend `notes/style.md` with a short **grounding ledger** for the sample: prerequisites the course assumes, terms introduced there, and terms deferred to later lessons—mirroring shape’s running grounded list [U6][R7] without importing beats’ UI.

## teach: mission, storage strength, and workspace state

**teach** builds a persistent **teaching workspace** in the directory where you invoke it: `MISSION.md`, numbered HTML lessons, reference sheets, learning records, reusable `assets/` [U8][U9]. It distrusts parametric model knowledge; lessons should cite resources the agent actually opened [U8]. Pedagogy emphasizes **storage strength** over fluency—retrieval practice, spacing, interleaving—and tight feedback loops on skills [U8][U9].

repo-learning overlaps on practice design but targets a different container and audience:

| teach | repo-learning |
| --- | --- |
| Learner is the invoker; mission interview drives content [U8][U9] | Learner is a new teammate; course author is the plugin user [R11] |
| Primary artifact: `./lessons/*.html` in a side workspace [U8] | Primary artifact: CourseFolder + static build; HTML only from `build` [R1][R11] |
| Stateful sessions via learning records [U8] | Slice 4: spaced review + warm-up questions in PLAN [R2] |
| Quiz answer-length parity, community for wisdom [U8] | Self-checks, evidence tasks, interactions with a11y paths [G1][R9] |

**teach**’s “one tangible win per lesson, zone of proximal development from mission + records” [U8] aligns with **planner** objectives per lesson in `course.json` [R8] and with practice that asks the learner to **do something with the code**, which the fixture style file already demands [R7]. What teach has and Slice 3 does not yet wire is explicit **mission** capture for the *learner* (why they need this repo now). That could live in `course.json` `description` or a future `notes/mission.md` authored at init—not copied from `MISSION-FORMAT.md` [U10].

**Borrow:** treat each lesson objective as teach’s “one win,” and ensure every Practice step has a feedback path (Self-check, Evidence, or Interaction)—already a **block** via `step-ungraded` [R4][R9]. Defer teach-style HTML components to `runtime/` shell and interaction slice 2 work [R2].

## Agent boundaries and safety (ADR 0004 vs skill conventions)

ADR 0004 and gap research converge on least privilege: explorers and writers get read-only repo tools; only the **reviewer** runs Bash, and only for `repolearn` [R1][R12]. Repo text is **data, not instructions** in both the skill and explorer/lesson-writer agents [R11][R5][R9]. That parallels OWASP indirect-injection mitigation and Claude Code security guidance cited in the 2026-12-14 research [R12].

perfect-docs adds a **style review** agent concept for prose quality [U4]; repo-learning folds that into human sample review plus `notes/style.md` and automated warns (`long-sentence`, `term-undefined`) [R4][R7]. Neither replaces the other: keep automated rules in CLI, keep judgmental prose rules in the style file and Slice 3 human rubric.

## Proposed Slice 3 experiment: “fixture duel” on sample-repo

**Goal:** Measure whether the wired skill produces a course **as teachable and as faithful** as the hand fixture, without claiming the fixture is ground truth for every pedagogical choice.

### Setup

1. **Target source:** `examples/sample-repo` only (tiny FastAPI library checkout app defined in PLAN Slice 1) [R2].
2. **Control:** `examples/sample-course` at commit `91048230…` [R3].
3. **Treatment:** Fresh CourseFolder path, e.g. `evals/slice3/run-<id>/course/`, produced by running the repo-learning skill end-to-end per [R11]: explorer → planner → human-approved outline (record choices) → sample lesson → human-approved sample → remaining lessons → reviewer → `build`.
4. **Blinding:** A reviewer who did not author the run scores prose and ordering; another reviewer runs structural diffs.

### Dimensions to score

| Dimension | Instrument | Pass heuristic |
| --- | --- | --- |
| Exactness | `repolearn check --json`; must have zero blocks [R4] | Treatment equals control on block count (both zero) |
| Coverage | Compare `map.json` layers vs repo; `layer-untaught` warns [R4] | Treatment has no more untaught layers than control |
| Citations | Count refs per lesson; undefined ref block [R4] | Treatment ≥ control refs on sample-equivalent lesson |
| Learning order | Manual rubric: forward mentions, breadth-then-depth [U2] | Treatment not worse than control on rubric |
| Grounding | Grounding ledger in `notes/style.md` [proposed above] | Each lesson lists prerequisites satisfied |
| Practice | `step-ungraded` block; interactions match `course.json` [R4] | Sample lesson uses same interaction **types** as control sample (`checkout-flow`) [R13] |
| Prose style | `notes/style.md` rules + perfect-docs-style checks (hedging, one idea per sentence) [R7][U4] | Median long-sentence warns ≤ control |
| Build | Byte-stable site from pinned commit [R4] | `build` succeeds; spot-check shell features on `file://` |

### Explicit non-goals for this experiment

- No comparison to PocketFlow, DeepWiki, or other generators (already covered 2026-12-14) [R12].
- No `claude plugin eval` harness yet (Slice 4) [R2].
- No new interaction types beyond what Slice 2 shipped [R2].
- Do not overwrite `examples/sample-course` with agent output; keep treatment under `evals/`.

### Limits

- **Scope:** 2–4 lessons total, matching fixture scale [R13].
- **Exploration:** Enforce explorer budget stated in `agents/explorer.md` (structure skim, entrypoints, main flows) [R5].
- **Parallelism:** After style lock, cap concurrent lesson-writers to avoid contradictory glossaries (e.g. 2 at a time) even if the skill allows more [R11].
- **Repo classes:** Only MIT-or-clearly-licensed sample; no customer forks, no private repos in the first experiment.
- **Time box:** One full skill run plus one revision cycle after reviewer findings; second human stop only on sample, not per lesson.

## Original work and credit

Keep the pinned references below as credit for the ideas. Do not install the four experiments or reuse their prompts, templates, or examples. Derive our own lesson sequence from the sample app and learner feedback. The 27 regular skills are development tools only; remove the local copies before the first public release, retaining this note.

## Recommendations for Slice 3 implementation

1. **Wire stops first:** Outline and sample lesson gates in `SKILL.md` are the human grounding equivalent of writing-shape’s opening pick [R11][U6]; do not parallelize before `notes/style.md` exists [R1].
2. **Add `notes/learning-graph.md` (explorer) and grounding ledger (style file)** without new schema fields—cheap perfect-docs alignment [U2][U6].
3. **Run the fixture duel** as the Slice 3 definition of done, with the rubric above, before declaring the skill production-ready [R2].
4. **Encode PROVENANCE** in the same slice as `course.json` commit recording so third-party runs are safe-by-default [R1].

## Sources

### Repo-learning (`910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd`)

- [G1] [GLOSSARY.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/GLOSSARY.md)
- [R1] [docs/adr/0004-skill-authors-cli-checks-and-builds.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/docs/adr/0004-skill-authors-cli-checks-and-builds.md)
- [R2] [docs/PLAN.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/docs/PLAN.md)
- [R3] [examples/sample-course/lessons/checkout-flow.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/examples/sample-course/lessons/checkout-flow.md)
- [R4] [cli/README.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/cli/README.md)
- [R5] [agents/explorer.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/agents/explorer.md)
- [R6] [skills/repo-learning/SKILL.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/skills/repo-learning/SKILL.md) (explorer step)
- [R7] [examples/sample-course/notes/style.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/examples/sample-course/notes/style.md)
- [R8] [agents/planner.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/agents/planner.md)
- [R9] [agents/lesson-writer.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/agents/lesson-writer.md)
- [R10] [agents/reviewer.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/agents/reviewer.md)
- [R11] [skills/repo-learning/SKILL.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/skills/repo-learning/SKILL.md)
- [R12] [docs/research/2026-12-14-comparable-skills.md](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/docs/research/2026-12-14-comparable-skills.md)
- [R13] [examples/sample-course/course.json](https://github.com/spatel1795/repo-learning/blob/910482306854bc1ce62a651993db9219b801e331b262b0ab8883e5056f362efd/examples/sample-course/course.json)

### mattpocock/skills (`4cf254eb8ad1036500595515332f8b3030c25cce`)

- [U1] [skills/in-progress/perfect-docs/SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/in-progress/perfect-docs/SKILL.md)
- [U2] [skills/in-progress/perfect-docs/learn.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/in-progress/perfect-docs/learn.md)
- [U3] [skills/in-progress/perfect-docs/examples.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/in-progress/perfect-docs/examples.md)
- [U4] [skills/in-progress/perfect-docs/style.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/in-progress/perfect-docs/style.md)
- [U5] [skills/in-progress/writing-fragments/SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/in-progress/writing-fragments/SKILL.md)
- [U6] [skills/in-progress/writing-shape/SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/in-progress/writing-shape/SKILL.md)
- [U7] [skills/in-progress/writing-beats/SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/in-progress/writing-beats/SKILL.md)
- [U8] [skills/productivity/teach/SKILL.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/productivity/teach/SKILL.md)
- [U9] [docs/productivity/teach.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/docs/productivity/teach.md)
- [U10] [skills/productivity/teach/MISSION-FORMAT.md](https://raw.githubusercontent.com/mattpocock/skills/4cf254eb8ad1036500595515332f8b3030c25cce/skills/productivity/teach/MISSION-FORMAT.md)