// Prose is wrapped at 100 columns so a diff of a paragraph shows the sentence that changed rather
// than the whole paragraph. A table row cannot be wrapped and is exempt, as is quoted code.

import { markdownFiles, classify, exceptions, write } from './lib.mjs'

const LIMIT = 100

export default {
  name: 'lines-are-wrapped',
  describe: `prose lines are at most ${LIMIT} columns; table rows and code are exempt`,
  breach: {
    says: /columns, over 100/,
    build: dir => write(dir, {
      'skill/notes.md': `${'a line of prose that nobody wrapped '.repeat(4)}and so it runs past the limit.\n`,
    }),
  },
  run () {
    const ex = exceptions('lines-are-wrapped')
    const problems = []
    for (const rel of markdownFiles()) {
      if (ex.file(rel)) continue
      const { ls, kind } = classify(rel)
      ls.forEach((text, i) => {
        if (kind[i] !== 'prose') return
        if (ex.line(rel, text)) return
        // A line holding one unbreakable token - a URL, a path - cannot be wrapped.
        if (!/\s/.test(text.trim())) return
        if (text.length > LIMIT) {
          problems.push({ file: rel, line: i + 1, problem: `${text.length} columns, over ${LIMIT}` })
        }
      })
    }
    return problems
  },
}
