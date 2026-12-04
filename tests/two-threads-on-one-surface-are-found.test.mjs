// `R19` is about two changes to one surface being open at the same time. While they are open they
// are branches in one checkout and nothing outside it can see them; once they close they are two
// merges whose intervals overlap, which is readable from the log for good.
//
// Every date here is set explicitly. The whole measure is made of commit dates, so a case that let
// the clock supply them would be asserting that two commits a few milliseconds apart are ordered -
// which is the one thing about this measure worth not trusting.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))
const RUN = join(WARD, 'checks', 'run.mjs')
const CHECK = 'one-thread-at-a-time-per-area'

// A fixed point, so every interval in a case is readable against it rather than against now.
const T = 1700000000
const at = t => `@${T + t} +0000`

const git = (dir, when, ...args) =>
  execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], {
    encoding: 'utf8',
    stdio: 'pipe',
    env: { ...process.env, GIT_AUTHOR_DATE: at(when), GIT_COMMITTER_DATE: at(when) },
  }).trim()

function repo () {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-threads-')))
  git(dir, 0, 'init', '-q', '-b', 'main', '.')
  writeFileSync(join(dir, 'a.md'), 'one\n')
  git(dir, 0, 'add', '-A')
  git(dir, 0, 'commit', '-qm', 'chore/base: the first commit')
  return dir
}

// One thread: cut at `open`, one commit on it, merged at `close`.
function thread (dir, { area, name, open, close }) {
  git(dir, open, 'checkout', '-q', '-b', name, 'main')
  writeFileSync(join(dir, `${name.replace(/\//g, '-')}.md`), `${name}\n`)
  git(dir, open, 'add', '-A')
  git(dir, open, 'commit', '-qm', `fix/${area}: ${name}`)
  git(dir, close, 'checkout', '-q', 'main')
  git(dir, close, 'merge', '--no-ff', '-q', '-m', `merge/${area}: ${name}`, name)
}

const audit = root => {
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, CHECK], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root } }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('two threads open at once on one surface are found, after both have closed', () => {
  const dir = repo()
  thread(dir, { area: 'pages', name: 'fix/first', open: 100, close: 400 })
  thread(dir, { area: 'pages', name: 'fix/second', open: 200, close: 500 })
  const r = audit(dir)
  assert.equal(r.refused, true, `two threads on one surface read as one at a time:\n${r.out}`)
  assert.match(r.out, /were both open on pages at once/)
  assert.match(r.out, /fix\/second/)
})

test('two threads on different surfaces at once are fine, which is the point of per-area', () => {
  const dir = repo()
  thread(dir, { area: 'pages', name: 'fix/first', open: 100, close: 400 })
  thread(dir, { area: 'gates', name: 'fix/second', open: 200, close: 500 })
  const r = audit(dir)
  assert.equal(r.refused, false, `two unrelated surfaces were refused:\n${r.out}`)
})

test('two threads on one surface one after the other are fine', () => {
  const dir = repo()
  thread(dir, { area: 'pages', name: 'fix/first', open: 100, close: 200 })
  thread(dir, { area: 'pages', name: 'fix/second', open: 300, close: 400 })
  const r = audit(dir)
  assert.equal(r.refused, false, `a finished thread was counted as still open:\n${r.out}`)
})

// A merge this check cannot place is a blind spot, and a blind spot reports nothing.
test('a merge whose subject names no area is refused rather than skipped', () => {
  const dir = repo()
  git(dir, 100, 'checkout', '-q', '-b', 'fix/claim', 'main')
  writeFileSync(join(dir, 'b.md'), 'two\n')
  git(dir, 100, 'add', '-A')
  git(dir, 100, 'commit', '-qm', 'fix/pages: a claim')
  git(dir, 200, 'checkout', '-q', 'main')
  git(dir, 200, 'merge', '--no-ff', '-q', '-m', "Merge branch 'fix/claim'", 'fix/claim')
  const r = audit(dir)
  assert.equal(r.refused, true, `a merge naming no surface passed unmeasured:\n${r.out}`)
  assert.match(r.out, /names no area/)
})

test('this repository is green, and the pair it excepts is named one commit at a time', () => {
  const r = audit(WARD)
  assert.equal(r.refused, false, r.out)
})
