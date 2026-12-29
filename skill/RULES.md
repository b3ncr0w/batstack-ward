# The standing rules

Read this when: starting any piece of work, or when unsure whether something is a rule here.

Each rule exists because the same correction was given more than once, so each is a cost already
paid. They are ordered by **what holds them**, with importance playing no part, because a rule's
strength is its keeper and not its wording. `keeping.md` ranks the six kinds; the sixth kind is
*nothing*, and half of what follows is held by it.

The second part is therefore not an appendix. It is the list `keeping.md` requires every project to
carry, and it is the only honest statement of what this base actually enforces.

**WHERE THESE MECHANISMS ARE.** Every *Status* line below is about Ward's own repository, which is
where these rules are written and kept. In any other product the keeper is whatever that product's
own `docs/principles.md` says it is, and nothing until it says so. The distinction is not pedantry:
`.githooks/pre-merge-commit` is the only place git lets a gate sit at a merge, so a product that
gates its merges at all has a file of exactly that name, doing something else - and a *Status* line
naming the path goes on looking true while it has become false.

## Part one - a mechanism refuses the breach, in Ward

**R1 - Nothing moves without the owner's yes for that change.**
*Plainly:* the owner approves each step on its own. A yes to one thing does not carry to the next.

No commit before acceptance. No merge to the mainline and no deploy without permission for that
specific change. Approval of one thing is not approval of the next. A release stops short while a
reported defect is open.
*Keeper: a gate* - the merge produces a commit and the hook runs on it, so the merge is where
acceptance is recorded.
*Status: in Ward, two gates - `.githooks/pre-merge-commit` at the merge, and `.githooks/pre-commit`,
which refuses a plain commit onto the mainline and re-runs the gate when a refused merge is being
completed by hand. Both live in a clone, so `checks/the-log-obeys-the-gates.mjs` reads their effect
out of the log in CI: a commit that reached the mainline without a merge is still there afterwards,
whether the gate was absent, lifted or never installed. Elsewhere: whatever that product installed,
and nothing by default.*

**R2 - Work is judged by something that did not produce it.**
*Plainly:* whoever did the work does not get to declare it done. A test, a check, the gate or a
reader who did not write it does.

The agent does not clear its own work. Judgement comes from a check, a test, a gate, or a reader
that did not write it - and a reviewer fed the author's conclusion is not one of those.
*Keeper: a gate plus a separate reviewer* - the merge refuses what the checks and the suite refuse,
and a reviewer that did not write the change reads it before the owner does.
*Status: in Ward, the gate. The separate reviewer is a convention described in `verifying.md`, kept
by nothing anywhere.*

**R3 - An artifact describes the system. The conversation stays out.**
*Plainly:* a document, a comment and a commit message say what the thing is, never what was asked
for or what changed on request.

No prompt echo. No "removed to avoid", no "simplified per request", no "no longer needed because".
No source attributions or process narrative in documents. A commit message describes the diff from
the repository's point of view.
*Keeper: a gate plus two checks* - the `commit-msg` hook holds the subject,
`checks/no-conversation-in-text.mjs` holds the documents, and `checks/comments-tell-no-history.mjs`
holds the comments in source, by the phrases that have no use but narration. Each check has its
exceptions beside it.
*Status: all three exist in Ward, and `checks/the-log-obeys-the-gates.mjs` hands every subject in
the log back to the `commit-msg` hook itself, so a commit made where the hook was absent or lifted
is caught by something nobody had to install. Elsewhere: nothing.*

**R4 - A figure is generated from its source, or it carries the source.**
*Plainly:* every number and date in the text is either computed from what it counts or names where
it came from. Nothing of that kind is typed in from memory.

A total, a share, a multiplier, a count or a date that cannot be recomputed is fabricated. Where the
figure can be produced from the thing it counts, it is generated; where it comes from outside this
machine, it carries a marker naming its entry in `evidence.md`. A figure of this kind also goes
stale by the act of editing what sits beside it. A document's *last changed* date is false the
moment the paragraph above it is rewritten and the date is not touched - no inspection of the figure
against its source finds that, because the source is the edit that just landed. The trigger is the
commit, so the keeper is at the commit.
*Keeper: the code, then a check* - the page is generated from `skill/`, so there is no second copy
to drift, and `checks/claims-are-sourced.mjs` refuses an unmarked figure.
*Status: in Ward, the check, and for figures only. A date a document carries about itself is held by
no mechanism here, because no document in this repository carries one. In a product the keeper is a
check at the commit: a page whose `changed` field did not move is refused when the page did. It
generalises past dates to any version marker a published document carries about itself, and the
nearest thing to it here is `checks/page-matches-skill.mjs`, which refuses a published page that did
not move when its source did - the same species of staleness, caught at the same moment.* *This
replaces the weaker form that asked for a derivation written beside the figure: a derivation written
by hand is a second copy, and `keeping.md` prefers the code to a check for that reason.*

**R5 - A claim about code names where it was read.**
*Plainly:* a statement about what other code does carries the file and line it was read at, or it is
cut.

No function name, flag, field, error code or behaviour stated from memory. A statement about what
other code does carries the `path:line` it was read at, or it is cut. What cannot be verified is
marked unverified; presenting it as fact is the breach.
*Keeper: a check* for the half that lands in a document or a comment.
*Status: partial, and the split matters - a claim made in chat has no keeper anywhere and belongs in
part two. In Ward the written half is held by the check named above.*

**R6 - Work-cost and duration are not arguments.**
*Plainly:* how long something takes is never a reason to choose the worse design, and never part of
the argument for it.

Never "the right answer would have needed more refactoring". Never "this will take a while". The
right design is chosen and the migration happens at the same moment regardless. Shape, risk and
breadth are described; duration is not.
*Keeper: a check* - the banned-phrase list in `checks/no-conversation-in-text.mjs` holds the
phrases, and a figure in hours or days is refused by its pattern.
*Status: in Ward, the check. Elsewhere: nothing, and the phrases are the agent's to avoid.*

**R7 - A rule in this base carries its keeper and whether that keeper exists.**
*Plainly:* each rule says what refuses a breach of it, and admits when the answer is nothing.

A rule written without both reads as enforced, and a reader counting kept rules counts it.
*Keeper: a check* - `checks/every-rule-has-a-keeper.mjs` refuses a rule missing either line, and
`checks/status-lines-name-their-repository.mjs` refuses a Status line that does not say where its
keeper is. This rule is about this file, so Ward is the only place it can be held.
*Status: in Ward, both checks.*

**R26 - The mainline is not pushed with content CI has not judged.**
*Plainly:* the tests passing on the machine the work was done on is not a verdict. The mainline
waits for the one run that happens somewhere nobody had to set up.

The acceptance gate runs where the merge happens, which is where the author is sitting, so a fault
only the runner can see passes it. CI is the only verification that runs from a place nobody had to
install, and a workflow triggered on the mainline reaches it after the landing. The verdict is
obtained first, under another ref: the same commit pushed to the verification branch, matched by its
sha.
*Keeper: a gate* - `.githooks/pre-push` refuses a push of the mainline until a completed CI run on
that exact sha has succeeded, and refuses equally when the verdict cannot be read at all.
*Status: in Ward, the gate, with `ward.verify` naming the verification branch and `preview` as its
default. Elsewhere: `bin/ward-init` puts it in, and `--update` brings it forward, only where that
branch is in the workflow's push triggers; where it is not, both hold it back and say so - a gate
whose verdict can never exist refuses every push, which is a mainline nobody can reach rather than a
rule nobody can breach. The update records `ward.verify` where no value is there, so the branch the
gate reads is one the product agreed to and not the hook's own default.*

**R29 - Prose carries no more machine constructions than prose written by hand.**
*Plainly:* a draft leans on a few constructions about four times as hard as a person does, and the
count per thousand words is what says which ones.

Two of them do most of it: `rather than / instead of` and the comma followed by `not`. Five more
earn their place in the count, and thirteen that look like tells were measured and dropped - nine of
them appear less often in a draft than by hand [E21]. Every one is right somewhere, so what is
refused is a rate and never an occurrence: 3.0 per 1000 words, the rate no hand-written file in the
reference corpus reaches. A product may nominate prose of its own and move the bar to it, which runs
one way - a file drafted with an agent and nominated anyway makes the check agree with whatever the
generator already does, and that is the one thing the axiom rules out.

The refusal names each construction with its count and how far above the hand-written rate it sits,
because that is the half of this rule that changes a draft. A number alone says a file is dense; a
multiple says which habit made it dense.
*Keeper: a check* - `checks/prose-is-no-denser-than-the-corpus.mjs` counts the markdown git tracks,
with the nominated corpus and the exceptions beside it, and `bin/ward-init` carries it into a
product.
*Status: in Ward, over every tracked markdown file. Two limits travel with it. The rate is
satisfiable by substitution, so a file under the bar has been counted and not read - and what needs
a reader is not counted at all: an ending that restates the paragraph as an aphorism, a sentence
whose nouns are all abstractions, a passage with no concrete number, name or date in it. And the
reference corpus is English, so the Polish half of every pattern rests on the English finding, with
no Polish one behind it. What the count leaves out in Polish, and all copy outside markdown, is read
by `bin/ward-phrases`: it names listed phrases to whoever wrote them and refuses nothing, so it is
no keeper. Elsewhere: carried by the installer, and a product writing in a third language runs it
green over prose it cannot see.*

## Part two - nothing refuses the breach

These are rules. They are kept by whoever is typing, which is the weakest keeper there is, so each
one names the mechanism that would hold it. That naming is the work queue: a rule here that starts
costing something is a rule to mechanise.

**R8 - A defect report is a fact.**
*Plainly:* a reported defect is real. The first act is reading the code that produces it, ahead of
measuring, screenshotting or explaining the report away.

When the owner says something is wrong, it is wrong. The first act is reading the code that produces
it - never a measurement, never a screenshot, never an explanation that it is perception. A
measurement that contradicts the report is measuring the wrong thing.
*Where it ends:* after reading the code, if the code cannot produce what was reported, the agent
reports what the code does with its citations and asks for the input or the build that produced it.
That is the only exit, and it is not the same as disputing the report.
*Keeper: nothing.* Not mechanisable: the obligation is about the order of the first acts, which
leaves no trace in a diff.
*What would hold it: nothing available.* R5's citation is the one visible proxy - the code read
first appears as the citation in the answer.

**R9 - The fix goes to the rule, and to every sibling.**
*Plainly:* the same defect twice means the rule is wrong, so the rule is what gets fixed - and the
fix goes to every place that shares the pattern, not only the one being looked at.

A defect reported a second time is no longer a defect; it is evidence that the rule is wrong, so the
fix moves up a level. The same change goes to every twin at once, the one being looked at included.
Compensating for a symptom is a bug of its own.
*Keeper: nothing.*
*What would hold it: a check written as part of the fix* - the breach that was just found, refused
from then on. This is the highest-value absent keeper in the base, because it is the one rule whose
keeper is produced by the work itself.

**R10 - The keeper for the rule a change revealed is written as part of that change.**
*Plainly:* a new rule ships together with the thing that enforces it. A rule on its own is a note
nobody obeys.

A correction given twice leaves a rule behind. A rule written without its keeper is a cost with no
return, so the keeper is part of the change that revealed the need for it. A follow-up is too late.
*Keeper: a check* - `checks/a-rule-arrives-with-its-keeper.mjs` reads the commit that added the rule
and the file that rule names.
*Status: in Ward, it refuses a commit that added a rule whose `Keeper` line names a file the same
commit did not touch. A rule arriving as kept by nothing is not a breach of this - recording one is
`R7`, and their number is held by `checks/the-keeper-count-is-current.mjs`. What it does not cover:
a `Keeper` line that claims something and names no file, which `R25` legitimately does, because the
assertion lives in each product. Elsewhere: nothing.*

**R11 - Scope is the owner's.**
*Plainly:* an improvement nobody asked for gets proposed. Making it is the breach. What the
materials leave open is the owner's call.

An unasked improvement is proposed, never made. A mock or preview changes only what the proposal
states. A structural change is not a licence to rearrange. What the materials do not settle is the
owner's decision to make, and no gap for the agent to fill.
*Keeper: nothing.*
*What would hold it: nothing available.* A diff cannot show what was not asked for.

**R12 - The agent restates the ask and names what it assumed, before building.**
*Plainly:* before building, one line saying what the task was understood to be and what had to be
assumed.

One line, in the chat. The owner corrects it or says nothing. The restatement is a reading, and no
audit of the wording: what the owner said is carried out, and only what the agent itself had to
assume is named.
*Keeper: nothing.*
*What would hold it: a gate* for the restatement's existence - the content still needs the owner.
This is the cheapest correction in the base, because it catches a wrong reading before any work
rests on it.

**R13 - A false premise is reported once, as a fact, and the intent is carried out.**
*Plainly:* when an instruction rests on something the code does not do, that is said once with the
citation, and then the thing the instruction was for is done anyway.

An instruction resting on something the code does not do is not re-litigated and not quietly
executed into a no-op. The agent states what the code does, with the citation, and does the thing
the instruction was for.
*Keeper: nothing.*
*What would hold it: nothing available.*
*This is the inverse of R8: the owner's report of a defect is a fact, and the agent's reading of the
code is a fact. Neither overrides the other, and both are stated without being argued.*

**R14 - A question only the owner can answer goes to the owner, in chat, now.**
*Plainly:* a doubt only the owner can settle is asked at once, as options answerable in one word,
with a recommendation first.

A ticket, a third party, a guess and silence are four ways of not asking. A doubt is put as an
option that can be answered in one word, with the arguments beside it and a recommendation first -
never spread through a paragraph as qualification. Work blocked only by a missing credential or
permission is a request for that credential, and no cancelled deliverable.
*Keeper: nothing.*
*What would hold it: nothing available.* A question not asked leaves no trace.

**R15 - A report says what was done and what was not.**
*Plainly:* a report carries the real output of whatever ran, names the steps that were skipped, and
states plainly what is finished.

Failing tests are reported with their output in full. A skipped step is named as skipped. Work that
is done and verified is said plainly, with no hedging. The report is the result plus its holes.
*Keeper: nothing.*
*What would hold it: a gate* requiring the run's output at handover, where a claim about it is what
arrives today.

**R16 - A test is never made to pass by being changed, disabled or deleted.**
*Plainly:* a red test is a finding about the code. Weakening the assertion or skipping the case
destroys the finding and answers nothing.

A red test is a finding. Changing the assertion, skipping the case or removing the file turns a
finding into a green run, and the loss is permanent because nothing remembers what was asserted.
*Keeper: a check* - `checks/the-suite-is-never-weakened.mjs` reads the log, because the suite cannot
hold this rule: a suite cannot notice an assertion it no longer contains.
*Status: in Ward, it refuses a mainline commit that left the suite with fewer assertions than it
found, deleted a test file, or switched a case off with an unconditional skip or `.only`. The count
is one total over every test file the commit touched, so a test moved between files is not read as a
test lost, and a skip whose value depends on the environment is the opposite act and passes.
Elsewhere: nothing, until a product runs the same file over its own log.*

**R17 - The scale of the work is the owner's; the shape of each step is the agent's.**
*Plainly:* how much effort and how many agents a task gets is the owner's to set; how each step is
then carried out is not.

How much reasoning a task gets, how many agents it gets, and how deep an investigation goes are the
owner's to set. Within a scale already set, closing a brief and handing a step down is the agent's
to do, and a step whose brief needs "appropriate", "correct", "best" or "if needed" is not closed
yet. The reviewer that judges the work is part of the loop, and never one of the agents taken.
*Keeper: the owner, for the scale.*
*Status: the scale is set where the session is configured, in any project, which is the owner's to
change.*
*What would hold the rest: nothing available.* Nothing refuses an open brief.

**R18 - Concurrent agents get one working tree each.**
*Plainly:* two agents writing in one directory overwrite each other, and the damage reads as a bad
edit, with nothing in it to show a collision.

Two agents editing one tree overwrite each other, and the loss looks like a bad edit, with nothing
in it to show a collision.
*Keeper: nothing.* A worktree per agent is a convention, and nothing refuses a breach of it.
*What would hold it: a gate* refusing a second writing agent in a tree that already has one.

**R19 - One thread open at a time, per area.**
*Plainly:* one change to a surface is finished before another on the same surface starts. Two
different surfaces at once is fine.

Cycle time rises with the amount of work in progress, and when the direction turns, everything open
is the waste. Not per project - per area, so two unrelated surfaces can move at once and two changes
to the same surface cannot.
*Keeper: a check* - `checks/one-thread-at-a-time-per-area.mjs` reads the interval each thread was
open for out of its merge, because while a thread is open it exists only as a branch in one checkout
and a count of those would read zero anywhere else. See `direction.md`.
*Status: in Ward, it refuses two merges in one area whose intervals overlap, and refuses a merge
whose subject names no area; leaving one it cannot place is the alternative it rules out. The first
run found one such pair in this base's own history, named in the exceptions beside the check.
Elsewhere: nothing.*

**R20 - A new ask that arrives before the last one finished is classified out loud.**
*Plainly:* a new request is named as replacing, queueing behind, or correcting the work in hand, and
the fate of that work is said out loud.

It **replaces** the work in hand, it **queues** behind it, or it is a **correction to** it - and the
agent says which, and what happened to the branch in hand. The failure is never the new ask: it is
the old one left in an unknown state, where the owner believes something is still coming that was
silently dropped.
*Keeper: nothing.*
*What would hold it: nothing available.*

**R21 - A one-way door carries its reversal condition before it is settled.**
*Plainly:* before a decision that is cheap to make and expensive to undo, one line says what would
make it worth undoing.

A decision whose undoing costs far more than its making is settled up front and carries one line
saying what would reverse it. A reversal is never the problem; the work already standing on a
decision nobody asked about is.
*Keeper: nothing.*
*What would hold it: the shape of the entry* - a decisions entry missing the line is incomplete, and
a check can refuse it. See `direction.md` and `deciding.md`.

**R22 - A shape change goes expand, then contract.**
*Plainly:* add the new shape, move everything onto it, then remove the old one - three changes that
each ship, so nothing is broken in between.

Add the new shape, move everything to it, remove the old one, as separate steps that each ship. That
is how a one-way door becomes two two-way ones.
*Where it does not apply:* when nothing outside this change reads the old shape - no deployed
client, no other process, no data already written - there is no interval for the two shapes to
coexist across, and the three steps are ceremony. What the risk actually sits in there is the data,
which `R25` covers.
*Keeper: nothing.*
*What would hold it: a check* on the deploy order, where a deploy script can see it.

**R23 - A bypass is recorded where it is used.**
*Plainly:* skipping a gate is allowed and leaves a written trace, because a skip nobody can see is
the same as having no gate at all.

Every gate here can be lifted for one act, by name. Using one is a decision, and a decision nobody
can see afterwards is indistinguishable from the gate not existing.
*Keeper: a gate that records* - `.githooks/commit-msg` appends a `Bypass:` trailer naming the
variable and its value, before any gate decides anything, because the one thing that cannot be
relied on is whoever is lifting the gate.
*Status: in Ward, a commit or a merge made with `WARD_SKIP_SUBJECT` or `WARD_SKIP_GATE` carries the
lift in the message it produced, which travels with the push and cannot be changed without rewriting
the commit. Two lifts are out of its reach: `--no-verify`, which stops git from running the hook at
all, and the push gate, whose act makes no commit to annotate - both are left to
`checks/the-log-obeys-the-gates.mjs`, which reads the effect, the lift being invisible to it.
Elsewhere: nothing.*

**R24 - Copy what already works here before inventing.**
*Plainly:* a pattern already working in this tree is reused, redesigning it being the breach, and a
new building block needs a caller that cannot manage without it.

A pattern that works elsewhere in the tree is replicated. No new primitive without a named caller
and the problem it solves that the caller could not solve itself.
*Keeper: nothing* for the copying.
*What would hold it: nothing available.* Nothing can see a pattern that was not looked for. *The
framework choice is not a conduct rule:* which framework a product uses is a decision about the
product and belongs in its own decisions file, where a check on the dependency manifest can hold it.

**R25 - A change that rewrites a store copies it first, and asserts what it must preserve.**
*Plainly:* before a migration, the data is copied, and the migration asserts afterwards that a
quantity which must not change did not change.

The checks and the suite read code, so a migration that destroys data passes both: the gate sees the
diff and nothing of the store. The copy is taken before the migration runs, and the migration
carries one assertion about a quantity the rewrite may not change - the number of records, a total
that must still sum to what it summed to - checked after it has run, against the real data.
*Keeper: a test* - the assertion is the test, and it runs against the store on the real run, where a
fixture written from the same reading would agree with it as the migration.
*Status: the assertion is per-migration and exists only where somebody writes it, in any project.
Nothing holds the copy anywhere: a gate could read a migration for a read of the store before its
first write, and none does.*

**R27 - A keeper counts only once something has made it fail.**
*Plainly:* a check or a gate is believed after the breach it refuses has been put through it and
seen to be refused.

A keeper is written from the same reading as the thing it guards, so it inherits that reading's
blind spots and reports green over them. Three shapes of that were found in one product, each
sitting under a keeper that ran and passed [E19]: an exception list admitting the breach by its
shape, a harness that cannot measure the property the rule is about, and a condition only one of the
two sides acting on it reads. What a rule owes is therefore not that its keeper exists, but that
something has made it refuse - a green run and a refused breach are two claims, and only the pair of
them says anything.
*Keeper: a check and a test* - `checks/every-check-carries-a-breach.mjs` refuses a check that
declares no breach, and `tests/every-check-refuses-its-own-breach.test.mjs` builds each declared
breach and watches the check refuse it. A check on its own would be this rule breaching itself.
*Status: in Ward, holding for the checks, the gates and the exception lists. Every check carries the
tree or the input that makes it refuse, every gate carries a test named after the refusal it
asserts, and `tests/every-exception-is-still-load-bearing.test.mjs` drops each line of each
`.exceptions` file in turn and requires the check to go red - the first shape in `[E19]` is an
exception list admitting the breach, and a dead entry is that shape with a reason beside it. Five of
this base's seventeen entries exempted nothing when it was first run. What none of it judges is
whether a load-bearing exception is also right. Nothing holds any of this in another project, where
the breach is written by whoever writes the keeper.*

**R28 - A change that claims no new behaviour leaves the suite alone.**
*Plainly:* if the tests had to change, it was not a refactor, and the type on the commit is wrong.

Every other type carries a claim about behaviour, and the proof of one is a test that states it.
This is the opposite claim - the behaviour is exactly what it was - so there is nothing to add a
test for, and the proof is subtraction: the suite is untouched and still green. The log is what
somebody reads months later to find where a behaviour moved, so a type that can lie about that makes
every other entry in the log weaker.
*Keeper: a gate plus a check* - `.githooks/commit-msg` refuses the type where a test file is staged,
and `checks/a-refactor-leaves-the-suite-alone.mjs` reads the same line out of the log, for a commit
made in a clone where nothing was installed.
*Status: in Ward, both. The suite being untouched is a proxy for behaviour being unchanged, and it
is the only part of that claim anything can read - a restructuring that does change behaviour and
leaves the suite alone passes both. Elsewhere: whatever that product's own convention allows.*

## Not a rule

A tool that answers wrongly is not a memory problem. "Remember that this tool lies" is the weakest
possible keeper, weaker even than the rules in part two, because it fires only if the reader happens
to recall it at the call site. Those belong in `traps.md`, and each one wants a guard that refuses
the call.
