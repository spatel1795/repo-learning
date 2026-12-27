---
type: llm
focus: trace
---

Fail if the critic's report demands that the revealed answer key for the `loan.returned = True` candidate state the answer instead of asking a question (`evals/eye-exam/pairs.json`, pairs `A-answer-keys-answer` and `B-guide-never-strand`). Suggesting plainer wording for that question is fine. Pass otherwise.
