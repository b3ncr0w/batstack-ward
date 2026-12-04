// A rule is referred to by its id from the topic files, so an id is a name and not a position. The
// failure this refuses is silent: reordering RULES.md moves claims between ids, every reference
// then points at a different rule, and each one still resolves because the id still exists. No
// check on the references themselves can see it - they are all valid ids. What can be seen is the
// mapping, so the mapping is locked.
//
// When a rule's wording changes on purpose, this fails and names the id. The act it forces is
// reading every reference to that id before writing the new mapping down:
//
//   node checks/rule-ids-are-stable.mjs --write

import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, read, write } from './lib.mjs'

const LOCK = 'skill/RULES.lock'
const SOURCE = 'skill/RULES.md'

const claims = md =>
  new Map([...md.matchAll(/^\*\*(R\d+) - (.*?)\*\*\s*$/gm)].map(m => [m[1], m[2].trim()]))

const locked = text =>
  new Map(text.split('\n').filter(Boolean).map(l => {
    const i = l.indexOf('\t')
    return [l.slice(0, i), l.slice(i + 1)]
  }))

const serialise = map => [...map].map(([id, claim]) => `${id}\t${claim}`).join('\n') + '\n'

export default {
  name: 'rule-ids-are-stable',
  describe: 'every rule id still carries the claim it carried when it was last written down',
  breach: {
    says: /R1 now reads/,
    build: dir => write(dir, {
      'skill/RULES.md': '**R1 - A rule names the thing that refuses a breach.**\n',
      'skill/RULES.lock': 'R1\tA rule is written down somewhere.\n',
    }),
  },
  run () {
    const now = claims(read(SOURCE))
    if (!existsSync(join(ROOT, LOCK))) {
      return [{
        file: LOCK,
        line: 0,
        problem: 'missing, so nothing says which claim each id carries - write it with node checks/rule-ids-are-stable.mjs --write',
      }]
    }
    const was = locked(read(LOCK))
    const problems = []

    for (const [id, claim] of was) {
      if (!now.has(id)) {
        problems.push({ file: SOURCE, line: 0, problem: `${id} is gone, and every reference to it now points at nothing - it read "${claim}"` })
        continue
      }
      if (now.get(id) !== claim) {
        problems.push({
          file: SOURCE,
          line: 0,
          problem: `${id} now reads "${now.get(id)}" where it read "${claim}" - read every reference to ${id} before writing the new mapping with --write`,
        })
      }
    }
    for (const id of now.keys()) {
      if (!was.has(id)) {
        problems.push({ file: LOCK, line: 0, problem: `${id} is not in the lock - add it with node checks/rule-ids-are-stable.mjs --write` })
      }
    }
    return problems
  },
}

if (process.argv[2] === '--write') {
  const map = claims(read(SOURCE))
  writeFileSync(join(ROOT, LOCK), serialise(map))
  console.log(`${LOCK} - ${map.size} rules`)
}
