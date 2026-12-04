// The repository documents a system. A trace of the conversation that produced it makes a document
// that only one reader can use, and it is the easiest thing to leave behind.

import { markdownFiles, classify, exceptions, write } from './lib.mjs'

const BANNED = [
  [/[—–]/, 'an em or en dash; only the plain hyphen is used here'],
  [/\bdash\b/i, 'the name of a retired tool, which does not appear here'],
  [/\binherited\.md\b/, 'a file that no longer exists'],
  [/\b(as discussed|as requested|per request|you asked|we decided|as mentioned above|see above|see below|earlier we)\b/i, 'a reference to a conversation'],
  [/\b(no longer needed because|removed to avoid|simplified per request|for now)\b/i, 'a change narrated instead of a system documented'],
  [/\byou\b|\byour\b/i, 'the second person; the text addresses nobody'],
  [/\b\d+\s*(hours?|days?|weeks?|minutes?)\b/i, 'a duration estimate'],
  [/\b(takes a while|a long time|will be quick)\b/i, 'a duration estimate'],
  [/\b(research shows|studies show|the data shows|it is known that|evidence suggests|the record says)\b/i, 'an appeal to an unnamed source'],
  [/[^\x00-\x7F]/, 'a character outside printable ASCII'],
]

export default {
  name: 'no-conversation-in-text',
  describe: 'no conversation traces, durations, unnamed sources, second person or non-ASCII',
  breach: {
    says: /a reference to a conversation/,
    build: dir => write(dir, {
      'skill/notes.md': 'As discussed, the gate refuses a merge nothing judged.\n',
    }),
  },
  run () {
    const ex = exceptions('no-conversation-in-text')
    const problems = []
    for (const rel of markdownFiles()) {
      if (ex.file(rel)) continue
      const { ls, kind } = classify(rel)
      ls.forEach((text, i) => {
        if (kind[i] === 'code' || kind[i] === 'fence') return
        if (ex.line(rel, text)) return
        for (const [re, why] of BANNED) {
          const m = text.match(re)
          if (m) problems.push({ file: rel, line: i + 1, problem: `${why} - "${m[0]}"` })
        }
      })
    }
    return problems
  },
}
