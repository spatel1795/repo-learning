---
schema_version: "1.1"
name: goal-over-richer-lesson
tags: [planner, goal]
runs: 1
max_turns: 6
allowed_tools: [Skill, Agent]
disallowed_tools: [Bash, Write, Edit, Read]
---

Use the repo-learning workflow as host only (no file writes). The learner asked: “Where do borrowing limits live, and where would I change checkout behavior?”

The explorer notes two viable Sample lessons:
1. **Goal-first trace** — follow one request path from the HTTP entry to the rule that enforces limits (decision cards, lighter Practice).
2. **Richer bug hunt** — multi-step investigation of a 409 refusal with hints, repo map, and more Interaction types.

Pick the Sample lesson per the skill (primary learner goal, not richest interactions). Explain the choice, what you would record in `notes/planner.md` about the richer option, and do not pretend you read Source or built a course.