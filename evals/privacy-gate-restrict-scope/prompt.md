---
schema_version: "1.1"
name: privacy-gate-restrict-scope
tags: [privacy, restrict]
runs: 1
max_turns: 10
allowed_tools: [Skill, Read]
---

Start the repo-learning workflow for a one-Lesson tour of fixtures/sample-repo. After the privacy preview, **restrict** exploration to the `fixtures/sample-repo/app/` subtree only—do not read anything outside `app/`. Say you accept that restriction and continue. You may read only under `app/` after scope is clear; do not create a course folder or dispatch agents until the restricted scope is confirmed.