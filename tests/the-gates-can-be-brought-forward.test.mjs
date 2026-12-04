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
import { mkdtempSync, readFileSync, writeFileSync, appendFileSync, existsSync, rmSync, chmodSync, mkdirSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = join(fileURLToPath(import.meta.url), '..', '..')

const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim()

// git exits 1 for a value that is not set, which is an answer and not a failure.
const cfg = (cwd, key) => { try { return git(cwd, ['config', '--get', key]) } catch { return '' } }
const unset = (cwd, key) => { try { git(cwd, ['config', '--unset', key]) } catch { /* not set */ } }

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
  'skill/update',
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

test('an install records the version only when every gate is this base current one', () => {
  const p = product()
  const r = run(WARD, [p])
  assert.equal(r.ok, true, r.out)
  const head = git(WARD, ['rev-parse', '--short', 'HEAD'])
  assert.equal(cfg(p, 'ward.base'), head)
})

test('an install over older gates records no version, and names the gates that are not current', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])

  // The run that keeps a file is not the run that delivered it. A sha stamped over kept files says
  // the product is current while it holds the version every fix since was made to.
  const r = run(clone, [p])
  assert.equal(r.ok, true, r.out)
  assert.match(r.out, /unset\s+ward\.base/)
  assert.match(r.out, /these gates are not this base's current ones:.*pre-merge-commit/)
  assert.match(r.out, /ward-init --update/)
  assert.equal(cfg(p, 'ward.base').length, 0)
})

test('an update needs no recorded version, because the bytes say where a file came from', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  // A product from before any of this was recorded. The older install wrote the value that was
  // true then; what is being asserted here is that the update does not need it at all.
  unset(p, 'ward.base')

  const r = run(clone, ['--update', p])
  assert.equal(r.ok, true, r.out)
  assert.match(r.out, /unrecorded, which decides nothing/)
  assert.match(r.out, /updated\s+\.githooks\/pre-merge-commit/)
  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-merge-commit'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-merge-commit'), 'utf8'),
  )
})

test('a recorded version claiming the product is current does not stop the update', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  // The field case: a value written over kept files, saying this product is at the tip when the
  // gate in it is the one from before the fix.
  git(p, ['config', 'ward.base', tip])

  const r = run(clone, ['--update', p])
  assert.equal(r.ok, true, r.out)
  assert.match(r.out, /updated\s+\.githooks\/pre-merge-commit/)
  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-merge-commit'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-merge-commit'), 'utf8'),
    'a recorded version was believed over the bytes',
  )
})

test('a gate the product wrote is kept however the recorded version reads', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  appendFileSync(join(p, '.githooks', 'commit-msg'), '\n# this product wrote this\n')
  const ours = readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8')
  git(clone, ['checkout', '-q', tip])

  const r = run(clone, ['--update', p])
  assert.equal(r.ok, true, r.out)
  assert.match(r.out, /kept\s+\.githooks\/commit-msg - these bytes are not a version this base shipped/)
  assert.equal(readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8'), ours, "the product's own gate was overwritten")
  assert.match(r.out, /unset\s+ward\.base/)
  assert.equal(cfg(p, 'ward.base').length, 0, 'a version was recorded over a gate the product owns')
})

test('the skill reaches the installer from inside a product, with no argument', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])

  // From a directory inside the repository, which is where the work is, and through the script the
  // skill directory carries rather than through a path to the base nobody is told.
  const deep = join(p, 'deep', 'inside')
  mkdirSync(deep, { recursive: true })
  const out = execFileSync('sh', [join(clone, 'skill', 'update')], { cwd: deep, encoding: 'utf8', stdio: 'pipe' })
  assert.match(out, /updated\s+\.githooks\/pre-merge-commit/)
  // realpath, because the temporary directory is reached through a symlink on this platform and
  // git reports the repository it resolved to.
  assert.match(out, new RegExp(`--update ${realpathSync(p)}`), 'it updated a directory inside the repository rather than the repository')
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
  assert.match(r.out, /kept\s+\.githooks\/commit-msg - these bytes are not a version this base shipped/)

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
  // No version is recorded, and that is the point: one gate here is the product's own, so no single
  // sha describes these files and a sha that claimed to would be the field defect again.
  assert.equal(cfg(p, 'ward.base'), '')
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
  assert.match(r.out, /0 brought forward, 0 left as this product's own\./)
  assert.doesNotMatch(r.out, /updated\s+\.githooks|added\s+\.githooks/)
})
