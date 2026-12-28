# Choosing the first Pack: trace a request and find the decision (2026-12-26)

**Recommendation [INFERENCE]:** Trial a short, optional request-tracing guide for authors. Use FastAPI as the first example and compare it with a different framework. Keep ordinary authoring as the control. A learner succeeds when they can locate the code responsible for an unfamiliar behavior and justify where they would change it.

A [Pack](../../GLOSSARY.md) guides authors. A worked filtering exercise and its answer key belong in the [Content library](2026-12-16-reusable-learning-content.md). A preference specific to one learner or course belongs in its Style file. [ADR 0004](../adr/0004-skill-authors-cli-checks-and-builds.md) defers Packs; the [quality backlog](https://github.com/spatel1795/repo-learning/issues/3) calls for a first one. This proposal does not change the ADR or require a registry, new runtime or additional grading model.

## A test the sample already supports

Both routes use the same store, but the correct place to change behavior differs.

- **Where would you change the loan limit?** The [loans route](../../examples/sample-repo/app/routes/loans.py) turns a refusal into HTTP 409. The [checkout service](../../examples/sample-repo/app/services/checkout.py) applies the limit to a count supplied by the [store](../../examples/sample-repo/app/store/memory.py). Changing the limit and correcting the count are different jobs.
- **Where would you change how books are sorted?** The [books route](../../examples/sample-repo/app/routes/books.py) sorts by title itself. A learner who memorized “find the service” would look in the wrong place.

[INFERENCE] Ask the author to choose one observable behavior, cite its entry point, follow only the calls that matter, and distinguish the decision from where its result appears. Leave a contrasting behavior for the learner. Do not assume a fixed number of layers. Explain framework machinery only when it helps follow the actual code.

[FastAPI](https://fastapi.tiangolo.com/tutorial/dependencies/) calls a dependency and supplies its result to a handler. [Express](https://expressjs.com/en/guide/using-middleware.html) allows middleware to respond before a later handler runs. A useful second Source would include such an early return. It would test the same reasoning without duplicating the sample’s call sequence.

[Gentner, Loewenstein and Thompson](https://www.kellogg.northwestern.edu/academics-research/research/detail/2003/learning-and-transfer-a-general-role-for-analogical-encoding/) found benefits from explicitly comparing cases rather than studying them separately in negotiation training. The [National Research Council’s transfer review](https://www.nationalacademies.org/read/9853/chapter/6) discusses the value of varying context and assessing a new problem. Neither establishes that a Pack improves repository learning.

## Alternatives and costs [INFERENCE]

| Approach | Where it helps | What the maintainer pays for |
| --- | --- | --- |
| Ordinary authoring and Sample lesson review | A one-off course or an unusual architecture | No shared material to maintain. Authors may repeatedly correct the same omissions. |
| Optional request-tracing Pack | Learners following behavior across HTTP codebases | Write one guide and compare across frameworks. Check that it adapts to short paths and early exits instead of imposing layers. |
| FastAPI-specific Pack | A learner explicitly studying routing and dependency injection | More precise prompts, but framework-specific examples and checks need version review. The [sample declares a lower bound](../../examples/sample-repo/pyproject.toml), not one exact installed version. |

[Agent Skills](https://agentskills.io/specification#progressive-disclosure) supports loading reference material on demand. Loading instructions adds input; it does not remove the cost of generating a Lesson. [Claude Code’s cost guidance](https://code.claude.com/docs/en/costs) explains repeated context, caching, subagent requests and why a subscription usage estimate need not equal a bill.

Illustration only: [Anthropic’s Sonnet 5.6 base API rates](https://platform.claude.com/docs/en/about-claude/models/overview) are $2 per million input tokens and $10 per million output tokens. Assume uncached input, no other changes to the requests and identical output quality.

| Incremental work | Metered cost |
| --- | ---: |
| Read a 1,200-token guide once | $0.0024 |
| Read it separately in ten requests | $0.0240 |
| Generate a 2,000-token revision, output only | $0.0200 |

One avoided revision of that size more than covers one read, but not ten. This excludes setup, review labor, extra turns, other context and cache effects. Measure the whole authoring run before claiming savings. Once built, the [offline course](../adr/0001-static-offline-output.md) needs no model calls.

## What would change the decision [INFERENCE]

1. Compare ordinary authoring and request-tracing guidance on the sample and a second real Source. Also try FastAPI guidance on the sample. Hold each Source revision, goal, model, starting evidence and review criteria fixed. Keep the same Content library material in each comparison.
2. Check the built Lessons for accurate Refs, invented layers and spoilers. Record author corrections, elapsed review time, input and output usage, retries and maintenance work separately. Use the existing outline and Sample lesson reviews.
3. Give learners unfamiliar tasks of comparable difficulty without exposing the answer first. Observe whether they can cite the decision, predict the effect of a change and distinguish it from the response. Record hints separately. Do not give the same learner the same task twice as fresh evidence.
4. Keep the general Pack if learners transfer better across both Sources or reviewers consistently need fewer corrections at equal learning quality. Prefer narrower FastAPI guidance if the recurring difficulty is specific to dependency injection or routing; verify it on a second FastAPI Source before expanding. If neither improves the outcome, keep ordinary authoring.

No second Source, authoring benchmark or learner trial was evaluated here. These are decision criteria, not measured gains.