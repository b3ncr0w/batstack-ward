# Evidence

Read this when: a figure or a finding in another file has to be checked, or a new one is about to be
written down.

Every claim here about the world outside this machine lives in this file, with its locator and how
strong it is. A topic file carries the marker and never the provenance, so a sentence with a figure
and no marker is refused by `checks/claims-are-sourced.mjs`.

**The grades, strongest first.** The grade is not a comment on the finding. It is what the finding
is allowed to be used for.

| Grade | What it is | What it supports |
| --- | --- | --- |
| `trial` | a randomised controlled trial | a causal claim, inside its population |
| `study` | peer-reviewed observational work | an association, not a cause |
| `preprint` | observational, not peer-reviewed | a direction, stated as one |
| `telemetry` | a vendor measuring its own users | that something changed, for those users |
| `guidance` | a vendor describing its own practice | what that vendor found useful |
| `policy` | a rule in force somewhere | what that project requires, and nowhere else |
| `local` | this machine's own record | this machine, with no generalisation |

A claim graded below `study` is written as what it is. "One preprint found" is a usable sentence;
"research shows" is not, and the check refuses the phrase.

### [E1] Complexity and velocity after adopting an AI coding tool

806 repositories that adopted one tool against 1380 matched controls. Lines added rose about 29%,
commits moved about 3% and not significantly, static-analysis warnings rose about 30%, and code
complexity rose about 42%. The velocity gain appeared in the first two months and then faded. A
doubling of complexity was associated with a **64.5% fall in lines added later**.
*Grade: `study`, peer-reviewed at a 2026 venue.* https://arxiv.org/abs/2511.04427
*Read the current version:* an earlier draft gave 807 repositories and a different complexity
figure, and the paper still reports complexity twice in two places as about 42% and about 25%. The
association is what this entry supports, and the complexity figure is not.
*Does not support:* a causal claim, or anything about open threads - work in progress was never
measured.

### [E2] Why an agent-authored change was rejected

33,596 agent-authored pull requests, about 71% of them merged. Of 600 rejected ones annotated by
hand, 562 could be categorised, and the largest single category was that no reviewer came back - 228
of them.
*Grade: `preprint`.* https://arxiv.org/abs/2601.15195
*Mind the denominator:* 228 is 38% of the 600 annotated and about 41% of the 562 categorised. The
sample is drawn from repositories with at least a hundred stars.
*Supports:* that abandonment is the commonest end for agent-authored work, ahead of a verdict of
wrongness.
*Does not support:* that the abandoned work was correct. The study coded why it was rejected.

### [E3] Failing checks and the odds of merging

In the same body of work, each additional failing check lowered the odds of a change merging by
about a sixth.
*Grade: `preprint`.* Same locator as [E2].
*Does not support:* that a failing check costs a change its chance, or that gates improve output. It
is an association between a red check and an outcome.

### [E4] Unreviewed merging, measured twice

A cross-section of popular repositories found about **80% of AI-co-authored pull requests opened by
people with no prior ownership of the code were merged with no explicit review**, and that most of
those repositories had no policy on it.
*Grade: `preprint`.* https://arxiv.org/abs/2601.13754 Separately, vendor telemetry across about
22,000 developers reported merges without review up about 31%, median time in review up
several-fold, and bugs per developer up about half.
*Grade: `telemetry`, no control group, comparing each organisation's lowest and highest adoption
period. The vendor sells in this space.*
https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways
*Supports:* that review is where the load lands first, and that it is skipped where it was expected
only to slow.
*Does not support:* a trend. Only the vendor figure is a time series, and it has no control.

### [E5] An agent following a stale instruction file over the code

40 synthetic projects, two agents, 320 runs. With no statement of precedence, the agent followed the
stale instruction file in **90.1% of runs** and the live code in 4.2%. One agent noticed the
conflict in 79 of 80 runs and followed the file anyway. Adding **one sentence** giving the code
precedence moved it to 91.4% following the code.
*Grade: `preprint`.* Synthetic projects built to conflict, one language, single author.
https://arxiv.org/abs/2610.30571
*Supports:* the precedence sentence in `SKILL.md`, and keeping the base short enough to stay true.
*Does not support:* a rate for real repositories. It is a demonstration of the mechanism.

### [E6] Instruction files: a contested pair

One evaluation of agent instruction files found no significant gain in task success and about 20%
more cost, and stated that such files do not provide effective overviews.
*Grade: `preprint`, workshop-accepted.* https://arxiv.org/abs/2602.11988 A second, smaller one found
an instruction file present lowered median runtime by about 29% and output tokens by about 17%, with
similar completion behaviour.
*Grade: `preprint`, ten repositories.* https://arxiv.org/abs/2601.20404
*Supports:* that an instruction file earns its place by holding what the code cannot show, and that
a described file layout is not worth its cost. Both papers agree instructions are followed.
*Does not support:* "instruction files do not help". The two measure different things - success
against efficiency - and neither is settled.

### [E7] Documents drifting from the code

One four-month-old repository on this machine, read against its own documents: 46 disagreements, 14
of them able to mislead a change. The code was right in every case.
*Grade: `local`.*
*Supports:* that a document drifts and the code does not. With [E5], it is the whole argument for
the precedence sentence.

### [E8] Comprehension of code the reader did not write

52 mostly junior engineers, randomised. The group using heavy assistance scored about 50% on a
comprehension quiz against about 67% for the group that wrote the code, at p = 0.01. Completion time
did not differ significantly.
*Grade: `trial`, vendor-authored, published as preliminary. Subgroup figures rest on two to seven
people each and are not usable.* https://www.anthropic.com/research/AI-assistance-coding-skills
*Supports:* that reading is not the same as having built, and that the gap is worth planning for
before a second person arrives.
*Does not support:* a general claim about engineers, or a size for the effect.

### [E9] Whether agent-assisted work is faster

A randomised trial of 16 experienced developers on their own repositories found them **about 19%
slower** while they believed they had been about 20% faster.
*Grade: `trial`, small, early-2025 tools, and its authors now call the result out of date.*
https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ The same group's 2026
redesign points toward a speedup but is not usable: its own authors report selection effects, with
30 to 50% of participants withholding tasks they did not want to do unassisted, and confidence
intervals spanning zero. https://metr.org/blog/2026-02-24-uplift-update/ A separate observational
study of over half a million developers found output rising far more than shipping - commits up
sharply by tool generation, releases up far less.
*Grade: `preprint`, working paper, two authors paid by a vendor and declaring it.*
https://www.nber.org/papers/w35275
*Supports:* not using speed as a justification in either direction, and distrusting one's own sense
of how fast the work went.
*Does not support:* any current number. There is no clean measurement after early 2025.

### [E10] Agents judging their own work

A vendor describing its own harness reports that agents skew positive when grading their own work,
that a separate evaluator is better but still lenient and needs calibrating against already-judged
cases, and that with no check to run, "looks done" is all an agent has. The same post reports one
worked case costing about twenty times more through a full harness than solo.
*Grade: `guidance`.* One vendor, one anecdote, no repetition.
https://www.anthropic.com/engineering/harness-design-long-running-apps
*Supports:* the axiom that the generator is not the judge - which stands on its own anyway, since
nobody merges their own review.

### [E11] Harness components expiring

The same post reports dropping parts of its harness as models improved, while keeping the planner
and the evaluator.
*Grade: `guidance`.* Same locator as [E10].
*Supports:* treating every rule and hook as a bet on a current weakness, and deletion as ordinary.
*Does not support:* that rules expire generally. It is one vendor's case, unreplicated.

### [E12] Multi-agent work

A vendor reports a multi-agent run costing about fifteen times the tokens of a chat, and fitting
poorly where agents share context or steps depend on each other - which it names as most coding.
*Grade: `guidance`.* https://www.anthropic.com/engineering/multi-agent-research-system
Independently, a study across 260 configurations and six agentic benchmarks found decomposable tasks
gaining substantially and sequential ones losing substantially.
*Grade: `preprint`, and no coding benchmark among them.* https://arxiv.org/abs/2512.08296
*Supports:* a conservative threshold for handing work down, and splitting by decomposability, where
size is the usual unit.

### [E13] Security of agent-written code

On a benchmark of 186 tasks derived from real vulnerable commits, the best agent produced
functionally correct code in about 57% of cases and **secure** code in about 12%. Hints about the
vulnerability did not fix it.
*Grade: `study`, peer-reviewed at a 2026 venue. A worst-case benchmark with no human baseline on the
same tasks.* https://arxiv.org/abs/2512.03262
*Supports:* that correctness and security are separate results, and that an agent reporting a
working feature has said nothing about the second.
*Does not support:* a vulnerability rate for real production code. No field study with a control was
found.

### [E14] Attribution and authorship: what projects actually require

Published positions, each binding only on the project that wrote it:

| Project | What it requires | Locator |
| --- | --- | --- |
| Linux kernel | the human reviews, checks licensing and takes responsibility; an agent **must not** add a sign-off trailer | https://docs.kernel.org/process/coding-assistants.html |
| Debian | a 2026 general resolution: disclosure encouraged, not required; no confidential material to third-party services; mass automated action needs prior discussion | https://www.debian.org/vote/2026/vote_002.en.html |
| Rust | generated documentation and diagnostics banned; code only with a reviewer agreed in advance and under named conditions, labelled, with a circuit breaker if such changes pass half of merges in six weeks; agent review advisory only | https://forge.rust-lang.org/policies/llm-usage.html |
| Apache | a provenance trailer is **recommended**, in more than one spelling; an agent is not a party to the contributor agreement and does not take the author line | https://www.apache.org/legal/generative-tooling.html |
| Fedora | the contributor is accountable; a tool may assist a review but may not wholly automate it | https://docs.fedoraproject.org/en-US/council/policy/ai-contribution-policy/ |

*Grade: `policy`.* *The one point common to all of them:* a human is the author and the certifier.
*Does not support:* that they converge on a trailer naming the model. They do not agree on
disclosure at all, several spellings are in circulation, and the claim that a co-author line naming
a tool is "explicitly unacceptable" belongs to a different project from the one it was previously
attributed to here. Two projects ban generated code outright.

### [E15] Copyright, as published

Wholly machine-generated output is not copyrightable in the United States; the Supreme Court
declined to review the point in March 2026, leaving the appellate ruling standing. Agency guidance
from January 2025 says prompts alone do not make a person the author, while human selection,
arrangement and modification can be protected. A claim that code assistants strip copyright notices
was dismissed, and that dismissal affirmed on appeal in September 2026, on narrow grounds.
*Grade: `policy` and case law, one jurisdiction.*
https://www.supremecourt.gov/docket/docketfiles/html/public/25-449.html
https://www.copyright.gov/newsnet/2025/1060.html
*Does not support:* anything about Polish or European law. No source on it was found, and the
question of how much human direction is enough has not been decided anywhere.

### [E16] Decisions reversed, on this machine

One project's decision record: 171 settled decisions, 28 of which replaced an earlier one, and 7 of
the replacements themselves later replaced. The entries span about two months.
*Grade: `local`.*
*Supports:* that reversal is ordinary and that chains of reversal happen.
*Does not support:* a rate for anything.

### [E17] Practice not travelling between repositories

Nine repositories under one account, surveyed: the gates, the commit convention, the test scripts
and the agent instruction file were decided separately in each. The largest, at over four thousand
commits, has one workflow; a small test repository has four. The oldest has none of it.
*Grade: `local`.*
*Supports:* the day-one list, and that the variation follows neither size nor age.

### [E18] What is not known

Recorded so it is not filled in by assumption:

- whether there is any speedup today for someone working alone in a codebase they know. No unbiased
  trial exists after early 2025 - see [E9]
- what checks, hooks or a required suite do to agent output in a real repository. No controlled
  study. This base's entire argument for gates rests on [E3] plus first principles
- whether an agent review lowers escaped defects, net of its own noise
- defect rates of agent-written against human-written production code, with a control
- how review capacity scales for one reviewer, and what a safe limit on work in flight is
- how much a solo developer is helped, measured against a team. No study isolates one
- handing an agent-built codebase to a first hire. No study and no first-hand account was found

### [E19] Keepers that ran green over the defect

One product on this machine, three defects a person found by looking at the screen, each sitting
under a keeper that ran and passed:

- a check refusing looks written in the product's own sheets passed `color: inherit` and
  `text-decoration: none` on every anchor the application drew, because `inherit` and `none` are on
  its reset allowlist. The reset is the breach the check was written for, so no link the
  application drew was drawn as a link
- the interface suite, over four hundred tests, cannot assert the size of a control: its document
  does no layout, so every box it measures is zero. The two documents a consent is read through
  stood a little over fourteen pixels tall, about one pixel above the button that accepts it
- a condition both sides act on was read by one of them. The server compared the number naming the
  consent's wording, and a test asserted the comparison; the application asked only whether a
  consent existed, so raising the number would have asked nobody. The suite, over two thousand
  tests, was green

*Grade: `local`.*
*Supports:* that a named keeper and a kept rule are different things, and that whether a keeper
exists is the wrong question to ask of one.
*Does not support:* a rate, or a share of defects. Three cases in one product, each found by the
owner. Nothing that runs found any of them.

### [E20] Machine constructions in prose, counted

One product's own count, made by a check over the prose its repository tracks. Against 15 English
developer articles published between 2000 and 2019 and 48 Polish ones between 2013 and 2020 the rate
is about 5 constructions per 1000 words. That product's 14 hand-written articles measured 2.1. Copy
an agent had written for the same site measured 28.4 and its README 23.2, and both came under a bar
of 10 after ten strings and six passages were rewritten.

A second reading, taken in this repository on the commit the check arrived in: 8 of 31 markdown
files were over the floor of 10, the densest at 19.2, and the tree as a whole measured 8.5 over
39308 words. After the eight were rewritten it measured 7.7.
*Grade: `local`.*
*Supports:* that the constructions are countable, that the distance between drafted and hand-written
prose is large, and the floor of 10 as about five times a careful writer's rate.
*Does not support:* a rate for prose in general, or anything about the half of the catalogue nothing
counts. Both corpora were chosen by whoever ran the count, and neither was sampled.
*Superseded in part by [E21]:* the floor of 10 and the catalogue of twenty were both measured again
against a larger corpus, and both were wrong - the floor by a factor of three, the catalogue by
thirteen entries. The counts above stand; what they were read to mean does not.

### [E21] Which machine constructions separate agent prose from prose by hand

A reference corpus of 21 texts, 104,722 words, none of it generated: 14 essays by five authors
(37,419 words) and 7 project documents (67,303 words) - The Art of Unix Programming, the GNU Coding
Standards, the Linux kernel coding style, the git user manual and two chapters of the Python 2.7
tutorial. Against it, 39,056 words of agent-drafted prose: the 30 markdown files of this repository
as they stood before any of them was rewritten for density.

Over the whole catalogue of twenty constructions the corpora barely separate: essays 3.3 per 1000
words, documents 4.2, agent prose 8.5. Over the seven that survived the measurement they separate
cleanly - **1.6 by hand against 6.6 in agent prose**. Per construction, hand-written first: `rather
than / instead of` 0.75 against 2.80 (**3.7x**), `X, not Y` 0.37 against 2.41 (**6.5x**), the
tricolon 0.25 against 0.51, and 3.37 in two unedited agent reports of 889 words.

Thirteen were dropped. Nine of them appear *less* often in agent prose than by hand, among them `not
just X but Y` (0.12 against 0.00) and the marketing adjective (0.29 against 0.03); three appear in
neither; and one, mirrored clauses around a semicolon, carries the highest hand-written rate of all
twenty (1.25) for an excess of only 1.4x.

Per file, with the seven: no hand-written file carrying four hits or more exceeds **2.96**, and 27
of the 29 agent files exceed the hand-written maximum. With all twenty, only 9 of 29 do.

Four further measures were taken and none of them separated anything: sentence-length spread
(sd/mean) 0.71, 0.60 and 0.62; colons per 1000 words of prose 2.4, 10.0 and 10.1; paragraphs
carrying no number and no name 39%, 50% and 46%; and the words a detector-facing list names -
`robust`, `seamless`, `delve`, `comprehensive` and the rest - 0.29 by hand against 0.03.

**What this corpus caught about the earlier bar.** A rewrite of eight files done to get the tree
under the floor of 10 moved the twenty-construction rate from 8.5 to 7.6 and the seven that
discriminate from 6.60 to 6.24. The bar was satisfied by cutting whichever construction was cheapest
to cut, which was the one with no excess in it.
*Grade: `local`.* https://paulgraham.com/articles.html https://www.joelonsoftware.com
https://blog.codinghorror.com https://martinfowler.com/bliki/TechnicalDebt.html
https://danluu.com/empirical-pl/ http://www.catb.org/esr/writings/taoup/html/ch01s06.html
https://www.gnu.org/prep/standards/standards.html
https://www.kernel.org/doc/Documentation/process/coding-style.rst
https://git-scm.com/docs/user-manual https://docs.python.org/2.7/tutorial/classes.html
*Supports:* the seven constructions as the countable ones that separate, the bar of 3.0, and the
dropping of the thirteen.
*Does not support:* anything about Polish - no corpus of Polish prose was measured, so the Polish
half of every pattern rests on the English finding. Nor any register outside essays and project
documentation. Nor a verdict on one file: two hand-written files in the corpus do exceed the bar, on
one occurrence and on three. The texts were selected by whoever ran the count, nothing was sampled,
and the documentation half was fetched in its current form from projects still maintained.
