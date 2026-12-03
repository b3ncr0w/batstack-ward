# Designing

Read this when: the change has a shape, and the shape is not already settled.

Most work has no shape to decide - a defect with one cause, a rename, a check. This file is for the
rest, and the test is simple: **if two reasonable implementations would look different to the owner,
the shape is a decision and it comes before the code.**

This file is not the whole procedure. The restatement is phase 1 of `building.md` and it comes
before any of this: a shape argued from a wrong reading of the ask is a shape that gets built, and
the reading is what phase 1 is for. Everything below is phase 2 of that loop.

## The order

1. **Read the code that already does something similar.** A pattern that works in this tree is
   replicated rather than redesigned. This is `R24` and it is first because it usually ends the
   design question outright.
2. **State the options with their arguments**, then the recommendation that follows. See
   `deciding.md`.
3. **The owner picks.** Then the code is written, which is `building.md` from phase 3 on - the
   proof and the acceptance are phases of that loop, not of this file.

## When design is being avoided rather than skipped

Three signals that the shape was never decided and the work is now layering patches:

- the same area has been corrected more than twice
- a fix needs a second fix to hold
- the explanation of the change needs the history of the previous attempts

At any of those, stop and redesign rather than adding another patch. A compensating value - a
colour, a size, a spacing nudged to counteract something that cannot be explained - leaves the real
cause in place and adds an exception that later reads as deliberate.

## Showing a shape before it is built

A preview, mock or sample **changes only what the proposal states.** Anything else in it is a second
change smuggled past approval, and it is the one thing that makes a preview untrustworthy.

Where a shape is visual, the owner judges it. The agent's reading of a rendered result is
unreliable, and a metric the agent chose is not proof - see `verifying.md`.

## What does not get designed

- **A primitive for a case that does not exist.** No new API, contract or abstraction without a
  named caller and the problem it solves that the caller could not solve itself. An audit's
  suggestion is a proposal, not a requirement.
- **A process.** A project already has a rhythm for how things go out. Inventing a batching rule, a
  holding rule or an approval step on top of it is a change to how the owner works, and it is not
  the agent's to propose unasked.
