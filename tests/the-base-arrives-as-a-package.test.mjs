// The base reaches a product two ways, and the second one is the only one that arms a clone with
// nobody typing anything: npm clones this repository, packs it, and installs the tarball, so what
// lands under node_modules is the files and none of the history.
//
// Three things go wrong on that route and each looks like success. The script is reached through
// the link npm writes in .bin, so one level up from it is node_modules rather than the base. git
// searches upward from whatever directory it is handed, so a base sitting under a product answers
// from the PRODUCT's repository - recording the product's own commit as the base version and
// judging every gate's provenance against a history that never held it. And the exit status, which
// is this installer's finish condition, would fail the npm install that called it.
//
// The layout here is written rather than installed: a packed base is a directory with the files,
// no repository, and a symlink in .bin pointing at it. The last case runs the real npm instead,
// because that layout is the assumption everything else here rests on.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, cpSync, symlinkSync, existsSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))

const VERSION = '9.9.9'

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim()

// A product with history of its own, so a base that answers from the wrong repository returns a
// real sha rather than nothing.
function product () {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-pkg-')))
  git(dir, 'init', '-q', '-b', 'main', '.')
  writeFileSync(join(dir, 'package.json'), '{\n  "name": "a-product"\n}\n')
  git(dir, 'add', '-A')
  git(dir, '-c', 'user.email=a@b', '-c', 'user.name=c', 'commit', '-qm', 'chore/repo: before the base')
  return dir
}

// What npm leaves behind, without running npm: the files, no .git, reached through .bin.
function packaged (dir) {
  const base = join(dir, 'node_modules', 'batstack-ward')
  mkdirSync(join(dir, 'node_modules', '.bin'), { recursive: true })
  // What package.json lists is what npm packs, and the installer copies checks and tests out of
  // it: a fixture holding only the gates would say this works where the real package does not.
  for (const dir of ['bin', '.githooks', 'checks', 'tests']) {
    cpSync(join(WARD, dir), join(base, dir), { recursive: true })
  }
  writeFileSync(join(base, 'package.json'),
    `{\n  "name": "batstack-ward",\n  "version": "${VERSION}"\n}\n`)
  for (const name of ['ward-init', 'ward-report']) {
    symlinkSync(join('..', 'batstack-ward', 'bin', name), join(dir, 'node_modules', '.bin', name))
  }
  return join(dir, 'node_modules', '.bin')
}

const run = (bin, dir, args) => {
  try {
    return { status: 0, out: execFileSync('bash', [join(bin, 'ward-init'), ...args], { cwd: dir, encoding: 'utf8', stdio: 'pipe' }) }
  } catch (e) {
    return { status: e.status ?? -1, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('the installer finds the base through the link npm writes, not one level above it', () => {
  const dir = product()
  const bin = packaged(dir)
  const r = run(bin, dir, ['.'])
  assert.doesNotMatch(r.out, /neither a git checkout nor an installed package/, r.out)
  assert.equal(existsSync(join(dir, '.githooks', 'commit-msg')), true, `no gate was written:\n${r.out}`)
})

test('a base with no history records the version of the package it came from', () => {
  const dir = product()
  const bin = packaged(dir)
  run(bin, dir, ['.'])
  assert.equal(git(dir, 'config', '--get', 'ward.base'), `npm-${VERSION}`)
})

test('a base under a product does not answer from the product repository', () => {
  const dir = product()
  const bin = packaged(dir)
  const theirs = git(dir, 'rev-parse', '--short', 'HEAD')
  run(bin, dir, ['.'])
  // The failure this refuses: git searches upward, finds the product, and the product's own commit
  // is written down as the version of the base - after which every gate reads as current.
  assert.notEqual(git(dir, 'config', '--get', 'ward.base'), theirs)
})

test('an update from a package is refused, and the refusal names a clone', () => {
  const dir = product()
  const bin = packaged(dir)
  run(bin, dir, ['.'])
  const r = run(bin, dir, ['--update', '.'])
  assert.equal(r.status, 2, `an update ran against a history that is not there:\n${r.out}`)
  assert.match(r.out, /carries the files and none of the history/)
  assert.match(r.out, /git clone/)
})

test('--arm names what remains and still exits 0, where the same run exits 1', () => {
  const dir = product()
  const bin = packaged(dir)
  const plain = run(bin, dir, ['.'])
  assert.equal(plain.status, 1, 'nothing was outstanding, so this case proves nothing')
  assert.match(plain.out, /What remains/)

  const armed = run(bin, dir, ['--arm', '.'])
  assert.equal(armed.status, 0, `an npm install would have failed:\n${armed.out}`)
  assert.match(armed.out, /What remains/)
})

test('a report from a packaged base is not written into node_modules', () => {
  const dir = product()
  const bin = packaged(dir)
  // Through a shell with stderr folded in: the refusal is written there, and this command exits 0
  // on purpose - reporting a problem never fails the work that found it.
  const out = execFileSync('sh', ['-c', '"$0" "$1" 2>&1', join(bin, 'ward-report'), 'a title naming the problem'],
    { cwd: dir, encoding: 'utf8', stdio: 'pipe' })
  assert.match(out, /the next install rewrites/)
  assert.match(out, /git clone/)
  // Nothing was written where the next install would take it away without saying so.
  assert.equal(existsSync(join(dir, 'node_modules', 'batstack-ward', 'inbox')), false)
})

// The assumption the cases above are written against, checked with the real tool rather than
// recalled: npm installs this repository as files with no history, and a product's own prepare
// script arms the clone during a plain install.
const hasNpm = (() => {
  try { execFileSync('sh', ['-c', 'command -v npm'], { stdio: 'pipe' }); return true } catch { return false }
})()

test('a plain npm install arms the clone', { skip: hasNpm ? false : 'npm is not on PATH' }, () => {
  const shelf = realpathSync(mkdtempSync(join(tmpdir(), 'ward-pack-')))
  const packed = execFileSync('npm', ['pack', '--pack-destination', shelf, '--silent'],
    { cwd: WARD, encoding: 'utf8', stdio: 'pipe' }).trim().split('\n').pop()

  const dir = product()
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'a-product',
    scripts: { prepare: 'ward-init --arm .' },
    devDependencies: { 'batstack-ward': `file:${join(shelf, packed)}` },
  }, null, 2) + '\n')

  execFileSync('npm', ['install', '--no-cache', '--no-audit', '--no-fund'],
    { cwd: dir, encoding: 'utf8', stdio: 'pipe' })

  assert.equal(existsSync(join(dir, 'node_modules', 'batstack-ward', '.git')), false,
    'the installed base carries history, and everything above is written for one that does not')
  assert.equal(existsSync(join(dir, '.githooks', 'pre-merge-commit')), true,
    'the install did not arm the clone')
  assert.match(git(dir, 'config', '--get', 'ward.base'), /^npm-/)
})
