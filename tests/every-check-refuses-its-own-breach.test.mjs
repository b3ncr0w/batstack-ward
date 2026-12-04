// R27 made to hold: a keeper counts only once something has made it fail, and this is what makes
// every check in checks/all.mjs fail.
//
// Each check carries the smallest thing that makes it refuse. A tree-reading check is run as a
// child process with WARD_ROOT pointing at the directory its own fixture wrote, and the run names
// one check: a tree built to fail one of them is not a repository, so the others would throw on it
// and a whole-suite run would say nothing about the one under test.
//
// The pair's other half is the last case here. The same checks are green on this repository at
// every commit and red on the fixture - a check that passed both, or failed both, would be telling
// nobody anything, and neither half alone can see that.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import all from '../checks/all.mjs'

const ROOT = join(fileURLToPath(import.meta.url), '..', '..')
const RUN = join(ROOT, 'checks', 'run.mjs')

// The environment is carried through rather than replaced: one check reads what git tracks, so it
// needs git on PATH, and the point here is to run the check as the gates run it.
const put = (name, root) => {
  try {
    const out = execFileSync(process.execPath, [RUN, name], {
      encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root },
    })
    return { refused: false, out }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

for (const check of all) {
  test(`${check.name} refuses the breach it carries`, () => {
    const breach = check.breach
    assert.ok(breach, `${check.name} carries no breach, so nothing here can make it fail`)

    if (typeof breach.build === 'function') {
      const dir = breach.build(mkdtempSync(join(tmpdir(), 'ward-breach-')))
      const r = put(check.name, dir)
      assert.equal(r.refused, true, `the breach went through and the check said:\n${r.out}`)
      assert.match(r.out, breach.says)
      return
    }

    const problems = check.run(breach.input)
    assert.ok(problems.length > 0, 'the breach went through and the check found nothing')
    assert.match(problems.map(p => p.problem).join('\n'), breach.says)
  })
}

test('the same checks pass on the repository they are about', () => {
  const out = execFileSync(process.execPath, [RUN], { encoding: 'utf8', stdio: 'pipe' })
  assert.match(out, new RegExp(`${all.length}/${all.length} checks pass`))
})
