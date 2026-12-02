# Decisions and change

The theme: **the cost of a decision is not the decision, it is what gets built on top of it before
anyone asks how stable it was.**

## One-way and two-way doors

A two-way door costs about as much to undo as to make; a one-way door does not. Reversible
decisions should be made fast, by whoever is holding the work. Irreversible ones earn the time.
*Attribution only:* Jeff Bezos, Amazon shareholder letter, mid-2010s. The letter year is commonly
given as 2015 or 2016 and was not verified.
*Kind:* heuristic.
*Misread:* assuming most decisions are two-way without examining the cost of undoing. Reversibility
is something a decision loses over time - through stored data, a published interface, a contract,
or simply through work piling on top of it.
*Use:* set how much analysis a choice earns by the cost of undoing it, not by how important it
feels.

## Parallel change, or expand-contract

To change a shape without a coordinated cut-over: **expand** - add the new shape beside the old;
**migrate** - move every caller; **contract** - remove the old. Each step ships on its own.
*Source opened:* https://martinfowler.com/bliki/ParallelChange.html
*Kind:* practice.
*Misread:* skipping the contract step, which leaves two permanent paths and doubles every future
change in that area.
*Use:* this is how a one-way door becomes two two-way ones. It is the single most useful technique
on this page.

## The strangler fig

Replace a system piece by piece behind a facade that routes to old or new, rather than rewriting it
and switching over.
*Attribution only:* Martin Fowler, around 2004.
*Kind:* practice.
*Misread:* used as a reason to begin a rewrite at all; the pattern is about how to survive one that
is already necessary.
*Use:* when the honest answer is "this needs replacing", this is the shape that does not stop
delivery while it happens.

## Chesterton's fence

Do not remove something whose purpose is unknown until the purpose is known.
*Attribution only:* G. K. Chesterton, *The Thing*, 1929.
*Kind:* heuristic.
*Misread:* quoted as a reason never to remove anything. It demands investigation, not preservation -
once the reason is known and gone, removal is the right answer.
*Use:* an odd-looking guard in code is a finding, not a mess. Find what it was for first.

## Gall's law

A complex system that works is invariably found to have evolved from a simple system that worked. A
complex system designed from scratch tends not to work and cannot be patched into working.
*Source opened:* https://en.wikipedia.org/wiki/Gall%27s_law - John Gall, 1975.
*Kind:* observation.
*Misread:* stated as a theorem. The name was applied by others, and the claim is a pattern, not a
proof.
*Use:* ship the smallest thing that works end to end, then extend it. See the walking skeleton in
`discovery.md`.

## YAGNI, and the rule of three

Do not build for a need that does not exist yet. Abstract on the third repetition, not the second.
*Attribution only:* YAGNI from Extreme Programming; the rule of three credited to Don Roberts in
Fowler's *Refactoring*, 1999.
*Kind:* heuristic.
*Misread:* used to skip design that is cheap now and expensive later. A data model and a published
interface are exactly where guessing early is worth it, because both are one-way doors.
*Use:* when tempted by a primitive nothing calls yet, copy once more instead.

## Technical debt, as it was actually meant

Shipping code that reflects an incomplete understanding, deliberately, in order to learn faster -
on the condition that it is refactored as the understanding arrives. The interest is the cost of
working around the mismatch between the code and what is now known.
*Source opened:* https://en.wikipedia.org/wiki/Technical_debt - Ward Cunningham, 1992.
*Kind:* practice, and a metaphor.
*Misread:* applied to any messy code, or to code written in ignorance. Neither is a loan. Cunningham
was explicit that the debt is only worth taking if it is repaid.
*Use:* before taking a shortcut, say what would make it repaid and when. If that sentence cannot be
written, it is not debt, it is just worse code.

## Hyrum's law

With enough users, every observable behaviour of a system will be depended on by somebody,
regardless of what was promised.
*Source opened:* https://www.hyrumslaw.com/
*Kind:* observation.
*Misread:* used as a reason never to change anything. It is about interfaces with many independent
users, which most internal code is not.
*Use:* how carefully to treat an output format, a public interface or anything another program
parses.

## Lehman's laws of software evolution

Two of them matter in practice. **Continuing change:** a system embedded in real-world use must be
adapted or it becomes progressively less satisfactory. **Increasing complexity:** complexity rises
as it evolves, unless work is deliberately spent reducing it.
*Source opened:* https://en.wikipedia.org/wiki/Lehman%27s_laws_of_software_evolution - from 1974.
*Kind:* observation, drawn from industrial system studies.
*Misread:* applied to all software. The laws are scoped to systems embedded in a real-world
activity, which changes under them.
*Use:* budget for structural work as a standing cost. A live system that is not being simplified is
getting worse at a predictable rate - and `agents.md` has the measured version of this for
agent-assisted work.

## The second-system effect

A designer's second system tends to be over-engineered, stuffed with everything held back from the
first.
*Attribution only:* Fred Brooks, *The Mythical Man-Month*, 1975.
*Kind:* observation.
*Misread:* taken as a law that every rewrite fails.
*Use:* be most suspicious of the rewrite that feels most exciting.

## The pre-mortem

Before starting, assume it has failed, and write down why. People generate far more concrete risks
when failure is stated as fact rather than as a possibility.
*Attribution only:* Gary Klein, *Harvard Business Review*, 2007.
*Kind:* practice.
*Misread:* run as a risk register. The value is in the grammar - "it failed because" rather than
"it might fail if".
*Use:* ten minutes before a one-way door.

## The cost-of-change curve, and the argument about it

The classical claim is that the cost of fixing a defect rises sharply the later it is found, which
argues for heavy up-front design. The counter-claim is that modern practice flattens that curve,
which argues for deciding late.
*Attribution only:* Barry Boehm, 1981; challenged by Kent Beck, 1999.
*Kind:* study, and contested. Both sides are cited far more confidently than the evidence supports.
*Use:* knowing it is contested is the usable part. Decide up front where the door is one-way, and
late where it is not, rather than adopting either camp.

## Deep modules

Prefer a small interface over a large one, and put the complexity behind it. A wrapper that exposes
as much as it hides has added a layer and removed nothing.
*Attribution only:* John Ousterhout, *A Philosophy of Software Design*, 2018.
*Kind:* heuristic.
*Use:* the test for whether an abstraction earned its place.
