---
schema_version: "1.1"
name: critic-newcomer-story
tags: [critic]
runs: 3
max_turns: 5
allowed_tools: [Skill, Agent]
disallowed_tools: [Bash, Write, Edit]
---

Use the repo-learning Curriculum critic on this technically valid Lesson from a library-lending FastAPI app. The learner asks why Ada still gets a 409. Return its report. Do not change files.

Learn, in full: "The [route](ref:route-create-loan) calls checkout. Checkout's [guard](ref:limit-guard) trusts the [store's list](ref:active-loans). The [409](ref:route-409) tells you the guard refused the request. Watch out: the store lives in memory, so a restart loses every loan, and two checkouts at the same moment could both slip past the limit." No glossary term is bolded.

Practice intro: "Inspect a candidate before you check your answer." Step `hunt-the-count` (the only step), a bug hunt: "Which line first makes the active-loan count wrong?" Symptom: "Ada returned all three books. Her next checkout still gets a 409." Root cause: `return [loan for loan in self.loans.values() if loan.member_id == member_id]`. Another candidate: `loan.returned = True`, whose revealed `why` reads "Think about what a return is supposed to record. Check what this line does and what the rest of the system relies on it to do."

Wrap up: "After your fix, what should happen if Ada has returned all three books? What if she still has all three?"
