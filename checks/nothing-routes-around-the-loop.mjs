// THE TRAP THIS ANSWERS. A topic file carrying a numbered section called "The order" reads as a
// complete procedure: it is headed as an order, it is numbered, and it ends. An agent that reaches
// one of those first - which the router's own ordering made the ordinary route for any change with
// a shape - writes the code having never opened building.md, so phase 1 is skipped and the skip is
// invisible to everybody, the agent included: it believes it followed the base.
//
// Two things have to hold for that route not to exist: the router offers the loop before any file
// holding a numbered order of its own, and each of those files says its order is a phase of the
// loop. A heading alone is not enough to match - a section called Order that holds no numbered
// steps is not a procedure anybody can mistake for the whole of one.

import { read, lines, skillFiles, exceptions, write } from './lib.mjs'

const LOOP = 'building.md'
const ORDER_HEADING = /^##\s+(the\s+)?order\b/i
const STEP = /^\d+\.\s/

const hasNumberedOrder = ls => {
  for (let i = 0; i < ls.length; i++) {
    if (!ORDER_HEADING.test(ls[i])) continue
    for (let j = i + 1; j < ls.length && !ls[j].startsWith('## '); j++) {
      if (STEP.test(ls[j])) return i + 1
    }
  }
  return 0
}

export default {
  name: 'nothing-routes-around-the-loop',
  describe: 'the router offers the loop before any file with a numbered order of its own, and each of those names it',
  breach: {
    says: /never names building\.md/,
    build: dir => write(dir, {
      'skill/SKILL.md': [
        '| file | when to read it |',
        '| --- | --- |',
        '| `building.md` | always |',
        '| `shipping.md` | a release |',
        '',
      ].join('\n'),
      'skill/building.md': '# The loop\n',
      'skill/shipping.md': [
        '# Shipping',
        '',
        '## The order',
        '',
        '1. tag the commit',
        '2. push the tag',
        '',
      ].join('\n'),
    }),
  },
  run () {
    const skip = exceptions('nothing-routes-around-the-loop')
    const problems = []
    const router = lines('skill/SKILL.md')

    const ordered = []
    for (const f of skillFiles()) {
      if (f === 'SKILL.md' || f === LOOP || skip.file(`skill/${f}`)) continue
      const at = hasNumberedOrder(lines(`skill/${f}`))
      if (at) ordered.push({ f, at })
    }

    for (const { f, at } of ordered) {
      if (!read(`skill/${f}`).includes(LOOP)) {
        problems.push({
          file: `skill/${f}`,
          line: at,
          problem: `it carries a numbered order and never names ${LOOP}, so it reads as the whole procedure`,
        })
      }
    }

    const rowOf = name => router.findIndex(l => l.startsWith('|') && l.includes(`\`${name}\``))
    const loopRow = rowOf(LOOP)
    if (loopRow < 0) {
      problems.push({ file: 'skill/SKILL.md', line: 0, problem: `the router has no row for ${LOOP}` })
      return problems
    }
    for (const { f } of ordered) {
      const row = rowOf(f)
      if (row > -1 && row < loopRow) {
        problems.push({
          file: 'skill/SKILL.md',
          line: row + 1,
          problem: `${f} is offered above ${LOOP}, so its order is reached before the loop that contains it`,
        })
      }
    }
    return problems
  },
}
