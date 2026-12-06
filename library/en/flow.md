# Flow: how work moves

The theme: **the amount of work open at once is the only variable here that one person fully
controls, and almost everything else follows from it.**

## Little's law

Work that is open but unfinished is what makes everything slow. The more of it there is at once,
the longer each piece takes to come out the other end - not because anyone is working slower, but
because each piece spends most of its life waiting for attention that is being spent elsewhere.
*Use:* with throughput roughly fixed, the only lever available alone is cutting what is open.
*Misread:* applied to a system that is not stable, where work arrives faster than it leaves and the
queue grows without bound, or applied with an inconsistent definition of what is counted.
*The rule:* in a stable system, the average number of items in it equals the arrival rate times the
average time each spends there. Rearranged for work: **cycle time = work in progress / throughput.**
*Kind:* theorem. No assumption about how work arrives or in what order it is served.
*Source opened:* https://en.wikipedia.org/wiki/Little%27s_law - John Little, 1961.

## Kingman's formula

A system that is almost always busy has nothing left over to absorb a surprise, so every surprise
waits for the one before it to clear. The last slice of spare capacity is what keeps waiting
finite. Removing it does not make things a little slower, it makes them slower without limit.
*Use:* planning oneself at full load is the decision that makes everything late. Variable work
needs slack, and the more variable it is, the more.
*Misread:* quoted as an exact law of teams, and as the source of an "80% utilisation" rule that is
not in it.
*The rule:* for a single server, the average wait grows roughly with utilisation / (1 -
utilisation), scaled by how variable the work is. As utilisation approaches full, the wait does not
rise - it explodes.
*Kind:* theorem, as a heavy-traffic approximation.
*Source opened:* https://en.wikipedia.org/wiki/Kingman%27s_formula - 1961.

## Cost of delay, batch size, and queues

Three ideas from one book, and all three put a price on something normally left unpriced: what
waiting costs, what carrying a large batch costs, and what a queue costs while nobody is counting
it. Priced, most arguments about what to do next stop being arguments about taste.
*Use:* decide what to do next by what delay costs. How nearly finished a thing is does not
come into it.
*Misread:* treated as a validated empirical study. It is an economic framework with illustrative
numbers.
*The rule:* **cost of delay:** put a number on what a week of delay costs, and most prioritisation
arguments resolve themselves. **Batch size:** total cost is U-shaped - a large batch carries
holding cost, a small one carries transaction cost - and software has pushed transaction cost so
low that small almost always wins. **Queues:** a queue is invisible inventory. Measure it and cap
it; utilisation says nothing about what is sitting in it.
*Kind:* practice, resting on queueing theorems.
*Attribution only:* Donald Reinertsen, *The Principles of Product Development Flow*, 2009.

## Theory of constraints

Every system has one place that sets the pace for the whole of it. Effort spent anywhere else feels
like progress and changes nothing, because the work still has to pass through the slowest point on
its way out.
*Use:* for one person with an agent, the bottleneck is almost always the reading and judging of
what came back. Spending on generation speed buys nothing.
*Misread:* used to justify ignoring everything else permanently; the bottleneck moves once it is
fixed, and the next one is somewhere new.
*The rule:* a system's throughput is set by one bottleneck. Improving anything else changes nothing
until the bottleneck moves.
*Kind:* practice.
*Attribution only:* Eliyahu Goldratt, *The Goal*, 1984.

## Amdahl's law

Splitting work across more workers only helps the part that can happen at the same time.
Whatever has to happen in order sets a floor under the total, and that floor is reached fast -
after which every worker added brings coordination and nothing else.
*Use:* before running several agents, ask what fraction of the work is independent. If it
is small, parallelism buys little and costs coordination.
*Misread:* applied to work that is not actually divisible, which is most of a change to one
codebase.
*The rule:* the speedup from parallelising a task is capped by the fraction that must stay serial.
A task that is 20% serial cannot go more than five times faster however many workers are added.
*Kind:* theorem.
*Attribution only:* Gene Amdahl, 1967.

## Trunk-based development and continuous delivery

Work sitting on its own branch is work nobody else has seen, and the longer it sits the further the
rest of the codebase moves away from it. Merging small pieces often keeps that gap small, which is
why the practice is really about batch size under another name.
*Use:* a branch's age is the clearest proxy available for how much is at risk if the direction
turns.
*Misread:* read as "never branch", or as proof that trunk-based work causes performance. It is a
correlation found in survey data.
*The rule:* short-lived branches and small, frequently integrated batches are associated with
higher delivery performance. The mechanism is batch size: a long branch *is* a large batch.
*Kind:* study, survey-based, correlational.
*Attribution only:* Humble and Farley, *Continuous Delivery*, 2010. Forsgren, Humble and Kim,
*Accelerate*, 2018.

## Feature flags

A flag lets code reach production switched off, so the decision to deploy stops being the decision
to release. What is easy to miss is the other side: every flag left in place is a permanent fork in
how the system can behave, and the combinations multiply faster than anyone tracks them.
*Use:* give every flag an owner and an expiry at the moment it is created, or do not add it.
*Misread:* counted only as risk reduction. The article's own cautionary case is a firm destroyed in
minutes by stale flagged code.
*The rule:* a flag separates deploying from releasing: ship the code dark, turn it on later. The
cost side is usually left out - each flag is inventory, each doubles the number of states that can
exist, and a flag nobody retires is permanent dead weight.
*Kind:* practice.
*Source opened:* https://martinfowler.com/articles/feature-toggles.html - Pete Hodgson, 2017.

## What this means for one person with an agent

The agent moves throughput and leaves review capacity where it was. Little's law then says the
thing that must stay small is what is open at once. So the base caps threads per area, and caps
nothing about how much the agent writes.
