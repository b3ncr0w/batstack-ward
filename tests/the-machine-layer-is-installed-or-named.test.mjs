// install.sh is the half of this base that lands on a machine rather than in a product, and
// nothing asserted it before: the suite ran the gates it links, imitating the links rather than
// making them. Three of its outcomes read as an installed machine and are not one - no line
// anywhere pointing an agent at the base, a clone with no history to read provenance from, and a
// hook path holding somebody else's file.
//
// Every case runs install.sh for real against a clone of this repository, with HOME in a temporary
// directory, because what is asserted is what the script does to a machine.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, lstatSync, rmSync, statSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = join(fileURLToPath(import.meta.url), '..', '..')

// A clone, never this checkout: install.sh links hooks and writes config into the repository it
// sits in, and a test may not reach into the working tree it is being run from.
const base = ({ shallow = false } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'ward-machine-'))
  const clone = join(dir, 'ward')
  const args = ['clone', '-q', ...(shallow ? ['--depth', '1'] : []), `file://${WARD}`, clone]
  execFileSync('git', args, { stdio: 'pipe' })
  // The scripts under test are the ones in the working tree, not the ones the clone checked out:
  // during a staged merge HEAD is still the commit before the change.
  for (const rel of ['install.sh', 'bin/ward-init']) {
    writeFileSync(join(clone, rel), readFileSync(join(WARD, rel), 'utf8'))
    execFileSync('chmod', ['755', join(clone, rel)])
  }
  const home = join(dir, 'home')
  mkdirSync(join(home, '.claude'), { recursive: true })
  return { dir, clone, home }
}

const pointer = home =>
  writeFileSync(join(home, '.claude', 'CLAUDE.md'), 'Product work follows this base: read `~/.claude/skills/product/SKILL.md`.\n')

const install = ({ clone, home }, args = []) => {
  try {
    return { status: 0, out: execFileSync('bash', [join(clone, 'install.sh'), ...args], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, HOME: home } }) }
  } catch (e) {
    return { status: e.status ?? -1, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('a machine with nothing pointing at this base is told, and the status says so', () => {
  const b = base()
  const { status, out } = install(b)
  assert.match(out, /nothing on this machine points an agent at this base/)
  assert.match(out, /skills\/product\/SKILL\.md/)
  assert.equal(status, 1, 'a machine where the base is never opened read as installed')
  // The line is printed and not written: that file belongs to whoever owns the machine.
  assert.equal(existsSync(join(b.home, '.claude', 'CLAUDE.md')), false, 'it wrote a file it did not write')
  rmSync(b.dir, { recursive: true, force: true })
})

test('a machine with the pointer, the skill and the gates is finished', () => {
  const b = base()
  pointer(b.home)
  const { status, out } = install(b)
  assert.equal(status, 0, out)
  assert.match(out, /Nothing is outstanding/)
  assert.equal(lstatSync(join(b.home, '.claude', 'skills', 'product')).isSymbolicLink(), true)
  for (const hook of ['commit-msg', 'pre-commit', 'pre-merge-commit', 'pre-push']) {
    assert.equal(lstatSync(join(b.clone, '.git', 'hooks', hook)).isSymbolicLink(), true, `${hook} was not linked`)
  }
  rmSync(b.dir, { recursive: true, force: true })
})

test('--copy delivers two commands that can still find the repository', () => {
  const b = base()
  pointer(b.home)
  const { out } = install(b, ['--copy'])
  const dest = join(b.home, '.claude', 'skills', 'product')
  assert.match(out, /copied \d+ documents/)
  // Copying these two cannot work: each finds the repository from its own path, and a copy in
  // ~/.claude/skills has no inbox beside it and no bin/ward-init to exec. It said so and exited 0,
  // which reads as a report filed.
  for (const cmd of ['report', 'update']) {
    assert.equal(existsSync(join(dest, cmd)), true, `${cmd} did not come with the documents`)
    assert.ok(statSync(join(dest, cmd)).mode & 0o111, `${cmd} is not executable`)
  }
  const before = readdirSync(join(b.clone, 'inbox')).length
  const wrote = execFileSync(join(dest, 'report'), ['a title naming the problem'], { encoding: 'utf8', env: { ...process.env, HOME: b.home } }).trim()
  // realpath, because the temporary directory is reached through a symlink on this platform.
  assert.match(wrote, new RegExp(`^${realpathSync(b.clone)}/inbox/`), `the report went to ${wrote}`)
  assert.equal(readdirSync(join(b.clone, 'inbox')).length, before + 1)
  rmSync(b.dir, { recursive: true, force: true })
})

test('a shallow clone is named, because where a copy came from is read from the history', () => {
  const b = base({ shallow: true })
  pointer(b.home)
  const { status, out } = install(b)
  assert.match(out, /this clone is shallow/)
  assert.match(out, /fetch --unshallow/)
  assert.equal(status, 1, 'a clone that cannot answer "whose file is this" read as installed')
  rmSync(b.dir, { recursive: true, force: true })
})

test('an update refuses to run from a shallow base rather than calling every gate the product own', () => {
  const b = base({ shallow: true })
  const product = mkdtempSync(join(tmpdir(), 'ward-product-'))
  execFileSync('git', ['init', '-q', '-b', 'main', '.'], { cwd: product })

  let status = 0
  let out = ''
  try {
    out = execFileSync('bash', [join(b.clone, 'bin', 'ward-init'), '--update', product], { encoding: 'utf8', stdio: 'pipe' })
  } catch (e) {
    status = e.status ?? -1
    out = `${e.stdout ?? ''}${e.stderr ?? ''}`
  }
  // Refused, not reported: with one commit of history the verdict is "the product wrote it" for
  // every file, which is the answer that moves nothing and says nothing was due.
  assert.equal(status, 2, out)
  assert.match(out, /cannot say where a copy came from/)
  // No file was judged at all, which is the difference between refusing and answering wrongly.
  assert.doesNotMatch(out, /kept\s+\.githooks|current\s+\.githooks|updated\s+\.githooks/)
  rmSync(b.dir, { recursive: true, force: true })
  rmSync(product, { recursive: true, force: true })
})

test('a hook path holding a real file is an act, and the file is left alone', () => {
  const b = base()
  pointer(b.home)
  mkdirSync(join(b.clone, '.git', 'hooks'), { recursive: true })
  const theirs = join(b.clone, '.git', 'hooks', 'commit-msg')
  writeFileSync(theirs, '#!/bin/sh\n# somebody else\nexit 0\n', { mode: 0o755 })

  const { status, out } = install(b)
  assert.match(out, /commit-msg is a real file, not a link from here/)
  assert.equal(status, 1, 'a gate that is not on here read as installed')
  assert.match(readFileSync(theirs, 'utf8'), /somebody else/, 'it overwrote a file it did not write')
  assert.equal(lstatSync(theirs).isSymbolicLink(), false)
  rmSync(b.dir, { recursive: true, force: true })
})
