// WORK IN PROGRESS IS INVISIBLE FROM OUTSIDE THE CLONE, BUT ITS SHADOW IS NOT. `R19` is about two
// changes to one surface being open at the same time, and while they are open they exist only as
// branches in somebody's checkout, which nothing outside it can see. A check counting open branches
// would therefore read zero in CI and report that the rule is kept - green over nothing, which is
// the one verdict `R27` exists to refuse.
//
// Once a thread closes it leaves a merge, and the merge carries both ends of the interval the
// thread was open for: the first parent is the mainline it landed on, the second is the branch, and
// the earliest commit on that branch is when the thread opened. Two merges in the same area whose
// intervals overlap are two threads that were open at once. That is readable from the log alone,
// afterwards, from anywhere.
//
// The area comes from the merge subject, so a merge that names none would be a commit this check
// cannot place. It is refused rather than skipped, because a blind spot that reports nothing is
// worse than a refusal that says what is missing.
//
// WHAT THIS RESTS ON, FOR A PRODUCT THAT TAKES IT. The pattern below is this base's own merge
// convention and not a property of a git log, so where merges read any other way every one of
// them is a finding, forever - and an exceptions file naming each is a list that grows with the
// history rather than a decision. A product that writes merges its own way cannot run this one as
// it stands and records the reason in checks/declined; the refusal stays, because the alternative
// is a check that passes on the merges it could not read.

import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { exceptions } from './lib.mjs'
import { git, quietly, repository, mainlineCommits } from './log.mjs'

const NAME = 'one-thread-at-a-time-per-area'
const SUBJECT = /^merge\/([a-z][a-z-]*):/

export default {
  name: NAME,
  describe: 'no two threads in one area were open at the same time',
  breach: {
    says: /were both open/,
    build: dir => {
      const run = (...args) => execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], { stdio: 'pipe' })
      mkdirSync(dir, { recursive: true })
      run('init', '-q', '-b', 'main', '.')
      writeFileSync(join(dir, 'a.md'), 'one\n')
      run('add', '-A'); run('commit', '-qm', 'chore/pages: the first commit')
      // Two branches off the same point, in one area, both open before either lands.
      for (const n of [1, 2]) {
        run('checkout', '-q', '-b', `fix/claim-${n}`, 'main')
        writeFileSync(join(dir, `b${n}.md`), `${n}\n`)
        run('add', '-A'); run('commit', '-qm', `fix/pages: claim ${n}`)
      }
      run('checkout', '-q', 'main')
      for (const n of [1, 2]) {
        run('merge', '--no-ff', '-q', '-m', `merge/pages: claim ${n}`, `fix/claim-${n}`)
      }
      return dir
    },
  },
  run () {
    const repo = repository()
    if (repo.problem) return [{ file: '.', line: 0, problem: repo.problem }]

    const problems = []
    const allowed = new Set(exceptions(NAME).names())
    const threads = []

    for (const { sha, parents } of mainlineCommits(repo.ref)) {
      if (parents.length < 2) continue
      const subject = quietly('log', '-1', '--format=%s', sha).trim()
      const area = SUBJECT.exec(subject)?.[1]
      if (!area) {
        if (!allowed.has(sha)) {
          problems.push({
            file: 'the log', line: 0,
            problem: `${sha.slice(0, 7)} "${subject}" names no area, so this check cannot say which surface it was a thread on`,
          })
        }
        continue
      }
      // The branch's own commits. An empty merge has none and was never a thread.
      const dates = git('log', '--format=%ct', `${parents[0]}..${parents[1]}`).split('\n')
        .filter(Boolean).map(Number)
      if (dates.length === 0) continue
      threads.push({ sha, subject, area, open: Math.min(...dates), close: Number(quietly('log', '-1', '--format=%ct', sha).trim()) })
    }

    // Oldest first, so the pair is reported against the thread that was opened second - the one
    // that should have waited.
    threads.reverse()
    for (let i = 0; i < threads.length; i++) {
      for (let j = i + 1; j < threads.length; j++) {
        const [a, b] = [threads[i], threads[j]]
        if (a.area !== b.area || allowed.has(b.sha)) continue
        if (a.open <= b.close && b.open <= a.close) {
          problems.push({
            file: 'the log', line: 0,
            problem: `${b.sha.slice(0, 7)} "${b.subject}" and ${a.sha.slice(0, 7)} "${a.subject}" were both open on ${b.area} at once`,
          })
        }
      }
    }
    return problems
  },
}
