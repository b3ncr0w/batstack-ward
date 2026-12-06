// R27 for the three answers the carried breach does not reach. The breach makes the check refuse a
// ref raised in one copy and not the other, which is the case this repository was actually in. The
// rest are the ways it could go quiet while still looking like it worked: a legitimate divergence
// reported as drift, a node version that drifted instead of a ref, and a file that is not there -
// where reading no pins and finding no disagreement is the same output as two copies in step.
//
// The fixture is two files and the check reads them by path, so WARD_ROOT pointing at the fixture
// is the whole of it. Run in a child process because the check resolves ROOT when it loads.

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
const NAME = 'the-seeded-workflow-pins-what-this-one-does'

const wf = (steps, node = "'24'") => [
  'jobs:',
  '  rules:',
  '    steps:',
  ...steps.map(s => `      - uses: ${s}`),
  `        with: { node-version: ${node} }`,
  '',
].join('\n')

const seeded = (steps, node = "'24'") => ['#!/bin/sh', 'cat <<WARD', wf(steps, node), 'WARD', ''].join('\n')

const judge = files => {
  const dir = write(mkdtempSync(join(tmpdir(), 'ward-pins-')), files)
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, NAME], {
      encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: dir },
    }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('a ref raised in one copy and not the other is refused', () => {
  const r = judge({
    '.github/workflows/check.yml': wf(['actions/checkout@v7']),
    'bin/ward-init': seeded(['actions/checkout@v7'].map(s => s.replace('v7', 'v4'))),
  })
  assert.equal(r.refused, true, `the copies disagreed and the run passed:\n${r.out}`)
  // Both files named, because the column names one of them and "here" would then read as that
  // one. The copy in the column is the seeded one: it is the copy nobody ever sees a run of.
  assert.match(r.out, /actions\/checkout is at v4 in the workflow this base seeds and at v7 in \.github\/workflows\/check\.yml/)
})

test('an action only one copy uses is not a disagreement', () => {
  // The installer is allowed to seed a step this repository has no need of, and this repository is
  // allowed a step no product gets. Reported as drift, this check would refuse the first time the
  // two workflows differed in anything at all - which is the state they are already in - and a
  // check that is red over a correct repository gets taken out of the list.
  const r = judge({
    '.github/workflows/check.yml': wf(['actions/checkout@v7', 'actions/upload-artifact@v4']),
    'bin/ward-init': seeded(['actions/checkout@v7']),
  })
  assert.equal(r.refused, false, `a step only one copy has was read as drift:\n${r.out}`)
})

test('a node version raised in one copy only is refused', () => {
  // The same decision written twice, in the half that is not a ref. A base running one runtime and
  // seeding another has made two answers out of one question, and the seeded one is the answer
  // nobody here would ever see a run of.
  const r = judge({
    '.github/workflows/check.yml': wf(['actions/setup-node@v7'], "'24'"),
    'bin/ward-init': seeded(['actions/setup-node@v7'], "'22'"),
  })
  assert.equal(r.refused, true, `the runtimes disagreed and the run passed:\n${r.out}`)
  assert.match(r.out, /node 24 runs this base and node 22 is seeded into a product/)
})

test('a copy that is not there is refused rather than read as nothing to disagree about', () => {
  // The green-on-nothing shape. No file means no pins, no pins means no pair that differs, and the
  // output is the one a repository in step produces - so the check would report that the thing it
  // exists to compare is fine, over a tree it never read.
  const r = judge({ '.github/workflows/check.yml': wf(['actions/checkout@v7']) })
  assert.equal(r.refused, true, `a missing copy read as nothing to compare:\n${r.out}`)
  assert.match(r.out, /bin\/ward-init - is not here, so nothing can be compared with it/)
})
