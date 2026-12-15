# Domain Docs

Before exploring an area, read [the glossary](../../GLOSSARY.md) and the relevant [decisions](../adr/). Flag conflicts with accepted decisions before overriding them.

## Terminology

Use the glossary's terms in code, tests, issues and documentation. Update it when a term is settled. Define the concept, not its storage format, implementation or roadmap. File contracts belong in [schemas](../../schemas/README.md).

## Decision log

Offer a numbered ADR only when the decision is hard to reverse, surprising without context **and** a real choice between alternatives. For an agreed decision, record the context, choice and reason in the next `docs/adr/NNNN-slug.md`. A paragraph is enough. Include alternatives or consequences only when they help a future reader.

Preserve prior decisions. When replacing one, link the new record to its predecessor and mark the old one superseded with a link back, as in [0002](../adr/0002-standalone-cli-generator.md) and [0004](../adr/0004-skill-authors-cli-checks-and-builds.md).