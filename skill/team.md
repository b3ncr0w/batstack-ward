# When a second person joins

Read this when: someone else is about to work on the product, or a decision has to be made that a
team would inherit.

## The single argument for every keeper in this practice

**A keeper transfers to another person. A rule in someone's memory does not.**

Sixty-odd rules on one machine are, to a new person, sixty-odd things the codebase does that nothing
explains. Four checks in the repository are four things they cannot get wrong. Everything in
`keeping.md` is written for a team that does not exist yet, and that is the cheapest moment to write
it.

## What is settled elsewhere, and what only looks settled

Five large projects have published positions on agent-written code, and they agree on exactly one
thing [E14]:

- **The human is the author and the certifier.** The submitter reviews, takes responsibility and
  signs. One of them states that an agent must not add the sign-off trailer at all.

Everything else is contested, and the disagreement is the useful part:

- **Disclosure is not settled.** One project encourages it without requiring it, one recommends a
  provenance trailer in more than one spelling, one requires a label on the change, and two ban
  generated code outright. There is no convention to adopt, only positions to choose between.
- **An agent is not a party to a contributor agreement**, which is the reason it cannot hold the
  author line - not a view about credit.
- **Agent review is advisory where it is addressed at all.** One project allows a tool to assist a
  review and forbids automating it wholly; one allows generated code only with a reviewer agreed in
  advance, and stops accepting it if such changes pass half of merges in six weeks.

And the team rule that follows from this practice's own axiom: **nobody merges their own agent's
work.** The reviewer is a person who neither asked for the change nor pushed it. It is the same rule
as "the generator is not the judge", one level up.

## What breaks first, and the mitigation

**Review capacity.** It breaks before anything else, and the failure is visible from outside: the
share of changes merged with no review rising. In a large sample of agent-authored pull requests,
the single largest reason one was rejected was that **no human ever came back to it** - not that it
was wrong. So:

- cap work in flight **per reviewer**, not per author
- keep a change small enough to be judged in one sitting
- a failing check costs a change its chance of being merged, so a red check is fixed before review
  is asked for, never alongside it

**Comprehension of code nobody wrote.** Code enters the codebase without anyone building a model of
it, and agent-heavy review stops working as a knowledge channel. There is no validated fix for this
in the literature. The only thing with evidence behind it is that the *why* has to sit outside the
chat - which is what `principles.md` and the decisions file are for.

**Onboarding takes longer than greenfield.** Every first-hand account says so. The onboarding
document is `docs/principles.md` with its keepers, plus the decisions file, plus *What nothing
keeps* - which is the single most useful page for a new person, because it says where the project
rests on habit.

**Knowledge in sessions does not transfer.** A handover carries four things: current state, settled
decisions, failed attempts, blockers. None of them needs a per-task record; all of them need
somewhere in the repository to sit, written once, at the handover.

## Two things to decide before the first hire, not after

1. **Whether the model trailer is for every repository or only some.** It is currently only some,
   and a team reads an inconsistency as a rule nobody holds.
2. **Whether the licensing position has been checked where it applies.** The published copyright and
   litigation findings are United States ones. Nothing here has been checked against Polish or EU
   law, and before a product is sold or licensed that is a lawyer's question, not an agent's.
