// A Status line says whether a rule's keeper exists. Read from inside another product it was taken
// as saying the keeper exists THERE, and the two that named files were false in the way that is
// hardest to see: the filenames existed and held something else. `.githooks/pre-merge-commit` is
// the only place git lets a gate sit at a merge, so every product that gates its merges has a file
// of that name - and a Status line naming the path goes on reading true after it has become false.
//
// So a Status line has to say where. One of "Ward", "any project" or "anywhere" has to appear in
// it: the first scopes the claim to this repository, the other two state deliberately that the
// answer does not depend on which repository is being read.

import { lines, write } from './lib.mjs'

const SOURCE = 'skill/RULES.md'
const SCOPES = ['Ward', 'any project', 'anywhere']

export default {
  name: 'status-lines-name-their-repository',
  describe: 'every Status line says which repository its keeper is in',
  breach: {
    says: /without saying where/,
    build: dir => write(dir, {
      'skill/RULES.md': [
        '**R1 - A rule names the thing that refuses a breach.**',
        '*Plainly:* every rule says what stops it from being broken.',
        '*Keeper: a check* - this one.',
        '*Status: installed and running at every commit.*',
        '',
      ].join('\n'),
    }),
  },
  run () {
    const ls = lines(SOURCE)
    const problems = []
    ls.forEach((l, i) => {
      if (!/^\*Status:/.test(l)) return
      // The claim is one italic run and may wrap over several lines; it ends where the run closes.
      const block = []
      for (let j = i; j < ls.length; j++) {
        block.push(ls[j])
        if (/\*\s*$/.test(ls[j])) break
        if (ls[j].trim() === '') break
      }
      const text = block.join(' ')
      if (!SCOPES.some(scope => text.includes(scope))) {
        problems.push({
          file: SOURCE,
          line: i + 1,
          problem: `says a keeper exists without saying where - name Ward, or say "any project" or "anywhere" when the answer does not depend on the repository`,
        })
      }
    })
    return problems
  },
}
