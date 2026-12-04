// A RULE WRITTEN TODAY AND ENFORCED LATER IS ENFORCED NEVER. `R10` says the keeper is part of the
// change that revealed the need for it, and the reason is arithmetic: the rule costs attention from
// the moment it is written, and returns nothing until something refuses a breach. A base that
// accumulates rules faster than keepers is a longer document with the same behaviour.
//
// The breach leaves a commit that adds a rule and nothing else. So: a commit that adds a rule whose
// `Keeper` line names a file must touch that file in the same commit. A rule arriving with
// `Keeper: nothing` is not a breach of this - recording an unkept rule is `R7`, and the count of
// them is held by its own check. What this refuses is the rule that claims a keeper the change did
// not ship.

import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { exceptions } from './lib.mjs'
import { git, quietly, repository, mainlineCommits } from './log.mjs'

const NAME = 'a-rule-arrives-with-its-keeper'
const RULES = ['skill/RULES.md', 'docs/principles.md']
const HEADLINE = /^\*\*(R\d+) - /

// The keeper paragraph of one rule: the `*Keeper:` line and the lines that continue it.
function keeperOf (body, id) {
  const ls = body.split('\n')
  const start = ls.findIndex(l => HEADLINE.exec(l)?.[1] === id)
  if (start < 0) return ''
  const open = ls.findIndex((l, i) => i > start && /^\*Keeper:/.test(l))
  if (open < 0) return ''
  const out = [ls[open]]
  for (let i = open + 1; i < ls.length; i++) {
    if (!ls[i].trim() || /^\*(Status|What would hold it)/.test(ls[i]) || HEADLINE.test(ls[i])) break
    out.push(ls[i])
  }
  return out.join(' ')
}

const paths = text => [...text.matchAll(/`([\w./-]+\.(?:mjs|cjs|js|ts|yml|sh|md))`|`(\.githooks\/[\w-]+)`/g)]
  .map(m => m[1] ?? m[2])

export default {
  name: NAME,
  describe: 'every rule that claims a keeper arrived in the same commit as it',
  breach: {
    says: /names .* as its keeper/,
    build: dir => {
      const run = (...args) => execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], { stdio: 'pipe' })
      mkdirSync(join(dir, 'skill'), { recursive: true })
      mkdirSync(join(dir, 'checks'), { recursive: true })
      run('init', '-q', '-b', 'main', '.')
      writeFileSync(join(dir, 'skill', 'RULES.md'), '# Rules\n')
      writeFileSync(join(dir, 'checks', 'a-claim-is-held.mjs'), 'export default {}\n')
      run('add', '-A'); run('commit', '-qm', 'chore/base: the rules file')
      // The rule promises a check that this commit does not touch.
      writeFileSync(join(dir, 'skill', 'RULES.md'), [
        '# Rules',
        '',
        '**R1 - A claim is held by something.**',
        '*Plainly:* every claim has a thing that refuses a breach of it.',
        '*Keeper: a check* - `checks/a-claim-is-held.mjs` refuses it.',
        '',
      ].join('\n'))
      run('add', '-A'); run('commit', '-qm', 'docs/base: a claim is held by something')
      return dir
    },
  },
  run () {
    const repo = repository()
    if (repo.problem) return [{ file: '.', line: 0, problem: repo.problem }]

    const problems = []
    const allowed = new Set(exceptions(NAME).names())

    for (const { sha, parents } of mainlineCommits(repo.ref)) {
      if (parents.length === 0 || allowed.has(sha)) continue
      const parent = parents[0]
      const touched = new Set(git('diff', '--name-only', parent, sha).split('\n').filter(Boolean))

      for (const file of RULES) {
        if (!touched.has(file)) continue
        const added = [...quietly('diff', parent, sha, '--', file).split('\n')
          .filter(l => l.startsWith('+') && HEADLINE.test(l.slice(1)))
          .map(l => HEADLINE.exec(l.slice(1))[1])]
        if (added.length === 0) continue
        const body = quietly('show', `${sha}:${file}`)
        for (const id of added) {
          const keeper = keeperOf(body, id)
          if (/nothing/.test(keeper)) continue
          for (const path of paths(keeper)) {
            if (touched.has(path)) continue
            problems.push({
              file: 'the log', line: 0,
              problem: `${sha.slice(0, 7)} "${quietly('log', '-1', '--format=%s', sha).trim()}" added ${id}, which names ${path} as its keeper, and did not touch it`,
            })
          }
        }
      }
    }
    return problems
  },
}
