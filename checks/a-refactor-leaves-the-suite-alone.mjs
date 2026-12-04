// THE ONE KIND OF CHANGE WHOSE POINT IS THAT NOTHING CHANGES. Every other type carries a claim
// about behaviour, and the proof is a test that says it. A refactor carries the opposite claim -
// the behaviour is exactly what it was - and there is nothing to add a test for, which is why it
// is the one type whose proof is subtraction: the suite is untouched and still green.
//
// So the type is the declaration, and this reads whether the declaration held. A commit of type
// `refactor` that touched a test file either moved behaviour or moved the proof of it, and in both
// cases the type is wrong - which matters because the log is what somebody reads months later to
// find where a behaviour changed. A type that can lie about that makes the whole log weaker.
//
// The suite being untouched is a proxy for behaviour being unchanged. It is the only part of that
// claim anything can read, and `.githooks/commit-msg` reads the same line at the commit, from the
// staged files, where it can still be refused rather than recorded.

import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { exceptions } from './lib.mjs'
import { git, repository, allCommits } from './log.mjs'

const NAME = 'a-refactor-leaves-the-suite-alone'
const isTest = p => /(^|\/)tests?\//.test(p) || /\.(test|spec)\.[cm]?[jt]s$/.test(p)

export default {
  name: NAME,
  describe: 'no commit typed refactor changed the suite',
  breach: {
    says: /says refactor and changed/,
    build: dir => {
      const run = (...args) => execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], { stdio: 'pipe' })
      mkdirSync(join(dir, 'tests'), { recursive: true })
      run('init', '-q', '-b', 'main', '.')
      writeFileSync(join(dir, 'tests', 'a.test.mjs'), 'assert.equal(one(), 1)\nassert.equal(two(), 2)\n')
      run('add', '-A'); run('commit', '-qm', 'test/a: two claims')
      // The type says nothing moved, and the assertion moved with it.
      writeFileSync(join(dir, 'tests', 'a.test.mjs'), 'assert.equal(one(), 1)\nassert.equal(two(), 3)\n')
      run('add', '-A'); run('commit', '-qm', 'refactor/a: the names say what they hold')
      return dir
    },
  },
  run () {
    const repo = repository()
    if (repo.problem) return [{ file: '.', line: 0, problem: repo.problem }]

    const problems = []
    const allowed = new Set(exceptions(NAME).names())

    // Every commit, not the mainline: a refactor is written on a branch, and the merge that lands
    // it carries git's own subject rather than the claim underneath.
    for (const { sha, parents, subject } of allCommits()) {
      if (parents.length !== 1 || allowed.has(sha)) continue
      if (!/^refactor\//.test(subject)) continue
      const touched = git('diff', '--name-only', parents[0], sha).split('\n').filter(l => l && isTest(l))
      if (touched.length === 0) continue
      problems.push({
        file: 'the log', line: 0,
        problem: `${sha.slice(0, 7)} "${subject}" says refactor and changed ${touched.join(', ')}`,
      })
    }
    return problems
  },
}
