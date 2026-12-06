# Measuring a product, and a practice

The theme: **every number here degrades the moment it becomes a target, so the useful ones are the
ones nobody is rewarded for.**

## The DORA metrics

A small set of numbers describing how a change gets from written to running, and what happens when
it breaks. The finding people take from them is that going faster and breaking less are not
opposites: whoever manages one tends to manage the other as well.
*Use:* watching one's own trend on one service. The 2025 report on AI-assisted development
describes AI as an amplifier - throughput improving while instability continues to rise - which is
the same shape as everything in `agents.md`.
*Misread:* used as targets, or to compare one team against an industry band. The programme says
explicitly not to do that, and to adopt one metric at a time.
*The rule:* four, now five: change lead time, deployment frequency, time to restore after a failed
deployment, change failure rate, and deployment rework rate. The programme's finding is that
throughput and stability rise together, with no trade-off between them.
*Kind:* study, survey-based, correlational, self-reported.
*Source opened:* https://dora.dev/guides/dora-metrics/

## SPACE

Anything that counts one thing about a developer's week ends up counting the thing that is easy to
count, and the work drifts towards it. The framework exists to say that out loud. Replacing one
number with several was never its purpose.
*Use:* never judging a week by commits, lines or anything else countable on its own.
*Misread:* treated as five boxes to fill in. It was published as a warning.
*The rule:* developer productivity cannot be captured by one metric or one dimension. The framework
names several - satisfaction, performance, activity, communication, efficiency - and its purpose
is to stop single-number measurement. It is no dashboard.
*Kind:* practice, a measurement vocabulary.
*Source opened:*
https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/
- 2021.

## Goodhart's law, and Campbell's

A number that only describes something stays honest. From the moment anything depends on it,
behaviour rearranges itself around the number, and it stops describing what it used to describe.
*Use:* pick numbers to watch and never to reward - including when the only person who could be
rewarded is oneself.
*Misread:* the slogan is almost always attributed to the wrong person, which is a small thing that
signals how little of this literature gets read at source.
*The rule:* Goodhart: a statistical regularity tends to collapse once it is used for control.
Campbell: the more an indicator is used for decisions, the more it is corrupted. The famous
wording - "when a measure becomes a target, it ceases to be a good measure" - is Marilyn Strathern's
paraphrase of him. Goodhart never wrote that sentence.
*Kind:* observation.
*Source opened:* https://en.wikipedia.org/wiki/Goodhart%27s_law - Goodhart 1975, Strathern 1997.

## Conway's law, and the manoeuvre

A system ends up shaped like the group that built it, because wherever people rarely talk, the
parts rarely fit. Changing who talks to whom changes the shape, which is the manoeuvre.
*Use:* a solo developer has exactly one communication structure, which predicts a monolith with
boundaries drawn where attention breaks. Drawing module boundaries at what fits in one head is
therefore not a compromise - it is the prediction.
*Misread:* quoted as a law of nature. Conway framed it as a consequence of how design work gets
divided.
*The rule:* organisations produce designs that copy their own communication structure. The inverse
manoeuvre is deliberately arranging the organisation to produce the architecture wanted.
*Kind:* observation, with some later empirical support.
*Source opened:* https://www.melconway.com/Home/Committees_Paper.html - Melvin Conway, 1968.

## Brooks's law, and No Silver Bullet

Help arriving late has to be brought up to speed by the people who are already behind, and some of
the work cannot be split at all. The deeper claim standing beside it is that most of the difficulty
in software lives in the problem itself, so no tool takes most of it away.
*Use:* cut scope. Help arriving late is the move this rules out. And the essential-versus-accidental
distinction is the right frame for what an agent actually removes: it removes accidental complexity
- typing, boilerplate, lookup - and leaves the essential kind untouched. `agents.md` reports what
that produces: output rising far more than shipping.
*Misread:* taken as always true. Later work finds the delay appears only under some task
constraints.
*The rule:* adding people to a late project makes it later, through ramp-up, communication overhead
and work that cannot be divided. Separately: complexity in software is mostly *essential* rather
than accidental, so no single development offers an order-of-magnitude gain.
*Kind:* heuristic, by its own author's description - he called the law an outrageous
oversimplification.
*Source opened:* https://en.wikipedia.org/wiki/No_Silver_Bullet - 1975 and 1986.

## The two-pizza team

Every person added to a group adds a connection to everybody already in it, so the talking grows
much faster than the group does. Small is what keeps the talking from eating
the work, and no part of that is a matter of taste.
*Use:* for one person, only as a reminder that the first hire costs coordination before it adds
output. `skill/team.md` carries that.
*Misread:* treated as an empirical optimum for team size. It is a vivid rule of thumb.
*The rule:* keep a team small enough to be fed by two pizzas. The underlying mechanism is that
communication channels grow as the square of the group.
*Kind:* heuristic.
*Attribution only:* attributed to Jeff Bezos. The channel arithmetic is Brooks, 1975.

## Bus factor

Part of what a project needs exists only in somebody's head, and the number of heads that would
have to go before the project stops is almost always lower than anyone assumes.
*Use:* a solo developer's bus factor is one, permanently. The only thing that changes it is writing
down what exists nowhere else - which is the argument for the decisions file in
`skill/deciding.md`, and nothing else in this base.
*Misread:* computed from commit counts as though commits were knowledge.
*The rule:* the smallest number of people whose departure would stall a project. One measurement of
133 open projects found about two thirds had a bus factor of two or fewer.
*Kind:* observation, with an empirical measure attached.
*Source opened:* https://en.wikipedia.org/wiki/Truck_factor - measurement by Avelino and others,
2016.

## Team Topologies, and cognitive load

What limits how much a team can own is not the hours available but how much of the system can be
held in mind at once. Ownership drawn past that line produces something nobody understands in full.
*Use:* the solo version is that the limit is how much of the system can be held at once, and not
how much time there is. An agent raises output without raising that limit at all, which is the central fact of
`agents.md`.
*The rule:* organise around what a team can hold in mind, and treat cognitive load as the binding
limit on how much a team can own.
*Kind:* practice.
*Attribution only:* Matthew Skelton and Manuel Pais, 2019.
