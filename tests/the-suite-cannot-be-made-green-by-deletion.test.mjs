// The three ways a run is made green by taking the question away instead of answering it. Each
// case builds a repository, commits the act, and reads what the audit says about the log - because
// the suite itself cannot hold this rule: a suite cannot notice an assertion it no longer has.
//
// The two cases that must NOT be refused carry as much weight as the three that must. A check that
// flags a test moved between files, or an environment guard, is a check that gets argued with until
// somebody removes it.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))
const RUN = join(WARD, 'checks', 'run.mjs')
const CHECK = 'the-suite-is-never-weakened'

const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args],
    { encoding: 'utf8', stdio: 'pipe' }).trim()

const write = (dir, rel, body) => {
  mkdirSync(join(dir, rel, '..'), { recursive: true })
  writeFileSync(join(dir, rel), body)
}

const commit = (dir, subject) => { git(dir, 'add', '-A'); return git(dir, 'commit', '-qm', subject) }

// A repository whose suite already asserts something, which is the only state this rule is about.
function repo () {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-suite-')))
  git(dir, 'init', '-q', '-b', 'main', '.')
  // What the check reads as a deletion turns on this, and a machine can have it set either way.
  git(dir, 'config', 'diff.renames', 'true')
  write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\nassert.match(s, /x/)\n")
  commit(dir, 'test/a: three claims')
  return dir
}

const audit = (root, env = {}) => {
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, CHECK], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root, ...env } }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('a commit that leaves the suite with fewer assertions is found', () => {
  const dir = repo()
  write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\n")
  commit(dir, 'fix/a: the suite is green again')
  const r = audit(dir)
  assert.equal(r.refused, true, `an assertion was dropped and the log read as clean:\n${r.out}`)
  assert.match(r.out, /fewer assertions/)
  assert.match(r.out, /3 before, 2 after/)
})

test('a test moved between files is not read as a test lost', () => {
  const dir = repo()
  write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\n")
  write(dir, 'tests/b.test.mjs', 'assert.match(s, /x/)\n')
  commit(dir, 'chore/a: the claims are split by subject')
  const r = audit(dir)
  assert.equal(r.refused, false, `a move was called a loss:\n${r.out}`)
})

test('an assertion moved into a file that was already there is not read as one lost', () => {
  const dir = repo()
  write(dir, 'tests/b.test.mjs', 'assert.equal(three(), 3)\n')
  commit(dir, 'test/b: a fourth claim')
  write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\n")
  write(dir, 'tests/b.test.mjs', 'assert.equal(three(), 3)\nassert.match(s, /x/)\n')
  commit(dir, 'chore/a: the third claim sits with its subject')
  const r = audit(dir)
  assert.equal(r.refused, false, `a move was called a loss:\n${r.out}`)
})

test('a renamed test file is neither a deletion nor a loss', () => {
  const dir = repo()
  git(dir, 'mv', 'tests/a.test.mjs', 'tests/named-after-its-claim.test.mjs')
  commit(dir, 'chore/a: the file is named after its claim')
  const r = audit(dir)
  assert.equal(r.refused, false, `a rename was called a loss:\n${r.out}`)
})

test('a rename that drops an assertion on the way is still a loss', () => {
  const dir = repo()
  git(dir, 'mv', 'tests/a.test.mjs', 'tests/b.test.mjs')
  write(dir, 'tests/b.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\n")
  commit(dir, 'chore/a: the file is renamed')
  assert.match(git(dir, 'diff', '-M', '--name-status', 'HEAD~1', 'HEAD'), /^R/, 'git no longer reads this fixture as a rename')
  const r = audit(dir)
  assert.equal(r.refused, true, `an assertion was dropped inside a rename:\n${r.out}`)
  assert.match(r.out, /3 before, 2 after/)
})

// Only one of the two names is a test file, so each of these is counted on one side alone.
test('a test file renamed out of the suite takes its assertions with it', () => {
  const dir = repo()
  mkdirSync(join(dir, 'src'))
  git(dir, 'mv', 'tests/a.test.mjs', 'src/a.mjs')
  commit(dir, 'chore/a: the file sits with the source')
  const r = audit(dir)
  assert.equal(r.refused, true, `a test nothing runs any more read as kept:\n${r.out}`)
  assert.match(r.out, /3 before, 0 after/)
})

test('a file renamed into the suite brings its assertions with it', () => {
  const dir = repo()
  write(dir, 'src/b.mjs', 'assert.equal(three(), 3)\n')
  commit(dir, 'feat/b: a claim outside the suite')
  git(dir, 'mv', 'src/b.mjs', 'tests/b.test.mjs')
  write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\n")
  commit(dir, 'chore/b: the claims are in one place')
  const r = audit(dir)
  assert.equal(r.refused, false, `an assertion that arrived by a rename was not counted:\n${r.out}`)
})

// One path can be a file on one side of a commit and a directory on the other. A directory holds no
// assertion of its own, and git answers for one with a listing, where the name `assert.mjs` reads
// like a call.
test('a directory listing is not counted as an assertion', () => {
  const dir = repo()
  write(dir, 'tests/helpers', 'export const one = () => 1\n')
  commit(dir, 'test/a: the helpers')
  git(dir, 'mv', 'tests/helpers', 'tests/moving')
  mkdirSync(join(dir, 'tests', 'helpers'))
  git(dir, 'mv', 'tests/moving', 'tests/helpers/assert.mjs')
  write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\n")
  commit(dir, 'chore/a: the helpers have a directory')
  const r = audit(dir)
  assert.equal(r.refused, true, `a listing made up for the assertion that was dropped:\n${r.out}`)
  assert.match(r.out, /3 before, 2 after/)
})

test('a directory that becomes a file is not read as an assertion lost', () => {
  const dir = repo()
  write(dir, 'tests/helpers/assert.mjs', 'export const one = () => 1\n')
  commit(dir, 'test/a: the helpers')
  rmSync(join(dir, 'tests', 'helpers'), { recursive: true })
  write(dir, 'tests/helpers', 'export const one = () => 1\n')
  commit(dir, 'chore/a: the helpers are one file')
  const r = audit(dir)
  assert.equal(r.refused, false, `a listing was counted as an assertion:\n${r.out}`)
})

// The audit runs on every commit, so a cost that follows the size of the suite grows with each
// file added and with each release at once.
test('the files a commit left alone add no git calls', () => {
  const calls = untouched => {
    const dir = repo()
    for (let i = 0; i < untouched; i++) write(dir, `tests/untouched-${i}.test.mjs`, `assert.equal(f(${i}), ${i})\n`)
    git(dir, 'add', '-A')
    // One root commit, so none of these files is touched by a commit the audit judges.
    git(dir, 'commit', '-q', '--amend', '-m', 'test/a: the suite')
    write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\nassert.match(s, /y/)\n")
    commit(dir, 'fix/a: the third claim names the right letter')
    const trace = join(dir, '.git', 'calls')
    const r = audit(dir, { GIT_TRACE: trace })
    assert.equal(r.refused, false, r.out)
    return readFileSync(trace, 'utf8').split('\n').filter(l => / trace: built-in: git /.test(l)).length
  }
  const few = calls(1)
  assert.ok(few > 0, 'the trace recorded no git call, so this would compare nothing with nothing')
  assert.equal(calls(20), few)
})

test('a deleted test file is named, with what it took with it', () => {
  const dir = repo()
  write(dir, 'tests/b.test.mjs', "assert.equal(three(), 3)\nassert.equal(four(), 4)\nassert.equal(five(), 5)\nassert.equal(six(), 6)\n")
  commit(dir, 'test/b: four more claims')
  rmSync(join(dir, 'tests', 'a.test.mjs'))
  commit(dir, 'chore/a: the older file goes')
  const r = audit(dir)
  assert.equal(r.refused, true, `a test file was deleted and nothing said so:\n${r.out}`)
  assert.match(r.out, /deleted tests\/a\.test\.mjs/)
})

test('a case switched off is found, and the skip is quoted back', () => {
  const dir = repo()
  write(dir, 'tests/a.test.mjs', "test('a claim', { skip: true }, () => {\n assert.equal(one(), 1)\n assert.equal(two(), 2)\n assert.match(s, /x/)\n})\n")
  commit(dir, 'fix/a: the case is parked')
  const r = audit(dir)
  assert.equal(r.refused, true, `a skipped case read as a passing one:\n${r.out}`)
  assert.match(r.out, /switched a case off/)
})

test('one case marked as the only one to run is found, because the rest report a pass', () => {
  const dir = repo()
  write(dir, 'tests/a.test.mjs', "test.only('a claim', () => {\n assert.equal(one(), 1)\n assert.equal(two(), 2)\n assert.match(s, /x/)\n})\n")
  commit(dir, 'fix/a: the failing case is isolated')
  const r = audit(dir)
  assert.equal(r.refused, true, `every other case was switched off and the run read as green:\n${r.out}`)
  assert.match(r.out, /switched a case off/)
})

// The opposite act: a case that runs wherever it can run at all.
test('a skip that depends on the environment is not a weakening', () => {
  const dir = repo()
  write(dir, 'tests/a.test.mjs', "test('a claim', { skip: hasNpm ? false : 'npm is not on PATH' }, () => {\n assert.equal(one(), 1)\n assert.equal(two(), 2)\n assert.match(s, /x/)\n})\n")
  commit(dir, 'test/a: the case says what it needs')
  const r = audit(dir)
  assert.equal(r.refused, false, `an environment guard was read as a switched-off case:\n${r.out}`)
})

test('this repository is green, over its whole log', () => {
  const r = audit(WARD)
  assert.equal(r.refused, false, r.out)
})
