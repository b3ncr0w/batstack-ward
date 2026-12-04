// The gates are the only part of this base that enforces anything, and until now nothing asserted
// that they do. A hook that exits 0 by accident - a renamed path, a quoting slip, an early return
// added while fixing something else - looks exactly like a repository with no rule in it.
//
// Each case runs git for real, in a temporary repository with the hooks linked as install.sh links
// them, because what is being asserted is git's behaviour and not the script's text.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, symlinkSync, mkdirSync, appendFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HOOKS = join(fileURLToPath(import.meta.url), '..', '..', '.githooks')

const git = (cwd, args, env = {}) => {
  try {
    return { ok: true, out: execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe', // The gates read their own bypasses from the environment, so a shell that exported one would
    // otherwise make every case here pass without a gate having decided anything.
    env: { ...process.env, WARD_SKIP_SUBJECT: '', WARD_SKIP_GATE: '', ...env } }) }
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

// core.hooksPath may be set globally to a dispatcher. The point here is this repository's hooks, so
// it is pointed straight at them and the dispatcher is out of the picture.
const repo = () => {
  const dir = mkdtempSync(join(tmpdir(), 'ward-gate-'))
  git(dir, ['init', '-q', '-b', 'main', '.'])
  mkdirSync(join(dir, '.git', 'ward-hooks'))
  for (const h of ['commit-msg', 'pre-commit', 'pre-merge-commit']) {
    symlinkSync(join(HOOKS, h), join(dir, '.git', 'ward-hooks', h))
  }
  git(dir, ['config', 'core.hooksPath', '.git/ward-hooks'])
  git(dir, ['config', 'user.email', 't@example.invalid'])
  git(dir, ['config', 'user.name', 'test'])
  git(dir, ['config', 'merge.ff', 'false'])
  appendFileSync(join(dir, 'a.md'), 'one\n')
  git(dir, ['add', '-A'])
  return dir
}

const commit = (dir, subject, env) => {
  appendFileSync(join(dir, 'a.md'), `${subject}\n`)
  git(dir, ['add', '-A'])
  return git(dir, ['commit', '-m', subject], env)
}

test('the first commit of a repository is allowed, because it has no branch to come from', () => {
  const dir = repo()
  const r = git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  assert.ok(r.ok, r.out)
  rmSync(dir, { recursive: true, force: true })
})

test('a plain commit onto the mainline is refused', () => {
  const dir = repo()
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  const r = commit(dir, 'fix/repo: a second line is appended')
  assert.ok(!r.ok, 'the commit was allowed')
  assert.match(r.out, /being made directly on main/)
  assert.equal(git(dir, ['rev-list', '--count', 'HEAD']).out.trim(), '1')
  rmSync(dir, { recursive: true, force: true })
})

test('the same commit is allowed on a branch, and allowed on the mainline by the named lift', () => {
  const dir = repo()
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  git(dir, ['switch', '-q', '-c', 'fix/second'])
  assert.ok(commit(dir, 'fix/repo: a second line is appended').ok)
  git(dir, ['switch', '-q', 'main'])
  assert.ok(commit(dir, 'fix/repo: a third line is appended', { WARD_SKIP_GATE: '1' }).ok)
  rmSync(dir, { recursive: true, force: true })
})

test('a subject typed as a merge is refused when no merge is in progress', () => {
  const dir = repo()
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  const r = commit(dir, 'merge/repo: a second line is appended', { WARD_SKIP_GATE: '1' })
  assert.ok(!r.ok, 'the commit was allowed')
  assert.match(r.out, /no merge is in progress/)
  rmSync(dir, { recursive: true, force: true })
})

test('a subject without the convention is refused', () => {
  const dir = repo()
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  const r = commit(dir, 'Second line', { WARD_SKIP_GATE: '1' })
  assert.ok(!r.ok, 'the commit was allowed')
  assert.match(r.out, /does not carry the convention/)
  rmSync(dir, { recursive: true, force: true })
})

test('a merge the acceptance gate refused cannot be completed by hand', () => {
  const dir = repo()
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  git(dir, ['switch', '-q', '-c', 'fix/second'])
  commit(dir, 'fix/repo: a second line is appended')
  git(dir, ['switch', '-q', 'main'])
  // The gate runs the checks and the suite of the repository it stands in; this one has neither,
  // so node fails and the gate refuses. What is asserted is what happens next.
  const merge = git(dir, ['merge', '--no-ff', '-m', 'merge/repo: a second line is appended', 'fix/second'])
  assert.ok(!merge.ok, 'the merge was allowed')
  const byHand = git(dir, ['commit', '-m', 'merge/repo: a second line is appended'])
  assert.ok(!byHand.ok, 'the merge was completed by hand')
  assert.equal(git(dir, ['rev-list', '--count', 'HEAD']).out.trim(), '1')
  rmSync(dir, { recursive: true, force: true })
})

test('the gate guards the branch the repository names, not the word main', () => {
  const dir = repo()
  git(dir, ['branch', '-m', 'main', 'master'])
  git(dir, ['config', 'ward.mainline', 'master'])
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  const r = commit(dir, 'fix/repo: a second line is appended')
  assert.ok(!r.ok, 'the commit was allowed on a mainline called master')
  assert.match(r.out, /being made directly on master/)
  rmSync(dir, { recursive: true, force: true })
})

test('a suite command that matches no file refuses the merge rather than passing it', () => {
  const dir = repo()
  // The gate runs the checks first, so it needs one that passes to reach the suite step at all.
  mkdirSync(join(dir, 'checks'))
  writeFileSync(join(dir, 'checks', 'run.mjs'), 'process.exit(0)\n')
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  git(dir, ['switch', '-q', '-c', 'fix/second'])
  commit(dir, 'fix/repo: a second line is appended')
  git(dir, ['switch', '-q', 'main'])
  const r = git(dir, ['merge', '--no-ff', '-m', 'merge/repo: a second line is appended', 'fix/second'])
  assert.ok(!r.ok, 'the merge was allowed with no test file in the tree')
  assert.match(r.out, /matches no file/)
  assert.equal(git(dir, ['rev-list', '--count', 'HEAD']).out.trim(), '1')
  rmSync(dir, { recursive: true, force: true })
})

test('the gate runs the suite the repository records, and names it when it fails', () => {
  const dir = repo()
  mkdirSync(join(dir, 'checks'))
  writeFileSync(join(dir, 'checks', 'run.mjs'), 'process.exit(0)\n')
  git(dir, ['config', 'ward.suite', 'exit 3'])
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  git(dir, ['switch', '-q', '-c', 'fix/second'])
  commit(dir, 'fix/repo: a second line is appended')
  git(dir, ['switch', '-q', 'main'])
  const r = git(dir, ['merge', '--no-ff', '-m', 'merge/repo: a second line is appended', 'fix/second'])
  assert.ok(!r.ok, 'the merge was allowed with a failing suite')
  assert.match(r.out, /Run: exit 3/)
  rmSync(dir, { recursive: true, force: true })
})

test('a check command that is not there refuses the merge rather than skipping it', () => {
  const dir = repo()
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  git(dir, ['switch', '-q', '-c', 'fix/second'])
  commit(dir, 'fix/repo: a second line is appended')
  git(dir, ['switch', '-q', 'main'])
  const r = git(dir, ['merge', '--no-ff', '-m', 'merge/repo: a second line is appended', 'fix/second'])
  assert.ok(!r.ok, 'the merge was allowed with no check runner in the tree')
  assert.match(r.out, /no check command is recorded and the default is not here/)
  assert.equal(git(dir, ['rev-list', '--count', 'HEAD']).out.trim(), '1')
  rmSync(dir, { recursive: true, force: true })
})

test('the gate runs the checks the repository records, and names them when they fail', () => {
  const dir = repo()
  git(dir, ['config', 'ward.checks', 'exit 4'])
  git(dir, ['commit', '-m', 'chore/repo: the keepers are in place'])
  git(dir, ['switch', '-q', '-c', 'fix/second'])
  commit(dir, 'fix/repo: a second line is appended')
  git(dir, ['switch', '-q', 'main'])
  const r = git(dir, ['merge', '--no-ff', '-m', 'merge/repo: a second line is appended', 'fix/second'])
  assert.ok(!r.ok, 'the merge was allowed with failing checks')
  assert.match(r.out, /Ran: exit 4/)
  rmSync(dir, { recursive: true, force: true })
})
