// THE WRITING THE OTHER KEEPERS SIT NEXT TO. A model reaches for a few constructions far more
// often than a person does, and the catalogue below is only the ones measured doing it. None of
// them is wrong - every one is right somewhere - so this counts density and refuses a rate, never
// an occurrence, and it names each construction with how much more often it appears here than in
// writing by hand. The naming is the point: a rate alone says a file is dense, and a multiple says
// which habit made it dense.
//
// THE BAR IS MEASURED, AND SO IS THE CATALOGUE. 104,722 words of prose published before the models,
// in two registers - essays and project documentation - carry these seven at 1.6 per 1000 words,
// and the densest of its files with hits enough to be judged sits at 2.96 [E21]. The bar is 3.0.
// Thirteen further constructions were measured and dropped. Nine of them appear LESS often in
// agent prose than in prose by hand, `not just X but Y` and the marketing adjective among them;
// three appear in neither; and one, mirrored clauses around a semicolon, runs at the highest
// hand-written rate of the twenty for an excess of 1.4x, so counting it buried the rest. That is
// how a bar of ten per 1000 over all twenty came to pass prose four times denser in the seven
// than a person's.
//
// WHAT THIS CANNOT SEE. The rate is satisfiable by substitution: `rather than` traded for `and
// not` moves the number and changes nothing. A file under the bar has been counted, not read. What
// needs a reader is not in here at all - a close that restates the paragraph as an aphorism, a
// sentence whose nouns are all abstractions, a passage with no concrete number, name or date in it.
// The last of those was the one worth trying to count, and it did not separate the corpora: 46% of
// the paragraphs in agent prose carried no number and no name, against 50% in documentation written
// by hand.
//
// WHAT IT READS. The markdown this repository tracks, which is where a repository's prose lives
// whatever it is written in - so an untracked draft is out of reach until it is committed. Copy
// held inside source files is a product-shaped question: a product that has it extracts the long
// quoted literals in its own copy of this file, and two traps are worth knowing before it does.
// A literal never spans a newline, and saying so in the class matters: `'([^'\\]{45,})'` runs from
// one literal's closing quote to the next one's opening quote and counts the code between them as
// prose. And a string with no whitespace in it is an identifier, not a sentence.

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { ROOT, HERE, exceptions } from './lib.mjs'

const NAME = 'prose-is-no-denser-than-the-corpus'
// A file is judged only when it has enough words for a rate to mean anything, and only when it has
// enough hits that the rate is not one occurrence divided by a short file. Both guards earn their
// place: every file in the reference corpus that reads denser than the bar carries three hits or
// fewer, and all of them drop out at four.
const MIN_WORDS = 120
const MIN_HITS = 4
// The rate no file of four hits or more in the reference corpus reaches.
const BAR = 3.0

// Patterns are built rather than written out, because a literal `\w` in JavaScript is ASCII:
// `solidn\w+` does not match a Polish ending, and a trailing `\b` after a Polish letter is not a
// word boundary at all. Half the Polish catalogue was dead and green until this was fixed. `{w}`
// is a letter in any language, `{s}` and `{e}` are the edges of a word, and every pattern carries
// the `u` flag so the classes mean what they say.
const SUBS = [
  [/\{wc\}/g, '\\p{L}\\p{N}_'],
  [/\{w\}/g, '[\\p{L}\\p{N}_]'],
  [/\{s\}/g, '(?<!\\p{L})'],
  [/\{e\}/g, '(?!\\p{L})'],
]
const re = (src, flags) => new RegExp(SUBS.reduce((a, [f, t]) => a.replace(f, t), src), flags + 'u')

// The words of the reference corpus, and per construction the occurrences counted in it. The raw
// count travels with the pattern because it is both halves of what a hit is reported against: the
// rate a file's own rate is a multiple of, and the evidence for whether a multiple means anything
// at all. One occurrence in a hundred thousand words supports no ratio.
// The Polish alternative of each one is carried on the English evidence: no corpus of Polish prose
// written before the models was measured, so the Polish half of every pattern here is an assumption
// about a language rather than a finding in it.
const REF_WORDS = 104722
const TELLS = [
  ['A4', 'rather than / instead of', 79,
    re(String.raw`\brather\s+than\b|\binstead\s+of\b`, 'gi')],
  ['A1', 'X, not Y', 39,
    re(String.raw`,\s*not\s+(?!only|just|merely){w}+|,\s*a\s+nie\s+{w}+`, 'gi')],
  // Case-sensitive, and that is what the flag is for: under `i` the Polish conjunction matches the
  // English pronoun "I", so "a course, where I learned" counted as a tricolon.
  ['B1', 'tricolon', 26,
    re(String.raw`{s}[{wc}-]+,\s+[{wc}-]+\s+(?:and|i|oraz)\s+[{wc}-]+{e}`, 'g')],
  ['E2', 'whether X or Y', 12,
    re(String.raw`\bwhether\s+{w}[^.;!?]{0,45}?\bor\b|{s}czy\s+to\s+{w}[^.;!?]{0,45}?,\s*czy{e}`, 'gi')],
  ['A5', 'X is not A, it is B', 6,
    re(String.raw`\bis\s+not\s+{w}[^.;!?]{0,45}?[,;]\s*(?:it\s+is|it'?s)\b|{s}to\s+nie\s+(?:jest\s+)?{w}[^.;!?]{0,45}?[,;]\s*to\s+{w}`, 'gi')],
  ['D3', 'intensifier before an abstraction', 6,
    re(String.raw`\b(?:truly|genuinely|deeply|fundamentally|profoundly)\s+{w}+|{s}(?:naprawd[eę]|g[lł][eę]boko|fundamentalnie)\s+{w}+`, 'gi')],
  ['C3', 'which is what makes / jest tym, co', 1,
    re(String.raw`\bwhich\s+is\s+(?:what|why|precisely|exactly)\b|{s}co\s+(?:sprawia|powoduje),\s+[zż]e{e}|{s}jest\s+tym,\s+co{e}`, 'gi')],
]

// A construction counted fewer times than this in the reference corpus is reported by its count
// rather than by a ratio to it: ten occurrences is the fewest that divides into anything.
const ENOUGH_TO_DIVIDE = 10

// What the whole catalogue runs at in the reference corpus, which is the figure a file's own rate
// is a multiple of.
const REFERENCE = (TELLS.reduce((a, [, , hits]) => a + hits, 0) * 1000) / REF_WORDS

// Prose only. A fence is quoted, not written, and inline code is a path or an identifier. A table
// row is dropped whole: it is cells and not sentences, the register is telegraphic, and the
// reference corpus the bar came from holds no table at all - counting Ward's against it would be
// comparing a column of fragments with somebody's paragraphs. Headings and list items stay in,
// because the corpus has those.
const prose = raw => raw
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/^[ \t]*\|.*$/gm, ' ')
  .replace(/`[^`]*`/g, ' ')

const words = text => text.split(/\s+/).filter(Boolean).length

function count (text) {
  const hits = []
  let total = 0
  for (const [id, name, corpusHits, pattern] of TELLS) {
    const n = (text.match(pattern) || []).length
    if (!n) continue
    hits.push({ id, name, corpusHits, n })
    total += n
  }
  return { hits, total }
}

// A count read against the same construction in the reference corpus, which is what says whether a
// file leans on a habit or merely uses a phrase. Where the corpus holds too few to divide into, the
// count it holds is reported instead, and it carries the same meaning without the false precision.
const against = (hit, n) => {
  if (hit.corpusHits < ENOUGH_TO_DIVIDE) {
    return `${hit.corpusHits} in the ${(REF_WORDS / 1000).toFixed(0)}k words written by hand`
  }
  const own = (hit.n * 1000) / n
  return `${(own / ((hit.corpusHits * 1000) / REF_WORDS)).toFixed(1)}x`
}

// From git, so a file is covered the moment it is tracked and a file deleted in the working tree
// is not read as empty prose.
const tracked = () =>
  execFileSync('git', ['-C', ROOT, 'ls-files'], { encoding: 'utf8' }).split('\n')
    .filter(f => f && /\.md$/.test(f) && existsSync(join(ROOT, f)))
    .sort()

// PROSE THE PRODUCT NOMINATES, which moves the bar up to its own densest file and never down. Empty
// is the normal state and the normal answer: a product whose writing is agent-drafted has nothing
// to nominate, and nominating it anyway would set the bar to whatever the generator already does.
function corpusFiles () {
  const path = join(HERE, `${NAME}.corpus`)
  if (!existsSync(path)) return []
  return readFileSync(path, 'utf8').split('\n')
    .map(l => l.replace(/#.*$/, '').trim()).filter(Boolean)
}

export default {
  name: NAME,
  describe: 'no file of prose carries more machine constructions per 1000 words than hand-written prose does',
  breach: {
    says: /per 1000 words/,
    build: dir => {
      const run = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...a], { stdio: 'pipe' })
      run('init', '-q', '-b', 'main', '.')
      const sentence = 'The record is kept for the reader rather than for the writer, which is why ' +
        'it names file, date and commit instead of summarising them, and why a claim arrives with ' +
        'its evidence, not with an assurance. '
      mkdirSync(dirname(join(dir, 'docs/x.md')), { recursive: true })
      writeFileSync(join(dir, 'docs/x.md'), sentence.repeat(5))
      run('add', '-A')
      run('commit', '-qm', 'docs/x: prose that leans on the constructions the catalogue counts')
      return dir
    },
  },
  run () {
    const ex = exceptions(NAME)
    const files = tracked()
    if (files.length === 0) {
      return [{
        file: '.', line: 0,
        problem: 'git tracks no markdown here, so this check is passing on an empty input rather than on prose',
      }]
    }

    const nominated = corpusFiles().filter(f => existsSync(join(ROOT, f)))
    let densest = 0
    let densestFile = null
    for (const rel of nominated) {
      const text = prose(readFileSync(join(ROOT, rel), 'utf8'))
      const n = words(text)
      const { total } = count(text)
      if (n < MIN_WORDS || total < MIN_HITS) continue
      const rate = (total * 1000) / n
      if (rate > densest) { densest = rate; densestFile = rel }
    }
    const limit = Math.max(BAR, densest)
    const source = densestFile === null
      ? `${BAR.toFixed(1)}, nothing being nominated`
      : `${limit.toFixed(1)}, the rate of ${densestFile}, the densest file nominated in ${NAME}.corpus`

    const problems = []
    for (const rel of files) {
      if (ex.file(rel) || nominated.includes(rel)) continue
      const text = prose(readFileSync(join(ROOT, rel), 'utf8'))
      const n = words(text)
      if (n < MIN_WORDS) continue
      const { hits, total } = count(text)
      if (total < MIN_HITS) continue
      const rate = (total * 1000) / n
      if (rate <= limit) continue
      const named = hits.sort((a, b) => b.n - a.n)
        .map(h => `${h.id} ${h.name} x${h.n} (${against(h, n)})`).join(', ')
      problems.push({
        file: rel, line: 0,
        problem: `${rate.toFixed(1)} per 1000 words over ${n}, ${(rate / REFERENCE).toFixed(1)}x the hand-written ${REFERENCE.toFixed(1)}; the bar is ${source}. ${named}`,
      })
    }
    return problems
  },
}
