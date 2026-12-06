// R27 for the bar and for what the refusal says. The breach the check carries makes it refuse
// prose over the measured bar, which is one of several answers it can give, and the green ones are
// where a collapse would be silent: a file with too few hits for a rate to be read from it, a file
// too short to carry one, a nomination that moves the bar, and a nomination too thin to move it.
// Each is pinned here because nothing else in the suite would notice them turning into "passes".
//
// The two halves of the refusal are also pinned. A rate alone says a file is dense; the per
// construction count and its multiple say which habit made it dense, and that is the half a draft
// is rewritten against. A construction the reference corpus holds too few of to divide into is
// reported by the count it holds instead, so a ratio is never printed off one occurrence.
//
// The corpus and the exception list are read from beside the check rather than from the tree it
// reads, so a fixture gets its own copy of checks/ and the check is imported from there. Pointing
// the installed check at a fixture tree would have read this repository's corpus every time.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const NAME = 'prose-is-no-denser-than-the-corpus'

// Four of the seven at once - a tricolon, `rather than`, the comma before `not`, and `is not X, it
// is Y` - so the rate is far above any bar either path sets.
const DENSE = 'The record names file, date and commit rather than summarising them, and a claim ' +
  'arrives with its evidence, not with an assurance; a verdict is not a promise, it is a reading. '
// Prose carrying none of the seven, for padding a file without moving its rate up.
const PLAIN = 'The file sits in the tree. A reader opens it. The commit names the path it was ' +
  'read at. '
// One construction only, and the one the reference corpus holds a single occurrence of.
const THIN = 'The record names the commit, which is why a reader can find it. '
// Three of the seven, which is one fewer than a rate is read from.
const THREE = 'The record is reviewable rather than taken on trust, and it arrives with its ' +
  'evidence, not with an assurance; a verdict is not a promise, it is a reading. '

const words = text => text.split(/\s+/).filter(Boolean).length
const atLeast = (n, unit = DENSE) => unit.repeat(Math.ceil(n / words(unit)))

// A product with its own copy of the check, which is where the corpus is read from.
const product = ({ files, corpus = null, commit = true }) => {
  const dir = mkdtempSync(join(tmpdir(), 'ward-prose-'))
  const git = args => execFileSync('git', args, { cwd: dir, stdio: 'pipe' })
  git(['init', '-q', '-b', 'main', '.'])
  git(['config', 'user.email', 't@example.invalid'])
  git(['config', 'user.name', 'test'])
  mkdirSync(join(dir, 'checks'), { recursive: true })
  for (const rel of ['lib.mjs', `${NAME}.mjs`]) copyFileSync(join(ROOT, 'checks', rel), join(dir, 'checks', rel))
  if (corpus !== null) writeFileSync(join(dir, 'checks', `${NAME}.corpus`), corpus)
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(join(dir, dirname(rel)), { recursive: true })
    writeFileSync(join(dir, rel), body)
  }
  if (commit) {
    git(['add', '-A'])
    git(['commit', '-q', '-m', 'docs/product: what this product says'])
  }
  return dir
}

// The product's own copy, reading the product's own tree: the check resolves both from where the
// file sits, so neither is this repository's.
const judge = dir => JSON.parse(execFileSync(process.execPath, [
  '--input-type=module', '-e',
  `const c = await import(${JSON.stringify(join(dir, 'checks', `${NAME}.mjs`))})
   console.log(JSON.stringify(c.default.run()))`,
], { encoding: 'utf8', stdio: 'pipe' }))

test('prose over the measured bar is refused where nothing is nominated', () => {
  const problems = judge(product({ files: { 'docs/x.md': atLeast(400) } }))
  assert.equal(problems.length, 1, JSON.stringify(problems))
  assert.match(problems[0].problem, /per 1000 words/)
  assert.match(problems[0].problem, /the bar is 3\.0, nothing being nominated/)
})

test('the refusal names each construction with its count and its multiple', () => {
  // Each repeat of DENSE carries exactly one of the four, so a count of twelve is twelve repeats.
  // A fixture that quietly stopped carrying one would otherwise pass this case on the other three.
  // The half of the verdict a draft is rewritten against. A check reporting the rate alone would
  // leave a reader to find the habit themselves, which is the rereading this rule replaces.
  const problems = judge(product({ files: { 'docs/x.md': atLeast(400) } }))
  assert.equal(problems.length, 1, JSON.stringify(problems))
  assert.match(problems[0].problem, /A4 rather than \/ instead of x\d+ \(\d+\.\dx\)/)
  assert.match(problems[0].problem, /B1 tricolon x\d+ \(\d+\.\dx\)/)
})

test('a construction the corpus holds too few of is reported by that count, not by a ratio', () => {
  // `which is what / why` appears once in 104,722 words written by hand. A ratio against that is
  // arithmetic without a measurement behind it, so the count is printed instead.
  const problems = judge(product({ files: { 'docs/x.md': atLeast(400, THIN) } }))
  assert.equal(problems.length, 1, JSON.stringify(problems))
  assert.match(problems[0].problem, /C3 [^(]+ x\d+ \(1 in the 105k words written by hand\)/)
  assert.doesNotMatch(problems[0].problem, /C3 [^(]+ x\d+ \(\d+(\.\d)?x\)/)
})

test('a file with too few hits for a rate to be read from it is not judged', () => {
  // Three occurrences in a short file is a rate of twenty per 1000 and a measurement of nothing.
  // Every file in the reference corpus that reads denser than the bar is one of these, so a check
  // without this guard refuses hand-written prose on its first run.
  const text = THREE + PLAIN.repeat(8)
  assert.ok(words(text) >= 120, words(text))
  assert.deepEqual(judge(product({ files: { 'docs/x.md': text } })), [])
})

test('a file too short to carry a rate is not judged', () => {
  // One dense sentence is one dense sentence. A rate over forty words says nothing about how the
  // file was written, and a check that reported it would refuse every README with a tagline.
  assert.ok(words(DENSE) < 120, words(DENSE))
  assert.deepEqual(judge(product({ files: { 'docs/x.md': DENSE } })), [])
})

test('prose at the density of what the product nominated passes', () => {
  // The nomination moves the bar to the densest file named, so prose inside that rate is inside
  // the bar. What this rules out is a check that reads the corpus and measures against 3.0 anyway.
  const dir = product({
    files: { 'docs/x.md': atLeast(400) + PLAIN, 'docs/by-hand.md': atLeast(400) },
    corpus: 'docs/by-hand.md\n',
  })
  assert.deepEqual(judge(dir), [])
})

test('a nomination with too few hits to judge leaves the measured bar standing', () => {
  // The nomination is read on the same terms as everything else: a file the check would not judge
  // is a file it cannot take a bar from. The file named here is long enough to measure and carries
  // three hits, so it is the hit count and nothing else that refuses it as a bar - and the tree it
  // would have licensed sits at ten per 1000, which is over the measured bar and under that one.
  const dir = product({
    files: {
      'docs/x.md': DENSE + PLAIN.repeat(18),
      'docs/by-hand.md': THREE + PLAIN.repeat(5),
    },
    corpus: 'docs/by-hand.md\n',
  })
  const problems = judge(dir)
  assert.equal(problems.length, 1, JSON.stringify(problems))
  assert.match(problems[0].problem, /the bar is 3\.0, nothing being nominated/)
})

test('a table row is not prose and is not counted', () => {
  // The reference corpus the bar came from holds no table, so counting a column of fragments
  // against somebody's paragraphs compares two registers. A check reading the rows would refuse
  // every file in this base that carries a table of traps, where the compressed form is the point.
  const row = `| ${DENSE.trim()} | ${DENSE.trim()} |`
  const text = `${PLAIN.repeat(8)}\n\n${[row, row, row, row].join('\n')}\n`
  assert.deepEqual(judge(product({ files: { 'docs/x.md': text } })), [])
})

test('a tree with no tracked markdown is refused rather than passing on nothing', () => {
  // The green-on-nothing shape: an input the check cannot read is not a tree it has judged.
  const problems = judge(product({ files: { 'docs/x.md': atLeast(400) }, commit: false }))
  assert.equal(problems.length, 1, JSON.stringify(problems))
  assert.match(problems[0].problem, /git tracks no markdown here/)
})
