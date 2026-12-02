# Releasing

Read this when: something is going out - a merge to the mainline, a deploy, a publish.

## Release is an act that needs a yes, and the yes is enforced

**The merge is the acceptance point.** Not a promise, not a message, not a plan - the merge, held by
a hook, so the ceremony cannot be skipped in a hurry by anybody, the agent included.

Permission is per change. Approval of one thing is never approval of the next one, and a standing
"go ahead" from an earlier piece of work does not carry.

## What stops a release

- **An open defect the owner reported.** The release stops short while it is unfixed. A known defect
  going out because the release was already in motion is the one thing the gate exists for.
- **A build that nothing has built.** If the artifact is built by the deploy or by the host, then
  until CI builds it, no gate has ever seen it compile.
- **A check that was skipped.** A bypass exists per act and is named (`--no-verify` and the explicit
  environment flags). Using one is a decision, and it is said out loud.

## Order

Where a change spans a client and a server, the two steps are expand then contract, and the server
goes first. Nothing in the code records that order, so it is one of the rules kept by habit - which
means it belongs in *What nothing keeps* until a deploy script refuses the wrong order.

## Attribution and disclosure

**What is settled, and not by this project.** The projects that have ruled on agent-written code -
the Linux kernel, Fedora, Debian, Apache - disagree about nearly everything and converge on one
shape: the human is the author and the certifier, the tool is disclosed rather than credited, and
an agent may not sign off, because only a person can certify. Apache states it directly: a
co-author line naming a tool is not acceptable, because a tool is not an author.

**What this project does is the owner's call, and it is currently inconsistent.** Some repositories
carry a hook that requires a trailer naming the model, and others carry nothing. A trailer that
records which model produced the code is a factual record, not promotion; a co-author line naming
the tool is promotion. The two are different things, and the second one is never added.

The inconsistency itself is the open item: a convention that holds in some repositories and not
others reads, to anyone else, as a rule nobody holds. See `team.md`.

## After it is out

Report what happened plainly. If tests failed, say so with the output. If a step was skipped, say
that. When something is done and verified, say it without hedging.
