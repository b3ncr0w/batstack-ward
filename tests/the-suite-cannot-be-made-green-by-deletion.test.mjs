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
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, realpathSync } from 'node:fs'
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
  write(dir, 'tests/a.test.mjs', "assert.equal(one(), 1)\nassert.equal(two(), 2)\nassert.match(s, /x/)\n")
  commit(dir, 'test/a: three claims')
  return dir
}

const audit = root => {
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, CHECK], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root } }) }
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
