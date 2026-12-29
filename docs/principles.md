# How this repository is kept

Ward's own rules, in the form `skill/keeping.md` prescribes: one line for the rule, one line for the
keeper, and *nothing* written down where that is the answer.

`skill/RULES.md` is a different document and the two are not duplicates. **It says how work is done,
and travels to every product. This file says how this one repository is, and stays here.** Every
product carries a file like this one; only Ward carries the other. **A file like this one is the
only list of what its repository enforces** - read anywhere else, `RULES.md` describes a practice
and not an installation.

Run them all with `node checks/run.mjs`. One run is one complete answer.

## The rules

**A topic file is wired into three places or it is wired into none.** The file in `skill/`, a row in
the router table, and an entry in the build order.
Keeper: a check - `checks/router-covers-every-file.mjs`, which reads all three.

**The page equals what `skill/` builds.** `site/index.html` is generated and committed, so it is a
second copy of every rule, and a stale copy is a rule set nobody is reading.
Keeper: a check - `checks/page-matches-skill.mjs` builds to a temporary file and compares. The
`builds` job in CI does the same from a clean checkout.

**Every rule carries its keeper, and either its status or what would hold it.** A rule kept by
nothing says so and names the mechanism that would hold it; anything else names whether its keeper
exists yet.
Keeper: a check - `checks/every-rule-has-a-keeper.mjs`.

**A Status line in `skill/RULES.md` says which repository its keeper is in.** Read from inside
another product, "exists in this repository" was taken as meaning the keeper existed there, and the
lines that named a hook by its path stayed plausible because that product had a file at the same
path doing something else.
Keeper: a check - `checks/status-lines-name-their-repository.mjs`, which requires each line to name
Ward or to say that the answer holds in any project.

**A figure about the world outside this machine carries a marker naming its entry in
`skill/evidence.md`.** Figures are what a reader cannot check while reading.
Keeper: a check - `checks/claims-are-sourced.mjs`, reading a paragraph at a time.

**The text carries no trace of the conversation that produced it.** No prompt echo, no durations, no
appeal to an unnamed source, no second person, no character outside printable ASCII, and the plain
hyphen only.
Keeper: a check - `checks/no-conversation-in-text.mjs`, with its exceptions in a file beside it.

**A comment in source documents the code under it, and tells nothing about how it was before.** The
check reads the lines written since `checks/audit-from`, or every line where that file is absent.
Keeper: a check - `checks/comments-tell-no-history.mjs`, by phrase. Whether a comment is worth its
place is a judgement, and it is made by whoever reads the change.

**Prose wraps at 100 columns.** A diff of a paragraph then shows the sentence that changed and
leaves the rest alone.
Keeper: a check - `checks/lines-are-wrapped.mjs`. Table rows and single unbreakable tokens are
exempt, because neither can be wrapped.

**A commit subject carries the convention** `<type>/<area>: <the claim, as a sentence>`.
Keeper: a gate - `.githooks/commit-msg`, linked into the clone by `install.sh`. Liftable for one
commit with `WARD_SKIP_SUBJECT=1`.

**Nothing enters the mainline that the checks or the suite refuse.**
Keeper: a gate - `.githooks/pre-merge-commit`. It is reachable only because `install.sh` sets
`merge.ff false`: git runs the hook only when a merge produces a commit. Liftable for one merge with
`WARD_SKIP_GATE=1`.

**Neither gate guesses the branch it guards or the suite it runs.** `ward.mainline` and `ward.suite`
are resolved once by `bin/ward-init` and recorded in the clone's config. A gate pointed at a branch
that does not exist refuses nothing; a gate running a seeded example in place of the project's suite
passes having tested nothing. Both failures are silent and look identical to having no rule.
Keeper: a gate - the hooks read the config, and the default suite command refuses when it matches no
file, where exiting 0 on an empty pattern is the silent case.

**`main` is reached by a merge.** A plain commit made while standing on it runs no gate at all, and
a merge the acceptance gate refused is not completed by hand - git offers `git commit` for exactly
that, and a plain commit is how the gate was skipped once already.
Keeper: a gate - `.githooks/pre-commit`, which refuses the commit and re-runs the acceptance gate
when a merge is in progress, and refuses when it cannot find that gate. Liftable with
`WARD_SKIP_GATE=1`, and the first commit of a repository is allowed because it has no branch to come
from. Asserted by `tests/a-plain-commit-onto-the-mainline-is-refused.test.mjs`, which runs git for
real: a gate that exits 0 by accident is indistinguishable from no rule at all.

**A commit may not claim an acceptance that did not happen.** Type `merge` names a commit with two
parents; on a single-parent commit it makes the log read as though the gate had run.
Keeper: a gate - `.githooks/commit-msg` refuses that type when no merge is in progress.

**What the owner settles about the product is in `docs/decisions.md`**, in the format
`skill/deciding.md` prescribes, with what a word means here as a part of its own. This file is how
the repository is kept; that one is how the product is.
Keeper: nothing. Nothing can see a decision that was never written down.

**The markdown converter is asserted.** A converter that silently mis-renders produces a page that
looks finished and says something else than the source.
Keeper: a test - `tests/`, each named after the claim it asserts.

**A report in `inbox/` is a queue entry.** It is deleted when it becomes a change, a rule, or a
declined decision with its reason written in, so nothing accumulates there as a record.
Keeper: nothing.

**This base is for BatStack's own products.** A client repository - an origin in `patchkit-net`,
`upsoft-pl` or `betahub-io` - follows its own conventions, and the gates are not installed there.
Keeper: a gate - `bin/ward-init` refuses such an origin. What an agent does with `skill/SKILL.md`
after reading it there is kept by nothing.

**A rule id is a name, and no index into the file.** The topic files refer to a rule by its id, so
the mapping from id to claim is written down and a change to it is refused until every reference has
been read. Reordering the file is what broke this once: each reference still resolved, because each
id still existed, and all five pointed at a different rule.
Keeper: a check - `checks/rule-ids-are-stable.mjs` against `skill/RULES.lock`.

**An installer does not report a keeper it did not install.** `bin/ward-init` ended every run by
naming the two commands the acceptance gate runs - including the run where that gate was the one
thing it could not install, because `.githooks/pre-merge-commit` is the only path git lets a merge
gate sit at and the project already had a file there. The run then read as a kept repository and was
not one. A kept file at that path now ends in a refusal to claim otherwise, with the two commands
printed for the file that was kept.
Keeper: a test - `tests/the-installer-does-not-report-a-gate-it-did-not-install.test.mjs`.

**The workflow this base runs and the one it seeds pin the same versions.** They are different
texts - different comments, different jobs in places - and the versions they name are not a
difference between them but one decision written twice. Nothing compared them, and both sat on
`actions/checkout@v4` and `actions/setup-node@v4`, which declare `runs.using: node20`: a runtime
the runner no longer has, so it forced them onto node24 and annotated every job of every run.
Raising the copy in `.github/` fixes the runs somebody looks at; the copy inside the installer is
what every product seeded from here would be handed, and it was only changed in the same pass
because it turned up in a grep. For an action both copies use, the ref now has to match, and so
does the node version. An action only one of them uses is left alone, since the installer is
allowed to seed a step this repository has no need of.
Keeper: a check - `checks/the-seeded-workflow-pins-what-this-one-does.mjs`, with the breach it
carries and four cases in `tests/the-two-copies-of-the-workflow-pins-agree.test.mjs` for the
answers that breach does not reach: a divergence that is not drift, a node version instead of a
ref, and a copy that is not there at all.
*Status:* it says nothing about a product already seeded. That workflow is the product's from the
day it took it, so no update moves it and `--stale` does not read it, which leaves every product
seeded before today holding the pins this entry is about.

**The acceptance gate runs this project's own checks and suite, or it refuses the merge.** The gate
reads `ward.checks` and `ward.suite`, recorded by `bin/ward-init` from the project's own scripts.
Where neither is recorded and the default is not in the tree, the merge is refused: a gate cannot
tell a suite of nothing from a suite that passes, and the same holds one layer earlier for a check
runner that is not there.
Keeper: a gate and a test - `.githooks/pre-merge-commit`, with four cases in
`tests/a-plain-commit-onto-the-mainline-is-refused.test.mjs`.

**Where git reads hooks decides whether linking is the right act.** With `core.hooksPath` on the
tree's own `.githooks/`, the gates written there are the ones git runs and a link into `.git/hooks`
is a copy git never reads. The installer resolves that path before it links anything, and where the
path is neither of the two it knows, it states which files are there and leaves the conclusion
unmade.
Keeper: a test - the `core.hooksPath` case of the installer's test file.

**Nothing routes around the loop.** `designing.md` carried a numbered *The order*, named no other
file, and sat above `building.md` in the router - so the ordinary route for a change with a shape
reached a procedure that looked complete and the loop was never opened. Phase 1, the one marked
never skipped, was then skipped without anybody seeing it, the agent included. The loop is offered
first now, and a file with a numbered order of its own says that order is a phase of it.
Keeper: a check - `checks/nothing-routes-around-the-loop.mjs`, with day one exempted in the file
beside it.

**A command written on one machine runs on both.** The installer rewrote the workflow with `sed -i
''`, which is right on a Mac and, on the Linux runner, reads the substitution as a filename. Every
check and the whole suite were green here, the acceptance gate passed, and CI refused the push -
because the gate runs on the machine the mistake is invisible on. A gate cannot see a difference its
own platform does not have, so the construct itself has to be refused.
Keeper: a check - `checks/no-platform-only-shell.mjs`, over every file with a shell shebang, each
flag in its list probed on this Mac, with nothing recalled.

**A rule is written twice: exactly, and plainly.** A headline is a title - short, precise and opaque
until the paragraph under it has been read. `A one-way door carries its reversal condition before it
is settled` is exact and tells a first reader nothing. Each rule now carries one plain restatement
directly under the headline, in different words, where a reader skimming the file meets it before
the keeper lines. It lives in `skill/RULES.md`, where a page of its own would hold the same rules in
other words, which is the drift the gap list below already names for the two languages of
`library/`.
Keeper: a check - `checks/every-rule-is-stated-plainly.mjs`, which refuses a rule with no
restatement, one whose restatement is the headline again, and one that is not closed by a blank line
and so reads the rule's own wording as part of itself.

**The mainline is not pushed with content CI has not judged.** The acceptance gate runs where the
merge happens, which is where the author is sitting, so a fault only the runner can see passes it -
and the workflow's triggers put CI after the landing. `sed -i ''` went in that way: gate green here,
CI red once the mainline already had it. The verdict is now obtained first, under another ref, and
matched by its sha, so a run on the verification branch answers for the identical commit on the
mainline. This is `R26`.
Keeper: a gate - `.githooks/pre-push`, which refuses until a completed run on that sha has
succeeded, and refuses equally when the verdict cannot be read, because a push waved through for
want of a verdict is the same push as one waved through while red. Ten cases in
`tests/the-mainline-is-not-pushed-unjudged.test.mjs` hold the hook itself, the PATH in them replaced
outright, since prepending to it leaves the absent-gh case present.

**A copy carries the version it came from.** The gates are copied into a product, with no link back,
so that a product does not stop working when this base moves - and the cost of that is that a
product keeps whatever it was given, with nothing in it able to tell that a newer gate exists. The
three fixes made today reached no existing product: only the rule text did, through the linked
skill, which is the worst half to deliver alone, because the text says a keeper exists where the
keeper is absent. `ward-init --update` brings them forward, and it reads where each file came from
out of the file: if this base has ever shipped exactly those bytes at that path, the copy is this
base's and untouched; otherwise the product wrote it and it is reported instead.

Moving them was also the only way to find out whether they needed moving, so the answer could not
be put in front of a decision - and nobody runs an act to learn whether the act was due.
`--stale` makes the same judgement per file and writes none of them, which is what lets something
that is not a person ask: a `SessionStart` hook on one machine asks it of whatever repository a
session opens in, and says nothing unless a gate is behind. A carried keeper nothing here runs keeps
the word its bytes earned and says so on the same line, because `current` alone reads as kept.
Keeper: a test - the `--stale` cases in `tests/the-gates-can-be-brought-forward.test.mjs`, one
of which asserts every tracked file's bytes before and after the run, because a mode that quietly
brought a gate forward would still print the right answer about a product that no longer existed by
the time anybody read it. The hook is machine configuration and this repository holds nothing that
can tell whether it is installed, which is the half of this that stays unkept.

It asked a recorded `ward.base` first, and that was wrong within the day. An agent told to update
this base in its own project hit it: re-running the installer on a product seeded earlier stamped
the current sha over gates the run had kept, and the update then called the stale gate `changed in
this product` and refused to move it ever again. The marker said current, the bytes said otherwise,
and a figure written by hand at a moment when it is not true is `R4`. The value is now a record of
what a run left behind - written only where it is true of every gate, unset where it is not - and
never an input. Reading it from the bytes puts the history in the load path, and a clone can be made
without one. In a shallow clone the question "has this base ever shipped these bytes here" is
answered no for every file, and no is the answer that means "the product wrote it, leave it alone" -
so the gates quietly stop moving and the run says nothing was due. The update refuses to run from
such a clone, where answering from one commit is what it would otherwise do, the install names the
one file whose verdict it needed, and `install.sh` names the clone itself.
Keeper: a test - the cases in `tests/the-gates-can-be-brought-forward.test.mjs`, including the field
case itself: a recorded version claiming the product is current does not stop the update, and a gate
the product wrote is kept however that version reads. Each asserts the file's content after the run
and not only what the run said about it, and the older version they compare against is built inside
a clone from this working tree, so no case rests on a commit that exists only today. The shallow
cases are in `tests/the-machine-layer-is-installed-or-named.test.mjs`.

**A gate that cannot pass is not installed.** The push gate refuses a mainline push until CI has
passed that sha, and refuses equally when no verdict can be read. Both are right on their own, and
together they make the mainline unpushable wherever nothing will ever run on the verification branch
- which was every product, the fresh ones included, because the workflow this base seeds triggered
on the mainline alone. A field report named it: installing a keeper took away the ability to push.
The seeded workflow now triggers on the verification branch as well, and where a product has a
workflow of its own that does not, the gate is held back and `R26` is reported as unkept there, with
nothing delivered as kept.

The fix first landed on the install path alone, and `--update` went on bringing the gate forward -
the same unpassable gate, through the other door. What made that possible is worth naming, because
it is not specific to this gate: the condition was computed once and read by both modes, and the
clause that let it pass - no workflow at all, because this run is about to write one - is true of an
install and false of an update, which writes none. A condition shared by two modes answers for the
mode it was written in.
Keeper: a test - the push-gate cases in
`tests/the-installer-does-not-report-a-gate-it-did-not-install.test.mjs` and in
`tests/the-gates-can-be-brought-forward.test.mjs`, which assert on both paths that nothing is
written and nothing is linked, that the warning names the workflow file and the triggers to add, and
that the workflow this base writes does trigger on that branch.

**A gate the repository does not hold is not installed.** The installer writes the hooks into the
working tree, and git runs them from there at once, so every act in that clone is refused correctly
and nothing else about the gate is true: a second clone has none of it, and a branch switch deletes
whatever no commit holds. Both read exactly like a product where the rule is kept. It happened in a
product of this account: the push gate sat in the tree untracked, `R26` read as kept, and a branch
switch removed it. A repository with no commits of its own gets its first one from the run, and the
gates go into it; everywhere else the run names each gate the repository does not hold yet, after
any commit it made itself.
Keeper: a test - the untracked-gate cases in
`tests/the-installer-does-not-report-a-gate-it-did-not-install.test.mjs` and in
`tests/the-gates-can-be-brought-forward.test.mjs`, which assert that a product with a history is
told, that a product the run committed for is not, and that the warning goes quiet once the gates
are committed.

**What a run leaves undone is counted, and the status carries it.** The installer named every
condition it could not meet and then exited 0, so whoever was driving the installation decided when
that list had been dealt with - the generator judging its own work, which the axiom of this base
refuses everywhere else. The close now separates an act, which somebody does and the next run stops
naming, from a fact, which is what the product is and no run stops naming; the acts are numbered and
the status is 1 while any is outstanding. A status counting facts as well could never reach zero in
a correctly installed product, which is the unpassable gate above in another costume, so the kind is
written at each call, with nothing inferred.

Making the number the verdict found two warnings that had been false all along, both reading this
run's own writes in place of the repository's: a second run called its own acceptance gate "this
project's own file", and its own seeded test "no file matches the gate's default pattern". Printed,
they were lines nobody acted on. Counted, they were a finish that could never arrive.
Keeper: a test
- the outstanding-and-finished cases in
`tests/the-installer-does-not-report-a-gate-it-did-not-install.test.mjs`, which assert a non-zero
status with an act outstanding, a zero status with none, a zero status where only a fact is named,
and that a second run over an installed product reports nothing outstanding.

**The layer that cannot be installed is named by the one that can.** This base has three layers and
`install.sh` writes two of them: the skill directory and the gates. The third is one line in the
agent's own instruction file, and that file belongs to whoever owns the machine, so nothing here
writes it. A skill loads by description match, and nothing matches a file nobody is pointed at - so
the two installed layers sit there, correct and unopened, which is a delivery that fails silently.
The run now reads that file, and where no line mentions the skill it prints the line to add and
holds the status open. The same close covers a hook path holding somebody else's file and a clone
with no history, each of which reads as an installed machine.
Keeper: a test - `tests/the-machine-layer-is-installed-or-named.test.mjs`, which runs `install.sh`
against a clone with HOME in a temporary directory and asserts the status at both ends, that the
line is printed and not written, and that `--copy` delivers two commands that still find the
repository.

## What nothing keeps

### Where it could bite

| Nothing checks that... | Where it rests today |
| --- | --- |
| a decision was written down when it was made | `docs/decisions.md` exists and nothing refuses work that stands on an unwritten decision; back-filling it later dates it wrong and reasons it backwards |
| a product's own list of what it holds is true | the `What of the base this repository holds` table that `bin/ward-init` seeds is written by hand in each product, and nothing there compares it with what is installed; a check reading the hooks and the checks directory would hold it, and belongs in the product rather than here |
| a word means one thing | the glossary part of `docs/decisions.md` is written by hand, and a term entered twice with two meanings reads as two decisions; a check over the `word:` lines would hold it, and is not worth writing until the list is long enough to hide one |
| the inbox is read | `bin/ward-report` makes reporting one command and nothing makes anyone open the directory; a queue nobody empties is the thing this base argues against |
| the gates are installed in this clone | `install.sh` links them and nothing notices a clone where it was never run - CI is the only thing that cannot be skipped |
| a product's copy of this base is current | `ward-init --stale` answers it per file and writes nothing, so the question can be asked of a product rather than acted on, and a `SessionStart` hook on one machine asks it at the moment somebody could do something about the answer. The hook is machine configuration and this repository holds neither it nor a copy of it, so nothing here can tell that it is installed, let alone on a second machine or in CI; a product can still sit on an old base indefinitely, with every gate reading as installed because it is |
| the breach a check does not refuse | each check carries one breach and the suite puts it through, so `R27` holds for the case somebody thought of. The fixture is written by the hand that wrote the check, and a second breach nobody imagined is as absent as it was |
| a gate was skipped without git running the hook | `--no-verify` stops `commit-msg` from running, so the `Bypass:` trailer `R23` now relies on is never written; what is left is the effect, which `checks/the-log-obeys-the-gates.mjs` reads out of the log afterwards. The push gate is the other one: its act makes no commit to annotate |
| the rules with no keeper are shrinking | 12 of the 29 rules in `skill/RULES.md` are kept by nothing; the count is checked but the trend is not, and a queue that never shortens is the same as no queue |
| the half of the catalogue nothing counts | `checks/prose-is-no-denser-than-the-corpus.mjs` counts seven constructions that were measured separating a draft from prose by hand, and `R29` says so; an ending that restates the paragraph as an aphorism, a sentence whose nouns are all abstractions and a passage with no concrete number, name or date in it are read by nobody. The last of those was tried and dropped - it was within four points of the hand-written rate [E21] - so a green run is in range rather than well written |
| the rate was brought down by writing better | the bar is satisfiable by substitution, and the first rewrite done against the earlier bar proved it: the tree came from 8.5 to 7.6 per 1000 words while the seven constructions that discriminate moved from 6.60 to 6.24 [E21]. The check names each construction with its multiple so that a reader can see which habit the number is about, and nothing can tell a recast sentence from a traded phrase |
| the Polish half of the catalogue counts the right thing | the reference corpus is English, in two registers, so each pattern's Polish alternative rests on the English finding [E21]; a Polish file is judged against a bar nothing Polish was measured for, and a pattern that fires too often there reads as dense prose rather than as a bad pattern |
| a stock phrase that was named was dealt with | `bin/ward-phrases` names it to whoever wrote it and refuses nothing, because `bin/stock-phrases.txt` was written from judgement with no Polish corpus behind it. Ignoring the notice leaves no trace, a phrase nobody listed is not seen, and text written by a shell command raises no edit hook at all |
| the prose a product nominates as its own was written by hand | the `.corpus` file beside that check moves the bar to the files it names, and nothing can tell a page somebody wrote from a page an agent drafted; a nomination made wrongly raises the bar to whatever the generator already does, which is the one reading the check cannot refuse |
| both protected lines of a repository are guarded | `ward.mainline` holds one branch name and both gates read it; `bin/ward-init` names the other long-lived branches it finds and refuses nothing, so a commit or a merge onto those runs neither gate |

| a date a document carries about itself is true | nothing here carries one, so there is nothing to hold; the rule is `R4` and the keeper belongs in a product with published pages, as a check refusing a commit that edits a page whose `changed` field did not move |
| the restatement of phase 1 happened | the route to it is checked and the act is not; the owner learns it was skipped by never having been asked anything, which reads the same as an ask that needed no restating |
| `skill/evidence.md` still says what its sources say | a source is superseded without the file knowing, and one entry here was already stale once before it was checked |

### Loose ends

| Nothing checks that... | Where it rests today |
| --- | --- |
| the base is read at the moment it applies | it is delivered as a skill, so it loads by description match, and nothing records whether a session opened the file. What `install.sh` can read is the delivery, and it now does: it refuses to overwrite a directory it did not write, and before writing it says which checkout the link pointed at and how many copied documents were behind this one - the two ways a machine serves an older base while reading as installed. A reading at install time is not a reading at the moment a rule applies, and the gap between them is the part that stays uncovered: a delivery that fails silently is now at least loud about what it replaced |
| a carried keeper is run by the product holding it | `bin/ward-init` imports each one to see that it loads, and looks for an import of it elsewhere in the product to see that something names it - both on the install path and on the update path. An import is not a run: a list that imports a check and never calls it reads as wired, and a runner that finds its checks by globbing the directory names none of them and is reported unwired |
| the two log keepers' assumptions hold in the product running them | each file states what it rests on - one places a merge by the area in its subject, the other replays `.githooks/commit-msg` once per subject and so assumes that gate judges the message and nothing else - and nothing reads a product's merge subjects or its gate to say whether either holds there. A product that wires them anyway finds out at its next merge: a finding per merge it could not place, or its whole suite run once per subject from inside the run its gate calls |
| a declined keeper's reason is a true one | `checks/declined` requires a reason and `bin/ward-init` prints it, so the decision is visible to a reader of the tree and the status answers again rather than reading 1 forever. The reason itself is prose nothing reads: any text after the name turns the act off, which makes the file a place to record a decision and equally a place to park one |
| a rule specific to one product stays out of `skill/RULES.md` | a general rule and a product-specific one look identical in the file; only the writer knows which it is |
| the library stays in step with the base | `library/` restates ideas the base applies, in two languages, and nothing compares them |
| a translation says what the original says | `checks/the-library-says-the-same-in-every-language.mjs` holds the shape and the figures - the same files in the same order, the same sections and table rows per file, the same numbers - and the prose is the part nothing can compare, which is most of it |
