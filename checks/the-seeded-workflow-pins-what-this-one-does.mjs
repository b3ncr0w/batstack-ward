// ONE DECISION, TWO COPIES. The workflow in this repository and the one `bin/ward-init` seeds into
// a product are different texts - different comments, different jobs in places - and the versions
// they pin are not a difference between them, they are the same decision written twice. Nothing
// compared them, so the second copy could sit a major version behind the first with both files
// reading as deliberate.
//
// It was found by hand. Both copies pinned actions/checkout@v4 and actions/setup-node@v4, which
// declare runs.using: node20, a runtime the runner no longer has - so it forced them onto node24
// and annotated every job of every run. Fixing the one in .github/ fixes the runs somebody looks
// at; the one inside the installer is what every product seeded from here would have been handed,
// and the only reason it was changed in the same pass is that it turned up in a grep.
//
// WHAT IT COMPARES, AND WHAT IT DOES NOT. For an action both copies use, the ref has to match. An
// action only one of them uses is not a disagreement - the installer is allowed to seed a step
// this repository has no need of - so that is left alone rather than reported, which is the one
// way this check stays usable as the two workflows diverge in everything except their pins. The
// node version is compared as a set, for the same reason the refs are: a base running one runtime
// and seeding another has made two answers out of one question.
//
// It reads bin/ward-init whole rather than cutting the heredoc out of it. Every `uses:` in the
// installer is there to be written into a product, so the stricter reading is also the simpler
// one, and a second seeded workflow would be caught by it rather than missed.

import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { read, write, ROOT } from './lib.mjs'

const MINE = '.github/workflows/check.yml'
const SEED = 'bin/ward-init'

const USES = /^\s*-?\s*uses:\s*([^\s@]+)@(\S+)/
const NODE = /^\s*node-version:\s*'?([\d.x]+)'?|{\s*node-version:\s*'?([\d.x]+)'?\s*}/

// Every action the file pins, as action -> the refs it is pinned at. A set rather than one value
// because a file pinning the same action twice at two refs is its own disagreement, and reporting
// it as `v4, v7` says more than picking whichever came first.
const pins = rel => {
  const out = new Map()
  for (const text of read(rel).split('\n')) {
    const m = text.match(USES)
    if (!m) continue
    if (!out.has(m[1])) out.set(m[1], new Set())
    out.get(m[1]).add(m[2])
  }
  return out
}

const nodes = rel => {
  const out = new Set()
  for (const text of read(rel).split('\n')) {
    const m = text.match(NODE)
    if (m) out.add(m[1] ?? m[2])
  }
  return out
}

const list = s => [...s].sort().join(', ')

export default {
  name: 'the-seeded-workflow-pins-what-this-one-does',
  describe: 'the workflow this base runs and the one it seeds pin the same versions',
  breach: {
    says: /at v7 in the workflow this base seeds and at v4 in/,
    // One action behind in the seeded copy and everything else in step, which is the state this
    // repository was actually in: the version somebody looks at raised, the version a product
    // would be handed left where it was.
    build: dir => write(dir, {
      '.github/workflows/check.yml': [
        'jobs:',
        '  rules:',
        '    steps:',
        '      - uses: actions/checkout@v4',
        '      - uses: actions/setup-node@v7',
        "        with: { node-version: '24' }",
        '',
      ].join('\n'),
      'bin/ward-init': [
        '#!/bin/sh',
        'cat <<WARD',
        'jobs:',
        '  rules:',
        '    steps:',
        '      - uses: actions/checkout@v7',
        '      - uses: actions/setup-node@v7',
        "        with: { node-version: '24' }",
        'WARD',
        '',
      ].join('\n'),
    }),
  },
  run () {
    const problems = []
    for (const rel of [MINE, SEED]) {
      // GREEN ON NOTHING IS NOT AN ANSWER. A missing file here is a check reading no pins and
      // reporting that none disagree, which is the shape this base refuses everywhere else.
      if (!existsSync(join(ROOT, rel))) {
        problems.push({ file: rel, line: 0, problem: 'is not here, so nothing can be compared with it' })
      }
    }
    if (problems.length) return problems

    const mine = pins(MINE)
    const seed = pins(SEED)
    for (const [action, refs] of mine) {
      const theirs = seed.get(action)
      if (!theirs) continue
      if (list(refs) !== list(theirs)) {
        problems.push({
          file: SEED,
          line: 0,
          problem: `${action} is at ${list(theirs)} in the workflow this base seeds and at ${list(refs)} in ${MINE}`,
        })
      }
    }

    const mineNode = nodes(MINE)
    const seedNode = nodes(SEED)
    if (mineNode.size && seedNode.size && list(mineNode) !== list(seedNode)) {
      problems.push({
        file: SEED,
        line: 0,
        problem: `node ${list(mineNode)} runs this base and node ${list(seedNode)} is seeded into a product`,
      })
    }
    return problems
  },
}
