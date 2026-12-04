// A reference to a file that is not there, or to a rule that was renumbered, sends a reader
// somewhere empty. Both are invisible until someone follows one. A rule id is matched whether or
// not it is quoted: a reference this check cannot see is the one that drifts.

import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, lines, read, markdownFiles, exceptions, write } from './lib.mjs'

export default {
  name: 'references-resolve',
  describe: 'every file and rule referenced in the text exists',
  breach: {
    says: /references absent\.md, which does not exist/,
    build: dir => write(dir, {
      'skill/RULES.md': '**R1 - A rule names the thing that refuses a breach.**\n',
      'README.md': 'The procedure is written in `absent.md`.\n',
    }),
  },
  run () {
    const ex = exceptions('references-resolve')
    const ids = new Set([...read('skill/RULES.md').matchAll(/^\*\*(R\d+) - /gm)].map(m => m[1]))
    const problems = []

    for (const rel of markdownFiles()) {
      if (ex.file(rel)) continue
      lines(rel).forEach((text, i) => {
        if (ex.line(rel, text)) return
        for (const m of text.matchAll(/`([a-zA-Z0-9_./-]+\.(?:md|mjs|sh|css|svg|html|yml))`/g)) {
          const ref = m[1]
          const candidates = [ref, join('skill', ref), join('site', ref), join('docs', ref)]
          if (!candidates.some(c => existsSync(join(ROOT, c)))) {
            problems.push({ file: rel, line: i + 1, problem: `references ${ref}, which does not exist` })
          }
        }
        for (const m of text.matchAll(/\b(R\d+)\b/g)) {
          if (!ids.has(m[1])) problems.push({ file: rel, line: i + 1, problem: `references ${m[1]}, which is not a rule` })
        }
      })
    }
    return problems
  },
}
