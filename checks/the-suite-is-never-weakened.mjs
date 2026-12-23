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

// The test files a commit changed, with what each held before it and after. Everything is read by
// the id git gives the contents, never by looking a path up again: a path can be a directory in the
// other commit, it can hold characters git reads as a pattern, and a diff narrowed to a few paths
// can pair a rename differently from the whole one. A side with no file holds ''.
//
// A rename is one entry with both names. The limit is git's own default, given here because
// `diff.renameLimit` can lower it, and a rename git did not look for reads as a deletion.
const blob = id => quietly('cat-file', 'blob', id)
function changedTests (parent, sha) {
  const fields = git('diff-tree', '-r', '-z', '-M', '-l1000', parent, sha).split('\0')
  const found = []
  for (let i = 0; i < fields.length - 1;) {
    const [, , was, is, status] = fields[i++].split(' ')
    const from = fields[i++]
    const to = /^[RC]/.test(status) ? fields[i++] : from
    if (isTest(from) || isTest(to)) found.push({ status: status[0], from, to, was, is, before: blob(was), after: blob(is) })
  }
  return found
}

const assertions = texts => texts.reduce((n, text) => n + (text.match(ASSERTION) ?? []).length, 0)

// The lines the commit wrote. Each option is one that the settings of whoever runs this would
// otherwise decide, and one log has to read the same on every machine.
function added ({ was, is, before, after }) {
  if (was === is || !after) return []
  if (!before) return after.split('\n')
  const lines = git('diff', '--unified=0', '--text', '--no-color', '--no-ext-diff', '--no-textconv',
    '--diff-algorithm=myers', was, is).split('\n')
  // Past the header, so that an added line that itself starts with `++` is not taken for part of it.
  return lines.slice(lines.findIndex(l => l.startsWith('@@'))).filter(l => l.startsWith('+')).map(l => l.slice(1))
}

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
      const touched = changedTests(parent, sha)
      if (touched.length === 0) continue

      const said = `${sha.slice(0, 7)} "${quietly('log', '-1', '--format=%s', sha).trim()}"`

      for (const { status, from } of touched) {
        if (status === 'D') {
          problems.push({ file: 'the log', line: 0, problem: `${said} deleted ${from}, and nothing remembers what it asserted` })
        }
      }

      // A file that became two is a rename and a copy, and what it held before is counted once.
      const before = assertions(touched.filter(t => t.status !== 'C' && isTest(t.from)).map(t => t.before))
      const after = assertions(touched.filter(t => isTest(t.to)).map(t => t.after))
      if (after < before) {
        problems.push({
          file: 'the log', line: 0,
          problem: `${said} left the suite with fewer assertions than it found - ${before} before, ${after} after, in the test files it touched`,
        })
      }

      for (const change of touched.filter(t => isTest(t.to))) {
        for (const line of added(change)) {
          const text = line.trim()
          if (SWITCHED_OFF.test(line) && !exempt.line(change.to, text)) {
            problems.push({ file: 'the log', line: 0, problem: `${said} switched a case off in ${change.to}: ${text}` })
          }
        }
      }
    }
    return problems
  },
}
