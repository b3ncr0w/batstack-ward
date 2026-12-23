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
  for (const rel of ['install.sh', 'bin/ward-init', 'bin/ward-phrases', 'bin/stock-phrases.txt']) {
    writeFileSync(join(clone, rel), readFileSync(join(WARD, rel), 'utf8'))
    execFileSync('chmod', ['755', join(clone, rel)])
  }
  const home = join(dir, 'home')
  mkdirSync(join(home, '.claude'), { recursive: true })
  return { dir, clone, home }
}

// The two lines this base needs in files it does not own: the pointer, and the edit hook.
const HOOKED = { hooks: { PostToolUse: [{ matcher: 'Edit|Write', hooks: [{ type: 'command', command: '~/.claude/skills/product/phrases --hook' }] }] } }
const pointer = (home, settings = HOOKED) => {
  writeFileSync(join(home, '.claude', 'CLAUDE.md'), 'Product work follows this base: read `~/.claude/skills/product/SKILL.md`.\n')
  if (settings) writeFileSync(join(home, '.claude', 'settings.json'), JSON.stringify(settings))
}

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

test('a machine with no edit hook is told, and its settings are not written', () => {
  const b = base()
  pointer(b.home, { hooks: {} })
  const { status, out } = install(b)
  assert.match(out, /no edit hook on this machine names a stock phrase/)
  assert.match(out, /skills\/product\/phrases --hook/)
  assert.equal(status, 1, 'a machine where nothing names a phrase read as installed')
  assert.equal(readFileSync(join(b.home, '.claude', 'settings.json'), 'utf8'), '{"hooks":{}}')
  rmSync(b.dir, { recursive: true, force: true })
})

test('--copy delivers three commands that can still find the repository', () => {
  const b = base()
  pointer(b.home)
  const { out } = install(b, ['--copy'])
  const dest = join(b.home, '.claude', 'skills', 'product')
  assert.match(out, /copied \d+ documents/)
  // Copying these cannot work: each finds the repository from its own path, and a copy in
  // ~/.claude/skills has no inbox beside it and no bin/ward-init to exec. It said so and exited 0,
  // which reads as a report filed.
  for (const cmd of ['report', 'update', 'phrases']) {
    assert.equal(existsSync(join(dest, cmd)), true, `${cmd} did not come with the documents`)
    assert.ok(statSync(join(dest, cmd)).mode & 0o111, `${cmd} is not executable`)
  }
  // The list sits beside the command in the checkout, so finding a phrase is what proves the pointer.
  writeFileSync(join(b.dir, 'a.html'), '<p>Na Twoich zasadach.</p>')
  assert.match(execFileSync(join(dest, 'phrases'), [join(b.dir, 'a.html')], { encoding: 'utf8' }), /calque: "Na Twoich zasadach"/)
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

// WHAT THE MACHINE WAS SERVING BEFORE THIS RUN. The delivery is a link or a copy in
// ~/.claude/skills, and both can be wrong in a way that looks exactly like being right: a link to
// another checkout of this base, and copies left behind by an older version of it. This run is the
// last moment at which either is knowable - afterwards the directory is the same either way - so
// the reading is taken before anything is written over it, and printed.

test('a link that pointed at another checkout says which one was being read', () => {
  const a = base()
  const b = base()
  pointer(a.home)
  assert.equal(install(a).status, 0)

  // The same machine, a different checkout of the base. Only one link can own the path.
  const second = install({ clone: b.clone, home: a.home })
  assert.equal(second.status, 0, second.out)
  assert.match(second.out, new RegExp(`it pointed at ${realpathSync(a.clone)}/skill until now`))
  assert.match(second.out, /was loading the base from/)
  assert.equal(realpathSync(join(a.home, '.claude', 'skills', 'product')), realpathSync(join(b.clone, 'skill')))
  rmSync(a.dir, { recursive: true, force: true })
  rmSync(b.dir, { recursive: true, force: true })
})

test('a second --copy refreshes its own documents and counts the ones that had drifted', () => {
  const b = base()
  pointer(b.home)
  const dest = join(b.home, '.claude', 'skills', 'product')
  // Nothing was there to compare against, so there is no reading - only of what it serves now.
  const first = install(b, ['--copy'])
  assert.equal(first.status, 0, first.out)
  assert.match(first.out, /nothing was installed here before/)
  // And a second run over documents that are still current has nothing to report about them.
  const unchanged = install(b, ['--copy'])
  assert.doesNotMatch(unchanged.out, /differed from this checkout|nothing was installed here before/)

  // Two documents as an older version of the base left them. This is what a machine that has not
  // run the install for three months is actually holding.
  const stale = ['SKILL.md', readdirSync(dest).filter(f => f.endsWith('.md') && f !== 'SKILL.md')[0]]
  for (const doc of stale) writeFileSync(join(dest, doc), '# an older version of this document\n')

  const again = install(b, ['--copy'])
  assert.equal(again.status, 0, again.out)
  assert.match(again.out, /2 of them differed from this checkout/)
  assert.match(again.out, /being read in an older version until this run/)
  // Refreshed, not refused: the script that wrote this directory can write it again.
  for (const doc of stale) {
    assert.equal(readFileSync(join(dest, doc), 'utf8'), readFileSync(join(b.clone, 'skill', doc), 'utf8'), `${doc} was not brought forward`)
  }
  rmSync(b.dir, { recursive: true, force: true })
})

test('a directory with anything else in it is still somebody else’s, and is refused', () => {
  const b = base()
  pointer(b.home)
  const dest = join(b.home, '.claude', 'skills', 'product')
  assert.equal(install(b, ['--copy']).status, 0)
  // One file this script did not write. The signature says the directory is ours; the file says
  // somebody has put their own work in it, and removing it file by file is what notices.
  writeFileSync(join(dest, 'theirs.txt'), 'somebody else\n')

  const again = install(b)
  assert.equal(again.status, 1, again.out)
  assert.match(again.out, /is a real directory, not a link from here/)
  assert.equal(readFileSync(join(dest, 'theirs.txt'), 'utf8'), 'somebody else\n', 'it removed a file it did not write')
  rmSync(b.dir, { recursive: true, force: true })
})

test('linking over copies says the machine had been reading them', () => {
  const b = base()
  pointer(b.home)
  const dest = join(b.home, '.claude', 'skills', 'product')
  assert.equal(install(b, ['--copy']).status, 0)
  writeFileSync(join(dest, 'SKILL.md'), '# an older version of this document\n')

  const linked = install(b)
  assert.equal(linked.status, 0, linked.out)
  assert.match(linked.out, /it held copied documents until now, 1 of them behind this checkout/)
  assert.equal(lstatSync(dest).isSymbolicLink(), true, 'the copies kept the path')
  rmSync(b.dir, { recursive: true, force: true })
})
