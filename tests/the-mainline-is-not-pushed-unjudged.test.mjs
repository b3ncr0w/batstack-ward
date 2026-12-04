// The push gate is the one gate whose verdict comes from outside the clone, so it has two ways to
// fail open that the others do not: the verdict says nothing and it passes, or the verdict cannot be
// read at all and it passes. Both look exactly like a repository with no rule in it.
//
// Each case runs .githooks/pre-push for real, with its stdin in git's format and a gh on PATH that
// answers as a run would. PATH is replaced rather than prepended, so the case where gh is absent is
// actually absent - on the runner the real gh sits in /usr/bin, where a prepended stub cannot hide
// it. git is symlinked into that same directory, because the hook reads its config.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, chmodSync, symlinkSync, mkdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HOOK = join(fileURLToPath(import.meta.url), '..', '..', '.githooks', 'pre-push')
const GIT = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim()

const SHA = 'a'.repeat(40)
const ZERO = '0'.repeat(40)

// A repository with the mainline written down, so the hook reads it rather than guessing, and a
// directory holding the only commands it may find.
function setup ({ answer = null, verify = null } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'ward-push-'))
  const bin = join(dir, 'bin')
  mkdirSync(bin)
  symlinkSync(GIT, join(bin, 'git'))
  execFileSync('git', ['init', '-q', '-b', 'main', '.'], { cwd: dir })
  execFileSync('git', ['config', 'ward.mainline', 'main'], { cwd: dir })
  if (verify) execFileSync('git', ['config', 'ward.verify', verify], { cwd: dir })
  if (answer !== null) {
    const called = join(dir, 'gh-was-called')
    writeFileSync(join(bin, 'gh'), `#!/bin/sh\n: > "${called}"\nprintf '%s' ${JSON.stringify(answer)}\n`)
    chmodSync(join(bin, 'gh'), 0o755)
  }
  return { dir, bin, called: join(dir, 'gh-was-called') }
}

// /bin/sh by its path, not by name: PATH here holds only what the hook may find, and a shell
// looked up through that PATH cannot be started at all.
const push = ({ dir, bin }, stdin, env = {}) => {
  try {
    const out = execFileSync('/bin/sh', [HOOK, 'origin', 'git@example.invalid:x/y.git'], {
      cwd: dir, input: stdin, encoding: 'utf8', stdio: 'pipe',
      env: { PATH: bin, HOME: dir, ...env },
    })
    return { ok: true, out }
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

const line = (ref, sha = SHA) => `refs/heads/x ${sha} ${ref} ${'b'.repeat(40)}\n`

test('a push that is not the mainline passes, and the verdict is never asked for', () => {
  const s = setup({ answer: '' })
  const r = push(s, line('refs/heads/some-branch'))
  assert.equal(r.ok, true, r.out)
  assert.equal(existsSync(s.called), false, 'gh was consulted for a branch this gate is not about')
})

test('a mainline push whose commit CI passed goes through', () => {
  const s = setup({ answer: 'completed success\n' })
  const r = push(s, line('refs/heads/main'))
  assert.equal(r.ok, true, r.out)
  assert.equal(existsSync(s.called), true, 'the verdict was not read at all')
})

test('a mainline push CI has never seen is refused, and the refusal says how to get the verdict', () => {
  const s = setup({ answer: '' })
  const r = push(s, line('refs/heads/main'))
  assert.equal(r.ok, false, 'a commit no run has touched was pushed to the mainline')
  assert.match(r.out, /CI has never run on/)
  assert.match(r.out, /git push origin main:refs\/heads\/preview/)
  // The sha, because a run picked by branch can be the previous one on that branch - which is the
  // trap this gate exists to close, and the refusal must not hand it back as the remedy.
  assert.match(r.out, new RegExp(SHA))
  assert.doesNotMatch(r.out, /--branch/)
})

test('the verification branch in the refusal is the one this repository recorded', () => {
  const s = setup({ answer: '', verify: 'staging' })
  const r = push(s, line('refs/heads/main'))
  assert.equal(r.ok, false)
  assert.match(r.out, /git push origin main:refs\/heads\/staging/)
})

test('a run still going is not a verdict', () => {
  const s = setup({ answer: 'in_progress none\n' })
  const r = push(s, line('refs/heads/main'))
  assert.equal(r.ok, false, 'a push went out while its only run was still going')
  assert.match(r.out, /did not pass it/)
  assert.match(r.out, /in_progress/)
})

test('a failed run is reported with what it said', () => {
  const s = setup({ answer: 'completed failure\n' })
  const r = push(s, line('refs/heads/main'))
  assert.equal(r.ok, false)
  assert.match(r.out, /completed failure/)
})

test('a verdict that cannot be read is a refusal, not a pass', () => {
  const s = setup()
  const r = push(s, line('refs/heads/main'))
  assert.equal(r.ok, false, 'the gate passed a push whose verdict it could not read')
  assert.match(r.out, /cannot be read/)
  assert.match(r.out, /gh is not installed/)
})

test('deleting the mainline is refused', () => {
  const s = setup({ answer: 'completed success\n' })
  const r = push(s, line('refs/heads/main', ZERO))
  assert.equal(r.ok, false, 'the mainline was deleted')
  assert.match(r.out, /deletes main/)
})

test('the gate names its own lift, and the lift works', () => {
  const s = setup({ answer: '' })
  const refused = push(s, line('refs/heads/main'))
  assert.match(refused.out, /WARD_SKIP_GATE=1/)
  const lifted = push(s, line('refs/heads/main'), { WARD_SKIP_GATE: '1' })
  assert.equal(lifted.ok, true, lifted.out)
})

test('one refused ref refuses the push even when another ref is fine', () => {
  const s = setup({ answer: '' })
  const r = push(s, line('refs/heads/some-branch') + line('refs/heads/main'))
  assert.equal(r.ok, false, 'the mainline rode along with a branch that needed no verdict')
})
