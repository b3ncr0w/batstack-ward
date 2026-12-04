// A topic file is wired into three places: the router that sends an agent to it, the build order
// that puts it on the page, and the file itself. Removing one and forgetting another is silent.

import { read, skillFiles, write } from './lib.mjs'
import { SKILL_PAGE } from '../site/pages.mjs'

export default {
  name: 'router-covers-every-file',
  describe: 'every topic file appears in the SKILL.md router and in the build order, and nothing else does',
  breach: {
    says: /loose\.md is not in the router table/,
    build: dir => write(dir, {
      'skill/SKILL.md': [
        '| file | when to read it |',
        '| --- | --- |',
        '| `building.md` | always |',
        '',
      ].join('\n'),
      'skill/loose.md': '# A topic nothing sends anybody to\n',
    }),
  },
  run () {
    const files = skillFiles()
    const topics = files.filter(f => f !== 'SKILL.md')
    const router = read('skill/SKILL.md')
    const order = SKILL_PAGE.order
    const problems = []

    for (const f of topics) {
      if (!new RegExp(`\`${f.replace('.', '\\.')}\``).test(router)) {
        problems.push({ file: 'skill/SKILL.md', line: 0, problem: `${f} is not in the router table` })
      }
    }
    for (const f of files) {
      if (!order.includes(f)) problems.push({ file: 'site/pages.mjs', line: 0, problem: `${f} is not in the build order` })
    }
    for (const f of order) {
      if (!files.includes(f)) problems.push({ file: 'site/pages.mjs', line: 0, problem: `the build order names ${f}, which does not exist` })
      if (order.filter(x => x === f).length > 1) {
        problems.push({ file: 'site/pages.mjs', line: 0, problem: `the build order names ${f} more than once` })
      }
    }
    return [...new Map(problems.map(p => [p.problem, p])).values()]
  },
}
