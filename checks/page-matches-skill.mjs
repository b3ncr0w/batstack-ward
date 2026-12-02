// The page is a generated second copy of every rule. If it is committed stale, a reader and an
// agent are working from different rule sets and neither of them can tell.

import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { ROOT } from './lib.mjs'
import { PAGES } from '../site/pages.mjs'

export default {
  name: 'page-matches-skill',
  describe: 'every committed page is what its source directory builds',
  run () {
    const dir = mkdtempSync(join(tmpdir(), 'ward-'))
    const problems = []
    for (const page of PAGES) {
      const out = join(dir, page.out)
      execFileSync(process.execPath, [join(ROOT, 'site', 'build.mjs'), out, page.out], { stdio: 'pipe' })
      const built = readFileSync(out, 'utf8')
      const committed = readFileSync(join(ROOT, 'site', page.out), 'utf8')
      if (built === committed) continue
      problems.push({
        file: `site/${page.out}`,
        line: 0,
        problem: `stale: ${committed.length} bytes committed, ${built.length} bytes from the current ${page.dir}/ - run node site/build.mjs`,
      })
    }
    return problems
  },
}
