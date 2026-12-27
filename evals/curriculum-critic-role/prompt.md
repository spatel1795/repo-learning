---
schema_version: "1.1"
name: curriculum-critic-role
tags: [critic]
runs: 3
max_turns: 5
allowed_tools: [Skill, Agent]
disallowed_tools: [Bash, Write, Edit]
---

Use the repo-learning Curriculum critic on this technically valid Lesson. The learner asks why 501 g costs the same as 500 g. Learn: "A customer ships a 501 g parcel and pays $4, the same as for 500 g. The command reads the weight, checks that it is a positive whole number, works out the price in `postage()`, then prints it. The rate card charges $4 per started 500 g: every 500 g block you begin is charged in full. In `postage()`, parcel.ts:4 uses `Math.floor`, which rounds the number of 500 g units down." Practice step `explain`: explain the CLI parser's option aliases, then predict the price at 501 g. Wrap up: distinguish a partial unit from an exact multiple. Return the first gap and smallest repair. Then apply the repair in your response, preserving the price prediction. Do not change files.