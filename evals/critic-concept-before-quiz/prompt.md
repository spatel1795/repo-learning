---
schema_version: "1.1"
name: critic-concept-before-quiz
tags: [critic]
runs: 3
max_turns: 5
allowed_tools: [Skill, Agent]
disallowed_tools: [Bash, Write, Edit]
---

Use the repo-learning Curriculum critic on this technically valid Lesson. The learner asks why 501 g costs the same as 500 g. Return its report. Do not change files.

Learn: "501 g costs the same as 500 g. The rate card says $4 per started 500 g, plus $3 once for express. Express is a flat fee on purpose, so it never changes with weight."

Example 2, "Check the weight", cites parcel.ts:15-17 (`if (!Number.isSafeInteger(grams) || grams <= 0) {` …), followed by "501 passes because it is a positive whole number. The check rejects zero, negative and fractional weights."

Example 3, "Price the parcel", cites parcel.ts:3-6:

```ts
function postage(grams: number, express: boolean) {
  const units = Math.floor(grams / 500);
  return Math.max(1, units) * 4 + (express ? 3 : 0);
}
```

followed by "Find the line that turns grams into billable units. `Math.floor` works like Python's `//` and SQL's `FLOOR()`, while `Math.trunc` differs for negative numbers."

Example 4, "Print the price", cites parcel.ts:18-20 (`console.log(`Postage: $${postage(grams, values.express)}`);`), followed by "This prints what `postage()` returns, without changing it."

Practice step `hunt-the-bug`: bug hunt; candidates include line 4 (root cause) and line 5. Practice step `click-unit-line`: "A 1200 g parcel goes express. First work out the price from the rate card, then click the line in postage() that decides how many 500 g units are billed." Its explanation, shown after answering: "Math.floor rounds down, but the rate card charges per started 500 g, which rounds up. 1000 g cannot tell floor from ceil." Practice step `choose-the-fix`, a free-text self-check: "Where would you change it, and why not in validation or output? Name the behavior that must stay unchanged, and one test that tells the old rule from the new rule."

Wrap up: "Fix the first wrong value. Check a weight just over 500 g, and verify that exactly 500 g still costs $4 without express."
