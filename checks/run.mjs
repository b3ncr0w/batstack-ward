#!/usr/bin/env node
// One run is one complete answer: every check runs, every problem is named, the exit code is the
// OR of all of them.

import checks from './all.mjs'

let failed = 0
for (const check of checks) {
  const problems = check.run()
  if (problems.length === 0) { console.log(`ok    ${check.name} - ${check.describe}`); continue }
  failed++
  console.log(`FAIL  ${check.name} - ${check.describe}`)
  for (const p of problems) console.log(`      ${p.file}${p.line ? ':' + p.line : ''} - ${p.problem}`)
}
console.log(`\n${checks.length - failed}/${checks.length} checks pass`)
process.exit(failed ? 1 : 0)
