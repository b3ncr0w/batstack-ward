// The list of checks, in the order they run. A check is added here and nowhere else.

import keeper from './every-rule-has-a-keeper.mjs'
import plainly from './every-rule-is-stated-plainly.mjs'
import stable from './rule-ids-are-stable.mjs'
import count from './the-keeper-count-is-current.mjs'
import scoped from './status-lines-name-their-repository.mjs'
import router from './router-covers-every-file.mjs'
import loop from './nothing-routes-around-the-loop.mjs'
import refs from './references-resolve.mjs'
import prose from './no-conversation-in-text.mjs'
import wrapped from './lines-are-wrapped.mjs'
import page from './page-matches-skill.mjs'
import sourced from './claims-are-sourced.mjs'
import portable from './no-platform-only-shell.mjs'
import log from './the-log-obeys-the-gates.mjs'
import suite from './the-suite-is-never-weakened.mjs'
import threads from './one-thread-at-a-time-per-area.mjs'
import arrives from './a-rule-arrives-with-its-keeper.mjs'
import refactor from './a-refactor-leaves-the-suite-alone.mjs'
import languages from './the-library-says-the-same-in-every-language.mjs'
import breaches from './every-check-carries-a-breach.mjs'
import comments from './comments-tell-no-history.mjs'
import density from './prose-is-no-denser-than-the-corpus.mjs'
import pins from './the-seeded-workflow-pins-what-this-one-does.mjs'

export default [keeper, plainly, stable, count, scoped, router, loop, refs, prose, wrapped, page,
  sourced, portable, comments, density, pins, log, suite, threads, arrives, refactor, languages, breaches]
