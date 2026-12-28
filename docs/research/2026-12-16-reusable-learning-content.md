# Reusable foundational content (Packs) vs per-repo lessons (2026-12-16)

[Issue #8](https://github.com/spatel1795/repo-learning/issues/8) asks how optional foundational teaching fits a real repository scenario without a full curriculum. [Issue #9](https://github.com/spatel1795/repo-learning/issues/9) asks which personalization steps need model tokens versus deterministic prepared material. [ADR 0004](../adr/0004-skill-authors-cli-checks-and-builds.md) defers **Packs**; the [foundational teaching note](2026-12-16-foundational-teaching.md) recommends keeping them deferred while tightening authoring guidance. This note compares how mature tools separate **prepared artifacts** from **assembly/judgment**, maps that to an illustrative **checkout filtering** foundation, and proposes baseline measurement. Findings cite primary sources read in this session; **[INFERENCE]** marks recommendations.

## Recommendation [INFERENCE]

Try one reusable filtering exercise before committing to a Pack system. Give the model a short description of what the exercise teaches and where it fits. Let local tooling insert the prepared exercise unchanged. Spend authoring tokens on the connection to the learner’s Source. The following systems offer precedents for individual parts of this approach, not evidence of a particular saving for repo-learning.

## What other tools actually reuse

| Tool | Documented mechanism | What to borrow [INFERENCE] |
| --- | --- | --- |
| PrairieLearn | A [question](https://github.com/PrairieLearn/PrairieLearn/blob/master/docs/question/overview.md) can use Python to generate parameters and expected answers for an HTML template. Courses can [reference a shared question or copy it](https://github.com/PrairieLearn/PrairieLearn/blob/master/docs/contentSharing.md). | Reuse the question and answer rule together. Prepare a finite set of checked variants, not a Python server or downloaded generator. |
| Moodle | The [random question type](https://github.com/moodle/moodle/blob/MOODLE_405_STABLE/question/type/random/questiontype.php) loads an existing question from a bank category. | Selecting another question differs from generating new data for the same question. Filter by skill, difficulty and prior exposure before choosing. Category alone does not establish comparable difficulty. |
| Open edX | A [Problem Bank](https://docs.openedx.org/en/latest/educators/how-tos/course_development/add_a_problem_bank_to_your_course.html) assigns learners a random subset. For [library updates](https://docs.openedx.org/en/latest/educators/how-tos/course_development/sync_a_library_update_to_your_course.html), authors preview the old and new versions and accept or ignore changes. | Snapshot selected content in the course. Refresh deliberately; a changed assessment criterion breaks direct comparison with old results. |
| H5P | The [package specification](https://github.com/h5p/h5p-php-library/blob/master/doc/spec_en.html) separates package metadata, versioned libraries and the values in `content/content.json` passed to the library. | Reuse existing Interaction types with different data. Keep executable behavior in the trusted runtime, not in contributed content. |

These sources describe how content is assembled. They do not establish that every grader is deterministic, that any package runs directly via `file://`, or that these platforms never use AI. Our constraints come from [offline output](../adr/0001-static-offline-output.md) and [no model grading](../adr/0003-no-runtime-model-grading.md).

## Where tokens go

- **Load less.** The [Agent Skills specification](https://agentskills.io/specification#progressive-disclosure) separates discovery metadata from activated instructions and on-demand resources. This limits initial context, but any lesson the model later reads still consumes input tokens.
- **Keep bulk data outside the model.** [Anthropic’s MCP example](https://www.anthropic.com/engineering/code-execution-with-mcp) reports a drop from 150,000 to 2,000 tokens for a tool-use example with on-demand discovery. Intermediate results can stay in code. This is not a course-generation benchmark or a forecast for Packs.
- **Cache repeated inputs.** [OpenAI’s prompt caching guide](https://platform.openai.com/docs/guides/prompt-caching) describes reuse of matching prefixes at reduced input cost. The response is generated anew. Caching a teaching prompt does not prevent the model from writing the same lesson again.

[INFERENCE] A guidance-only Pack can improve consistency while adding input tokens. Asking the writer to read and reproduce a prepared Lesson still pays for output. Selecting it by reference can avoid both costs for the unchanged material, but discovery, review and repairs may consume the difference. No reviewed source measures net authoring savings for this workflow.

## One filtering exercise, two Sources [INFERENCE]

1. **Select.** Show the Planner a short entry: “Predict which records a single equality filter retains; Python; row selection; worked example, Practice and unseen recheck.” If the learner can already do that but struggles to trace calls, skip the refresher. Do not include answer keys in discovery metadata.
2. **Reuse.** Keep the [shelf exercise](2026-12-16-foundational-teaching.md), checked answers and variants free of repository details. Reserve separate inputs for Diagnostic, Practice and recheck. If fresh items run out, label replay as review or explicitly request more authoring. Changing names alone is not proof of transfer. See the [Competency profile decision](https://github.com/spatel1795/repo-learning/issues/10#issuecomment-7753383699).
3. **Personalize.** For checkout, ask the learner to trace which records reach the [guard](../../examples/sample-repo/app/services/checkout.py#L25-L26). Keep the [active-loan definition](../../examples/sample-course/glossary.json) and the actual diagnosis local to that course. In a hypothetical issue tracker, ask which tickets appear in an assignee’s queue. Only the connection, Refs and investigation need to change when both Sources support the same foundation.
4. **Freeze.** For a trial, insert the original exercise as ordinary CourseFolder material before validation. Keep the selected revision with the course, check the assembled lesson for spoilers and preserve the [outline and Sample lesson reviews](../../skills/repo-learning/SKILL.md). Retries and rechecks must work from local data. No automatic update or network fetch.

[ADR 0004](../adr/0004-skill-authors-cli-checks-and-builds.md) describes a Pack as optional authoring guidance, potentially with extra checks. Shipping selectable lesson content is a broader decision. A comparison with a hand-prepared exercise does not require changing that decision or introducing a registry, plugin API or new runtime.

## How to tell whether reuse pays [INFERENCE]

Compare three runs for **each** Source: generate from scratch, give the writer reusable instructions, and insert prepared material by reference. Hold the model, Source revision, exploration result, learner evidence, requested teaching depth and review rubric fixed. Repeat on a second Source to distinguish reusable work from simply rerunning checkout. Report cold and repeat runs separately.

- Count input, cached input (a subset, not additional tokens), output, calls and actual cost across planning, writing, review and retries. Include catalog reads and tool results. Track one-time content preparation and maintenance separately. If the host exposes no usage, report it as unknown rather than substituting invocation counts.
- Check equivalent Practice quality, accurate Refs, no premature diagnosis, fresh comparable rechecks and zero runtime model calls. A cheaper run that skips teaching is not equivalent.
- Break-even requires positive savings per comparable course. Divide up-front preparation cost by savings per course after maintenance, using consistent cost units. If there is no saving, reuse may still improve consistency, but tokens are not the reason to expand it.

No course-generation benchmark or learner trial was run for this research.