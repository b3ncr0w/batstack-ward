// `R23` was kept by nothing, and the reason was that a bypass left no artifact: the commit a
// lifted gate produced was byte for byte a commit the gate had passed. The lift writes the record
// itself now, because the one thing that cannot be relied on is whoever is lifting the gate - the
// reason for lifting it is usually haste.
//
// The commit message is the artifact every bypassed commit and merge produces, it travels with the
// push, and changing it afterwards means rewriting the commit.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))

const git = (dir, env, ...args) =>
  execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], {
    encoding: 'utf8',
    stdio: 'pipe',
    // Cleared unless a case sets them, so the shell that ran the suite cannot supply a bypass.
    env: { ...process.env, WARD_SKIP_SUBJECT: '', WARD_SKIP_GATE: '', ...env },
  }).trim()

// A repository with the gates git runs installed the way install.sh installs them. `pre-commit` is
// among them, so every commit below is made on a branch - which is what that gate is for.
function repo () {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-bypass-')))
  mkdirSync(join(dir, '.githooks'), { recursive: true })
  for (const hook of ['commit-msg', 'pre-commit', 'pre-merge-commit']) {
    copyFileSync(join(WARD, '.githooks', hook), join(dir, '.githooks', hook))
  }
  git(dir, {}, 'init', '-q', '-b', 'main', '.')
  git(dir, {}, 'config', 'core.hooksPath', '.githooks')
  writeFileSync(join(dir, 'a.md'), 'one\n')
  git(dir, {}, 'add', '-A')
  git(dir, { WARD_SKIP_GATE: '1' }, 'commit', '-qm', 'chore/base: the first commit')
  git(dir, {}, 'checkout', '-q', '-b', 'fix/a-claim')
  return dir
}

// One commit on the branch, with whatever lift the case is about.
function commit (dir, env, subject) {
  writeFileSync(join(dir, `${Math.random().toString(36).slice(2)}.md`), 'two\n')
  git(dir, {}, 'add', '-A')
  git(dir, env, 'commit', '-qm', subject)
}

const message = dir => git(dir, {}, 'log', '-1', '--format=%B')

test('a subject the gate would have refused carries the lift that let it through', () => {
  const dir = repo()
  commit(dir, { WARD_SKIP_SUBJECT: '1' }, 'Fixed the thing.')
  const m = message(dir)
  assert.match(m, /^Fixed the thing\.$/m, 'the subject was changed by the recording')
  assert.match(m, /^Bypass: WARD_SKIP_SUBJECT=1$/m, `the lift left no trace:\n${m}`)
})

test('the subject stays the first line, so nothing downstream reads the trailer as the claim', () => {
  const dir = repo()
  commit(dir, { WARD_SKIP_SUBJECT: '1' }, 'Fixed the thing.')
  assert.equal(git(dir, {}, 'log', '-1', '--format=%s'), 'Fixed the thing.')
})

test('the reason is carried through, where the lift was given one', () => {
  const dir = repo()
  commit(dir, { WARD_SKIP_SUBJECT: 'the runner is down and the release is today' }, 'Fixed the thing.')
  assert.match(message(dir), /^Bypass: WARD_SKIP_SUBJECT=the runner is down and the release is today$/m)
})

test('a merge made with the acceptance gate lifted says so in the commit it produced', () => {
  const dir = repo()
  commit(dir, {}, 'fix/base: a claim')
  git(dir, {}, 'checkout', '-q', 'main')
  git(dir, { WARD_SKIP_GATE: '1' }, 'merge', '--no-ff', '-q', '-m', 'merge/base: a claim', 'fix/a-claim')
  const m = message(dir)
  assert.match(m, /^merge\/base: a claim$/m)
  assert.match(m, /^Bypass: WARD_SKIP_GATE=1$/m, `the merge is indistinguishable from a judged one:\n${m}`)
})

test('a commit nobody bypassed carries no trailer, so the record means something', () => {
  const dir = repo()
  commit(dir, {}, 'fix/base: a claim')
  assert.doesNotMatch(message(dir), /Bypass:/)
})
