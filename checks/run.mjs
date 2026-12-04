#!/usr/bin/env node
// One run is one complete answer: every check runs, every problem is named, the exit code is the
// OR of all of them.

import all from './all.mjs'

// A name runs that check alone. The suite needs it: a fixture built to fail one check is not a
// repository, so the other twelve would fail or throw on it and the run would say nothing about
// the one under test.
const only = process.argv[2]
const checks = only ? all.filter(c => c.name === only) : all
if (only && checks.length === 0) {
  console.log(`no check is named ${only} - ${all.map(c => c.name).join(', ')}`)
  process.exit(2)
}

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
