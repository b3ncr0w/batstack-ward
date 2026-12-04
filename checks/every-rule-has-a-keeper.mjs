// The base's own axiom: a rule names the thing that refuses a breach, and whether it exists yet.
// A rule written without those two lines reads as enforced.

import { lines, write } from './lib.mjs'

export default {
  name: 'every-rule-has-a-keeper',
  describe: 'each rule in RULES.md carries a Keeper line and a Status line',
  breach: {
    says: /R1 has no Keeper line/,
    build: dir => write(dir, {
      'skill/RULES.md': [
        '**R1 - A rule names the thing that refuses a breach.**',
        '*Plainly:* every rule says what stops it from being broken.',
        '',
      ].join('\n'),
    }),
  },
  run () {
    const ls = lines('skill/RULES.md')
    const starts = []
    ls.forEach((l, i) => { if (/^\*\*R\d+ - /.test(l)) starts.push(i) })
    const problems = []
    starts.forEach((start, n) => {
      const end = starts[n + 1] ?? ls.length
      const block = ls.slice(start, end)
      const id = block[0].match(/^\*\*(R\d+)/)[1]
      if (!block.some(l => /^\*Keeper:/.test(l))) {
        problems.push({ file: 'skill/RULES.md', line: start + 1, problem: `${id} has no Keeper line` })
      }
      const keeper = block.find(l => /^\*Keeper:/.test(l)) ?? ''
      if (/nothing/.test(keeper)) {
        // "Keeper: nothing" is itself the status. What it owes instead is the mechanism that would
        // hold it, which is what turns the list into a work queue rather than a confession.
        if (!block.some(l => /^\*What would hold/.test(l))) {
          problems.push({ file: 'skill/RULES.md', line: start + 1, problem: `${id} is kept by nothing and does not name what would hold it` })
        }
      } else if (!block.some(l => /^\*Status:/.test(l))) {
        problems.push({ file: 'skill/RULES.md', line: start + 1, problem: `${id} has no Status line` })
      }
    })
    const declared = (lines('skill/RULES.md').join('\n').match(/^Sixteen rules/m) ? 16 : null)
    if (declared !== null && starts.length !== declared) {
      problems.push({ file: 'skill/RULES.md', line: 5, problem: `the text says sixteen rules, the file has ${starts.length}` })
    }
    return problems
  },
}
