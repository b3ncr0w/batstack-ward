// A FIGURE IN A TABLE IS SOURCED BY ITS OWN ROW. `claims-are-sourced` reads a paragraph whole,
// because a wrapped sentence puts a figure and its marker on two lines. A table read the same way
// is one paragraph of many rows, so a single row carrying a marker sourced every figure beside it -
// and it goes quiet in exactly the way that matters: the table still looks checked, the check still
// passes, and nothing says that a row was exempted by its neighbour.
//
// Found by adding two sourced rows to a table in `docs/principles.md` that already held an unsourced
// count. The count had an exception written for it, and the exception stopped doing anything the
// moment the sourced rows landed - which `tests/every-exception-is-still-load-bearing.test.mjs`
// caught, one layer out.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { write } from '../checks/lib.mjs'

const ROOT = join(fileURLToPath(import.meta.url), '..', '..')
const RUN = join(ROOT, 'checks', 'run.mjs')

const judge = files => {
  const dir = write(mkdtempSync(join(tmpdir(), 'ward-rows-')), {
    'skill/evidence.md': '### [E1] A source that was read\n',
    ...files,
  })
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, 'claims-are-sourced'], {
      encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: dir },
    }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

const table = rows => `# Notes\n\n| what | where |\n| --- | --- |\n${rows.map(r => `| ${r} |\n`).join('')}`

test('a sourced row does not source the row beside it', () => {
  const r = judge({
    'skill/notes.md': table([
      'one | the rate measured 42 per 1000 words [E1]',
      'two | 19 of the rules rest on habit',
    ]),
  })
  assert.equal(r.refused, true, `the unsourced row went through:\n${r.out}`)
  assert.match(r.out, /the figure "19" carries no evidence marker/)
})

test('a row that carries its own marker still passes', () => {
  const r = judge({
    'skill/notes.md': table(['one | the rate measured 42 per 1000 words [E1]']),
  })
  assert.equal(r.refused, false, `a sourced row was refused:\n${r.out}`)
})

// The prose case the row rule has to leave alone: a figure and the marker that sources it, on two
// lines because the sentence wrapped. Splitting prose per line would refuse this.
test('a wrapped sentence is still one claim', () => {
  const r = judge({
    'skill/notes.md': 'The count came to 4821 cases across the suite, measured on the\nday it was taken [E1].\n',
  })
  assert.equal(r.refused, false, `a wrapped sentence was refused:\n${r.out}`)
})
