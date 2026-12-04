# Library

Reference material for a person. Nothing here is loaded by an agent, and nothing here is a rule -
`skill/` holds the rules. This is the background they came from, and the part worth knowing even
where it changed nothing.

| File | What is in it |
| --- | --- |
| `flow.md` | how work moves, and why the amount open is the thing to control |
| `decisions.md` | reversibility, migration, and the ideas about change that keep paying |
| `discovery.md` | choosing what to build, and the honest state of the methods for it |
| `measurement.md` | measuring a product and a practice, and how measurement corrupts what it measures |
| `agents.md` | what is actually known about building software with an AI agent |

A Polish version of each file is in `library/pl/`.

## How an item is laid out

Every item runs from the plain end to the precise one. First what it says in ordinary words, then
what it is for, then the way it is usually got wrong - and only after that the rule as its source
states it, its kind, and where it came from.

The precise statement comes last on purpose. It is the part that carries the conditions, the
formula and the exact scope, which is what makes it hard to read and exactly what makes it the
thing to come back to once the idea is already understood.

## How a source is marked

Two markers, because the difference matters and hiding it would be the exact failure this base is
built against.

- **source opened** - the primary source or an authoritative description of it was read while
  writing this, and the claim was checked against it.
- **attribution only** - the idea and who originated it are well established, and the exact
  locator was not opened. Treat the wording as a paraphrase and open the source before quoting it.

And a kind, which says what the idea is allowed to be used for:

| Kind | What it is |
| --- | --- |
| theorem | true by derivation, inside its stated conditions |
| study | rests on measurement; the strength is stated with it |
| practice | a working convention, with no claim of proof |
| heuristic | a rule of thumb, useful and not true |
| observation | a pattern named, not measured |

The most common mistake in this whole field is citing a heuristic as a theorem. Each item below
therefore carries the way it is usually overstated, not only what it says.
