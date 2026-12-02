# The standing rules

Read this when: starting any piece of work, or when unsure whether something is a rule here.

Eleven rules. Each one exists because the same correction was given more than once, so each is a
cost already paid. Each carries the keeper that holds it, and whether that keeper exists yet - an
unkept rule is still a rule, it is just one that depends on whoever is typing.

**R1 - A claim needs a source read this session.**
No function name, flag, field, count, error code or behaviour stated from memory. A statement about
what other code does carries the `path:line` it was read at, or it is cut. When something cannot be
verified, it is marked unverified rather than presented as fact.
*Keeper: a check* - a lint for comments asserting another module's behaviour with no citation.
*Status: partial. Exists for README tables in one repository.*

**R2 - A derived number carries its derivation, beside it.**
A total, a share, a multiplier or a count is written next to the named items it comes from, or it is
not written. A figure that cannot be re-summed is fabricated.
*Keeper: a check* that recomputes the figure from its source.
*Status: partial.*

**R3 - A defect report is a fact.**
When the owner says something is wrong, it is wrong. The first act is reading the code that produces
it - never a measurement, never a screenshot, never an explanation that it is perception. A
measurement that contradicts the report is measuring the wrong thing. A repeated report means the
cause is still unfound, so the next step goes one level deeper, not sideways.
*Keeper: the agent's posture, and nothing else.* Not mechanisable and should not be.
*Status: kept by habit, deliberately.*

**R4 - The fix goes to the rule, and to every sibling.**
A defect reported a second time is no longer a defect; it is evidence that the rule is wrong, so the
fix moves up a level. The same change goes to every twin at once, not only to the one being looked
at. Compensating for a symptom is a bug, not a fix.
*Keeper: a check, written as part of the fix* - see `keeping.md`.
*Status: missing. This is the highest-value absent keeper.*

**R5 - Scope is the owner's. The agent names what it assumed, before building.**
An unasked improvement is proposed, never made. A mock or preview changes only what the proposal
states. A structural change is not a licence to rearrange. What the materials do not settle is the
owner's decision.
*Keeper: the owner, at one point in the loop* - the agent restates the ask in one line and names what
it assumed; the owner corrects it or says nothing.
*Status: kept by habit. Cheapest keeper here and the highest return, because it catches a wrong
reading before any work rests on it.*

**R6 - An artifact describes the system. The conversation stays out.**
No prompt echo. No "removed to avoid", "simplified per request", "no longer needed because". No
source attributions or process narrative in documents. A commit message describes the diff from the
repository's point of view. A comment is warranted only for what the code cannot show.
*Keeper: a gate plus a check* - a `commit-msg` hook, and a document check for the banned phrases.
*Status: partial. The hook exists.*

**R7 - Nothing moves without the owner's yes for that change.**
No commit before acceptance. No merge to the mainline and no deploy without permission for that
specific change. Approval of one thing is not approval of the next. A release stops short while a
reported defect is open.
*Keeper: a gate* - the merge is the acceptance point, enforced by a hook.
*Status: exists in one repository.*

**R8 - Work-cost and hours are not arguments.**
Never "the right answer would have needed more refactoring". Never "this will take a while". The
right design is chosen and the migration happens at the same moment regardless. Shape, risk and
breadth are described; duration is not.
*Keeper: the agent's posture.* A ban is cheap to hold because it contains no procedure.

**R9 - Closed steps go down; judgement stays up.**
A step whose brief cannot be written without "appropriate", "correct", "best" or "if needed" is not
delegable yet. Concurrent agents get one working tree each. Multi-agent work is costly and fits
badly where steps share context, which is most coding, so the threshold stays conservative.
*Keeper: the `delegate` skill, and a worktree per agent.*
*Status: exists.*

**R10 - A question only the owner can answer goes to the owner, in chat, now.**
Not filed as a ticket, not asked of a third party, not guessed, not silently dropped. Work blocked
only by a missing credential or permission is a request, not a cancelled deliverable.
*Keeper: the agent's posture.*

**R11 - Copy what already works here before inventing.**
A pattern that works elsewhere in the tree is replicated rather than redesigned. No new primitive
without a named caller and the problem it solves that the caller could not solve itself. Plain HTML
and CSS by default; a framework only where one is genuinely needed, and then Svelte.
*Keeper: a check where the choice shows in a manifest; otherwise the agent's posture.*

## Not a rule

Tools that answer wrongly are not a memory problem. "Remember that this tool lies" is the weakest
possible keeper. Those belong in `traps.md`, and each one wants a guard that refuses the call.
