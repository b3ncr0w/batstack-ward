# Deciding, and where the why lives

Read this when: something about the product has to be settled, a settled thing has to change, or a
question is about to be put to the owner.

## Two kinds of question, and only one of them is a decision

**A decision** constrains future work: "amounts are always in PLN", "there are no accounts", "the
status is what the groups are named by". It is the owner's, it outlives the task that raised it, and
it is worth writing down.

**A choice inside a task** does not: which helper to extract, what to name a local, whether to
split a function. It is the agent's, it dies with the task, and writing it down costs more than it
returns.

Most things are the second kind. Treat a question as a decision only when a later piece of work
would have to obey it.

## Putting a decision to the owner

Options, the arguments for and against each, and only then a recommendation that follows from them.
Never a menu with no steer - a menu without a recommendation is a non-answer. Never two decisions
joined by "and".

When the owner points at a problem rather than asking a question, that is not a request for
options: pick the best fix and make it. They are the quality check, not the editor.

## Where the why lives

A per-task record is ruled out. So a *why* survives only if it rides on an artifact the code needs
anyway. Four places, and nothing else:

| The why of... | Lives in | Written when |
| --- | --- | --- |
| **a rule** | the same line as the rule, in `docs/principles.md` | once, when the rule is found |
| **a product decision** | one entry in the decisions file | when something is settled - rare |
| **a change** | the commit message, from the repository's point of view | per commit, already required |
| **a behaviour** | the test's own name, written as the claim | per test, already required |

Three of the four are artifacts that already exist. Only the decisions file is an addition, and it
is deliberately the smallest possible one.

## The decisions file

**`docs/principles.md` is how the repository is kept; `docs/decisions.md` is how the product is.**
Both sit in the tree, beside the code they bind, because a decision that lives in a conversation is
one the next session cannot see - and `bin/ward-init` seeds the second one empty on day one, so the
location is never a thing to choose under pressure.

One entry per settled thing. Four fields always, and two more only where they apply:

```
- id: D7
  what: Amounts are always in PLN
  why: One currency in the model and in every screen; a second one is a feature, not a format.
  area: [pricing, invoices]
  reverse-when: a second market is taken on, which is a product decision and not a format change
  replaces: D2
```

`id` is a name, not a position: entries are appended, nothing is renumbered, and a reversal points
at an id that still means what it meant. `reverse-when` is required of a one-way door and of
nothing else (`R21`) - it is the line that tells a settled decision from an untested opinion.
`replaces` is present only on an entry that overturns another.

**A reversal is written as a reversal.** The old entry stays and the new one points at it with
`replaces`. It is never an edit to the old text - a decision log that can be edited silently is a
decision log nobody can trust, and the reversals are the most informative part of it. In one
project's record, 28 of 171 settled decisions replaced an earlier one, and 7 of those replacements
were themselves later replaced [E16].

**Before reversing one, say what it cost.** Not as an apology - as the thing the owner needs to
decide with.

**An entry is written when the decision is made, not when it is implemented.** A decision file
back-filled from memory is dated wrong and reasoned backwards, and the earliest, most consequential
decisions are the ones that lose their reason first.

## What a word means

When the owner says what a term means in this product - "X means Y here" - that is a decision, and
it goes in the same file. A glossary that lives only in a conversation is the fastest thing to lose
and the most expensive to rebuild.

It goes in a **part of its own**, after the decisions, because the two are read differently. A
decision is read once, when the work that stands on it is being done. A glossary is read as a list,
by someone learning the product - and a list of forty terms interleaved with forty decisions is
neither. One id sequence covers both parts: an entry is a decision wherever it sits, nothing is
renumbered, and a meaning that changes is a new entry naming the old one in `replaces`.

```
## What a word means here

- id: D8
  word: a day
  means: the twenty-four hours of the user's own timezone, never UTC
  why: every number the product shows is read against the day the person lived.
  replaces: D3
```

`why` is optional here and required for a decision, because a definition is usually its own reason.
What is not optional is that the word appears **once**: a term that means two things in one product
is the single most expensive kind of drift, and `starting.md` names it as one of the few things an
instruction file has to carry. Nothing checks it, so it is read for by whoever adds the entry.
