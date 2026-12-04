// The page is a generated second copy of every rule. If it is committed stale, a reader and an
// agent are working from different rule sets and neither of them can tell.

import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdtempSync, cpSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { ROOT, HERE } from './lib.mjs'
import { PAGES } from '../site/pages.mjs'

export default {
  name: 'page-matches-skill',
  describe: 'every committed page is what its source directory builds',
  // The only fixture here that is a copy of this repository rather than a few written files: the
  // page is built by site/build.mjs from its own location, so a tree without site/ builds nothing
  // and a tree with a written-by-hand site/ compares a page against a different builder.
  breach: {
    says: /stale/,
    build: dir => {
      const real = join(HERE, '..')
      for (const d of ['site', 'skill', 'library']) {
        cpSync(join(real, d), join(dir, d), { recursive: true })
      }
      const page = join(dir, 'site', 'index.html')
      writeFileSync(page, readFileSync(page, 'utf8').replace('</body>', '<p>committed stale</p></body>'))
      return dir
    },
  },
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
