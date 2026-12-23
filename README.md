# Ward

**A BatStack product.** How products are built here - one knowledge base, read by a person and by
an agent from the same files.

A ward is both the act of guarding and the thing placed under guard. That is what this is: every
rule in it names the thing that refuses a breach - its *keeper* - and a rule with no keeper is
listed as such, where believing it would be the failure.
12 of the 29 rules currently are, and a check refuses that figure once it stops matching the file.

## Layout

| Path | What it is |
| --- | --- |
| `skill/` | the knowledge base - `SKILL.md` is the router, `RULES.md` the standing rules, `evidence.md` the graded sources, one file per topic |
| `library/` | reference material for a person, in English and Polish, not loaded by any agent |
| `checks/` | the checks, with each one's exceptions in a file beside it |
| `tests/` | the suite, named after the claims it asserts |
| `.githooks/` | the gates: the commit convention, the acceptance gate at the merge, and the refusal of a plain commit onto `main` |
| `docs/principles.md` | how this repository itself is kept, and its own *What nothing keeps* |
| `docs/decisions.md` | what is settled about Ward as a product, in the format `skill/deciding.md` prescribes |
| `inbox/` | what agents and readers found wrong with the base, one file per report |
| `bin/ward-report` | one command that writes a report into `inbox/` from anywhere |
| `bin/ward-phrases` | names the Polish stock phrases in a file, a page or a repository, and refuses nothing; `bin/stock-phrases.txt` is the list |
| `bin/ward-init` | one command that puts the gates, the keepers that are about any repository, the tests that prove they can fail, `docs/principles.md` and an empty `docs/decisions.md` into another repository |
| `site/` | three generated pages - `index.html` from `skill/`, `library.html` and `biblioteka.html` from `library/` - built by `site/build.mjs` from the manifest in `site/pages.mjs` |
| `install.sh` | links the skill and the gates into this machine |
| `package.json` | what a product depends on to get the gates written into every clone of itself |

## The three layers

A document cannot refuse anything. These are three different jobs, and only the third enforces.

| Layer | What it does | Where it lives |
| --- | --- | --- |
| the skill | loads a topic file when the situation matches its description | `~/.claude/skills/product` -> `skill/` |
| the always-loaded line | holds what must apply before anything can match | one pointer in the agent's own instruction file |
| the keeper | refuses the act | `.githooks/`, `checks/`, `tests/`, and CI |

A rule that keeps being broken does not need better wording in the first layer. It needs a keeper
in the third.

## How it is read

**By a person** - `site/index.html`, or the markdown directly. `library/` is the longer-form
material, and nothing in it is loaded by an agent.

**By an agent** - `~/.claude/skills/product` is a symlink to `skill/`, so a session in any project
loads `SKILL.md`'s description and pulls in only the topic file the situation calls for. There is
one copy of every rule and nothing to keep in step.

The skill is installed as `product`, under the name of what a session is about: what makes a skill
load is its description matching the situation. Ward is where it lives; `product` is what it is
about.

## When the base is wrong

The base is read by agents in projects it knows nothing about, so it will be wrong somewhere. One
command, from wherever the problem was found:

```
~/.claude/skills/product/report "a title naming the problem"
```

It writes a file into `inbox/` and prints the path. The body can come on stdin or as a second
argument; given neither, it leaves the skeleton to fill in. It never fails the work that found the
problem.

**And where the base and the code disagree, the code wins.** That sentence is first in `SKILL.md`
and stated outright, because the measured default is the opposite: with no stated precedence an
agent follows a stale instruction file over the live code in about nine runs out of ten, and
noticing the conflict does not change it (`skill/evidence.md`, E5).

## Commands

```
./install.sh
```

```
bin/ward-init <path to a git checkout>
```

```
node checks/run.mjs
```

```
node --test "tests/*.test.mjs"
```

```
node site/build.mjs
```

## Into a product

Two routes, and they install different things.

| Route | What it puts in | What it cannot do |
| --- | --- | --- |
| `bin/ward-init <path>`, from a clone | the gates, the starters, `docs/`, the workflow - and it can say whether a gate already there is this base's copy or the product's own work | nothing runs it, so the next clone of that product arrives unarmed |
| a dependency plus `prepare` | the same gates, written again on every install, so a fresh clone arms itself | say whose file a gate is: the installed copy has the files and none of the history |

The second route is the only thing that arms a clone with nobody typing anything. In the product:

```json
{
  "devDependencies": { "batstack-ward": "github:b3ncr0w/batstack-ward" },
  "scripts": { "prepare": "ward-init --arm ." }
}
```

`prepare` runs after every install, so the gates are there before the first commit of a fresh
clone. `--arm` prints what is still outstanding and exits 0 whatever it finds: the exit status is
this installer's finish condition, and failing a product's dependency install with it would make
the base something a product removes. What refuses an unfinished install is the rules job in CI.

npm clones this repository, packs it and installs the tarball, so what lands under `node_modules` is
the files and no repository. `ward.base` then records the package version, there being no commit to
record - the exact version is the one in the product's own lockfile - and `--update` refuses,
because whose copy a gate is cannot be read from a tree with no history. Bringing a gate forward is
done from a clone, which is the first route. `bin/ward-report` refuses to write into `node_modules`
for the same reason: the next install would take the report away without saying so.

## On another machine

```
git clone git@github.com:b3ncr0w/batstack-ward.git
```

```
cd batstack-ward && ./install.sh
```

A full clone, with no `--depth 1`: `bin/ward-init` tells a gate that is this base's copy from one
that is the product's own work by looking for its bytes among every version this repository has ever
had at that path, and a truncated history answers no for everything. `install.sh` names a shallow
clone and `--update` refuses to run from one. The repository is private, so the clone needs an SSH
key or `gh auth`.

The third layer is not installed by anything: one line in the agent's own instruction file pointing
at `~/.claude/skills/product/SKILL.md`. That file belongs to whoever owns the machine, so the run
prints the line and holds its exit status open until it is there. Nothing else is machine-specific -
each product gets the gates from `bin/ward-init <path>`, and brings them forward later with
`~/.claude/skills/product/update` from inside the product.

`install.sh` links the skill, links the gates into this clone and sets `merge.ff false` so the
acceptance gate is reachable at all. It ends by naming what is left to do and exits non-zero while
anything is: the pointer line, the edit hook in the agent's settings, a clone with no history, a
hook path holding a file it did not write.
`--copy` writes the skill's documents where it would otherwise link them, and writes `report`,
`update` and `phrases` as pointers at this checkout, because each finds the repository from its own
path and a copy has nothing beside it. It covers this clone
only: `bin/ward-init` is the same job for
a product repository, and it copies, so that repository does not stop working when this one moves.
Neither touches a file it did not write. CI runs the three node commands as three separate jobs,
because a broken rule, a failing suite and a page that no longer builds are three different answers.

## What nothing keeps

In `docs/principles.md`, with the two tables `skill/keeping.md` prescribes. It sits there because
that file is where this repository's own rules live, and a list of unkept rules belongs beside the
rules it is about.

## Where a rule comes from

Every rule exists because the same correction was given more than once, so each one is a cost
already paid. `skill/keeping.md` is the convention for writing one down. `skill/evidence.md` holds
every claim about the world outside this machine, with its locator and a grade saying what that
source is allowed to support - and `checks/claims-are-sourced.mjs` refuses a figure that has no
entry there.
