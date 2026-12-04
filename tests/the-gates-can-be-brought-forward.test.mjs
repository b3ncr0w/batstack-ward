// The gates are copied into a product, so a product keeps the version it was given and nothing in
// it can tell that a newer one exists. --update is what moves them, and it has one judgement to
// make per file: whether the difference it is looking at was made by this base or by the product.
// Getting that backwards overwrites somebody's work, which is why every case below asserts the
// file's content afterwards and not only what the run said about it.
//
// The older version is built inside a clone of this base rather than taken from its real history,
// so no case depends on a sha that only exists today.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, appendFileSync, existsSync, rmSync, chmodSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = join(fileURLToPath(import.meta.url), '..', '..')

const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim()

const run = (ward, args) => {
  try {
    return { ok: true, out: execFileSync('bash', [join(ward, 'bin', 'ward-init'), ...args], { encoding: 'utf8', stdio: 'pipe' }) }
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

// A clone of this base carrying one earlier version of itself: pre-merge-commit with a line this
// base does not have, and no pre-push at all - the shape of a product seeded before either landed.
//
// Both commits are written from THIS WORKING TREE and not from what the clone checked out. The
// acceptance gate runs this suite with the merge staged, so HEAD is still the version before the
// change: a clone of HEAD tests the installer as it was, which is the one version this case is not
// about. Reading the working tree is what makes the gate judge the change in front of it.
const OWNED = [
  '.githooks/commit-msg',
  '.githooks/pre-commit',
  '.githooks/pre-merge-commit',
  '.githooks/pre-push',
  'bin/ward-init',
]

function baseWithAnOlderVersion () {
  const dir = mkdtempSync(join(tmpdir(), 'ward-base-'))
  const clone = join(dir, 'ward')
  execFileSync('git', ['clone', '-q', WARD, clone], { stdio: 'pipe' })
  git(clone, ['config', 'user.email', 't@example.invalid'])
  git(clone, ['config', 'user.name', 'test'])

  const wt = rel => readFileSync(join(WARD, rel), 'utf8')
  const lay = () => {
    for (const rel of OWNED) {
      writeFileSync(join(clone, rel), wt(rel))
      chmodSync(join(clone, rel), 0o755)
    }
  }

  // The older version comes FIRST and the current one is committed on top of it. Built the other
  // way round, the newer state sits in the past and the update has nothing to bring forward - which
  // is a fixture that passes every assertion about doing nothing.
  lay()
  appendFileSync(join(clone, '.githooks', 'pre-merge-commit'), '\n# an older line\n')
  rmSync(join(clone, '.githooks', 'pre-push'))
  // A version that shipped no pre-push did not name one either. Leaving the name in the list makes
  // the older installer die on a file that is not there, which is a broken fixture and not a case.
  writeFileSync(join(clone, 'bin', 'ward-init'), wt('bin/ward-init').replace(' pre-push"', '"'))
  git(clone, ['add', '-A'])
  git(clone, ['commit', '-q', '-m', 'chore/gates: an earlier version of this base', '--no-verify'])
  const older = git(clone, ['rev-parse', '--short', 'HEAD'])

  lay()
  git(clone, ['add', '-A'])
  git(clone, ['commit', '-q', '-m', 'chore/gates: this base as it stands', '--no-verify'])
  const tip = git(clone, ['rev-parse', '--short', 'HEAD'])

  return { dir, clone, tip, older }
}

const product = () => {
  const dir = mkdtempSync(join(tmpdir(), 'ward-product-'))
  git(dir, ['init', '-q', '-b', 'main', '.'])
  git(dir, ['config', 'user.email', 't@example.invalid'])
  git(dir, ['config', 'user.name', 'test'])
  writeFileSync(join(dir, 'a.md'), 'one\n')
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])
  return dir
}

test('an install records which version of this base the copies came from', () => {
  const p = product()
  const r = run(WARD, [p])
  assert.equal(r.ok, true, r.out)
  const head = git(WARD, ['rev-parse', '--short', 'HEAD'])
  assert.equal(git(p, ['config', '--get', 'ward.base']), head)
  assert.match(r.out, /set\s+ward\.base/)
})

test('an update with nothing recorded refuses, and names the command that records it', () => {
  const p = product()
  run(WARD, [p])
  git(p, ['config', '--unset', 'ward.base'])
  const r = run(WARD, ['--update', p])
  assert.equal(r.ok, false, 'a product with no recorded version was updated anyway')
  assert.match(r.out, /records no ward\.base/)
  assert.match(r.out, /config ward\.base <that sha>/)
})

test('an update against a version this base does not have refuses', () => {
  const p = product()
  run(WARD, [p])
  git(p, ['config', 'ward.base', 'f'.repeat(40)])
  const r = run(WARD, ['--update', p])
  assert.equal(r.ok, false, 'a comparison was made against a version that is not here')
  assert.match(r.out, /no such commit/)
})

test('a product seeded from an older version gets what it never had, and keeps what it changed', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()

  // Seeded from the older version, then one gate made the product's own.
  git(clone, ['checkout', '-q', older])
  assert.equal(run(clone, [p]).ok, true)
  assert.equal(existsSync(join(p, '.githooks', 'pre-push')), false, 'the older version shipped a pre-push')
  appendFileSync(join(p, '.githooks', 'commit-msg'), '\n# this product edited this\n')
  const edited = readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8')

  git(clone, ['checkout', '-q', tip])
  const r = run(clone, ['--update', p])
  assert.equal(r.ok, true, r.out)

  assert.match(r.out, /added\s+\.githooks\/pre-push/)
  assert.match(r.out, /updated\s+\.githooks\/pre-merge-commit/)
  assert.match(r.out, new RegExp(`kept\\s+\\.githooks/commit-msg - changed in this product since ${older}`))

  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-push'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-push'), 'utf8'),
    'the gate the product never had did not arrive',
  )
  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-merge-commit'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-merge-commit'), 'utf8'),
    'the gate this base changed was not brought forward',
  )
  assert.equal(readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8'), edited, "the product's own edit was overwritten")
  assert.equal(git(p, ['config', '--get', 'ward.base']), git(clone, ['rev-parse', '--short', 'HEAD']))
})

test('an update leaves the starters and the product own rules alone', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])

  const watched = ['docs/principles.md', 'docs/decisions.md', '.github/workflows/check.yml', 'checks/all.mjs']
    .filter(rel => existsSync(join(p, rel)))
  assert.ok(watched.length > 0, 'the install seeded none of the files this case is about')
  const before = watched.map(rel => readFileSync(join(p, rel), 'utf8'))

  git(clone, ['checkout', '-q', tip])
  const r = run(clone, ['--update', p])
  assert.equal(r.ok, true, r.out)
  watched.forEach((rel, i) => {
    assert.equal(readFileSync(join(p, rel), 'utf8'), before[i], `${rel} was rewritten by an update`)
  })
  assert.match(r.out, /Only the gates are brought forward/)
})

test('a second update says it is already there and moves nothing', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  run(clone, ['--update', p])

  const r = run(clone, ['--update', p])
  assert.equal(r.ok, true, r.out)
  assert.match(r.out, /already at/)
  assert.doesNotMatch(r.out, /updated\s+\.githooks|added\s+\.githooks/)
})
