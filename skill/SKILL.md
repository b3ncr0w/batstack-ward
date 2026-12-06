---
name: product
description: How products are built here - what is the owner's to decide and what is the agent's to do, the working loop, what counts as proof, and the rule that every rule names the thing that enforces it. Read at the start of any piece of work that changes a product (a feature, a fix, a refactor, a release, a new project), and before proposing a convention, a process or a check. Not for answering a question about existing code.
---

# How products are built here

*Ward, a BatStack product. One knowledge base, read by a person and by an agent from the same
files. A ward is the act of guarding and the thing placed under guard.*

## The axiom

**Everything the agent produces is a proposal. It becomes work when something that is not the
agent has declined to reject it.**

Not because the agent is unreliable. Because the generator may not also be the judge - the same
reason nobody merges their own review. The thing that declines to reject is called a **keeper**,
and every rule in this knowledge base names one.

A rule with no keeper is not a weaker rule. It is a rule that depends on whoever is typing, and it
must be written down as such, where believing it is the failure.

## Where this base and the code disagree, the code wins

This is the first thing to read and it overrides everything after it. A file here that has gone out
of date is not a tie: the code is what runs.

It is stated because the opposite is the measured default. Given a conflict between an instruction
file and the live code, and no statement of precedence, an agent followed the stale file in about
nine runs out of ten - and noticing the conflict did not change that. One sentence of precedence
reversed it [E5]. On this machine the same thing shows from the other side: 46 places where
documents and code disagreed, and the code was right in every one [E7].

So a disagreement is **reported and the base corrected**, never resolved in the base's favour. The
report is one command, from wherever the problem was found:

```
~/.claude/skills/product/report "a title naming the problem"
```

It writes a file into this repository's `inbox/` and prints the path. It never fails the work that
found the problem: where the inbox cannot be written to, it says where to put the report by hand
and exits without an error. A rule that got in the way is worth a report even when the work went
fine - that is the only way this base finds out it is wrong.

The gates are copies, so a fix to one reaches a product only when somebody moves it there. That is
one command too, from inside the product:

```
~/.claude/skills/product/update
~/.claude/skills/product/update --stale
```

The first brings forward every gate the product has not changed itself, judged by the bytes and
never by a recorded version, and names the ones it left alone. The second asks the same question
and writes nothing: it says which gates are behind and exits 1 while any are, so a machine can ask
it without having decided anything. Nothing else is touched: the seeded checks, the
seeded test and the workflow belong to the product from the day it took them.

## Where this base applies

This base is for BatStack's own products. It does not apply to work in a client's repository -
anything whose origin sits in `patchkit-net`, `upsoft-pl` or `betahub-io`. There the client's own
conventions hold, their commit trailers included, and a rule from here would be a convention
imposed on somebody else's repository by whoever happened to be holding the keyboard.

So in one of those repositories this file is read and then set aside: the work follows what that
project already does. `bin/ward-init` refuses to install the gates into such a checkout, and that
refusal is the only part of this a mechanism can hold. What an agent does after reading this
section is kept by nothing.

## The division of labour

Three parties, and the middle one is the point: a mechanism is a party to the work. Neither of the
other two uses it as a tool.

**The owner's, irreducibly** - nothing here can be delegated, checked or inferred:

- what is in scope and what is out
- the shape of a change, where a change has a shape
- what a word means in this product
- the verdict on anything rendered, felt or read by a person
- whether something counts as done
- whether it goes out

**The mechanism's** - nobody's judgement, every time, with no attention spent:

- refusing a breach of a rule that has a check
- refusing a commit, a merge or a deploy that has not met its condition
- recomputing a derived number, where a written one would be trusted
- refusing the call a tool gets wrong

**The agent's** - everything else, which is most of the work:

- reading, finding, enumerating, measuring
- writing the change
- **writing the keeper for the rule the change revealed**
- writing the test that asserts the claim
- producing the evidence that the checks passed, as output and never as a report
- writing the reversal when a decision changes, and the divergence when the documents stop
  matching the code

The third bullet is what makes the practice compound where it would otherwise accumulate. A fix is
not finished at the fix. It is finished when the thing that would have caught it exists.

## Three standing constraints

1. **A correction that recurs moves from a rule to a keeper.** A rule costs attention in every
   session, forever, and decays as the list grows. A keeper costs its construction once.
2. **The always-loaded layer stays small, and some of it expires.** Every rule and hook is a bet on
   a current weakness. Deleting one because it is no longer needed is a normal event.
3. **The owner's review capacity is the only input that cannot be increased.** Nothing a check could
   refuse is allowed to reach it, and work in flight is capped.

## Where to read next

| Situation | File |
| --- | --- |
| the standing rules, one line each | `RULES.md` |
| a new product, before the first feature | `starting.md` |
| a product that already exists takes this on | `adopting.md` |
| the gates in a product are older than this base | `starting.md` |
| something about the product has to be settled | `deciding.md` |
| any piece of work, from its first line | `building.md` |
| the change has a shape and the shape is not settled | `designing.md` |
| the work is done and has to be shown to be done | `verifying.md` |
| the change is a restructuring and behaviour is not to move | `verifying.md` |
| a rule was found, or an unkept one has to be recorded | `keeping.md` |
| it is going out | `releasing.md` |
| a document, a README or a comment is being written | `documents.md` |
| the direction changed, or a new ask arrived mid-task | `direction.md` |
| a figure or a finding has to be checked, or a new one written down | `evidence.md` |
| a tool answered something that cannot be right | `traps.md` |
| a second person is joining | `team.md` |
| a step might go to a cheaper model | the `delegate` skill |

## What this practice does not record

**No per-task record.** Nothing is written about why *this* piece of work went the way it did - no
intent file, no session log, no decision diary. A record earns its cost only where it is read back,
and the cost of a per-task record is paid on every task while the reading is occasional at best;
worse, it falls on the acts that need to stay cheap - starting something, and changing direction. It
is a settled decision here. `direction.md` says what is done instead when the direction moves.

What is given up by that, stated once so it is not rediscovered as a surprise: the reasoning behind
an individual change is recoverable only from its diff and its commit message, and nothing records
whose idea it was. The four places a *why* does survive are in `deciding.md`, and all four ride on
artifacts the code needs anyway.
