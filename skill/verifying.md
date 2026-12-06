# Verifying

Read this when: the work is done and has to be shown to be done.

The one thing the whole practice turns on: **generation got cheap and verification did not.** The
measurements that exist point that way - more lines added, more complexity, more static-analysis
warnings [E1], output rising far more than shipping [E9], and review skipped where it was expected
only to slow [E4]. None of them measures verification cost directly, and whether the work is faster
at all is unresolved [E9]. The practice does not rest on the speed question. It refuses to let
unverified work count as finished, which is worth doing whichever way that question lands.

## Without a check, "looks done" is all there is

If there is nothing pass/fail to run, the agent stops when the work *looks* finished. So the work
carries something that can fail, and the failure is shown as output.

| Not proof | Proof |
| --- | --- |
| "the tests pass" | the test runner's output |
| "I verified it works" | the command and what it printed |
| a metric the agent chose | a check that was already there |
| a screenshot the agent read | the owner's verdict |
| "this should be correct now" | the input that used to fail, now passing |

## A green run covers what the run can see

A keeper is written from the same reading as the thing it guards, so a pass says that nothing its
writer thought of has happened, and nothing further. Three defects in one product sat under keepers
that ran and passed [E19]: an allowlist admitting the breach by its shape, a suite whose document
does no layout and so measures every control as zero, and a condition the server compared and the
application ignored. Each was found by the owner, looking at the screen.

So what proves a keeper is the input it refuses, which is the last row of the table above. Before a
check or a test is named as a rule's keeper, the breach is constructed and watched being refused;
where it cannot be constructed there at all, that keeper belongs to some other rule. This is `R27`.

## The agent does not judge its own work

Agents rate their own output generously. So the review is done by something that did not write it:

- **A fresh reviewer** - a subagent that never saw the session reads the diff against the restated
  ask, and is told to skip style. It has not seen the reasoning, which is the point.
- **A reviewer is still lenient.** Where the result matters, calibrate it against a case the owner
  has already judged.
- **Do not hand a reviewer the conclusion.** Give it the code and the ask. An agent handed a
  hypothesis returns it confirmed.

## The test that guards a fix

A test written from the same mental model as the fix tests the model and leaves the code untested.
So the input it asserts is **the one the model says cannot happen.**

And a test is never made to pass by being changed, disabled or deleted. If a test is in the way, the
test's claim is now a decision for the owner.

## A defect report is a fact

This is `R8` and it is the rule most often broken in the wrong direction. When the owner reports
something:

1. Read the code that produces the thing - the rules, selectors, props, cascade, load order.
2. Do not measure first. A measurement that contradicts the report is measuring the wrong thing,
   because the agent chose it from the same model that produced the defect.
3. Never explain a reported defect as perception, taste or an optical effect. That is an answer with
   no fix in it.
4. A second report of the same thing means the cause is still unfound. Go one level deeper -
   cascade, inheritance, name collisions, load order, one identifier meaning two things. Adjusting a
   value again is the move this rules out.

## A change whose point is that nothing changes

Every other kind of change carries a claim about behaviour, and its proof is a test that states the
claim. A restructuring carries the opposite one - the behaviour is exactly what it was - so there
is nothing to add a test for, and the proof is subtraction: **the suite is untouched and still
green**. If the tests had to change, the behaviour moved or its proof did, and either way the
change was not a restructuring.

The commit says so with its type, `refactor`, and both halves of `R28` read that type: the
`commit-msg` gate refuses it where a test file is staged, and a check reads the same line out of
the log afterwards. The type is worth holding because the log is what somebody reads months later
to find where a behaviour moved - a type that can lie about that makes every other entry weaker.

The proxy is honest about what it is: a suite left alone is not proof that behaviour held, only the
part of that claim something can read. A restructuring that quietly changes behaviour and leaves
the tests alone passes both halves, and nothing here will catch it.

## When the suite runs

- **While working:** only the files the change touches.
- **Once, at handover:** the full suite - and a second time only if the first failed and the failure
  was fixed.
- **Never** as a before-and-after measurement when one file shows the same thing.
- **The exception:** a change to a harness, a shared fixture or a build step, where one file proves
  nothing. Say so when taking it.

## A change that rewrites a store

The checks read files and the suite reads code. Neither reads the data, so a migration that destroys
most of it passes a green gate - the merge shows one changed line in a JSON file, and a rewritten
store looks like nothing else in a diff. This is the one change where every keeper in the repository
is blind at once, and the only proof is made by hand:

1. **A copy before anything is written**, taken by the migration itself; remembering to take it is
   the part that fails. A copy made by hand is a copy that exists on one machine on one day.
2. **One quantity that may not change**, named before the migration runs: the number of records, a
   total that must still sum to what it summed to, a balance that must still be zero. Not "the data
   looks right" - a figure, read before and read after.
3. **The assertion inside the migration.** It runs against the real store on the real run, refuses
   to finish when the quantity moved, and leaves the copy in place when it refuses.
4. **A second run that changes nothing.** A migration that is not idempotent is a migration that
   cannot be re-run after a partial failure, which is the state it will be found in.

What this rules out is the plausible version: a migration with a unit test over a fixture. The
fixture is written from the same reading of the data as the migration, so it agrees with it - and
the records that break it are the ones the reading did not account for.

## After a rename

Running only the specs already known is not the check. Grep the suite - and the documents - for the
**old** value: the old label, the old path, the old parameter name.
