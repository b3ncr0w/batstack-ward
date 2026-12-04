// R27's keeper, one half of it. A check is written from the same reading as the thing it guards,
// so a green run says only that nothing its writer thought of has happened. What closes that is
// the breach: every check carries the smallest thing that makes it refuse, and
// `tests/every-check-refuses-its-own-breach.test.mjs` puts each one through and watches it refuse.
//
// This file only asks that the declaration is there and is runnable. The proof that a check can
// fail is the test - a check alone would be the very thing R27 refuses, a keeper resting on having
// been right when it was written.
//
// Two forms, because not every check reads the repository:
//
//   build(dir)  writes a tree into an empty directory; the test runs the check with WARD_ROOT
//               pointing at it, so the breach is read instead of this repository
//   input       an argument handed straight to run(), for a check whose subject is the check list

import all from './all.mjs'

export default {
  name: 'every-check-carries-a-breach',
  describe: 'every check declares the breach that makes it refuse, and the declaration is runnable',
  breach: {
    says: /carries no breach/,
    input: [{ name: 'a-check-nobody-has-failed', describe: 'it runs, and that is the whole claim' }],
  },
  run (list = all) {
    const problems = []
    for (const check of list) {
      const file = `checks/${check.name}.mjs`
      const breach = check.breach
      if (!breach) {
        problems.push({ file, line: 0, problem: 'carries no breach, so nothing has made it refuse - R27' })
        continue
      }
      if (!(breach.says instanceof RegExp)) {
        problems.push({ file, line: 0, problem: 'its breach does not say what the refusal must name - add says: /.../' })
      }
      if (typeof breach.build !== 'function' && !('input' in breach)) {
        problems.push({ file, line: 0, problem: 'its breach has neither build(dir) nor input, so nothing can be put through it' })
      }
    }
    return problems
  },
}
