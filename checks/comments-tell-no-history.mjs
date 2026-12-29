// A COMMENT DOCUMENTS THE CODE UNDER IT. One that tells what the code did before, or who asked for
// the change, is read years later by somebody who never saw either, and it costs them the time it
// takes to find out that none of it is about the line below.
//
// WHAT IS JUDGED is the tree as it stands, narrowed to the lines written since `checks/audit-from`.
// The log would hold a comment against its commit after the comment was corrected, and there is no
// act that answers such a finding. With no starting point every line is read.
//
// THE PHRASES ARE A FLOOR. Each is a construction that has no use but narration. Whether a comment
// adds anything to a reader is a judgement, and it stays with whoever reads the change.

import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, exceptions } from './lib.mjs'
import { auditFrom, git, quietly } from './log.mjs'

const NAME = 'comments-tell-no-history'

const SLASHED = /\.(m?[jt]sx?|cjs|cts|mts|svelte|vue|css|scss|html|rs|go|kt|java|swift|c|h|cc|cpp|hpp|cs|dart|php)$/
const HASHED = /\.(sh|py|rb|ya?ml|toml)$/
const MARKED = /\.(svelte|vue|html)$/

const SUBJECT = '(?:this|it|that|there|they|these|we|which|here)'
const NARRATED = [
  [new RegExp(`\\b${SUBJECT}(?: \\w+)? used to\\b(?! (?:it|this|that|the|a|an)\\b)`, 'i'), 'what the code did before'],
  [/\bused to (?:be|have|mean|live|sit|stand|say|do|go)\b/i, 'what the code did before'],
  [/\b(?:no longer needed because|removed to avoid|simplified per|previously,? (?:this|it|we)|formerly,? (?:this|it|we))\b/i, 'a change narrated'],
  [/\b(?:as requested|per your request|as discussed|as you asked|you asked|we decided|earlier we)\b/i, 'the conversation behind a change'],
]

// `is used to`, `are used to`: what a thing is for, in the present.
const PURPOSE = /\b(?:is|are|be|being|been|was|were|isn't|aren't|gets?|can|only|then|also) used to$/i

// THE COMMENTS OF ONE FILE, each a run of text and the line every character of it stands on. Lines
// that follow each other are one comment, because a sentence is wrapped where the column ends.
export function commentsOf (rel, text) {
  const found = []
  const line = []
  for (let i = 0, n = 1; i < text.length; i++) { line.push(n); if (text[i] === '\n') n++ }
  const take = (from, to) => { if (to > from) found.push({ from, to }) }

  if (HASHED.test(rel)) {
    for (const m of text.matchAll(/(^|[ \t])#(?!!)[^\n]*/gm)) take(m.index + m[1].length + 1, m.index + m[0].length)
  } else {
    // A quote ends with its line, so an apostrophe in prose cannot hide what follows it.
    const TOKEN = MARKED.test(rel)
      ? /<!--([\s\S]*?)-->|\/\*([\s\S]*?)\*\/|(?<![:\w/])\/\/([^\n]*)|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g
      : /\/\*([\s\S]*?)\*\/|(?<=[=(,:;!&|?[{}\n]\s*)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*|(?<![:\w/])\/\/([^\n]*)|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g
    for (const m of text.matchAll(TOKEN)) {
      if (/^(?:\/\*|\/\/|<!--)/.test(m[0])) take(m.index + 2, m.index + m[0].length)
    }
  }

  const joined = []
  for (const c of found) {
    const last = joined.at(-1)
    if (last && /^\s*(?:\/\/|#)?\s*$/.test(text.slice(last.to, c.from)) && line[c.from] === line[last.to - 1] + 1) last.to = c.to
    else joined.push({ ...c })
  }
  return joined.map(({ from, to }) => {
    let said = ''
    const at = []
    for (let i = from; i < to; i++) {
      // The marks that open a line are layout, and a sentence reads through them.
      const start = i === from || text[i - 1] === '\n'
      if (start) { const lead = /^[ \t]*(?:\/\/|\*(?!\/)|#)?[ \t]*/.exec(text.slice(i, to))[0].length; i += lead; if (i >= to) break }
      const c = /\s/.test(text[i]) ? ' ' : text[i]
      if (c === ' ' && said.endsWith(' ')) continue
      said += c
      at.push(line[i])
    }
    return { said, at }
  })
}

// The lines written since the starting point, by file, out of one diff. `null` is every line.
function written (from) {
  if (!from) return null
  const files = new Map()
  let lines = null
  let left = 0
  for (const l of git('-c', 'core.quotePath=false', 'diff', '-U0', '-M', '--text', '--no-color', '--no-ext-diff',
    '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', from).split('\n')) {
    // Inside a hunk a line can open with `+++` of its own, so the header is read only between them.
    if (left > 0) { left--; continue }
    const file = /^\+\+\+ (?:b\/(.*?)\t?|\/dev\/null)$/.exec(l)
    if (file) { lines = new Set(); if (file[1]) files.set(file[1], lines); continue }
    const hunk = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(l)
    if (!hunk) continue
    const added = Number(hunk[3] ?? 1)
    left = Number(hunk[1] ?? 1) + added
    for (let i = 0; i < added; i++) lines.add(Number(hunk[2]) + i)
  }
  return files
}

export default {
  name: NAME,
  describe: 'no comment written here tells what the code did before or who asked for the change',
  breach: {
    says: /what the code did before/,
    build: dir => {
      mkdirSync(join(dir, 'src'))
      writeFileSync(join(dir, 'src', 'a.js'), '/* The list is read once. It\n   used to be read at every key. */\nexport const a = 1\n')
      execFileSync('git', ['-C', dir, 'init', '-q', '-b', 'main', '.'], { stdio: 'pipe' })
      execFileSync('git', ['-C', dir, 'add', '-A'], { stdio: 'pipe' })
      return dir
    },
  },
  run () {
    const tracked = quietly('ls-files', '-z').split('\0').filter(Boolean)
    if (tracked.length === 0) return [{ file: '.', line: 0, problem: 'git tracks nothing here, so there is no comment to read' }]
    const from = auditFrom()
    if (from && !quietly('rev-parse', '-q', '--verify', `${from}^{commit}`).trim()) {
      return [{ file: '.', line: 0, problem: `checks/audit-from names ${from}, which is not a commit here - fetch-depth: 0` }]
    }
    const since = written(from)

    const ex = exceptions(NAME)
    const problems = []
    for (const rel of tracked) {
      if (!SLASHED.test(rel) && !HASHED.test(rel)) continue
      if ((since && !since.has(rel)) || ex.file(rel)) continue
      let text
      try { text = readFileSync(join(ROOT, rel), 'utf8') } catch { continue }
      const mine = since?.get(rel)
      for (const { said, at } of commentsOf(rel, text)) {
        const seen = new Set()
        for (const [re, why] of NARRATED) {
          for (const m of said.matchAll(new RegExp(re.source, 'gi'))) {
            const end = m.index + m[0].length
            if (/used to/i.test(m[0]) && PURPOSE.test(said.slice(0, m.index + m[0].toLowerCase().indexOf('used to') + 7))) continue
            const lines = at.slice(m.index, end)
            if ((mine && !lines.some(l => mine.has(l))) || seen.has(lines.at(-1)) || ex.line(rel, said)) continue
            seen.add(lines.at(-1))
            problems.push({ file: rel, line: lines[0], problem: `${why} - "${m[0]}"` })
          }
        }
      }
    }
    return problems
  },
}
