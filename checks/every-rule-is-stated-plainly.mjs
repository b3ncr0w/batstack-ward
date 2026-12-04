// A rule's headline is written as a title - short, exact, and opaque until the paragraph under it
// has been read. "A one-way door carries its reversal condition before it is settled" is precise
// and tells a first reader nothing. So each rule carries one plain restatement, directly under the
// headline, where a reader skimming the file meets it before the keeper lines.
//
// It sits in this file rather than in a page of its own because a second file holding the same
// rules in other words is the drift this base already names in its own gap list: the two languages
// of `library/` are written side by side and nothing compares them. A line under the rule cannot
// drift from the rule.

import { lines, write } from './lib.mjs'

const SOURCE = 'skill/RULES.md'
const HEADLINE = /^\*\*R(\d+) - (.+?)\.?\*\*$/
const PLAIN = /^\*Plainly:\*\s+(.*)$/
// Far enough to let the restatement wrap, close enough that it is still the first thing read.
const WITHIN = 2

const words = text => new Set(text.toLowerCase().match(/[a-z']+/g) ?? [])

export default {
  name: 'every-rule-is-stated-plainly',
  describe: 'every rule carries a plain restatement under its headline, in different words',
  breach: {
    says: /R1 has no \*Plainly:\* line/,
    build: dir => write(dir, {
      'skill/RULES.md': [
        '**R1 - A rule names the thing that refuses a breach.**',
        '*Keeper: a check* - this one.',
        '*Status: in Ward, running at every commit.*',
        '',
      ].join('\n'),
    }),
  },
  run () {
    const ls = lines(SOURCE)
    const problems = []
    ls.forEach((line, i) => {
      const head = line.match(HEADLINE)
      if (!head) return
      const found = ls.slice(i + 1, i + 1 + WITHIN).findIndex(l => PLAIN.test(l))
      if (found < 0) {
        problems.push({
          file: SOURCE,
          line: i + 1,
          problem: `R${head[1]} has no *Plainly:* line under its headline - a reader meets the keeper lines first`,
        })
        return
      }
      // A restatement that reuses the headline's own words restates nothing. The headline is a
      // title, so the overlap that matters is its content words, and a few are unavoidable.
      //
      // The restatement may wrap, and the exact wording of the rule follows it. A blank line is
      // what separates the two: without one, there is no way to tell a wrapped restatement from
      // the first line of the rule's own body, and the comparison silently reads both.
      const at = i + 1 + found
      const rest = []
      for (let j = at; j < ls.length && ls[j].trim() !== ''; j++) rest.push(ls[j])
      // Without the blank line the block runs on into the rule's own wording and its keeper lines,
      // which is how a missing separator shows: either the block is longer than a restatement can
      // be, or one of those lines is sitting inside it.
      const RUNS_ON = /^\*(Keeper|Status|What|Where|This)/
      if (rest.length > 3 || rest.slice(1).some(l => RUNS_ON.test(l))) {
        problems.push({
          file: SOURCE,
          line: at + 1,
          problem: `R${head[1]}'s *Plainly:* line is not closed by a blank line, so the rule's own wording reads as part of it`,
        })
        return
      }
      const said = words(rest.join(' ').replace(PLAIN, '$1'))
      const title = words(head[2])
      const shared = [...title].filter(w => w.length > 3 && said.has(w))
      if (shared.length === [...title].filter(w => w.length > 3).length && shared.length > 2) {
        problems.push({
          file: SOURCE,
          line: at + 1,
          problem: `R${head[1]}'s *Plainly:* line repeats every word of the headline, so it says nothing the headline did not`,
        })
      }
    })
    return problems
  },
}
