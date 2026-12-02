# Flow: how work moves

The theme: **the amount of work open at once is the only variable here that one person fully
controls, and almost everything else follows from it.**

## Little's law

In a stable system, the average number of items in it equals the arrival rate times the average
time each spends there. Rearranged for work: **cycle time = work in progress / throughput.**
*Source opened:* https://en.wikipedia.org/wiki/Little%27s_law - John Little, 1961.
*Kind:* theorem. No assumption about how work arrives or in what order it is served.
*Misread:* applied to a system that is not stable, where work arrives faster than it leaves and the
queue grows without bound; or applied with an inconsistent definition of what is counted.
*Use:* with throughput roughly fixed, the only lever available alone is cutting what is open.

## Kingman's formula

For a single server, the average wait grows roughly with utilisation / (1 - utilisation), scaled by
how variable the work is. As utilisation approaches full, the wait does not rise - it explodes.
*Source opened:* https://en.wikipedia.org/wiki/Kingman%27s_formula - 1961.
*Kind:* theorem, as a heavy-traffic approximation.
*Misread:* quoted as an exact law of teams, and as the source of an "80% utilisation" rule that is
not in it.
*Use:* planning oneself at full load is the decision that makes everything late. Variable work
needs slack, and the more variable it is, the more.

## Cost of delay, batch size, and queues

Three ideas from the same book. **Cost of delay:** put a number on what a week of delay costs, and
most prioritisation arguments resolve themselves. **Batch size:** total cost is U-shaped - a large
batch carries holding cost, a small one carries transaction cost - and software has pushed
transaction cost so low that small almost always wins. **Queues:** a queue is invisible inventory,
so measure and cap the queue rather than the utilisation.
*Attribution only:* Donald Reinertsen, *The Principles of Product Development Flow*, 2009.
*Kind:* practice, resting on queueing theorems.
*Misread:* treated as a validated empirical study. It is an economic framework with illustrative
numbers.
*Use:* decide what to do next by what delay costs, not by what is nearly finished.

## Theory of constraints

A system's throughput is set by one bottleneck. Improving anything else changes nothing until the
bottleneck moves.
*Attribution only:* Eliyahu Goldratt, *The Goal*, 1984.
*Kind:* practice.
*Misread:* used to justify ignoring everything else permanently; the bottleneck moves once it is
fixed, and the next one is somewhere new.
*Use:* for one person with an agent, the bottleneck is almost always the reading and judging of
what came back. Spending on generation speed buys nothing.

## Amdahl's law

The speedup from parallelising a task is capped by the fraction that must stay serial. A task that
is 20% serial cannot go more than five times faster however many workers are added.
*Attribution only:* Gene Amdahl, 1967.
*Kind:* theorem.
*Misread:* applied to work that is not actually divisible, which is most of a change to one
codebase.
*Use:* before running several agents, ask what fraction of the work is genuinely independent. If it
is small, parallelism buys little and costs coordination.

## Trunk-based development and continuous delivery

Short-lived branches and small, frequently integrated batches are associated with higher delivery
performance. The mechanism is batch size: a long branch *is* a large batch.
*Attribution only:* Humble and Farley, *Continuous Delivery*, 2010; Forsgren, Humble and Kim,
*Accelerate*, 2018.
*Kind:* study, survey-based and correlational.
*Misread:* read as "never branch", or as proof that trunk-based work causes performance. It is a
correlation found in survey data.
*Use:* a branch's age is the clearest proxy available for how much is at risk if the direction
turns.

## Feature flags

A flag separates deploying from releasing: ship the code dark, turn it on later. The cost side is
usually left out - each flag is inventory, each doubles the number of states that can exist, and a
flag nobody retires is permanent dead weight.
*Source opened:* https://martinfowler.com/articles/feature-toggles.html - Pete Hodgson, 2017.
*Kind:* practice.
*Misread:* counted only as risk reduction. The article's own cautionary case is a firm destroyed in
minutes by stale flagged code.
*Use:* give every flag an owner and an expiry at the moment it is created, or do not add it.

## What this means for one person with an agent

The agent moves throughput, not review capacity. Little's law then says the thing that must stay
small is what is open at once - which is why the base caps threads per area rather than capping
anything about how much the agent writes.
