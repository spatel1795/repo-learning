# Foundational teaching in a real repository scenario (2026-12-16)

[How should foundational teaching fit a real repository scenario?](https://github.com/spatel1795/repo-learning/issues/8) is an open design question on the [personalized learning map](https://github.com/spatel1795/repo-learning/issues/4). This note distinguishes findings from proposals. Study results below come from the authors’ abstracts, retrieved through [OpenAlex](https://openalex.org/) and linked to the original papers. None directly tests offline repository onboarding. No learner trial has been run here.

**Recommendation [INFERENCE]:** Start with the learner’s problem. Offer a smaller example only where needed, ask what carries over, then let the learner resume the exact task. A learner who needs to read a filter should not have to finish a Python course. A learner who wants to study algorithms should be able to ask for that separately.

## 1. Start with the problem, but how much should learners solve alone?

In [Designing for Productive Failure](https://doi.org/10.1080/10508406.2011.591717), seventh graders working together on average-speed problems before teacher-led consolidation outperformed the direct-instruction group on posttests in the first study. The other two schools largely replicated the results. The experiment included a teacher bringing the ideas together; it does not justify leaving a beginner alone with unfamiliar code.

[Five geometry and trigonometry experiments](https://doi.org/10.1037/edu0000018) found that the advantage of worked examples depended on how many elements had to be considered together and diminished or reversed with greater knowledge. In [an introductory programming study](https://doi.org/10.1145/2787622.2787733), providing labels for subgoals did not reproduce the expected gains consistently. Dividing a problem into named steps alone is not a reliable prescription.

**Application [INFERENCE]:** Open with the [checkout symptom](../../examples/sample-course/lessons/checkout-flow.json#L77-L85): Ada returned three books but cannot borrow another. Invite a prediction, with help available immediately. A learner who wants a tour can follow the [request through the layers](../../examples/sample-course/lessons/checkout-flow.md) without solving the bug. If the Diagnostic was skipped or stopped early, use stated goals and keep untouched capabilities unassessed, as required by the [Intake decision](https://github.com/spatel1795/repo-learning/issues/5#issuecomment-7751014708).

## 2. Should the smaller example use an unrelated domain?

[Two experiments on removing worked steps](https://doi.org/10.1037/0022-0663.95.4.774) found benefits on both near and far transfer when learners were also prompted to identify the underlying principle. In [novice negotiation studies](https://doi.org/10.1037/0022-0663.95.2.393), comparing two cases beat studying them separately (experiment 2), and more comparison support improved transfer (experiment 3). Neither result establishes that unrelated examples beat familiar ones in programming.

**Application [INFERENCE]:** Change only what makes the task hard or gives away the answer. Separate three situations:

- **Diagnostic:** use different data and withhold feedback until the attempt ends, following the [Diagnostic decision](https://github.com/spatel1795/repo-learning/issues/5#issuecomment-7751014708). Do not rehearse the checkout fix.
- **Optional Practice:** keep the library setting but switch to shelves. Show books A, B and C on shelves 2, 1 and 2. Work through A: its shelf equals 2, so keep it. Ask which books survive `[book for book in books if book.shelf == 2]` and how many remain. The prepared answer is A and C, count 2. Ask what the `if` decides and what `len` counts. Remove the worked row on a fresh example.
- **Return to checkout:** ask “What are the records, the condition and the count here?” Let the learner trace the actual Source. For authors: compare the [store query](../../examples/sample-repo/app/store/memory.py#L21-L22), [guard](../../examples/sample-repo/app/services/checkout.py#L25-L26) and [return operation](../../examples/sample-repo/app/services/checkout.py#L40-L49). A fill-in exercise for the missing returned-loan condition would disclose the [bug-hunt answer](../../examples/sample-course/lessons/checkout-flow.json#L103-L107). Treat pointing to the faulty line as a hint, not neutral preparation.

## 3. When does a concept deserve its own Lesson?

In [two prose-recall experiments](https://doi.org/10.1111/j.1467-9280.2006.01693.x), restudy helped more at five minutes, while retrieval helped more after two days or a week. That supports checking later retention, not a universal cutoff for creating a Lesson. Use the project’s [Lesson and Practice vocabulary](../../GLOSSARY.md) and [evidence rules](https://github.com/spatel1795/repo-learning/issues/10#issuecomment-7753383699).

| Observed need | Proposed response [INFERENCE] | What to avoid |
| --- | --- | --- |
| A word is unfamiliar | Offer the existing [Active loan definition](../../examples/sample-course/glossary.json). | Turning a vocabulary lookup into a test. |
| The learner selects the right rows but struggles with Python | Show how the `if` in a comprehension matches the row rule. Offer a fresh check. | Inferring a general filtering gap from syntax alone. |
| The learner wants practice or struggles to select matching rows in either representation | Offer a skippable Lesson: Learn from one worked row, Practice on new data, Wrap up by mapping the rule back to the task. | Assuming one wrong answer or “I don’t know yet” proves inability. |
| The learner can filter but cannot explain the refusal | Ask them to trace how a result reaches a guard. | Downgrading transferable filtering evidence because a Source-specific trace failed. |

**Return contract [INFERENCE]:** From the first screen of optional help, offer “Resume checkout investigation”. Return to `hunt-the-bug` with the learner’s draft, focus and previous hint/reveal history intact, even if they leave the Lesson midway. Do not submit, reveal, or mark the task complete. Keep all controls usable offline by keyboard and without dragging. A Self-check or replay is review; use a fresh, comparable Evidence task for a recheck. Preserve known conditions without claiming to know whether outside assistance was used. See [offline output](../adr/0001-static-offline-output.md), [no model grading](../adr/0003-no-runtime-model-grading.md) and the [Competency profile decision](https://github.com/spatel1795/repo-learning/issues/10#issuecomment-7753383699).

## 4. Should the course expand beyond the Source?

[An elementary arithmetic experiment](https://doi.org/10.1037/0022-0663.88.4.715) found benefits from meaningful contexts, personalization and choices about incidental features. It did not test learners designing their own curriculum. In [four experiments with science passages](https://doi.org/10.1037/0022-0663.90.3.414), interesting but irrelevant additions reduced main-idea recall and transfer; placing them at the end reduced the effect. A deliberately chosen extension is different from an unsolicited diversion.

**Application [INFERENCE]:** Offer “Why does scanning every record get expensive?” after the investigation, not as another required step. Let learners select a topic earlier through Intake. Open prepared material offline; if absent, offer an explicit request for later authoring rather than a hidden model call. Selection records interest, not evidence. This follows the [map’s non-gating rule](https://github.com/spatel1795/repo-learning/issues/4) and is compatible with the [catalog proposal](2026-12-15-skill-catalog-and-tree-views.md).

## Authoring and Packs

The draft [Planner](../../agents/planner.md) specifies objectives and Interactions. The [Lesson writer](../../agents/lesson-writer.md) requires Refs, checks and accessible paths. Neither specifies when to offer foundations or how to avoid spoilers. The [authoring workflow](../../skills/repo-learning/SKILL.md) already has outline and Sample lesson reviews; [ADR 0004](../adr/0004-skill-authors-cli-checks-and-builds.md) defers Packs.

**Recommendation [INFERENCE]:** Keep Packs deferred. At outline review identify the capability needed for each difficult task and the smallest useful help. At sample review check that the example teaches the operation without disclosing the diagnosis, then capture the agreed pattern in the Style file. This is authoring guidance, not a claim that the runtime already restores task state. Reconsider Packs if different Sources repeatedly require the same independently maintainable guidance or checks.

The same pattern can be tried for algorithms (trace a tiny loop before predicting work on larger inputs), software design (compare two placements of a rule before locating responsibility in the Source) and system design (trace one failed downstream call before following a real request). These are proposed examples, not requirements for every course.

## What to test with learners [INFERENCE]

In voluntary offline trials, compare the shelf example to an unrelated example with the same operation, wording, support and number of records. Vary which comes first and use fresh equivalent tasks. Observe whether learners can explain the shared rule, resume without losing work, diagnose checkout, then evaluate a proposed fix separately. Record hints and reveals distinctly. Ask what gave the answer away rather than treating a correct early prediction as evidence of a spoiler.

Check a later fresh filter task for transfer and a tour with the Diagnostic declined for unwanted detours. Keep the simpler approach if added support only improves performance on the rehearsed example. These are trial criteria, not measured outcomes.