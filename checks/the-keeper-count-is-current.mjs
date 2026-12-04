// The base argues that a rule kept by nothing has to be counted rather than believed, and then
// states that count in prose, in two files, by hand. One of those numbers was already wrong: the
// README said seventeen of twenty-four where the file held sixteen of twenty-four. A figure about
// this repository is the one kind a check can settle completely, so nothing here is written by
// hand except the sentence around it.
//
// The pattern it looks for is `<kept by nothing> of the <total> rules` in digits. Digits rather
// than words because a number that is checked is a number that is read, and a word is neither.

import { lines, read, write } from './lib.mjs'

const SOURCE = 'skill/RULES.md'
const STATED = ['README.md', 'docs/principles.md']
const PATTERN = /(\d+) of the (\d+) rules/

const count = () => {
  const ls = lines(SOURCE)
  const starts = ls.map((l, i) => (/^\*\*R\d+ - /.test(l) ? i : -1)).filter(i => i >= 0)
  const nothing = starts.filter((s, n) => {
    const block = ls.slice(s, starts[n + 1] ?? ls.length)
    const keeper = block.find(l => /^\*Keeper:/.test(l)) ?? ''
    return /nothing/.test(keeper)
  })
  return { total: starts.length, nothing: nothing.length }
}

export default {
  name: 'the-keeper-count-is-current',
  describe: 'the number of rules kept by nothing is stated as RULES.md has it',
  breach: {
    says: /says 0 of the 1 rules/,
    build: dir => write(dir, {
      'skill/RULES.md': [
        '**R1 - A rule names the thing that refuses a breach.**',
        '*Plainly:* every rule says what stops it from being broken.',
        '*Keeper: nothing.*',
        '*What would hold it: a check over the file.*',
        '',
      ].join('\n'),
      'README.md': 'Nothing keeps 0 of the 1 rules in this base.\n',
      'docs/principles.md': 'Nothing keeps 1 of the 1 rules in this base.\n',
    }),
  },
  run () {
    const { total, nothing } = count()
    const problems = []
    for (const rel of STATED) {
      const hits = read(rel).split('\n')
        .map((text, i) => ({ text, line: i + 1, m: text.match(PATTERN) }))
        .filter(h => h.m)
      if (hits.length === 0) {
        problems.push({ file: rel, line: 0, problem: `says nothing about how many rules are kept by nothing - it should read "${nothing} of the ${total} rules"` })
        continue
      }
      for (const h of hits) {
        if (Number(h.m[1]) !== nothing || Number(h.m[2]) !== total) {
          problems.push({ file: rel, line: h.line, problem: `says ${h.m[1]} of the ${h.m[2]} rules, and RULES.md has ${nothing} of ${total}` })
        }
      }
    }
    return problems
  },
}
