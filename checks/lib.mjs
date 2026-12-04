// Shared plumbing for the checks. A check returns every problem it found, never the first.

import { readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const HERE = dirname(fileURLToPath(import.meta.url))

// WHICH TREE IS READ. The repository holding this file, unless WARD_ROOT names another one. A
// check written against one hard-coded tree can never be handed the breach it refuses: it reads
// the tree that is correct, reports nothing, and rests on having been right when it was written.
// That is the second shape in `keeping.md` - a harness that cannot measure the property the rule
// is about - and R27 is the rule it would leave unkept. The gates and CI set nothing, so they
// read this repository; only the suite points a check at a tree built to fail it.
export const ROOT = process.env.WARD_ROOT ? resolve(process.env.WARD_ROOT) : join(HERE, '..')

export const skillFiles = () =>
  readdirSync(join(ROOT, 'skill')).filter(f => f.endsWith('.md')).sort()

export const markdownFiles = () =>
  [...skillFiles().map(f => `skill/${f}`), 'README.md', 'docs/principles.md', 'inbox/README.md']
    .filter(f => existsSync(join(ROOT, f)))

export const read = rel => readFileSync(join(ROOT, rel), 'utf8')
export const lines = rel => read(rel).split('\n')

// Writes a tree under `dir`, for the breach fixture each check carries. Most of them are two or
// three short files, which is the point: a fixture nobody can read is a fixture nobody updates.
export function write (dir, files) {
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(join(dir, dirname(rel)), { recursive: true })
    writeFileSync(join(dir, rel), body)
  }
  return dir
}

// Exceptions live in a file beside the check, one per line, `#` for a comment. An entry is
// `path` (the whole file is exempt) or `path:marker` (a line of that file containing the marker).
export function exceptions (name) {
  const path = join(HERE, `${name}.exceptions`)
  if (!existsSync(path)) return { file: () => false, line: () => false, names: () => [] }
  // AN EXCEPTION NOBODY WOULD MISS. An entry is written because the check refuses something it
  // should not, and the thing it was written for can go away - a file deleted, a line rewritten,
  // a commit no longer the shape it was. The entry then sits there exempting nothing, and the next
  // real breach of that shape walks through it. So the suite drops each entry in turn and requires
  // the check to go red, which is the only thing that makes the entry worth its line. This is R27
  // applied to the exception list rather than to the check.
  const ignore = process.env.WARD_EXCEPTIONS_IGNORE
  const entries = readFileSync(path, 'utf8').split('\n')
    .map(l => l.replace(/#.*$/, '').trim()).filter(Boolean)
    .filter(l => l !== ignore)
    .map(l => { const i = l.indexOf(':'); return i < 0 ? { f: l } : { f: l.slice(0, i), m: l.slice(i + 1) } })
  return {
    file: rel => entries.some(e => e.f === rel && !e.m),
    line: (rel, text) => entries.some(e => e.f === rel && e.m && text.includes(e.m)),
    // Every plain entry, for a check whose subject is not a file - a commit, say. The format is
    // the same one, so there is one parser and one convention for where an exception is written.
    names: () => entries.filter(e => !e.m).map(e => e.f),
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
