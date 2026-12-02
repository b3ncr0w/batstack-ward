# Building software with an AI agent: what is actually known

Read the grades. The field is dominated by vendor material and preprints, and the gap between what
is claimed and what has been measured is wide enough to make decisions from the wrong side of it.

Every item here is also an entry in `skill/evidence.md`, which carries the locators. This file is
the shape of the whole picture; that one is the citation list.

## The one structural fact

**Generation got cheap and verification did not.** Everything measured is consistent with it:
output rising far more than shipping, complexity and static-analysis warnings rising, review being
skipped rather than slowed. Nothing measures verification cost directly, so this is an inference -
but it is the inference every measurement supports, and no measurement contradicts.

What follows for one person: **review capacity is the constraint, and it is the one input that
cannot be increased.** An agent raises throughput. It does not raise how much can be read, judged
and held in mind. Every design decision in `skill/` follows from that single asymmetry.

## Settled enough to decide on

- **An agent follows a stale instruction file over the live code.** About nine runs out of ten in a
  controlled comparison; one agent noticed the conflict and followed the file anyway. **One
  sentence stating that the code takes precedence reversed it.** `preprint`, synthetic projects -
  but the mechanism is demonstrated and the fix is free.
- **Reviewer inattention is the leading cause of agent-authored work being rejected** - not
  wrongness. Two independent teams, one finding abandonment the largest rejection category, the
  other finding about 80% of such changes from non-owners merged with no explicit review at all.
- **Complexity and static-analysis warnings rise after adopting an AI coding tool, and the velocity
  gain fades after about two months.** Peer-reviewed, 806 repositories against matched controls. A
  doubling of complexity was associated with a large fall in how much was added later.
- **Output rises far more than what ships.** Over half a million developers: commits up sharply,
  releases up far less.
- **Self-grading is lenient.** A separate evaluator is better and still lenient; it needs
  calibrating against cases already judged by a person. `guidance`, one vendor, worked examples.
- **An agent with no check to run stops when the work looks finished.** Same source, same grade -
  and it is the reason a definition of done stops being process and becomes the mechanism.
- **Agent-written code is functionally correct far more often than it is secure.** On a
  peer-reviewed benchmark built from real vulnerable commits, the best agent was correct in about
  57% of cases and secure in about 12%. Hints about the vulnerability did not close the gap.
- **Heavy reliance while learning something unfamiliar lowers comprehension of the result.** A
  randomised trial, 52 mostly junior engineers, with no significant difference in completion time.
- **Human accountability is the only point every published policy agrees on.** Five large projects:
  the human is the author and the certifier. On disclosure they do not agree at all, and two ban
  generated code outright.
- **Wholly machine-generated output is not copyrightable in the United States.** The Supreme Court
  declined to review the point in 2026. Nothing has been decided about how much human direction is
  enough, and nothing was found on Polish or European law.

## Genuinely contested

- **Whether any of it is faster.** A randomised trial in 2025 found experienced developers about
  19% *slower* while believing they were 20% faster. The same group's 2026 redesign points toward a
  speedup and is unusable, by its authors' own account, because participants withheld the tasks
  they did not want to do unassisted. Self-reported gains remain large. There is no clean number.
- **Whether instruction files help.** One evaluation: no significant gain in task success and about
  a fifth more cost. Another, smaller: markedly lower runtime and fewer output tokens. They measure
  different things and neither settles it. Both agree instructions are followed.
- **Whether quality declines.** The complexity findings say yes. The only randomised trial on
  downstream maintainability found no difference - and it predates agents. Vendor telemetry reports
  sharp declines with no control group.
- **Whether multiple agents pay.** A vendor reports roughly fifteen times the tokens of a chat and
  says coding fits poorly, having few genuinely parallel parts. An independent study found
  decomposable tasks gaining a lot and sequential ones losing a lot - on no coding benchmark.

## Not known at all

Recorded because these are where opinion is strongest and evidence is absent.

- whether checks, hooks or a required suite improve agent output in a real repository. **This base's
  entire argument for gates rests on first principles plus one association**, and that is stated
  rather than hidden
- whether an agent review lowers escaped defects, net of its own noise
- defect rates of agent-written against human-written production code, with a control
- how review capacity scales for one reviewer, and what a safe limit on open work is
- whether a solo developer is helped more or less than a team. No study isolates one
- what it costs to hand an agent-built codebase to a first hire. No study, and no first-hand account

## What a practitioner should take from this

**1. The code outranks every document, and say so in writing.** The cheapest intervention in the
whole field, and the only one with a demonstrated mechanism behind it.

**2. Build the thing that refuses, not the thing that reminds.** A reminder competes for attention
in every session. A check runs unattended. The evidence that reminders work is contested; the
evidence that unreviewed work merges is not.

**3. Treat correctness and security as separate results.** An agent reporting a working feature has
said nothing about the second, and the measured gap is large.

**4. Distrust the feeling of speed, in both directions.** The one randomised measurement found the
feeling wrong by about 40 percentage points. Do not use speed as an argument for or against
anything.

**5. Keep what is open small.** Abandonment is the leading failure mode, and abandonment is what
happens when more is open than can be read.

**6. Expect to delete rules.** One vendor reports dropping parts of its harness as models improved.
That is one case and unreplicated - but a rule written for a weakness that no longer exists is a
cost with no return, and the review question is "is this still needed", never "is this still true".
