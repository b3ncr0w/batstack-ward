# Verifying

Read this when: the work is done and has to be shown to be done.

The one thing the whole practice turns on: **generation got cheap and verification did not.** The
measurements that exist point that way - more lines added, more complexity, more static-analysis
warnings [E1], output rising far more than shipping [E9], and review skipped rather than slowed
[E4]. None of them measures verification cost directly, and whether the work is faster at all is
unresolved [E9]. The practice does not rest on the speed question. It refuses to let unverified
work count as finished, which is worth doing whichever way that question lands.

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

## The agent does not judge its own work

Agents rate their own output generously. So the review is done by something that did not write it:

- **A fresh reviewer** - a subagent that never saw the session reads the diff against the restated
  ask, and is told to skip style. It has not seen the reasoning, which is the point.
- **A reviewer is still lenient.** Where the result matters, calibrate it against a case the owner
  has already judged.
- **Do not hand a reviewer the conclusion.** Give it the code and the ask. An agent handed a
  hypothesis returns it confirmed.

## The test that guards a fix

A test written from the same mental model as the fix tests the model, not the code. So the input it
asserts is **the one the model says cannot happen.**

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
   cascade, inheritance, name collisions, load order, one identifier meaning two things - rather
   than adjusting a value again.

## When the suite runs

- **While working:** only the files the change touches.
- **Once, at handover:** the full suite - and a second time only if the first failed and the failure
  was fixed.
- **Never** as a before-and-after measurement when one file shows the same thing.
- **The exception:** a change to a harness, a shared fixture or a build step, where one file proves
  nothing. Say so when taking it.

## After a rename

Running only the specs already known is not the check. Grep the suite - and the documents - for the
**old** value: the old label, the old path, the old parameter name.
