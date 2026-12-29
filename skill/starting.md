# Starting a product

Read this when: a new product or service is being created, before the first feature.

A project that starts without its gates will not get them later, and retrofitting them means every
earlier commit was green only on one machine. The evidence is local and plain: across nine
repositories under one account, the gates, the commit convention, the test scripts and the
instruction file were decided separately in each, and the variation follows neither size nor age -
the largest, at over four thousand commits, carries one workflow, and a small test repository
carries four [E17].

## Day one, before the first feature

| What | Why it is day one |
| --- | --- |
| **CI with three separate jobs** - rules, suites, builds | they must run where nobody had to install them, and three jobs mean a red suite, a broken rule and a build that stopped compiling are three answers rather than one |
| **a build job** | otherwise a change that passes every rule and every suite and then fails to bundle is found at the release, by the person releasing it |
| **`commit-msg` hook** - the subject convention | the convention is worthless retroactively; a log with a convention is searchable, one without it is prose |
| **`pre-merge-commit` hook** - the acceptance gate | the merge is where acceptance is recorded, so the gate is what makes `R1` real |
| **`pre-commit` hook** - the mainline is reached by a merge | a plain commit on the mainline runs no gate, and a refused merge is otherwise completed by hand with `git commit` |
| **`docs/decisions.md`**, empty | the format is cheap and the location is not: the first decision is taken under pressure, and a file that does not exist yet is a file nothing goes into |
| **`docs/principles.md`** with the `Keeper:` convention and an empty *What nothing keeps* | the file has to exist before there is a rule to put in it, or the first rules go in a comment |
| **the keepers that are about any repository** - the subject convention and the merge rule read out of the log, one thread at a time per area, the suite never weakened, a refactor that left the suite alone, prose no denser in machine constructions than the corpus, no comment that tells what the code did before | a product that carries the rules and none of what keeps them is the state this base exists against, and these six needed to know nothing about the product |
| **the tests that put every check through its own breach** | a check is written from the same reading as the thing it guards, so a green run says only that nothing its writer thought of has happened |
| **one check of the product's own** - any one, however small | the first check is the expensive one; the twentieth is a copy |

Everything in that table is installed by one command, run against the new checkout:

```
bin/ward-init <path to the checkout>
```

It copies the three hooks, links them into `.git/hooks` unless `core.hooksPath` already points at
`.githooks/` - where it does, the copies are already the files git runs and a link would be a
second one nothing reads - writes the check runner, the keepers that read a log and a suite, one
check of the product's own and the tests that make each of them fail, so the gate has something to
refuse with, seeds `docs/principles.md` with the rules it just
installed and an empty *What nothing keeps*, seeds an empty `docs/decisions.md`, writes the three CI
jobs, and sets `merge.ff false`. In a repository with no commits it makes the first one itself,
because the seeded check reads what git tracks and would otherwise pass on an empty input - a check
that is green before it has anything to read is worse than no check, since it is read as an answer.

It resolves four things, assuming none of them, and records all four in the clone's config: the
branch the gates guard (`ward.mainline`), the command the suite runs (`ward.suite`), the command the
checks run (`ward.checks`) and the branch the push gate reads its verdict from (`ward.verify`,
`preview` unless the repository says otherwise). It records a fifth that it does not resolve:
`ward.base`, the version of this base the copies came from. The suite and the check command are
taken from the project's own test and check scripts where it has them, in which case no example test
is seeded and no second runner is written - a red, unwired runner beside a working one is the shape
that gets lifted. The keepers still arrive; what the run cannot do there is put them in the
project's own list, so it says so and looks for their names on every later run. A gate that assumes
any of the four and assumes wrong exits 0 on everything.

One thing it records in the tree, where the config holds the rest: `checks/audit-from`, the commit
the keepers arrived after. The keepers that read the log exist to answer in a clone where nothing
was installed, so the one number they need cannot live in a clone's config. Everything committed
before that point is out of their reach deliberately - a history written under no convention would
otherwise be refused line by line on the first run, and a gate that is red on day one gets lifted.

A clone of the product arrives with none of that. The gates are committed files and what runs them
is not, so the second clone of a fully gated product refuses nothing and says nothing. A product
whose package manifest asks for this base closes that by itself:

```json
{
  "devDependencies": { "batstack-ward": "github:b3ncr0w/batstack-ward" },
  "scripts": { "prepare": "ward-init --arm ." }
}
```

`prepare` runs after every install, so a fresh clone is armed before its first commit. `--arm`
prints what is outstanding and exits 0 whatever it finds: the status is the finish condition for
whoever installs the base, and failing a product's dependency install with it would make this base
something a product removes. What refuses an unfinished install is the rules job in CI, which runs
where nobody had to install it. The installed copy is packed, with no clone behind it, and so has no
history - `ward.base` records the package version, and `--update` refuses there and names a clone.

The gates are copies, so a product keeps the version it was given and a later fix to a gate reaches
it only when somebody moves it. `~/.claude/skills/product/update` is that move, run from inside the
product, and `update --stale` is the same question asked without moving anything. Both are
`bin/ward-init` with the base and the repository found for them. Each gate is judged by its bytes:
if this base has ever shipped exactly that content at that path, the file is this base's copy
untouched and may be replaced, and otherwise the product wrote it, so it is reported and left. The
seeded checks, the seeded test and the workflow are the product's from the day it took them, and
`docs/` holds its own rules - an update that rewrote those would be deleting work.

`ward.base` is a record of what the last run left behind, never the thing the next one reasons
from. The first version of this had it the other way round and the value was wrong one act later:
re-running the installer on a product seeded months earlier stamped that day's sha over gates it
had kept, after which the update called the stale gate the product's own work and never moved it
again. A recorded version is written once and decays; the bytes are evidence. So the value is
written only where it is true of every gate, and unset where it is not.

The push gate is the one gate with a condition outside the repository: its verdict is a CI run on
`ward.verify`, so in a product whose workflow never triggers on that branch no such run can exist,
and a gate that cannot pass refuses every mainline push forever. Both the install and the update
read the workflows before writing it, hold it back where that trigger is absent, name `R26` as
unkept there, and print the file and the line that would fix it. Adding the trigger is the
product's act, in the product's own workflow, through the product's own gates; the run is then
made again, and the gate arrives.

That is the shape of the whole installation, and the run ends by saying where it stands in two
kinds. An act is something somebody does in the product, after which the next run no longer names
it; the acts are numbered at the close, and the run exits 1 while any is outstanding. A fact is
what this product is - the machine's `core.hooksPath`, a second protected line - and no run will
stop naming it, so it never holds the status open. A status counting both could not reach zero in
a correctly installed product, which is the gate that cannot pass again.

So the finish is a number and not a judgement: run it, do the acts, run it again, until it exits
0. Nothing in that loop asks whoever is driving it to decide when the list was dealt with. Where a
warning names what cannot be fixed from the base at all, it is a report:
`~/.claude/skills/product/report` writes it into this base's inbox.

`ward.mainline` holds one branch. A repository with a second protected line - a beta, a staging
branch - has that line guarded by nothing, and the run names the branches it found. Picking one and
going quiet is what it will not do.

It never touches a file it did not write, so a repository that already carries some of this keeps
what it has - and it says out loud what that leaves unkept, because those are the cases that read as
installed and are not: a hook of the repository's own that git runs ahead of this one, a workflow
that does not run the checks, a `core.hooksPath` that may not delegate to `.git/hooks`, and a
project that is not node, where everything seeded is. What it cannot guess, and so does not write,
is the suite covering this product's own data model.

The one case it reports first, and the only one where the installation is missing its point:
`.githooks/pre-merge-commit` already existed. That path is the only place git lets a gate sit at a
merge, so a project that gates its merges at all has a file of exactly that name doing something
else. Everything else goes in and the acceptance gate does not, so the run says so and prints the
two commands for the file that was kept. It does not say what the gate runs, because there is no
gate of ours to run it.

## What does not go in on day one

- **An instruction file describing the architecture or the file layout.** One evaluation found such
  files gave no significant gain in task success while raising cost, and said plainly that they do
  not provide effective overviews; a second found the opposite for efficiency, so the question is
  open [E6]. What is not open is that the layout is readable from the tree and a described layout
  drifts [E7], and that an agent follows the file over the code when the two disagree [E5].
- **A test for everything.** The first suite covers the thing that would be most expensive to get
  wrong silently, which is usually the data model and almost never the screens.
- **An abstraction for the second case.** No primitive without a named caller.

## What the instruction file holds

Short, and only what the code cannot show:

- the commands that verify - how to run the checks, the suites, the build
- the places the code misleads - a name that means two things, a module that is not what it sounds
  like
- decisions taken outside the repository
- **anything that has been corrected twice** and does not yet have a keeper

Not the architecture. Not the file layout. Not a description of the domain. A long instruction file
is a liability: when it drifts, the agent follows the file over the code.

## Naming

One naming language, carried from the ask to the test. A behavioural claim is written once and
travels unchanged:

```
the ask      a sheet leaves the bubble from the mark a band at the top while it shows
the branch   fix/bubble-band
the commit   fix/<area>: a sheet leaves the bubble from the mark a band at the top while it shows
the test     the same sentence again, as the file name
```

Three of those four are one real chain from one repository. The fourth is the convention applied:
a test file is named as the claim it asserts - `a-day-is-read-against-the-plan-that-stood.test.mjs`
- and never after the unit it touches. A test named after the unit says what it covers; a test named
after the claim says what breaks.

This is the single reason a history stays readable months later, and it costs nothing at the time.
