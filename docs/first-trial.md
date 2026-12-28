# First investigation: facilitator guide

Use the [plugin setup](../README.md) in a fresh workspace. Keep the
hand-authored `examples/practice-control-course` and the full `examples/sample-course` separate as controls. Give each
request its own empty course and output paths outside Source. Review the
provider, scope, exclusions, destinations and proposed roles before agreeing
to each run. Do not give the author the control or edit generated files.

1. Point at `examples/sample-repo`. Ask: “Make a one-Lesson offline tour.
   Ada returned three books but checkout still returns 409. Help me trace
   the request and decide where to change it. Include a playable bug hunt
   and an optional Evidence task.” Compare the control and generated course:
   do the route, decision and stored records have accurate clickable Refs?
   Can someone inspect them before submitting? Is the refusal just a clue?
2. Separately point at `examples/parcel-cli`. Ask: “Build a quick offline
   Lesson investigating why 501 grams costs the same as 500. Trace the CLI
   input through the pricing decision and let me investigate in Practice.”
   Keep this Lesson hidden from the learner until after the transfer task.
3. Check and build both, open each `index.html` offline and try keyboard and
   pointer at desktop width and 320 CSS px. Review each built Lesson once.
   Record changes through the authoring workflow, never by patching HTML.

## Human session

Recruit someone unfamiliar with both examples. Use a fresh browser profile.
Ask them to work through the generated checkout investigation aloud. Do not
point to files or explain the bug. Ask what the project does, what evidence
explains the result, where they would change it and which behavior must stay
unchanged. Record the first point of confusion and any help separately.

Then show **only** the parcel Source and rate card. Ask them to predict and
justify the result for `node parcel.ts --grams 1250 --express`, compare it
with the stated price, and propose a fix and a distinguishing test. Do not
coach. Facilitator key: $11 observed versus $15 required; charge for the
partial unit but keep the express fee flat. An exact multiple alone cannot
distinguish the two rules.

In the private receipt record orientation, navigation, comprehension,
application, transfer and later retention separately, with observed actions,
Refs used and level of help, not transcripts or raw answers. Mark missing
observations unknown. Revisit later with a fresh case for retention. If a
transition fails, send the first break to the critic and writer, regenerate,
and try a fresh task before rollout. Record whether the repair helped only
when observed. A successful build or automated replay is not a learner trial.
