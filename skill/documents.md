# Documents

Read this when: a document, a README, a doc comment or a code comment is being written.

## What a repository's documents are

They describe **the current code**. Working notes, a research narrative, a changelog of where an
idea came from and a record of the conversation are all something else.

So: no references to how it used to be, no "inferred from", no "mirrors X", no "live backend
confirmed", no source attributions, no process meta-narrative. Concise, factual, plain.

This is the most repeatedly broken rule in the whole practice, and it comes back through the same
three doors every time: a doc comment, a research document, and a sentence explaining where the
idea came from.

## Drift is the default, and it is measurable

One deliberate pass over a four-month-old tree found **46 places** where the documents and the code
disagreed, **14 of them able to mislead a change**. The code was right in every single case [E7].

The worst class was a derived number restated by hand: one count appeared in several places with
several different values, none of them the true one, so every figure derived from it was wrong too.
That is why a figure here is generated from its source wherever anything can generate it.

Two conclusions, both load-bearing:

1. **A number in prose needs a check that recomputes it, or it needs its derivation beside it** -
   at the moment the first one is written. The fourth month is too late.
2. **A stale document is worse than no document**, because an agent will follow the file over the
   code. A described architecture drifts; a tree does not.
3. **A document can also disagree with itself**, which is the case drift does not cover. A page that
   states when it last changed, or which version it describes, is wrong the moment the content
   around that field is edited and the field is not. The disagreement is not with the code and not
   with a source that can be re-read: it is with the commit that just landed. That is `R4`, and the
   keeper is a check at the commit; a pass over the tree later has already missed it.

## The prose itself, counted

A model reaches for a few constructions about four times as hard as a person does, and the count
per thousand words is what says which ones. A reread for tone is the weakest possible reading of a
draft: it is done by whoever wrote it, against the taste that produced it. So the first act on
finished prose is `checks/prose-is-no-denser-than-the-corpus.mjs`, and the second is reading what it
named - each construction with its count and how far above the hand-written rate it sits. The
multiple is the part worth reading: a rate says the file is dense, the multiple says which habit
made it so. That is `R29`.

Three limits, because a green run is worth what it measured and no more:

- **The rate is satisfiable by substitution.** `rather than` traded for `and not` moves the number
  and improves nothing, and a pass made to get a file under the bar will reach for the cheapest
  construction to cut, which is a different one from what the count is about. The number is a
  reason to look at a sentence, never a verdict on it.
- **It counts the mechanical half.** The other half needs a reader - an ending that restates the
  paragraph as an aphorism, a sentence whose nouns are all abstractions, a passage carrying no
  concrete number, name or date. The last of those was the one worth trying to count, and it
  separated nothing: 46% of the paragraphs in a draft carried no number and no name, against 50% in
  documentation written by hand [E21].
- **Nominating a file in the `.corpus` list raises the bar with it.** That makes a nomination a
  decision and never housekeeping: a file drafted with an agent, named there, makes the check agree
  with whatever the agent already does. This repository nominates nothing, for exactly that reason.

## The phrases, named while the sentence is in hand

The count above reads markdown at the merge. Copy on a page is read by neither half of that, and in
Polish the count refuses plain enumerations while the lines a reader calls machine-written pass. So
a second instrument reads the file itself - markdown, HTML, Svelte and the strings in source - for
stock phrases, calques and tautologies:

```
~/.claude/skills/product/phrases <path>
```

It prints the file, the line and the words, and it **refuses nothing**. The list was written from
judgement, with no corpus behind it, and a gate resting on that would block a release over a
sentence somebody meant. On a machine where the edit hook is on, the same reading arrives after each
edit, for the text that edit touched. What a hit asks for is one of two acts: the sentence is
rewritten to say what this product does, or it stays and the reply says why.

An empty answer means none of the listed phrases is there. It says nothing about the sentence beside
them, so finished copy still gets a reader. A phrase the owner names goes into
`bin/stock-phrases.txt` in the same change that rewrites it.

## A comment

A comment is warranted only for what the code alone cannot show: a genuine edge case, a trap, a
non-obvious technical reason a future reader needs.

- **A comment asserting what other code does is a claim.** It carries the `path:line` it was read
  at, or it is cut.
- **No comment narrating a change** - "removed to avoid", "simplified", "no longer needed because".
  "It used to" is the same act in the shape that reads most like documentation: the reason the line
  is as it is belongs here in the present tense, and what it replaced is in the log.
  `checks/comments-tell-no-history.mjs` refuses these phrases in the lines a product writes.
- **No parenthetical explaining something self-explanatory.**
- The test before writing one: *would this make sense, and add something, to a reader who never saw
  the conversation?*

## The divergence list

When a document is found to disagree with the code, the **code is written down and the disagreement
is recorded** - then the document is fixed and the entry is struck, naming what the code says now.

Two properties make the list worth keeping:

- It is a reading, taken at one commit, and it says so. It is not a standing rule.
- A finding is corrected **in the code or in the document, never only in the list.** A list nobody
  strikes from becomes a third document to distrust.

What stays in it after everything fixable is fixed: the places where two settled decisions disagree
with each other. Only the owner can rule on those.
