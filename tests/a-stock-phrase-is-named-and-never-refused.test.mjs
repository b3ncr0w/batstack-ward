// The reporter has two ways to be wrong and both are quiet: it can miss a phrase the way a real page
// carries it - behind a non-breaking space, inside an attribute, across a tag - and it can speak
// where nobody asked, which is how a notice stops being read. Each case here is one of the two.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const PHRASES = join(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'ward-phrases')

const product = (files, { ward = true } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'ward-phrases-'))
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' })
  git('init', '-q', '-b', 'main', '.')
  if (ward) git('config', 'ward.mainline', 'main')
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(join(dir, dirname(rel)), { recursive: true })
    writeFileSync(join(dir, rel), body)
  }
  git('add', '-A')
  return dir
}
const run = (dir, args = [], input) => {
  const r = spawnSync(process.execPath, [PHRASES, ...args], { cwd: dir, encoding: 'utf8', input })
  return { status: r.status, out: r.stdout, err: r.stderr }
}
const edited = (dir, rel, tool_input) => {
  const r = run(dir, ['--hook'], JSON.stringify({ cwd: dir, tool_name: 'Edit', tool_input: { file_path: join(dir, rel), ...tool_input } }))
  assert.equal(r.status, 0, r.err)
  if (!r.out) return ''
  const said = JSON.parse(r.out).hookSpecificOutput
  assert.equal(said.hookEventName, 'PostToolUse')
  return said.additionalContext
}

test('a page is read the way it is written: entities, attributes, tags and line breaks', () => {
  const dir = product({
    'index.html': '<h1>Dziennik</h1>\n<x-head lead="Arkusz zamień na intuicyjny&nbsp;interfejs."></x-head>\n' +
      '<p>Trzymaj <b>rękę</b>\n  na pulsie.</p>\n',
    'src/Page.svelte': '<p>Na Twoich zasadach.</p>\n',
    'src/copy.ts': "export const t = 'Dopasuj aplikację do swoich potrzeb.'\n",
  })
  const { status, out } = run(dir)
  assert.match(out, /index\.html:2 - slogan: "intuicyjny interfejs"/)
  assert.match(out, /index\.html:3 - slogan: "Trzymaj rękę na pulsie"/)
  assert.match(out, /src\/Page\.svelte:1 - calque: "Na Twoich zasadach"/)
  assert.match(out, /src\/copy\.ts:1 - slogan: "do swoich potrzeb"/)
  assert.equal(status, 0, 'a phrase was refused rather than named')
})

test('a gap in a phrase stays inside one sentence', () => {
  const one = product({ 'a.html': '<p>Utrzymaj balans - śledząc tempo, zachowasz równowagę.</p>' })
  assert.match(run(one).out, /tautology/)
  const two = product({ 'a.html': '<p>Utrzymaj balans. Ćwiczenie wymaga równowagi.</p>' })
  assert.match(run(two).out, /^0 stock phrase/)
})

test('the lines a landing page was found carrying are named, and plain ones beside them are not', () => {
  const stock = product({
    'a.html': '<p>Aplikacja uszyta na miarę.</p>\n<p>Obserwuj, jak Twoja siła rośnie.</p>\n<p>Swoje ulubione narzędzie AI.</p>\n' +
      '<p>Jedna aplikacja, trzy&nbsp;sposoby.</p>\n<p>Zmień wariant i&nbsp;zrealizuj trening.</p>\n<p>Ekran kolorem da Ci znać, aby wrócić.</p>\n',
  })
  const said = run(stock).out
  for (let line = 1; line <= 6; line++) assert.match(said, new RegExp(`a\\.html:${line} - `), `line ${line}`)
  const plain = product({ 'a.html': '<p>Ulubione ćwiczenia są na górze listy.</p>\n<p>Aplikacja da Ci znać, gdy przerwa minie.</p>\n<p>Ciężar rośnie, gdy każda seria jest pełna.</p>\n<p>Zrealizowany plan trafia do archiwum.</p>\n' })
  assert.match(run(plain).out, /^0 stock phrase/)
})

test('a plain enumeration is not a stock phrase', () => {
  const dir = product({ 'a.html': '<p>Plan z wariantami, etapami i warunkami przejścia.</p>' })
  assert.match(run(dir).out, /^0 stock phrase/)
})

test('a phrase a document talks about is not a phrase it uses', () => {
  const dir = product({ 'a.md': 'Zwrot "intuicyjny interfejs" i `na Twoich zasadach` są na liście.\n\n```\ntrzymaj rękę na pulsie\n```\n' })
  assert.match(run(dir).out, /^0 stock phrase/)
})

test('the hook names what the edit touched and leaves the rest of the file alone', () => {
  const dir = product({ 'a.html': '<p>Na Twoich zasadach.</p>\n<p>Zapis serii.</p>\n<p>Prosty, intuicyjny interfejs.</p>\n' })
  const said = edited(dir, 'a.html', { old_string: 'x', new_string: 'intuicyjny' })
  assert.match(said, /a\.html:3 - slogan: "intuicyjny interfejs"/, 'half a phrase was already there, and the edit completed it')
  assert.doesNotMatch(said, /zasadach/)
  assert.equal(edited(dir, 'a.html', { old_string: 'x', new_string: 'Zapis serii.' }), '')
  assert.match(edited(dir, 'a.html', { content: readFileSync(join(dir, 'a.html'), 'utf8') }), /zasadach[\s\S]*interfejs/)
})

test('the hook is silent in a repository that did not take this base, and in a test', () => {
  const page = '<p>Na Twoich zasadach.</p>'
  assert.equal(edited(product({ 'a.html': page }, { ward: false }), 'a.html', { content: page }), '')
  assert.equal(edited(product({ 'tests/a.html': page }), 'tests/a.html', { content: page }), '')
})

test('what the hook says fits under the length at which it would be cut', () => {
  const page = '<p>Na Twoich zasadach.</p>\n'.repeat(500)
  const said = edited(product({ 'a.html': page }), 'a.html', { content: page })
  assert.ok(said.length < 10000, String(said.length))
  assert.match(said, /480 more are not shown here/)
})

test('a fault and an unread path are said, not passed over as nothing found', () => {
  const dir = product({ 'a.html': '<p>Zapis serii.</p>' })
  assert.equal(run(dir, ['--hook'], 'not json').status, 1)
  const { status, out } = run(dir, ['a.html', 'absent.html'])
  assert.equal(status, 2)
  assert.match(out, /not read: absent\.html - no such file/)
})
