# The loop

Read this when: any piece of work is starting. This is the file that holds the first act, so it is
read before the one that fits the situation and not after it - phase 1 is what makes the work
understood, so a file read only once the work is understood is a file read too late.

Six phases. Most work skips two, and a skip is named rather than implied.

**1. Restate.** The agent restates the ask in one line and names what it assumed - what it chose
that nobody said. The owner corrects it or says nothing. One line, in the chat, not a file.
*Never skipped.* This is the cheapest keeper in the practice and the one with the highest return,
because a wrong reading caught here costs a sentence and caught later costs the work.

**2. Design.** Only where the change has a shape. See `designing.md`, which carries its own order
for this phase and hands back here at the end of it.
*Skipped for: a closed fix, where the shape is already settled.*

**3. Build.** The agent works. Closed sub-steps go down to a cheaper model under `R17`. Nothing is
committed. While working, only the tests for the touched files run - the suite is not a progress
indicator, and a question that one file answers is never worth a full run.

**4. Prove.** The checks and the touched tests run, and their **output** is shown rather than a
summary of it. Then a reviewer that never saw the session reads the diff against the restated ask.
See `verifying.md`.
*Skipped for: nothing that changes behaviour.*

**5. Accept.** The owner looks at the thing, not at the report. Their yes is what unlocks the
commit, and the merge is where the acceptance is recorded.
*Never skipped.*

**6. Record - only what outlives the task.** Nothing is written about this piece of work beyond its
commit message. Three things are written when they happen, and they are rare:

- a rule the work revealed, with its keeper (`keeping.md`)
- a product decision that changed, as a reversal (`deciding.md`)
- a line in the divergence list, if the documents now say something the code does not
  (`documents.md`)

## Progress

Show intermediate results early. Long stretches with nothing to look at are worse than partial
work, and a slow command gets a time limit rather than an open wait.

Never offer the owner a pause, a break, or "maybe leave this for later". When the session ends is
theirs to decide.

Never offer "go and test it" as the next step. The owner tests as the work goes; proposing it as a
step is proposing that they do the agent's verification.

## Commits

- Nothing is committed before the owner has accepted it.
- During iteration on one artifact - a document, a report, a page - the commit waits until the
  content has settled, rather than one commit per change.
- The message describes the diff and its durable reason. Not the request, not the session, not the
  conversation. See `R3`.
