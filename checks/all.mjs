// The list of checks, in the order they run. A check is added here and nowhere else.

import keeper from './every-rule-has-a-keeper.mjs'
import router from './router-covers-every-file.mjs'
import refs from './references-resolve.mjs'
import prose from './no-conversation-in-text.mjs'
import wrapped from './lines-are-wrapped.mjs'
import page from './page-matches-skill.mjs'
import sourced from './claims-are-sourced.mjs'

export default [keeper, router, refs, prose, wrapped, page, sourced]
