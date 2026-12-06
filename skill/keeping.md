# Keepers

Read this when: a rule was found, a correction was given twice, or an unkept rule has to be
recorded.

A keeper is the thing that refuses a breach. Every rule has exactly one, named on the same line as
the rule, and "nothing" is an allowed answer that must be written down.

## The six kinds, strongest first

| Keeper | What it is | Why it ranks here |
| --- | --- | --- |
| **the code** | one definition both sides read | nothing has to run, and there is no second copy to drift |
| **a gate** | a hook or deploy script that refuses the act | the act cannot happen, so no attention is spent |
| **a check** | a script at every commit, exceptions in a file beside it | runs unattended, and the exception list is reviewable |
| **a test** | the behaviour asserted where it is decided | catches a change of meaning, not only of shape |
| **the owner** | judgement | does not scale - spend it only where the others cannot reach |
| **nothing** | habit | allowed, but it goes in the list below |

**Prefer the code to a check.** A check compares two copies and reports when they disagree.
One definition that both sides read has no second copy, so there is nothing to compare. Where a
rule can be turned into a shared definition, that is the better fix. It keeps the rule only where
every side that acts on the condition reads it: a number compared on one side and ignored on the
other is one definition and two behaviours, and the side that reads it can be fully tested [E19].

## Writing a rule down

One line for the rule, one line for the keeper:

```
**A lighter week is hatched, wherever it is said.** A deload is drawn with the hatch and never
with a colour of its own.
Keeper: the code - `--hatch-deload` and `--hatch-quiet` are the only two tokens that say it.
```

The reason goes on the same line as the rule. There is no separate record of why a rule exists -
if the reason will not fit beside the rule, the rule is not understood well enough to write.

## The project's own file is the only list

`RULES.md` travels to every product and describes the practice. Its *Status* lines are about Ward's
own repository, where those rules are written and kept. **What a given product enforces is only
what that product's `docs/principles.md` says**, and nothing until it says so.

This has been got wrong once, in the way that is hardest to catch. A rule named a gate by its path;
the product being read had a file at that exact path doing something else entirely - which is not a
coincidence to design around, because `.githooks/pre-merge-commit` is the only place git lets a gate
sit at a merge. The rule read as installed, a commit went onto a line without the owner's yes, and
nothing was being bypassed: there was no gate to bypass.

So a product's file carries a short section naming which of the base's rules have a keeper there, by
id. Where nothing in the product holds a rule, it is not listed - the absence is the answer, and an
unlisted rule is kept by whoever is typing.

## Adding a check

A check earns its place by refusing something that was actually breached. Something that could be
breached is a different file. Three requirements:

1. **It runs at every commit**, from a place nobody had to install - the CI, not only a local hook.
2. **Its exceptions live in a file beside it**, one entry per line, and each names a thing and never
   a shape. An exception that is only remembered is a hole; one written as a pattern is a hole
   nobody can count, and the breach walks through it looking like a value the check was told to
   allow.
3. **It names every problem it found.** Stopping at the first one makes a run a sample. Chain the
   pieces and OR the exit codes, so one run is one complete answer.
4. **It can be pointed at a tree**, so the breach it refuses can be built and put through it. In
   Ward every check reads `WARD_ROOT` when it is set, carries the smallest tree that makes it
   refuse, and `tests/every-check-refuses-its-own-breach.test.mjs` runs each one against it. A
   check with nowhere else to look can never be shown a breach - `R27`.

**A gate lives in a clone; a check can read its effect.** A gate is committed files plus config, and
no clone carries the config - so a commit can land with nothing having run, and the repository
afterwards looks the same as one where the gate refused everything it should have. What the gate
refuses is usually still visible in the log, and a check that reads the log runs from a place nobody
had to install. In Ward that is `checks/the-log-obeys-the-gates.mjs`: it hands every subject back to
the `commit-msg` hook itself, where it would otherwise restate the convention, and walks the
mainline's first parents for a commit that arrived there without a merge. A product that depends on
this base runs the same file over its own log, and never a copy of it:

```
WARD_ROOT=. node node_modules/batstack-ward/checks/run.mjs the-log-obeys-the-gates
```

It reads that product's tree, that product's log and that product's own gate, so the convention it
enforces is the one that product installed. Nothing adds the line: a product's CI is its own, and
`docs/principles.md` there says what it enforces.

**An exception list rots, and rot reads as a decision.** Every entry was written because a check
refused something it should not have, and what it was written for goes away: a file deleted, a line
rewritten, a pattern narrowed. The entry then exempts nothing, and the next real breach of that
shape passes with a reason sitting beside it. So each entry is dropped in turn and the check has to
go red - `tests/every-exception-is-still-load-bearing.test.mjs`. Five of this base's seventeen
entries exempted nothing the first time that ran, two because the text they named was gone and
three because the check no longer objected to it.

## A keeper that cannot fail

A keeper is written from the same reading as the thing it guards, so a green run says only that
nothing its writer thought of has happened. That is a presence standing where the list below wants
an absence, and it is worse than `nothing`, because a reader counting kept rules counts it. Three
shapes of it were found in one product, each under a keeper that ran [E19]:

| The shape | What it looked like |
| --- | --- |
| **the exception admits the breach** | a check refused looks written in the product's own sheets and allowed `inherit` and `none` as resets; the reset that left every link in the application reading as plain text was written in exactly those two values |
| **the harness cannot measure it** | the interface suite's document does no layout, so a rule about how large a control is cannot fail there - every box it measures is zero |
| **one side reads the condition** | a number both sides act on was compared by the server, asserted by the server's own test, and never read by the application |

So a keeper ships with the case it refuses, and that case is a breach. A passing input proves
nothing about it. Where the breach cannot be constructed at all - the second shape above - that
keeper is not the rule's keeper, and the rule goes in the list below with the reason nothing holds
it there.

This is `R27`, and what keeps it is named there.

## What nothing keeps

Every project carries a section with this name, and it is the most useful section in the document.
Two tables:

- **Where it could bite** - an unkept rule whose breach would cause a defect, with the exact place
  it currently rests on habit.
- **Loose ends** - an unkept rule whose breach would be untidy and no worse.

Write the place: "there is no `test:*` script for the admin site or the landing page", where a worry
would read "test coverage is uneven". A list written as worries is a list nobody acts on.

## Retiring a keeper

A review date is carried by every rule, by every hook and by every check. On review the question is
not "is this still true" but **"is this still needed"** - a mechanism built for a weakness that no
longer exists is a cost with no return. Deleting one is a normal event and needs no justification
beyond that.
