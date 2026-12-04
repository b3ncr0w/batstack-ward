# Decisions and change

The theme: **the cost of a decision is not the decision, it is what gets built on top of it before
anyone asks how stable it was.**

## One-way and two-way doors

Some decisions can be walked back at about the cost of making them, and some cannot. Treating both
kinds the same is what makes the cheap ones slow and the expensive ones rushed.
*Use:* set how much analysis a choice earns by the cost of undoing it, not by how important it
feels.
*Misread:* assuming most decisions are two-way without examining the cost of undoing. Reversibility
is something a decision loses over time - through stored data, a published interface, a contract,
or simply through work piling on top of it.
*The rule:* a two-way door costs about as much to undo as to make; a one-way door does not.
Reversible decisions should be made fast, by whoever is holding the work. Irreversible ones earn
the time.
*Kind:* heuristic.
*Attribution only:* Jeff Bezos, Amazon shareholder letter, mid-2010s. The letter year is commonly
given as 2015 or 2016 and was not verified.

## Parallel change, or expand-contract

A shape used in many places cannot be swapped in one move without stopping everything that touches
it. Running the old and the new side by side for a while turns one risky cut-over into three small
steps, each of which ships and is judged on its own.
*Use:* this is how a one-way door becomes two two-way ones. It is the single most useful technique
on this page.
*Misread:* skipping the contract step, which leaves two permanent paths and doubles every future
change in that area.
*The rule:* to change a shape without a coordinated cut-over: **expand** - add the new shape beside
the old; **migrate** - move every caller; **contract** - remove the old. Each step ships on its own.
*Kind:* practice.
*Source opened:* https://martinfowler.com/bliki/ParallelChange.html

## The strangler fig

A system too large to rewrite in one go can still be replaced, as long as something in front of it
decides, request by request, whether the old part or the new part answers. The old system shrinks
until there is nothing left of it to switch over.
*Use:* when the honest answer is "this needs replacing", this is the shape that does not stop
delivery while it happens.
*Misread:* used as a reason to begin a rewrite at all; the pattern is about how to survive one that
is already necessary.
*The rule:* replace a system piece by piece behind a facade that routes to old or new, rather than
rewriting it and switching over.
*Kind:* practice.
*Attribution only:* Martin Fowler, around 2004.

## Chesterton's fence

Something odd in a system is usually a repair for a problem nobody remembers having. Taking it out
looks like tidying and is actually re-opening whatever it was closing.
*Use:* an odd-looking guard in code is a finding, not a mess. Find what it was for first.
*Misread:* quoted as a reason never to remove anything. It demands investigation, not preservation -
once the reason is known and gone, removal is the right answer.
*The rule:* do not remove something whose purpose is unknown until the purpose is known.
*Kind:* heuristic.
*Attribution only:* G. K. Chesterton, *The Thing*, 1929.

## Gall's law

Systems that work got that way by growing out of smaller systems that also worked. Designing the
finished, complicated version up front skips the only process that has ever produced one.
*Use:* ship the smallest thing that works end to end, then extend it. See the walking skeleton in
`discovery.md`.
*Misread:* stated as a theorem. The name was applied by others, and the claim is a pattern, not a
proof.
*The rule:* a complex system that works is invariably found to have evolved from a simple system
that worked. A complex system designed from scratch tends not to work and cannot be patched into
working.
*Kind:* observation.
*Source opened:* https://en.wikipedia.org/wiki/Gall%27s_law - John Gall, 1975.

## YAGNI, and the rule of three

Most guesses about what will be needed later turn out wrong, and the code written for them has to
be carried anyway. Waiting until the same thing has been written out a third time means the shared
version is shaped by cases that actually happened.
*Use:* when tempted by a primitive nothing calls yet, copy once more instead.
*Misread:* used to skip design that is cheap now and expensive later. A data model and a published
interface are exactly where guessing early is worth it, because both are one-way doors.
*The rule:* do not build for a need that does not exist yet. Abstract on the third repetition, not
the second.
*Kind:* heuristic.
*Attribution only:* YAGNI from Extreme Programming; the rule of three credited to Don Roberts in
Fowler's *Refactoring*, 1999.

## Technical debt, as it was actually meant

The word was borrowed from borrowing. Something deliberately simplified is shipped in order to
learn sooner, and it is paid back once the lesson has arrived. What is paid in the meantime is the
extra effort of working around a model already known to be wrong.
*Use:* before taking a shortcut, say what would make it repaid and when. If that sentence cannot be
written, it is not debt, it is just worse code.
*Misread:* applied to any messy code, or to code written in ignorance. Neither is a loan. Cunningham
was explicit that the debt is only worth taking if it is repaid.
*The rule:* shipping code that reflects an incomplete understanding, deliberately, in order to
learn faster - on the condition that it is refactored as the understanding arrives. The interest is
the cost of working around the mismatch between the code and what is now known.
*Kind:* practice, and a metaphor.
*Source opened:* https://en.wikipedia.org/wiki/Technical_debt - Ward Cunningham, 1992.

## Hyrum's law

Whatever a system actually does, somebody is relying on it, including the parts nobody meant to
promise. The documented contract describes intentions; the real contract is everything observable
from outside.
*Use:* how carefully to treat an output format, a public interface or anything another program
parses.
*Misread:* used as a reason never to change anything. It is about interfaces with many independent
users, which most internal code is not.
*The rule:* with enough users, every observable behaviour of a system will be depended on by
somebody, regardless of what was promised.
*Kind:* observation.
*Source opened:* https://www.hyrumslaw.com/

## Lehman's laws of software evolution

Two of them matter in practice. A system that is being used has to keep changing, because the world
it sits in keeps changing. And each change tends to add structure rather than remove it, so without
deliberate effort the thing gets harder to work on at a steady, predictable rate.
*Use:* budget for structural work as a standing cost. A live system that is not being simplified is
getting worse at a predictable rate - and `agents.md` has the measured version of this for
agent-assisted work.
*Misread:* applied to all software. The laws are scoped to systems embedded in a real-world
activity, which changes under them.
*The rule:* **continuing change:** a system embedded in real-world use must be adapted or it
becomes progressively less satisfactory. **Increasing complexity:** complexity rises as it evolves,
unless work is deliberately spent reducing it.
*Kind:* observation, drawn from industrial system studies.
*Source opened:* https://en.wikipedia.org/wiki/Lehman%27s_laws_of_software_evolution - from 1974.

## The second-system effect

The version built after the first one is where every idea cut from the first one finally gets in.
What made the first one work was the constraint, and the second is built without it.
*Use:* be most suspicious of the rewrite that feels most exciting.
*Misread:* taken as a law that every rewrite fails.
*The rule:* a designer's second system tends to be over-engineered, stuffed with everything held
back from the first.
*Kind:* observation.
*Attribution only:* Fred Brooks, *The Mythical Man-Month*, 1975.

## The pre-mortem

Asked what might go wrong, people name a few vague risks. Told that it has already gone wrong and
asked why, the same people produce specific, checkable causes. The difference is entirely in how
the question is put.
*Use:* ten minutes before a one-way door.
*Misread:* run as a risk register. The value is in the grammar - "it failed because" rather than
"it might fail if".
*The rule:* before starting, assume it has failed, and write down why. People generate far more
concrete risks when failure is stated as fact rather than as a possibility.
*Kind:* practice.
*Attribution only:* Gary Klein, *Harvard Business Review*, 2007.

## The cost-of-change curve, and the argument about it

Whether a mistake gets dramatically more expensive the later it is found is one of the oldest
disputes in the field, and both camps cite it as settled. It is not settled, and taking either side
as proven is how a practice ends up either planning everything or planning nothing.
*Use:* knowing it is contested is the usable part. Decide up front where the door is one-way, and
late where it is not, rather than adopting either camp.
*The rule:* the classical claim is that the cost of fixing a defect rises sharply the later it is
found, which argues for heavy up-front design. The counter-claim is that modern practice flattens
that curve, which argues for deciding late.
*Kind:* study, and contested. Both sides are cited far more confidently than the evidence supports.
*Attribution only:* Barry Boehm, 1981; challenged by Kent Beck, 1999.

## Deep modules

A piece of code earns its place by how much it lets a caller stop thinking about. Something that
has to be understood in full before it can be used has moved the work rather than removed it.
*Use:* the test for whether an abstraction earned its place.
*The rule:* prefer a small interface over a large one, and put the complexity behind it. A wrapper
that exposes as much as it hides has added a layer and removed nothing.
*Kind:* heuristic.
*Attribution only:* John Ousterhout, *A Philosophy of Software Design*, 2018.
