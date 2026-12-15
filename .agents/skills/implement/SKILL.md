---
description: Implement a piece of work based on a spec or set of tickets.
disable-model-invocation: true
metadata:
    github-path: skills/engineering/implement
    github-pinned: 4cf254eb8ad1036500595515332f8b3030c25cce
    github-ref: 4cf254eb8ad1036500595515332f8b3030c25cce
    github-repo: https://github.com/mattpocock/skills
    github-repo-id: "1148788086"
    github-tree-sha: 13f634ff0bde6f39cc7dc02bd775e9b685b70178
name: implement
---
Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Call the Skill tool with "tdd" where possible, at pre-agreed seams.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, commit your work to the current branch.

Then call the Skill tool with "code-review" to review all commits made in this session. Commit any fixes on top.
