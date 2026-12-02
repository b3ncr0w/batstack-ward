# Choosing what to build

The theme: **the methods here are weaker than their advocates claim and stronger than nothing. The
honest state of each one is part of the material.**

## Jobs to be done

People adopt a product to make progress in a situation. Study the situation and the progress
sought, not the demographic.
*Attribution only:* popularised by Clayton Christensen, *The Innovator's Solution*, 2003; Tony
Ulwick's outcome-driven work predates it.
*Kind:* practice.
*Misread:* treated as one method with one owner. There are at least three incompatible schools
using the name.
*Use:* describing who a product is for by circumstance rather than by category.

## The Kano model

Features fall into kinds: must-be (absence causes dissatisfaction, presence earns nothing),
one-dimensional (more is better), attractive (absence is fine, presence delights), indifferent, and
reverse. The kinds are found by asking about each feature twice - once present, once absent.
*Source opened:* https://en.wikipedia.org/wiki/Kano_model - Noriaki Kano and others, 1984.
*Kind:* practice, a survey method.
*Misread:* categories treated as fixed properties. An attractive feature becomes must-be once
competitors have it, which is the whole dynamic the model is for.
*Use:* separating what prevents dissatisfaction from what earns anything, which are different
budgets.

## Opportunity solution trees

Map an outcome to the customer needs that could move it, then to solutions, then to the assumptions
each solution rests on - and test the assumptions. Built from continuing interviews rather than from
one research phase.
*Source opened:* https://www.producttalk.org/opportunity-solution-tree/ - Teresa Torres, trees from
2016; *Continuous Discovery Habits*, 2021.
*Kind:* practice.
*Misread:* drawn from imagination. A tree built without interview data is a diagram of opinions.
*Use:* it prevents the jump from idea straight to build, which is the commonest failure for a solo
developer who is also the only user.

## Shape Up

Set an **appetite** - the time worth spending - instead of estimating. **Shape** the work before
committing to it. Time is fixed and scope flexes. Unfinished work is cancelled by a circuit breaker
rather than extended. A **hill chart** shows whether the unknowns are resolved, not how much is
done.
*Source opened:* https://basecamp.com/shapeup - Ryan Singer, Basecamp.
*Kind:* practice.
*Misread:* adopted as a calendar without the shaping, which is the part that does the work. And hill
charts read as progress bars - they are about uncertainty, not completion.
*Use:* the appetite is the single most transferable idea here: deciding what a thing is worth before
finding out what it would take.

## Build, measure, learn - and the case against it

Run the smallest experiment that would change a decision, measure, and learn before building more.
The published criticism is substantial: that the loop becomes an end in itself, that its support is
anecdotal, that it imports manufacturing thinking and so yields incremental results, and that it
fits badly where testing is expensive.
*Attribution only:* Eric Ries, *The Lean Startup*, 2011; criticism from Ben Horowitz, Erin Griffith,
and academic work on lean's origins.
*Kind:* practice, contested.
*Use:* the question "what would this experiment change about what I do next?" is worth asking even
where the loop is not adopted. If the answer is nothing, the experiment is theatre.

## The walking skeleton

Build a tiny end-to-end implementation first - one real path through every layer, including the
build and the deploy - then add depth.
*Attribution only:* Alistair Cockburn.
*Kind:* practice.
*Misread:* confused with a prototype. A skeleton is production code that stays; a prototype is
thrown away.
*Use:* this is Gall's law made operational, and it is what makes a first release possible at all.

## Definition of done

A stated, shared description of what finished means - not a ticket checklist, but the standard a
change has to meet before it counts.
*Attribution only:* the Scrum Guide.
*Kind:* practice.
*Misread:* written as a list of steps. The useful version names the state of the product, not the
tasks performed.
*Use:* with an agent this stops being process and becomes load-bearing: an agent with no stated
finish condition stops when the work *looks* finished. See `agents.md`.

## Cost of delay over duration, and WSJF

Order work by what delay costs divided by how long it takes. In its popular form the inputs are
relative scores, and the cost-of-delay term is itself a sum of three subjective guesses.
*Attribution only:* Reinertsen for cost of delay; the weighted form popularised by SAFe.
*Kind:* heuristic, with false precision as its main failure.
*Misread:* the arithmetic creates an impression of rigour that the inputs do not support.
*Use:* comparing two candidates when one is clearly more valuable and the other clearly cheaper. For
anything closer, the numbers are decoration.

## Wardley mapping

Plot the components a product depends on by how visible they are to the user and how evolved they
are, from newly invented to commodity. The map exposes assumptions about what should be built and
what should be bought.
*Source opened:* https://en.wikipedia.org/wiki/Wardley_map - Simon Wardley, from 2005.
*Kind:* practice. Evidence of effectiveness is limited, and the main criticism is that a map turns
assumptions into apparent facts.
*Use:* build-versus-buy, which for a solo developer is the decision with the largest leverage.

## Error budgets

Set a reliability target, and let the gap between the target and actual reliability be the budget
for change. Spend it on shipping; when it is gone, stop shipping and fix.
*Attribution only:* Google's Site Reliability Engineering book, 2016.
*Kind:* practice.
*Misread:* treated as a reliability goal. It is a mechanism for deciding release pace, and its
point is that perfect reliability is the wrong target because it has a price in change.
*Use:* it turns "should I ship this today" from a feeling into a reading.
