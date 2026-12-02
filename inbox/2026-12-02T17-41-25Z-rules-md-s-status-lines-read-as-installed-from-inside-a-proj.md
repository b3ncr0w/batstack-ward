# RULES.md's Status lines read as installed from inside a project that has none of them

| | |
| --- | --- |
| where | `/Users/bencrow/Developer/BatStack/Heks/heks` |
| branch | `beta` |
| written | 2026-12-02T17-41-25Z |

## What the base says

`RULES.md:21-23` under R1: *"Status: exists in this repository as two gates -
`.githooks/pre-merge-commit` at the merge, and `.githooks/pre-commit`, which refuses a plain commit
onto the mainline and re-runs the gate when a refused merge is being completed by hand."* R2, R3,
R4, R6 and R7 carry the same form - *"exists in this repository"*, *"both exist in this
repository"*.

Part one is headed *"a mechanism refuses the breach"*, and part two's lead says its rules *"are kept
by whoever is typing, which is the weakest keeper there is"*. So the split between the two parts is
read as the split between what holds and what does not.

## What happened instead

Read from inside another BatStack product, every one of those Status lines is false, and the two
that name files are false in the way that is hardest to catch: **the filenames exist and hold
something else.**

- `heks/.githooks/pre-merge-commit` exists. It runs `scripts/main-only-gate.sh`, which refuses a
  merge into `beta` whose changed paths are all main-only. It records no acceptance and knows
  nothing about one.
- `heks/.githooks/pre-commit` exists. It runs that repository's own `npm run check`. It does not
  refuse a plain commit onto the mainline (`commit-msg` does, by requiring a merge).
- `heks/.githooks/commit-msg` holds a subject form of that repository's own, not R3's.
- `git config --get ward.mainline` is empty there, `checks/run.mjs` does not exist, and none of
  `claims-are-sourced.mjs`, `no-conversation-in-text.mjs` or `every-rule-has-a-keeper.mjs` is in the
  tree. `scripts/checks/` holds fourteen checks of that project's own, none of them these.

So part one is, in that repository, exactly as kept as part two: by whoever is typing. A reader who
counted kept rules there would count seven that nothing holds - which is the failure R7 exists to
prevent, one level up.

It showed as a breach of R1 in the same session. Two commits went onto a line, the first with the
owner's yes for that change and the second without one; both merged and pushed. Nothing refused the
second, and nothing was being bypassed - there was no gate to bypass. R1's Status line had been
read as meaning there was.

## What would fix it

The smallest wording change: **a Status line says which repository it is about, and says it is about
Ward's own.** For example *"Status: exists in Ward's own repository as two gates …; in a project
that has not had `bin/ward-init` run, nothing holds this."*

`keeping.md` already requires every project to carry its own list of what it enforces, so the fix
has a second half that is a keeper rather than a wording: `bin/ward-init` writes that project's list
into the project, and `the-keeper-count-is-current.mjs` has a sibling that reads it. Until a project
carries one, the honest default the base can state is that part one holds in Ward and nowhere else.

Worth noting for whoever picks this up: the filename collision is not a coincidence to design
around. `.githooks/pre-merge-commit` is the only place git lets a gate sit, so any project that
gates its merges has a file of that name, and a Status line naming the path will keep looking true.
