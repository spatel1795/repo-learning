# 0001: Generated courses are static and offline

**Status**: accepted

The output is a folder of HTML/JS/CSS that works from `file://`. No backend, no accounts, no telemetry. Progress and notes live in `localStorage` with JSON backup/restore.

**Why**: learners often work inside restricted networks and on sensitive Sources; a static folder can be zipped, shared, or hosted anywhere, and nothing leaves the machine.

**Consequence**: anything needing a model must happen at authoring time (ADR 0002) or not at all (ADR 0003).
