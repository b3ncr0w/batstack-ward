// The library is one body of reference material in two languages, each a published page, and
// nobody reads both - so a change made to one side only is invisible. The prose cannot be compared;
// the shape and the figures can, and each of the four things the check compares gets a case here,
// because a claim nothing has made fail is not held.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PAGES } from '../site/pages.mjs'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))
const RUN = join(WARD, 'checks', 'run.mjs')
const CHECK = 'the-library-says-the-same-in-every-language'

const LANGS = PAGES.filter(p => p.dir.startsWith('library/'))

// Both languages, identical in everything this check can read.
function tree () {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-langs-')))
  for (const page of LANGS) {
    mkdirSync(join(dir, page.dir), { recursive: true })
    for (const file of page.order) {
      writeFileSync(join(dir, page.dir, file),
        '# A page\n\n## One section\n\nA study from 1974.\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n')
    }
  }
  return dir
}

const put = (dir, page, file, text) => writeFileSync(join(dir, page.dir, file), text)

const audit = root => {
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, CHECK], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root } }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

const [FIRST, SECOND] = LANGS

test('two languages that agree on shape and figures pass', () => {
  const r = audit(tree())
  assert.equal(r.refused, false, `a matching pair was refused:\n${r.out}`)
})

test('a figure corrected in one language only is found', () => {
  const dir = tree()
  put(dir, SECOND, 'README.md', '# A page\n\n## One section\n\nA study from 1975.\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n')
  const r = audit(dir)
  assert.equal(r.refused, true, `a figure drifted and the pair read as agreeing:\n${r.out}`)
  assert.match(r.out, /states 1974 and/)
})

test('a section added to one language only is found', () => {
  const dir = tree()
  put(dir, SECOND, 'flow.md', '# A page\n\n## One section\n\nA study from 1974.\n\n## A second section\n\nMore.\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n')
  const r = audit(dir)
  assert.equal(r.refused, true, `a section exists in one language only and nothing said so:\n${r.out}`)
  assert.match(r.out, /sections/)
})

test('a table row added to one language only is found', () => {
  const dir = tree()
  put(dir, SECOND, 'flow.md', '# A page\n\n## One section\n\nA study from 1974.\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n| 1 | 2 |\n')
  const r = audit(dir)
  assert.equal(r.refused, true, `a row exists in one language only and nothing said so:\n${r.out}`)
  assert.match(r.out, /table rows/)
})

test('a file one language does not have is found', () => {
  const dir = tree()
  rmSync(join(dir, SECOND.dir, 'agents.md'))
  const r = audit(dir)
  assert.equal(r.refused, true, `a page exists in one language only and nothing said so:\n${r.out}`)
  assert.match(r.out, new RegExp(`has agents\\.md and ${SECOND.dir} does not`))
})

test('this repository is green, in both languages', () => {
  const r = audit(WARD)
  assert.equal(r.refused, false, r.out)
})

// The check compares every language against the first, so a third one is held the same way without
// anything being added here.
test('the languages compared are the ones the page manifest builds', () => {
  assert.ok(LANGS.length >= 2, 'fewer than two library languages are built')
  assert.equal(FIRST.order.join(), SECOND.order.join())
})
