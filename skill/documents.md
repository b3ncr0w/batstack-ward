# Documents

Read this when: a document, a README, a doc comment or a code comment is being written.

## What a repository's documents are

They describe **the current code**. They are not working notes, not a research narrative, not a
changelog of where an idea came from, and not a record of the conversation.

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
That is why a figure here is generated from its source rather than written beside its derivation.

Two conclusions, both load-bearing:

1. **A number in prose needs a check that recomputes it, or it needs its derivation beside it** -
   at the moment the first one is written, not at the fourth month.
2. **A stale document is worse than no document**, because an agent will follow the file over the
   code. A described architecture drifts; a tree does not.
3. **A document can also disagree with itself**, which is the case drift does not cover. A page that
   states when it last changed, or which version it describes, is wrong the moment the content
   around that field is edited and the field is not. The disagreement is not with the code and not
   with a source that can be re-read: it is with the commit that just landed. That is `R4`, and the
   keeper is a check at the commit rather than a pass over the tree later.

## A comment

A comment is warranted only for what the code alone cannot show: a genuine edge case, a trap, a
non-obvious technical reason a future reader needs.

- **A comment asserting what other code does is a claim.** It carries the `path:line` it was read
  at, or it is cut.
- **No comment narrating a change** - "removed to avoid", "simplified", "no longer needed because".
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
