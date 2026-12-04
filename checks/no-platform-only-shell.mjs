// A shell script is written on one machine and run on two. The installer's workflow rewrite used
// `sed -i ''`, which is correct on a Mac and, on the Linux runner, opens the substitution as a
// filename - so the suite was green here, the merge gate passed, and CI refused the push. The gate
// cannot catch this, because the gate runs on the machine the mistake is invisible on.
//
// Each construct below was probed on this Mac rather than recalled: `sed -i ''` succeeds and bare
// `sed -i` fails, so either form is written for one platform and refused by the other; `stat -c`,
// `date -d` and `cp --parents` fail here and are GNU's spelling; `stat -f` and `date -v` succeed
// here and are BSD's. Flags that turned out to work on both - `grep -P`, `sort -V`, `xargs -r`,
// `readlink -f` - are deliberately absent: a check that refuses what works is a check nobody keeps.

import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { ROOT, exceptions } from './lib.mjs'

const NAME = 'no-platform-only-shell'

const DIVERGENT = [
  { re: /\bsed\s+(-[a-zA-Z]*\s+)*-i\b/, say: 'sed -i takes a suffix argument on BSD and a script on GNU; write to a temporary file and move it back' },
  { re: /\bstat\s+(-[a-zA-Z]*\s+)*-c\b/, say: 'stat -c is GNU only; BSD spells it -f' },
  { re: /\bstat\s+(-[a-zA-Z]*\s+)*-f\b/, say: 'stat -f is BSD only; on GNU it reports the filesystem' },
  { re: /\bdate\s+(-[a-zA-Z]*\s+)*-d\b/, say: 'date -d is GNU only; BSD spells it -v' },
  { re: /\bdate\s+(-[a-zA-Z]*\s+)*-v\b/, say: 'date -v is BSD only' },
  { re: /\bcp\s+[^|;&]*--parents\b/, say: 'cp --parents is GNU only' },
]

// Which files are shell, read from the file rather than from its name: the hooks and skill/report
// carry no extension, and a new one will not be remembered here.
function shellFiles () {
  const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean)
  return tracked.filter(rel => {
    const path = join(ROOT, rel)
    if (!existsSync(path)) return false
    let first
    try { first = readFileSync(path, 'utf8').split('\n', 1)[0] } catch { return false }
    return /^#!.*\b(sh|bash|zsh|dash)\b/.test(first)
  })
}

export default {
  name: NAME,
  describe: 'no committed shell uses a flag that means a different thing on the runner than on a Mac',
  breach: {
    says: /sed -i takes a suffix argument/,
    build: dir => {
      mkdirSync(join(dir, 'bin'), { recursive: true })
      writeFileSync(join(dir, 'bin', 'edit'), `#!/bin/sh\nsed -i '' 's/a/b/' "$1"\n`)
      execFileSync('git', ['init', '-q', '.'], { cwd: dir })
      execFileSync('git', ['add', 'bin/edit'], { cwd: dir })
      return dir
    },
  },
  run () {
    const except = exceptions(NAME)
    const problems = []
    for (const rel of shellFiles()) {
      if (except.file(rel)) continue
      readFileSync(join(ROOT, rel), 'utf8').split('\n').forEach((line, i) => {
        if (/^\s*#/.test(line)) return
        if (except.line(rel, line)) return
        for (const { re, say } of DIVERGENT) {
          if (re.test(line)) problems.push({ file: rel, line: i + 1, problem: say })
        }
      })
    }
    return problems
  },
}
