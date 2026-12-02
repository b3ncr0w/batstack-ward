# Decisions

What is settled about Ward itself, in the format `skill/deciding.md` prescribes. `docs/principles.md`
is how this repository is kept; this file is what the product is and is not.

Entries are appended. An id is a name and nothing reuses it, nothing is renumbered, and a reversal
is a new entry naming the old one in `replaces` rather than an edit to it.

```
- id: D1
  what: The base is delivered as a skill plus one line in the agent's own instruction file.
  why: Only a description match loads a topic file at the moment it applies, and only the
    always-loaded line can carry what has to hold before anything can match. A single instruction
    file would be in context at all times and read at none of them.
  area: [delivery, skill]
  reverse-when: an agent runtime loads a whole directory on demand with no description matching, at
    which point the router table is the mechanism rather than a workaround.

- id: D2
  what: No per-task record of what was intended is kept.
  why: It costs a write on every task and is read almost never; the four artifacts that already
    exist - the rule line, the decision entry, the commit message, the test name - carry the why
    that survives. A record nobody reads is a record that is wrong.
  area: [process, record]
  reverse-when: a second person joins and asks the same question about a finished change twice.

- id: D3
  what: This base covers BatStack's own products only.
  why: A client repository has conventions of its own and an owner who did not choose these. The
    gates would impose one organisation's practice on another's code, and the commit convention
    alone would collide with the trailers those repositories already enforce.
  area: [scope, gates]
  reverse-when: a client asks for this practice in their own repository, which makes it theirs and
    not an imposition.

- id: D4
  what: The material for a person is bilingual, English and Polish, and no agent loads it.
  why: What a person needs in order to judge the practice is longer and differently shaped than
    what an agent needs in order to follow it. Putting both in one place makes the agent's copy
    long, and a long instruction file is followed over the code.
  area: [library]

- id: D5
  what: The skill is installed under the name `product`.
  why: What makes a skill load is its description matching a situation, and the situation is about
    building a product. The name of the repository it lives in is not what the situation is about.
  area: [delivery, skill]
  reverse-when: a second skill about products exists on the same machine and the names collide.
```

## What a word means here

Each of these is a word this base uses in a narrower sense than it carries elsewhere, and each one
has been read the wrong way at least once. A word appears here once.

```
- id: D6
  word: a keeper
  means: the thing that refuses a breach of a rule - the code, a gate, a check, a test, the owner,
    or nothing. Never a person responsible for remembering, and never the rule's wording.

- id: D7
  word: a claim
  means: the sentence saying what is true after a change. It is written once and carried unchanged
    into the branch name, the commit subject and the test's file name. Not a title, not a summary,
    and not the name of the unit the change touches.

- id: D8
  word: a gate, a check, a test
  means: three kinds of keeper that are not interchangeable. A gate refuses an act as it happens
    and is a git hook. A check names every problem it finds in one run and refuses nothing by
    itself. A test fails a suite. A rule held by a gate and a rule held by a check are refused at
    different moments, which is why the kind is named rather than the mechanism.

- id: D9
  word: the line
  means: the branch a product is judged on, recorded as ward.mainline, which the gates guard and
    which is reached only by a merge. Not whichever branch is checked out, and not necessarily
    named main.

- id: D10
  word: the owner
  means: the one party whose judgement cannot be delegated, checked or inferred - scope, the shape
    of a change, what a word means, the verdict on anything a person reads or sees, what counts as
    done, and whether it goes out. A role in the practice, not a job title and not a reviewer.
```
