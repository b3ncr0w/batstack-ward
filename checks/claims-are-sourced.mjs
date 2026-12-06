// R1 applied to this repository. A figure about the world outside this machine is the one kind of
// claim a reader cannot check while reading, so each one carries a marker naming its entry in
// evidence.md, and evidence.md carries the source and how strong it is.

import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, markdownFiles, classify, read, exceptions, write } from './lib.mjs'

// A number in prose that is not a rule id, a column count, a version or a year.
const FIGURE = /(?<![\w.])(\d{1,3}(?:[.,]\d+)?%|\d{2,})(?![\w%])/

export default {
  name: 'claims-are-sourced',
  describe: 'every figure in the text carries an evidence marker, and every marker resolves',
  breach: {
    says: /carries no evidence marker/,
    build: dir => write(dir, {
      'skill/evidence.md': '### [E1] A source that was read\n',
      'skill/notes.md': 'The suite holds 4821 cases.\n',
    }),
  },
  run () {
    const ex = exceptions('claims-are-sourced')
    const problems = []
    const evidencePath = join(ROOT, 'skill', 'evidence.md')
    if (!existsSync(evidencePath)) {
      return [{ file: 'skill/evidence.md', line: 0, problem: 'missing: the figures in the text have nowhere to resolve to' }]
    }
    const ids = new Set([...read('skill/evidence.md').matchAll(/^###\s+\[(E\d+)\]/gm)].map(m => m[1]))

    for (const rel of markdownFiles()) {
      if (rel === 'skill/evidence.md' || ex.file(rel)) continue
      const { ls, kind } = classify(rel)

      // A paragraph is a run of prose lines: a figure and the marker that sources it are one
      // sentence, and a wrapped sentence puts them on different lines.
      //
      // A table row is its own block, because a row is its own claim. Read as one block with the
      // rest of its table, a single row carrying a marker sourced every other row beside it, and
      // every figure in that table stopped being checked without anything saying so.
      const blocks = []
      let current = null
      ls.forEach((text, i) => {
        const prose = kind[i] !== 'code' && kind[i] !== 'fence' && text.trim() !== ''
        if (!prose) { current = null; return }
        if (kind[i] === 'table') {
          blocks.push({ lines: [{ text, n: i + 1 }] })
          current = null
          return
        }
        if (!current) { current = { lines: [] }; blocks.push(current) }
        current.lines.push({ text, n: i + 1 })
      })

      for (const block of blocks) {
        const whole = block.lines.map(l => l.text).join(' ')
        const marks = [...whole.matchAll(/\[(E\d+)\]/g)].map(m => m[1])
        for (const m of marks) {
          if (!ids.has(m)) {
            problems.push({ file: rel, line: block.lines[0].n, problem: `marker [${m}] has no entry in evidence.md` })
          }
        }
        if (marks.length) continue
        for (const l of block.lines) {
          if (ex.line(rel, l.text)) continue
          const fig = l.text.match(FIGURE)
          if (fig) {
            problems.push({ file: rel, line: l.n, problem: `the figure "${fig[1]}" carries no evidence marker` })
            break
          }
        }
      }
    }
    return problems
  },
}
