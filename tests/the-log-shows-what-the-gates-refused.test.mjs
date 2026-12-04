// The two gates that hold the commit convention and the mainline live in a clone, so there are
// three ways a commit lands without either running: the clone never had them installed, the gate
// was lifted by name for one act, or the product arrived on another machine with the files and
// none of the config that runs them. All three are invisible in the repository afterwards, and all
// three leave the commit itself in the log.
//
// So the audit is checked against commits made with the gates deliberately out of the way - which
// is the only state it exists for. Each case builds a repository, puts a commit in it the way one
// of those three routes would, and reads what the audit says about the log.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))
const RUN = join(WARD, 'checks', 'run.mjs')
const CHECK = 'the-log-obeys-the-gates'

// A repository with the gate present as a file and never installed as a hook, which is the state
// of every clone of a gated product.
function repo () {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-log-')))
  mkdirSync(join(dir, '.githooks'), { recursive: true })
  copyFileSync(join(WARD, '.githooks', 'commit-msg'), join(dir, '.githooks', 'commit-msg'))
  git(dir, 'init', '-q', '-b', 'main', '.')
  commit(dir, 'chore/repo: the first commit')
  return dir
}

const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args],
    { encoding: 'utf8', stdio: 'pipe' }).trim()

let n = 0
const commit = (dir, subject) => {
  writeFileSync(join(dir, `f${n++}.md`), `${subject}\n`)
  git(dir, 'add', '-A')
  return git(dir, 'commit', '-qm', subject)
}

const audit = root => {
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, CHECK], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root } }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('a subject the gate would have refused is found in the log afterwards', () => {
  const dir = repo()
  commit(dir, 'Fixed the thing.')
  const r = audit(dir)
  assert.equal(r.refused, true, `the audit passed a subject no gate ever saw:\n${r.out}`)
  assert.match(r.out, /does not carry the convention/)
  assert.match(r.out, /Fixed the thing\./)
})

test('a plain commit that reached the mainline is found', () => {
  const dir = repo()
  commit(dir, 'fix/repo: a claim that nothing judged')
  const r = audit(dir)
  assert.equal(r.refused, true)
  assert.match(r.out, /is on main and is not a merge/)
})

test('a merge is not judged as a plain commit, so its own type is not refused', () => {
  const dir = repo()
  git(dir, 'checkout', '-q', '-b', 'fix/a-claim')
  commit(dir, 'fix/repo: a claim')
  git(dir, 'checkout', '-q', 'main')
  git(dir, 'merge', '--no-ff', '-q', '-m', 'merge/repo: a claim', 'fix/a-claim')
  const r = audit(dir)
  assert.equal(r.refused, false, `a real merge was read as a plain commit:\n${r.out}`)
})

// THE HISTORY A REPOSITORY WROTE BEFORE IT ADOPTED ANY OF THIS. Every commit of it was written
// under no convention, so an audit with no starting point refuses all of them - and a gate that is
// red on day one gets lifted rather than fixed. The case holds both halves of the claim: the same
// log, red with no starting point and green with one.
test('a history written before the keepers is not audited, once a starting point is recorded', () => {
  const dir = repo()
  commit(dir, 'Fixed the thing.')
  const start = git(dir, 'rev-parse', 'HEAD')
  git(dir, 'checkout', '-q', '-b', 'fix/a-claim')
  commit(dir, 'fix/repo: a claim')
  git(dir, 'checkout', '-q', 'main')
  git(dir, 'merge', '--no-ff', '-q', '-m', 'merge/repo: a claim', 'fix/a-claim')

  assert.equal(audit(dir).refused, true, 'this case never managed to make the old history red')

  mkdirSync(join(dir, 'checks'), { recursive: true })
  writeFileSync(join(dir, 'checks', 'audit-from'), `# the commit these keepers arrived after\n${start}\n`)
  const r = audit(dir)
  assert.equal(r.refused, false, `the history before the starting point was audited anyway:\n${r.out}`)
})

// The one answer a keeper must never give is green over nothing read, and a starting point the
// repository does not have bounds every walk here to nothing.
test('a starting point this repository does not have is refused, not read as an empty log', () => {
  const dir = repo()
  commit(dir, 'Fixed the thing.')
  mkdirSync(join(dir, 'checks'), { recursive: true })
  writeFileSync(join(dir, 'checks', 'audit-from'), '0123456789012345678901234567890123456789\n')
  const r = audit(dir)
  assert.equal(r.refused, true, `a starting point that is not here read as a clean log:\n${r.out}`)
  assert.match(r.out, /is not a commit in this repository/)
})

// A STASH IS NOT A COMMIT SOMEBODY WROTE. git keeps its own refs under `refs/`, and `refs/stash`
// points at commits git writes itself, with subjects of its own shape. The walk asked for `--all`,
// which is every ref under `refs/`, so a stash in the working tree made this audit refuse a merge
// over a commit no gate was ever going to see - and the message named git's own wording as a
// broken convention.
test('a stash in the working tree is not read as a commit that broke the convention', () => {
  const dir = repo()
  writeFileSync(join(dir, 'in-progress.md'), 'half of something\n')
  git(dir, 'add', '-A')
  git(dir, 'stash', 'push', '-m', 'half of something')
  assert.match(git(dir, 'stash', 'list'), /half of something/, 'this case never managed to make a stash')
  const r = audit(dir)
  assert.equal(r.refused, false, `a commit git wrote for a stash was audited as somebody's work:\n${r.out}`)
})

test('the mainline is the branch the repository recorded, not a guess', () => {
  const dir = repo()
  git(dir, 'branch', '-m', 'trunk')
  git(dir, 'config', 'ward.mainline', 'trunk')
  commit(dir, 'fix/repo: a claim that nothing judged')
  const r = audit(dir)
  assert.equal(r.refused, true)
  assert.match(r.out, /is on trunk and is not a merge/)
})

// The state of every CI checkout: the mainline is fetched under a remote-tracking ref and the
// branch in hand is another one. The first run of this check there found no local branch of that
// name, walked nothing and reported ok - a keeper green over an empty reading, which is the one
// answer it exists to refuse.
test('a checkout where no ref holds the mainline is refused, not quietly skipped', () => {
  const dir = repo()
  commit(dir, 'fix/repo: a claim that nothing judged')
  git(dir, 'branch', '-m', 'verification')
  const r = audit(dir)
  assert.equal(r.refused, true, `the graph half read nothing and called it obedient:\n${r.out}`)
  assert.match(r.out, /no ref here holds main/)
})

test('the mainline is read from a remote-tracking ref where that is the only one holding it', () => {
  const dir = repo()
  git(dir, 'checkout', '-q', '-b', 'fix/a-claim')
  commit(dir, 'fix/repo: a claim that nothing judged')
  git(dir, 'checkout', '-q', 'main')
  git(dir, 'merge', '--no-ff', '-q', '-m', 'merge/repo: a claim', 'fix/a-claim')
  commit(dir, 'fix/repo: a second claim that nothing judged')

  // A clone of it on another branch, which is what the runner has in hand.
  const out = realpathSync(mkdtempSync(join(tmpdir(), 'ward-remote-')))
  execFileSync('git', ['clone', '-q', `file://${dir}`, join(out, 'c')], { stdio: 'pipe' })
  git(join(out, 'c'), 'checkout', '-q', '-b', 'verification')
  git(join(out, 'c'), 'branch', '-q', '-D', 'main')
  const r = audit(join(out, 'c'))
  assert.equal(r.refused, true, `the mainline was there to read and nothing read it:\n${r.out}`)
  assert.match(r.out, /is on main and is not a merge/)
})

test('a shallow checkout is refused rather than passed', () => {
  const dir = repo()
  git(dir, 'checkout', '-q', '-b', 'fix/a-claim')
  commit(dir, 'fix/repo: a claim')
  git(dir, 'checkout', '-q', 'main')
  git(dir, 'merge', '--no-ff', '-q', '-m', 'merge/repo: a claim', 'fix/a-claim')

  const thin = realpathSync(mkdtempSync(join(tmpdir(), 'ward-thin-')))
  execFileSync('git', ['clone', '-q', '--depth', '1', `file://${dir}`, join(thin, 'c')], { stdio: 'pipe' })
  const r = audit(join(thin, 'c'))
  assert.equal(r.refused, true, 'a log that is not the log was read as obedient')
  assert.match(r.out, /shallow/)
})

test('a directory that is not a repository of its own is refused, not answered for by the one above it', () => {
  const dir = repo()
  const inside = join(dir, 'vendor', 'something')
  mkdirSync(inside, { recursive: true })
  const r = audit(inside)
  assert.equal(r.refused, true, 'the outer repository answered for a directory inside it')
  assert.match(r.out, /not the root of a git repository/)
})

// The exception on this repository's own first commit is load-bearing rather than decoration: the
// gate does refuse that subject, and the audit is green only because the commit is named.
test('this repository is green, and the commit it excepts really would be refused', () => {
  const r = audit(WARD)
  assert.equal(r.refused, false, r.out)

  // The sha is taken from the exceptions file, which is where the check takes it from too. Asking
  // a branch by name for it is what broke this on the runner: CI checks out the verification
  // branch, there is no local `main` there, and the test failed for the branch rather than for
  // anything about the exception.
  const root = readFileSync(join(WARD, 'checks', `${CHECK}.exceptions`), 'utf8')
    .split('\n').map(l => l.trim()).find(l => l && !l.startsWith('#'))
  const subject = git(WARD, 'log', '-1', '--format=%s', root)
  const dir = mkdtempSync(join(tmpdir(), 'ward-root-'))
  const message = join(dir, 'COMMIT_EDITMSG')
  writeFileSync(message, `${subject}\n`)
  assert.throws(
    () => execFileSync('sh', [join(WARD, '.githooks', 'commit-msg'), message], { cwd: WARD, stdio: 'pipe', env: { ...process.env, WARD_SKIP_SUBJECT: '', WARD_SKIP_GATE: '', WARD_PARENTS: '1' } }),
    'the excepted commit passes the gate, so the exception says nothing',
  )
})
