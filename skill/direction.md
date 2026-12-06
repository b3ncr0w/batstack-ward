# When the direction changes

Read this when: the direction has changed, a new ask has arrived before the last one finished, or a
decision is about to be made that later work will stand on.

Changing direction early is how a product gets found. The aim here is **not** to make it happen
less often - it is to make it cost less, because every control that charges for a change of
direction charges for the one thing early product work is made of.

Three pieces of ordinary product-development knowledge do almost all the work, and none of them is
about discipline.

## 1. The cost of a turn is the size of what is open

Little's law: cycle time = work in progress / throughput. With throughput fixed, each extra open
thread makes everything in flight slower - the arithmetic does not care how disciplined anyone is.
And when the direction turns, **everything open is the waste**, so the amount open is simply the
price of a change of direction.

There is a measured version of the same shape, pointing the same way without proving the mechanism:
across repositories that adopted an AI coding tool, a doubling of code complexity was associated
with a large fall in how much was added later, and the velocity gain faded after about two months
[E1]. That study measured complexity and said nothing about open threads, so it does not establish
that unfinished work slows the next piece - it establishes that complication does, and unfinished
work is where complication sits.

**The rule: one thread open at a time per area.** Not per project - per area, so two unrelated
surfaces can move at once, and two changes to the same surface cannot.

**And a new ask that arrives before the last one finished is classified out loud; absorbing it
silently is the failure.** Three answers, no fourth:

- it **replaces** the work in hand - which is then abandoned, and the branch goes
- it **queues** behind it - the work in hand finishes first
- it is a **correction to** it - the same branch carries it

The agent says which one it heard and what happened to the branch in hand. One sentence, every
time. The failure is never the new ask: it is the old one left in an unknown state, where the agent
carries three half-threads in one context and the owner believes something is still coming that was
silently dropped.

## 2. Decide the door before building on it

A decision is a **two-way door** if undoing it costs about what making it cost, and a **one-way
door** if it does not. The distinction is not about importance - a cheap-looking decision about a
data shape is a one-way door, and an agonised decision about a layout is usually not.

| Door | How it is decided | What it gets |
| --- | --- | --- |
| two-way | fast, by whoever is holding the work | nothing written; the diff is the record |
| one-way | up front, before anything is built on it | an entry in the decisions file, **with the condition that would reverse it** |

**A one-way door carries its reversal condition before it is settled.** One line: *what would make
us reverse this*. Written at the time, by whoever settles it.

This is where the expense actually sits. A reversal is never the problem - it is the work already
standing on a decision nobody had asked how stable it was. In one project's record, 28 of 171
settled decisions replaced an earlier one, and 7 of those replacements were later replaced in turn
[E16]. What each chain cost is whatever had been built between its links.

**And a shape change goes expand, then contract** - add the new shape, move everything to it,
remove the old one, as separate steps that each ship. That is the standard way a one-way door is
turned into two two-way ones, and it is why a migration gets sequenced; nerve is no part of it.

## 3. Match the batch to how stable the direction is

While the direction still moves, nothing is built bigger than one branch can throw away. The agent
**says so** when an ask would build past that - the flag is the mechanism, and raising it is the
agent's job.

The carve-out, and the one place where no rule substitutes for judgement: **work that cannot be
made small.** A schema, a data shape, infrastructure, anything with a migration in it. There the
turn is expensive, so the decision is made up front as a one-way door, and the work
starts after.

## What holds all this

| The rule | Keeper | Today |
| --- | --- | --- |
| nothing half-built reaches the mainline, so a turn costs only a branch | a gate - the merge is the acceptance point | exists where the hook is installed |
| one thread per area | nothing yet - a check counting open branches per area would hold it | **unkept** |
| a new ask is classified out loud | the agent's posture, one sentence | unkept by anything but this file |
| a one-way door carries its reversal condition | the shape of the decisions entry - without the line it is incomplete | **unkept** |
| the batch matches the stability | the agent flags it; the owner decides | the agent's posture |

Two of those are unkept, and that is where to spend next if any of this starts costing.

## The record of a turn

The diff and the commit message. Nothing per task, nothing per redirection - a log of every change
of direction puts a price on the act it was meant to support, and the price is paid every time
whether or not anything is ever read back.

## The number that says whether this is costing anything

**Work started that produced no commit**, counted on branches, with deliberate exploration
excluded. Not the fix-to-feature ratio, which measures something else. Counted beside it, open
branches older than the current thread give the second half: what was abandoned, and what is
still being carried.
