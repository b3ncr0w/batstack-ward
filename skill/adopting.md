# Taking this on in a product that already exists

Read this when: a product with a history takes this practice on. For a product that does not exist
yet, `starting.md` is the file, and it is the easier case by a distance.

Everything here applies forward and nothing applies backward. The log before today stays prose, the
commits before today were green on one machine, and no amount of work changes either. What is worth
having is the next commit, so the question is never what to do about the history - it is what
refuses the next breach.

## The order, and why it is this order

1. **`bin/ward-init <path>`.** It writes only what is missing, so it is safe on a live repository,
   and it ends by naming what the installation could not hold, in two kinds. An **act** is something
   somebody does in the product, after which the next run no longer names it; those are numbered at
   the close and the run exits 1 while any is outstanding. A **fact** is what this product is - the
   machine's `core.hooksPath`, a second protected line - and no run stops naming it, so it never
   holds the status open. The acts are the work list; everything below is them, in order of what
   bites first. Run it again when they are done: a status of 0 is the finish, and the run is what
   says so.
2. **Read what it says about the mainline.** It resolves the branch the gates guard and records it
   as `ward.mainline`. A gate pointed at a branch that does not exist refuses nothing and says
   nothing, which is the one failure that looks exactly like a repository with no rules in it.
3. **Make the suite command the project's own.** The seeded gate runs node's own test runner over
   `tests/*.test.mjs` and refuses when that matches no file - deliberately, because a pattern that
   matches nothing exits 0 and reports a sound merge. In a project with another runner, the gate's
   two commands are replaced and the file names kept: a test is still named as the claim it asserts.
   `ward-init` does this by itself where the project declares a test script, recording the command
   as `ward.suite` and declining to seed an example test at all. The check runner is the same shape
   one layer earlier: a `check` script of the project's own is recorded as `ward.checks`, and then
   no second runner is seeded - a red runner nothing calls, beside a green one that is wired up,
   reads as a broken repository. The keepers themselves still arrive, because the rules travel with
   or without them; what the run cannot do there is put them in the project's own list, so it names
   that as an act and looks for the names on every later run.

   All three of `ward.checks`, `ward.suite` and `ward.mainline` live in the clone's own config,
   which is not committed, so a fresh clone has neither. Running `ward-init` again there is the
   answer, and it is safe: it writes only what is missing. The workflow carries the command as
   well, because CI has no clone config to read.

   What is already there it keeps, and that includes a gate from an older version of this base. So
   the run names the gates that are not this base's current ones and points at
   `~/.claude/skills/product/update`, which is the only thing that moves them.
   `update --stale` asks the same question of a product and moves nothing, which is what a machine
   can run unprompted - the answer has to be available before anybody has decided to act on it.
4. **The keepers that came with it read the log, the suite and the prose, and the first one written
   here does not.** Six arrive installed - the subject convention and the merge rule read out of
   the log, one thread at a time per area, the suite never weakened, a refactor that left the suite
   alone, prose no denser in machine constructions than the corpus, and no comment that tells what
   the code did before - and each was written about a repository in general, with this one nowhere
   in it. `checks/audit-from` holds the commit the
   log keepers arrived after, and everything before it is out of their reach on purpose: a history
   written under no convention would otherwise be refused line by line on the first run.

   In a product that already checks itself the run writes them and cannot add them to that product's
   own list, so it names the imports as an act and the status answers for it until they are there.
   It also reads them: a check that throws on import is a file and keeps nothing, and the run says
   which ones did. Two files arrive beside them. `checks/audit-from` is the mainline's tip at that
   moment, which is where the log audits start reading; absent, they are entitled to the whole
   history and the first run is the red one this file opens by warning about. The `.corpus` file is
   where a product nominates prose of its own to move the density bar to, and it arrives with
   nothing in it, which leaves the bar where it was measured.

   **Two of the six may not be adoptable here, which is an answer in itself.**
   `the-suite-is-never-weakened` and `a-refactor-leaves-the-suite-alone` read what a commit did to
   the tests, `prose-is-no-denser-than-the-corpus` counts constructions in the markdown git tracks,
   and `comments-tell-no-history` reads the comments written since `checks/audit-from`, so those
   four hold in any repository. The prose check reads English and Polish and the comment check reads
   English: a product writing in another language runs them green over text they cannot see, which
   is a gap and not a decline. The other two read the log through conventions that arrive with this
   base: `one-thread-at-a-time-per-area` places a merge by the area in its subject, and
   `the-log-obeys-the-gates` replays `.githooks/commit-msg` once per subject, which assumes that
   gate judges the message and does nothing else. A product that writes merges its own way, or whose
   gate also runs a suite, cannot run those two as they stand.

   The reason goes in `checks/declined`, one line per keeper as `<name> - <why not here>`, and the
   run then names it as a reading, which no longer holds the status open. The reason is the whole of
   it: a name with no reason after it is not a decline and is still asked for, because a rule kept
   by nothing is written down here. Quietly dropping it is what this refuses. Without that file the
   act stayed open on every run and the status read 1 forever - and a verdict that never changes is
   read as noise.

   The first check written *here* is the one that would have caught the last defect that reached
   the line. A repository with a history has the answer in it already, which a new product does
   not, and this is the single advantage of adopting late.
5. **The convention, from here on.** `.githooks/commit-msg` applies to the next commit. Nothing is
   back-filled and the history is not rewritten: a convention applied retroactively is a false
   record, and the searchable half of the log is the half that comes after today.
6. **`docs/decisions.md`, only for what still stands.** Entries are written for decisions that bind
   work going forward and are still believed. A decision reconstructed from memory is dated wrong
   and reasoned backwards, so where the reason is gone the entry says so and invents nothing.

   The glossary part is where an existing product gains the most, and it is the opposite case from a
   new one: the vocabulary is already in use, already in the code, and already means two things
   somewhere. Documents built by reading the tree say how the product is, which is a different
   question from what its words mean and what was settled on purpose.

## What not to do on the first day

- **Do not add twenty checks of this product's own.** The six that arrive are about a log, a suite
  and the writing in the tree, so the ones this product can run are green on the day they land, and
  the ones it cannot are declined with a reason. None is left red. One written against this tree is
  an assertion about something nobody wrote with it in mind, and twenty at once produce a red gate,
  and a red gate gets lifted. `R23` then applies to every merge, which is the state this practice
  exists to avoid.

## The case that is not a retrofit

A project whose tests, checks or hooks already exist and already work does not need these
replaced. What it needs is the one missing layer: almost always the acceptance gate, because a
project that grew without one has no single place where a rule can refuse anything. Install that,
leave the rest, and let the warnings say what is still only convention.

That layer is also the one `ward-init` cannot install there, and for a reason that has nothing to
do with the project: `.githooks/pre-merge-commit` is the only path git runs at a merge, so a
project with any merge rule of its own already occupies it. The run reports that as its first
warning and prints the two commands - the checks, then the suite - to add to that file before
whatever it already does. Adding them is the whole retrofit. Until they are in it, the repository
holds every reminder in this base and nothing that refuses a red merge, which is the state the
warnings exist to keep visible.
