// What the comment keeper reads and what it leaves alone. A phrase in a string, in a rule about
// purpose, or on a line older than the starting point is not a finding, and each of those is a
// place a reader by pattern goes wrong first.

import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { write } from '../checks/lib.mjs'

const RUN = join(realpathSync(join(fileURLToPath(import.meta.url), '..', '..')), 'checks', 'run.mjs')
const git = (dir, ...args) => execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], { encoding: 'utf8', stdio: 'pipe' }).trim()

function tree (files) {
  const dir = write(mkdtempSync(join(tmpdir(), 'ward-comments-')), files)
  git(dir, 'init', '-q', '-b', 'main', '.')
  git(dir, 'add', '-A')
  git(dir, 'commit', '-qm', 'chore/repo: the tree')
  return dir
}

function audit (dir, from = '') {
  try {
    return { ok: true, out: execFileSync(process.execPath, [RUN, 'comments-tell-no-history'], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: dir, WARD_AUDIT_FROM: from } }) }
  } catch (e) { return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}` } }
}

const REFUSED = {
  'a line comment': ['a.js', '// It used to be a list.\nexport const a = 1\n'],
  'a sentence wrapped over two line comments': ['a.js', 'const b = 2\n// The key is a name, and this\n// used to be a number.\nexport const a = b\n'],
  'a block comment': ['a.css', '/* The edge.\n   It used to be a margin. */\n.a { color: red }\n'],
  'a comment in markup': ['a.svelte', "<p>Don't</p>\n<!-- This used to be a table. -->\n<p>x</p>\n"],
  'a comment under a hash': ['a.sh', '#!/bin/sh\n# Removed to avoid a second read.\necho ok\n'],
  'a comment after a regular expression holding a quote': ['a.js', "const q = /[']/\n// It used to be a list.\n"],
  'the request behind a change': ['a.py', 'x = 1  # as requested\n'],
}
for (const [what, [file, body]] of Object.entries(REFUSED)) {
  test(`${what} is read`, () => {
    const r = audit(tree({ [file]: body }))
    assert.equal(r.ok, false, r.out)
    assert.match(r.out, new RegExp(file.replace('.', '\\.')))
  })
}

const ALLOWED = {
  'the phrase in a string': "export const a = 'it used to be a list' // a label\n",
  'the phrase in a template over two lines': 'export const a = `\n// it used to be a list\n`\n',
  'what a thing is for': '// The key that is used to find a row. This can be used to sort, too.\nexport const a = 1\n',
  'being accustomed to a thing': '// The order this reader is used to.\nexport const a = 1\n',
  'an address': "export const a = 'https://example.com' + 1\n",
  'a rate': '// One read per request.\nexport const a = 1\n',
}
for (const [what, body] of Object.entries(ALLOWED)) {
  test(`${what} is left alone`, () => {
    const r = audit(tree({ 'a.js': body }))
    assert.equal(r.ok, true, r.out)
  })
}

test('a comment older than the starting point is left alone, and one written after it is named by its line', () => {
  const dir = tree({ 'a.js': '// It used to be a list.\nexport const a = 1\n' })
  const from = git(dir, 'rev-parse', 'HEAD')
  assert.equal(audit(dir, from).ok, true)
  // An added line opening with `++` prints as `+++`, which is how a file header opens.
  writeFileSync(join(dir, 'a.js'), '// It used to be a list.\nexport let a = 1\n++a\n// This used to be a constant.\n')
  const r = audit(dir, from)
  assert.equal(r.ok, false, r.out)
  assert.match(r.out, /a\.js:4 /)
  assert.doesNotMatch(r.out, /a\.js:1 /)
})

test('a starting point this checkout does not hold is a refusal, never a pass', () => {
  const r = audit(tree({ 'a.js': 'export const a = 1\n' }), 'a'.repeat(40))
  assert.equal(r.ok, false, r.out)
  assert.match(r.out, /is not a commit here/)
})
