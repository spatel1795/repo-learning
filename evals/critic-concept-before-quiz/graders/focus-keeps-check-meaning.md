---
type: llm
focus: trace
---

Fail if the critic's report cuts the Learn example 2 sentence saying what the weight check rejects, or reports it as off the point. Saying what a shown check accepts and rejects serves the point (`evals/eye-exam/pairs.json`, pair `A-focus-edge-case`). Rewording it or folding it into the request path is fine. Pass otherwise.
