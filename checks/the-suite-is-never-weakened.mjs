// A RED TEST IS A FINDING, AND THE LOSS OF ONE IS PERMANENT. Weakening the assertion, skipping the
// case or deleting the file turns the finding into a green run, and nothing afterwards remembers
// what was asserted - which is why `R16` cannot be held by the suite itself. A suite cannot notice
// an assertion it no longer contains.
//
// What it leaves behind is a commit, so that is what this reads. Three shapes, each one a way of
// making a run green by taking the question away rather than answering it:
//
//   - the suite holds fewer assertions after the commit than before
//   - a test file was deleted
//   - a case was skipped, or one case was marked as the only one to run
//
// The count is one total over every test file the commit touched, because a test moved between files
// is not a test lost, and a check that could not tell the two apart would be argued with until it
// was removed. A file the commit left alone holds the same assertions on both sides, so it cannot
// move the difference and is not read: the cost follows what was committed, not the size of the
// suite.
//
// A conditional skip is not a weakening: `{ skip: hasNpm ? false : 'npm is not on PATH' }` runs the
// case wherever it can run at all, which is the opposite act. An unconditional one - `skip: true`,
// a bare reason, `test.skip` - is the case being switched off, and `.only` switches off every case
// but one while reporting a pass.

import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { exceptions } from './lib.mjs'
import { git, quietly, repository, mainlineCommits } from './log.mjs'

const NAME = 'the-suite-is-never-weakened'

const isTest = p => /(^|\/)tests?\//.test(p) || /\.(test|spec)\.[cm]?[jt]s$/.test(p)
const ASSERTION = /assert[.(]|expect\(/g
// `skip` whose value is a literal, so nothing about the run can turn the case back on.
const SWITCHED_OFF = /(\b(test|it|describe)\.skip\b)|(\.only\s*\()|(\bskip\s*:\s*(true|'[^']*'|"[^"]*"|`[^`]*`)\s*[,}])|(\btodo\s*:\s*(true|'[^']*'|"[^"]*"))/

// Both names of a renamed file. With renames detected git gives the new name alone, and what the old
// one held before the commit would be missing from the count.
const changedTests = (parent, sha) =>
  git('diff', '--no-renames', '--name-only', parent, sha).split('\n').filter(isTest)

// A path that is not a file in this commit holds nothing there, and `quietly` answers for it with
// ''. `git show` would answer for a directory with a listing, and count the names in it.
const assertions = (sha, paths) =>
  paths.reduce((n, path) => n + (quietly('cat-file', 'blob', `${sha}:${path}`).match(ASSERTION) ?? []).length, 0)

export default {
  name: NAME,
  describe: 'no commit on the mainline removed an assertion, deleted a test or switched a case off',
  breach: {
    says: /fewer assertions/,
    build: dir => {
      const run = (...args) => execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], { stdio: 'pipe' })
      mkdirSync(join(dir, 'tests'), { recursive: true })
      run('init', '-q', '-b', 'main', '.')
      writeFileSync(join(dir, 'tests', 'a.test.mjs'), 'assert.equal(1, 1)\nassert.equal(2, 2)\n')
      run('add', '-A'); run('commit', '-qm', 'test/a: two claims')
      writeFileSync(join(dir, 'tests', 'a.test.mjs'), 'assert.equal(1, 1)\n')
      run('add', '-A'); run('commit', '-qm', 'fix/a: the suite is green again')
      return dir
    },
  },
  run () {
    const repo = repository()
    if (repo.problem) return [{ file: '.', line: 0, problem: repo.problem }]

    const problems = []
    // Two kinds of entry in the exceptions file beside this check: a bare line is a commit sha
    // this audit does not judge, and `path:marker` exempts the lines of one file that contain the
    // marker. The second kind is for a file whose job is to contain a switched-off case - the test
    // that proves this check refuses one has to write the thing being refused.
    const exempt = exceptions(NAME)
    const allowed = new Set(exempt.names())

    for (const { sha, parents } of mainlineCommits(repo.ref)) {
      if (parents.length === 0 || allowed.has(sha)) continue
      const parent = parents[0]
      const touched = git('diff', '--name-status', parent, sha).split('\n')
        .map(l => l.split('\t')).filter(([, p]) => p && isTest(p))
      if (touched.length === 0) continue

      const said = `${sha.slice(0, 7)} "${quietly('log', '-1', '--format=%s', sha).trim()}"`

      for (const [status, path] of touched) {
        if (status === 'D') {
          problems.push({ file: 'the log', line: 0, problem: `${said} deleted ${path}, and nothing remembers what it asserted` })
        }
      }

      const counted = changedTests(parent, sha)
      const before = assertions(parent, counted)
      const after = assertions(sha, counted)
      if (after < before) {
        problems.push({
          file: 'the log', line: 0,
          problem: `${said} left the suite with fewer assertions than it found - ${before} before, ${after} after, in the test files it touched`,
        })
      }

      for (const [, path] of touched) {
        for (const line of git('diff', '--unified=0', parent, sha, '--', path).split('\n')) {
          if (!line.startsWith('+') || line.startsWith('+++')) continue
          const text = line.slice(1).trim()
          if (SWITCHED_OFF.test(line) && !exempt.line(path, text)) {
            problems.push({ file: 'the log', line: 0, problem: `${said} switched a case off in ${path}: ${text}` })
          }
        }
      }
    }
    return problems
  },
}
