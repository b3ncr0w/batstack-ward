// Shared plumbing for the checks. A check returns every problem it found, never the first.

import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = join(HERE, '..')

export const skillFiles = () =>
  readdirSync(join(ROOT, 'skill')).filter(f => f.endsWith('.md')).sort()

export const markdownFiles = () =>
  [...skillFiles().map(f => `skill/${f}`), 'README.md', 'docs/principles.md', 'inbox/README.md']
    .filter(f => existsSync(join(ROOT, f)))

export const read = rel => readFileSync(join(ROOT, rel), 'utf8')
export const lines = rel => read(rel).split('\n')

// Exceptions live in a file beside the check, one per line, `#` for a comment. An entry is
// `path` (the whole file is exempt) or `path:marker` (a line of that file containing the marker).
export function exceptions (name) {
  const path = join(HERE, `${name}.exceptions`)
  if (!existsSync(path)) return { file: () => false, line: () => false }
  const entries = readFileSync(path, 'utf8').split('\n')
    .map(l => l.replace(/#.*$/, '').trim()).filter(Boolean)
    .map(l => { const i = l.indexOf(':'); return i < 0 ? { f: l } : { f: l.slice(0, i), m: l.slice(i + 1) } })
  return {
    file: rel => entries.some(e => e.f === rel && !e.m),
    line: (rel, text) => entries.some(e => e.f === rel && e.m && text.includes(e.m)),
  }
}

// Fenced code and table rows are exempt from the prose conventions: a table row cannot be
// wrapped without breaking the table, and a code block is quoted, not written.
export function classify (rel) {
  const ls = lines(rel)
  const kind = []
  let fenced = false
  for (const l of ls) {
    if (/^```/.test(l)) { fenced = !fenced; kind.push('fence'); continue }
    if (fenced) { kind.push('code'); continue }
    kind.push(/^\|/.test(l) ? 'table' : 'prose')
  }
  return { ls, kind }
}
