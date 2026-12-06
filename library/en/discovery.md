# Choosing what to build

The theme: **the methods here are weaker than their advocates claim and stronger than nothing. The
honest state of each one is part of the material.**

## Jobs to be done

Nobody reaches for a product because of who they are. They reach for it because of a situation they
are in and something they are trying to get done, and the situation is what repeats across people
who otherwise have nothing in common.
*Use:* describing who a product is for by circumstance, where a category is the usual unit.
*Misread:* treated as one method with one owner. There are at least three incompatible schools using
the name.
*The rule:* people adopt a product to make progress in a situation. Study the situation and the
progress sought. The demographic answers a different question.
*Kind:* practice.
*Attribution only:* popularised by Clayton Christensen, *The Innovator's Solution*, 2003. Tony
Ulwick's outcome-driven work predates it.

## The Kano model

Not every feature earns the same kind of credit. Some are noticed only when missing, some pay off in
proportion to how much there is, and some are noticed only when present. Spending on one kind as
though it were another is how effort disappears without anybody being happier.
*Use:* separating what prevents dissatisfaction from what earns anything, which are different
budgets.
*Misread:* categories treated as fixed properties. An attractive feature becomes must-be once
competitors have it, which is the whole dynamic the model is for.
*The rule:* features fall into kinds: must-be (absence causes dissatisfaction, presence earns
nothing), one-dimensional (more is better), attractive (absence is fine, presence delights),
indifferent, and reverse. The kinds are found by asking about each feature twice - once present,
once absent.
*Kind:* practice, a survey method.
*Source opened:* https://en.wikipedia.org/wiki/Kano_model - Noriaki Kano and others, 1984.

## Opportunity solution trees

Going straight from "here is an idea" to "here it is, built" skips the part where anyone finds out
whether it was needed. Laying out the outcome, the needs that could move it, the possible solutions
and what each one quietly assumes puts that skipped part back on the page.
*Use:* it prevents the jump from idea straight to build, which is the commonest failure for a solo
developer who is also the only user.
*Misread:* drawn from imagination. A tree built without interview data is a diagram
of opinions.
*The rule:* map an outcome to the customer needs that could move it, then to solutions,
then to the assumptions each solution rests on - and test the assumptions. Built from continuing
interviews, with no single research phase behind it.
*Kind:* practice.
*Source opened:*
https://www.producttalk.org/opportunity-solution-tree/ - Teresa Torres, trees from
2016. *Continuous Discovery Habits*, 2021.

## Shape Up

Decide first how much a thing is worth and let what gets built shrink to fit, in place of asking how
long it will take and then holding everyone to the answer. Work that does not land inside that
budget is dropped instead of extended.
*Use:* the appetite is the single most transferable idea here: deciding what a thing is worth before
finding out what it would take.
*Misread:* adopted as a calendar without the shaping, which is the part that does the work. And hill
charts read as progress bars, when what they plot is uncertainty.
*The rule:* set an **appetite** - the time worth spending - instead of estimating. **Shape** the
work before committing to it. Time is fixed and scope flexes. Unfinished work is cancelled by a
circuit breaker rather than extended. A **hill chart** shows how far the unknowns have been
resolved, and nothing about how much is done.
*Kind:* practice.
*Source opened:* https://basecamp.com/shapeup - Ryan Singer, Basecamp.

## Build, measure, learn - and the case against it

The idea is to find out cheaply before committing expensively. The objection, which is well
published, is that the loop becomes the work itself: a run of experiments answering questions nobody
was going to act on either way.
*Use:* the question "what would this experiment change about what I do next?" is worth asking even
where the loop is not adopted. If the answer is nothing, the experiment is theatre.
*The rule:* run the smallest experiment that would change a decision, measure, and learn before
building more. The published criticism is substantial: that the loop becomes an end in itself, that
its support is anecdotal, that it imports manufacturing thinking and so yields incremental results,
and that it fits badly where testing is expensive.
*Kind:* practice, contested.
*Attribution only:* Eric Ries, *The Lean Startup*, 2011. Criticism from Ben Horowitz, Erin Griffith,
and academic work on lean's origins.

## The walking skeleton

Before anything is built deeply, one thin path is run all the way through - from the first input to
the deployed result - so every layer and every join has been exercised once. Depth is then added to
something that already works end to end.
*Use:* this is Gall's law made operational, and it is what makes a first release possible at all.
*Misread:* confused with a prototype. A skeleton is production code that stays. A prototype is
thrown away.
*The rule:* build a tiny end-to-end implementation first - one real path through every layer,
including the build and the deploy - then add depth.
*Kind:* practice.
*Attribution only:* Alistair Cockburn.

## Definition of done

"Finished" means something different at every moment it is asked about, unless it is written down
once and kept. Written as a standard the product has to meet, it settles the argument before it
starts. Written as a list of tasks, it settles nothing.
*Use:* with an agent this stops being process and becomes load-bearing: an agent with no stated
finish condition stops when the work *looks* finished. See `agents.md`.
*Misread:* written as a list of steps. The useful version names the state of the product, and never
the tasks performed.
*The rule:* a stated, shared description of what finished means - not a ticket checklist, but the
standard a change has to meet before it counts.
*Kind:* practice.
*Attribution only:* the Scrum Guide.

## Cost of delay over duration, and WSJF

Ordering work by value divided by effort is sound while both numbers mean something. In the popular
version both are guesses on an invented scale, and dividing one guess by another produces a figure
far more decisive-looking than anything that went into it.
*Use:* comparing two candidates when one is clearly more valuable and the other clearly cheaper. For
anything closer, the numbers are decoration.
*Misread:* the arithmetic creates an impression of rigour that the inputs do not support.
*The rule:* order work by what delay costs divided by how long it takes. In its popular form the
inputs are relative scores, and the cost-of-delay term is itself a sum of three subjective guesses.
*Kind:* heuristic, with false precision as its main failure.
*Attribution only:* Reinertsen for cost of delay. The weighted form was popularised by SAFe.

## Wardley mapping

Everything a product rests on sits somewhere between newly invented and bought by the metre, and
that position decides whether building it is an advantage or a waste. Drawing the pieces out turns
that position into something to argue about, where it is usually assumed.
*Use:* build-versus-buy, which for a solo developer is the decision with the largest leverage.
*The rule:* plot the components a product depends on by how visible they are to the user and how
evolved they are, from newly invented to commodity. The map exposes assumptions about what should be
built and what should be bought.
*Kind:* practice. Evidence of effectiveness is limited, and the main criticism is that a map turns
assumptions into apparent facts.
*Source opened:* https://en.wikipedia.org/wiki/Wardley_map - Simon Wardley, from 2005.

## Error budgets

Perfect reliability costs more than it is worth, so the target is deliberately set below perfect.
The distance between that target and what is actually happening then becomes a quantity that can be
spent on shipping - and when it runs out, shipping stops.
*Use:* it turns "should I ship this today" from a feeling into a reading.
*Misread:* treated as a reliability goal. It is a mechanism for deciding release pace, and its point
is that perfect reliability is the wrong target because it has a price in change.
*The rule:* set a reliability target, and let the gap between the target and actual reliability be
the budget for change. Spend it on shipping; when it is gone, stop shipping and fix.
*Kind:* practice.
*Attribution only:* Google's Site Reliability Engineering book, 2016.
