// AN EXCEPTION NOBODY WOULD MISS IS A HOLE WITH A COMMENT ON IT. Every entry in an `.exceptions`
// file was written because a check refused something it should not have, and the thing it was
// written for can go away: a file deleted, a line rewritten, a check's pattern narrowed. The entry
// then exempts nothing - and the next real breach of that shape walks through it unremarked, with
// a reason beside it explaining why it is allowed.
//
// So each entry is dropped in turn and the check has to go red. That is `R27` applied to the
// exception list rather than to the check: a line in it counts only once removing it fails.
//
// What this cannot judge: whether an entry that IS load-bearing is also right. An exception
// exempting a real breach somebody chose to allow is doing work, and it is the reason beside it
// that has to answer for that, read by somebody.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, realpathSync } from 'node:fs'
import { join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))
const CHECKS = join(WARD, 'checks')
const RUN = join(CHECKS, 'run.mjs')

const files = readdirSync(CHECKS).filter(f => f.endsWith('.exceptions')).sort()

// The same normalisation the parser in checks/lib.mjs does, so an entry named here is the entry
// that file drops.
const entriesOf = file => readFileSync(join(CHECKS, file), 'utf8').split('\n')
  .map(l => l.replace(/#.*$/, '').trim()).filter(Boolean)

// Green, with that one entry gone.
const stillGreen = (name, entry) => {
  try {
    execFileSync(process.execPath, [RUN, name], {
      encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_EXCEPTIONS_IGNORE: entry },
    })
    return true
  } catch {
    return false
  }
}

// Otherwise every case below would pass by having nothing to read. What is required is that the
// files were found - not that they have entries in them: a repository with no exception is a
// repository with no hole, and that is the state this test wants rather than one it should
// refuse. A product that installs these keepers starts there.
test('the exception files beside the checks are the ones this reads', () => {
  assert.ok(files.length > 0, 'no .exceptions file was found beside the checks, so nothing was read')
})

for (const file of files) {
  const name = basename(file, '.exceptions')
  test(`every exception of ${name} is still load-bearing`, () => {
    for (const entry of entriesOf(file)) {
      assert.equal(stillGreen(name, entry), false,
        `${file}: dropping "${entry}" leaves the check green, so it exempts nothing - delete the line`)
    }
  })
}
