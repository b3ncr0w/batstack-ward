// A refactor is the one kind of change whose point is that nothing changes, so it is the one type
// whose proof is subtraction: the suite is untouched and still green. The type is the declaration,
// and these are the two places it is held - the gate, from the staged files, where it can still be
// refused, and the check over the log, where a commit made in a clone with no hooks still answers.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))
const RUN = join(WARD, 'checks', 'run.mjs')
const CHECK = 'a-refactor-leaves-the-suite-alone'

const git = (dir, ...args) => {
  try {
    return { ok: true, out: execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], {
      encoding: 'utf8',
      stdio: 'pipe',
      // The gates read their bypasses from the environment; a shell that exported one would make
      // every case here pass without a gate having decided anything.
      env: { ...process.env, WARD_SKIP_SUBJECT: '', WARD_SKIP_GATE: '' },
    }) }
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

// With the gates git runs installed, as install.sh installs them. Work happens on a branch, which
// is what pre-commit is for.
function repo ({ gated }) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-refactor-')))
  mkdirSync(join(dir, 'tests'), { recursive: true })
  mkdirSync(join(dir, 'src'), { recursive: true })
  if (gated) {
    mkdirSync(join(dir, '.githooks'), { recursive: true })
    for (const hook of ['commit-msg', 'pre-commit']) {
      copyFileSync(join(WARD, '.githooks', hook), join(dir, '.githooks', hook))
    }
  }
  git(dir, 'init', '-q', '-b', 'main', '.')
  if (gated) git(dir, 'config', 'core.hooksPath', '.githooks')
  writeFileSync(join(dir, 'src', 'a.mjs'), 'export const one = () => 1\n')
  writeFileSync(join(dir, 'tests', 'a.test.mjs'), 'assert.equal(one(), 1)\nassert.equal(two(), 2)\n')
  git(dir, 'add', '-A')
  git(dir, 'commit', '-qm', 'chore/base: the first commit')
  if (gated) git(dir, 'checkout', '-q', '-b', 'refactor/a-claim')
  return dir
}

const audit = root => {
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, CHECK], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root } }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('a commit typed refactor that changed the suite is found in the log', () => {
  const dir = repo({ gated: false })
  writeFileSync(join(dir, 'tests', 'a.test.mjs'), 'assert.equal(one(), 1)\nassert.equal(two(), 3)\n')
  git(dir, 'add', '-A')
  git(dir, 'commit', '-qm', 'refactor/base: the names say what they hold')
  const r = audit(dir)
  assert.equal(r.refused, true, `the type claimed nothing moved and the suite moved:\n${r.out}`)
  assert.match(r.out, /says refactor and changed tests\/a\.test\.mjs/)
})

test('a refactor that changed only the code it restructures passes', () => {
  const dir = repo({ gated: false })
  writeFileSync(join(dir, 'src', 'a.mjs'), 'const n = 1\nexport const one = () => n\n')
  git(dir, 'add', '-A')
  git(dir, 'commit', '-qm', 'refactor/base: the constant has a name')
  const r = audit(dir)
  assert.equal(r.refused, false, `a refactor that left the suite alone was refused:\n${r.out}`)
})

// The check reads a commit that exists. The gate reads what is staged, so it can still say no.
test('the gate refuses a refactor that stages the suite, and names the files', () => {
  const dir = repo({ gated: true })
  writeFileSync(join(dir, 'tests', 'a.test.mjs'), 'assert.equal(one(), 1)\nassert.equal(two(), 3)\n')
  git(dir, 'add', '-A')
  const r = git(dir, 'commit', '-qm', 'refactor/base: the names say what they hold')
  assert.equal(r.ok, false, 'the gate let a refactor change the suite')
  assert.match(r.out, /the subject says refactor, and the suite is being changed/)
  assert.match(r.out, /tests\/a\.test\.mjs/)
})

test('the gate takes the type, where the suite is not in the commit', () => {
  const dir = repo({ gated: true })
  writeFileSync(join(dir, 'src', 'a.mjs'), 'const n = 1\nexport const one = () => n\n')
  git(dir, 'add', '-A')
  const r = git(dir, 'commit', '-qm', 'refactor/base: the constant has a name')
  assert.equal(r.ok, true, `the type was refused outright:\n${r.out}`)
})

test('this repository is green, over every commit it holds', () => {
  const r = audit(WARD)
  assert.equal(r.refused, false, r.out)
})
