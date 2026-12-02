# Measuring a product, and a practice

The theme: **every number here degrades the moment it becomes a target, and the useful ones are the
ones watched rather than rewarded.**

## The DORA metrics

Four, now five: change lead time, deployment frequency, time to restore after a failed deployment,
change failure rate, and deployment rework rate. The programme's finding is that throughput and
stability rise together rather than trading off.
*Source opened:* https://dora.dev/guides/dora-metrics/
*Kind:* study, survey-based, correlational and self-reported.
*Misread:* used as targets, or to compare one team against an industry band. The programme says
explicitly not to do that, and to adopt one metric at a time.
*Use:* watching one's own trend on one service. The 2025 report on AI-assisted development
describes AI as an amplifier - throughput improving while instability continues to rise - which is
the same shape as everything in `agents.md`.

## SPACE

Developer productivity cannot be captured by one metric or one dimension. The framework names
several - satisfaction, performance, activity, communication and efficiency - and its purpose is to
stop single-number measurement rather than to provide a dashboard.
*Source opened:*
https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/
- 2021.
*Kind:* practice, a measurement vocabulary.
*Misread:* treated as five boxes to fill in. It was published as a warning.
*Use:* never judging a week by commits, lines or anything else countable on its own.

## Goodhart's law, and Campbell's

Goodhart: a statistical regularity tends to collapse once it is used for control. Campbell: the more
an indicator is used for decisions, the more it is corrupted. The famous wording - "when a measure
becomes a target, it ceases to be a good measure" - is Marilyn Strathern's paraphrase, not
Goodhart's own sentence.
*Source opened:* https://en.wikipedia.org/wiki/Goodhart%27s_law - Goodhart 1975, Strathern 1997.
*Kind:* observation.
*Misread:* the slogan is almost always attributed to the wrong person, which is a small thing that
signals how little of this literature gets read at source.
*Use:* pick numbers to watch and never to reward - including when the only person who could be
rewarded is oneself.

## Conway's law, and the manoeuvre

Organisations produce designs that copy their own communication structure. The inverse manoeuvre is
deliberately arranging the organisation to produce the architecture wanted.
*Source opened:* https://www.melconway.com/Home/Committees_Paper.html - Melvin Conway, 1968.
*Kind:* observation, with some later empirical support.
*Misread:* quoted as a law of nature. Conway framed it as a consequence of how design work gets
divided.
*Use:* a solo developer has exactly one communication structure, which predicts a monolith with
boundaries drawn where attention breaks. Drawing module boundaries at what fits in one head is
therefore not a compromise - it is the prediction.

## Brooks's law, and No Silver Bullet

Adding people to a late project makes it later, through ramp-up, communication overhead and work
that cannot be divided. Separately: complexity in software is mostly *essential* rather than
accidental, so no single development offers an order-of-magnitude gain.
*Source opened:* https://en.wikipedia.org/wiki/No_Silver_Bullet - 1975 and 1986.
*Kind:* heuristic, by its own author's description - he called the law an outrageous
oversimplification.
*Misread:* taken as always true. Later work finds the delay appears only under some task
constraints.
*Use:* cut scope rather than add help late. And the essential-versus-accidental distinction is the
right frame for what an agent actually removes: it removes accidental complexity - typing,
boilerplate, lookup - and leaves the essential kind untouched, which is why `agents.md` reports
output rising far more than shipping.

## The two-pizza team

Keep a team small enough to be fed by two pizzas. The underlying mechanism is that communication
channels grow as the square of the group.
*Attribution only:* attributed to Jeff Bezos; the channel arithmetic is Brooks, 1975.
*Kind:* heuristic.
*Misread:* treated as an empirical optimum for team size. It is a vivid rule of thumb.
*Use:* for one person, only as a reminder that the first hire costs coordination before it adds
output - which is what `skill/team.md` is for.

## Bus factor

The smallest number of people whose departure would stall a project. One measurement of 133 open
projects found about two thirds had a bus factor of two or fewer.
*Source opened:* https://en.wikipedia.org/wiki/Truck_factor - measurement by Avelino and others,
2016.
*Kind:* observation, with an empirical measure attached.
*Misread:* computed from commit counts as though commits were knowledge.
*Use:* a solo developer's bus factor is one, permanently. The only thing that changes it is writing
down what exists nowhere else - which is the argument for the decisions file in
`skill/deciding.md`, and nothing else in this base.

## Team Topologies, and cognitive load

Organise around what a team can hold in mind, and treat cognitive load as the binding limit on how
much a team can own.
*Attribution only:* Matthew Skelton and Manuel Pais, 2019.
*Kind:* practice.
*Use:* the solo version is that the limit is not time, it is how much of the system can be held at
once. An agent raises output without raising that limit at all, which is the central fact of
`agents.md`.
