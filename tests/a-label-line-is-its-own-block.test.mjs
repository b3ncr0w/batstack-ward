// An entry in these files ends with a run of labelled lines - the attribution, the kind, the
// misreading, what it is for; a rule ends with its keeper and its status. Each is a separate
// claim and each is its own line in the source, and all of them used to arrive glued to the
// description above them, inside one paragraph, because a paragraph was any run of non-blank
// lines. A reader then met the conclusions as the tail of the prose.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { render } from '../site/markdown.mjs'

const html = md => render(md, 'x').html

test('a labelled line does not join the paragraph above it', () => {
  const out = html('People reach for a product to get on in a situation.\n*Kind:* a practice.\n')
  assert.match(out, /<p>People reach for a product to get on in a situation\.<\/p>/)
  assert.match(out, /<p class="note"><em>Kind:<\/em> a practice\.<\/p>/)
})

test('two labelled lines are two blocks, not one', () => {
  const out = html('*Kind:* a practice.\n*For:* naming who the product is for.\n')
  assert.equal(out.match(/class="note"/g).length, 2)
})

test('a label that wraps keeps the rest of its own line', () => {
  const out = html('*Attribution only:* Clayton Christensen, 2003;\nearlier is the work of Tony Ulwick.\n')
  assert.equal(out.match(/class="note"/g).length, 1)
  assert.match(out, /2003; earlier is the work of Tony Ulwick\./)
})

test('the other spelling, where the colon is inside the italics, is a label too', () => {
  const out = html('*Keeper: a check* - this one.\n')
  assert.match(out, /<p class="note">/)
})

// The two shapes that open with the same character and are not labels.
test('a bullet is not a label', () => {
  const out = html('* Deliberately a list item\n')
  assert.match(out, /<ul><li>Deliberately a list item<\/li><\/ul>/)
  assert.doesNotMatch(out, /class="note"/)
})

test('a labelled line inside a fenced block is left as it was written', () => {
  const out = html('```\n*Kind:* a practice.\n```\n')
  assert.match(out, /<pre><code>\*Kind:\* a practice\.<\/code><\/pre>/)
  assert.doesNotMatch(out, /class="note"/)
})

// The Polish pages open labels with letters that are not in ASCII, and a rule written for ASCII
// capitals alone would have left exactly those lines glued to the prose.
test('a label opening with a Polish letter is a label', () => {
  const out = html('Źródło otwarte above.\n*Źródło otwarte:* Kano and others, 1984.\n')
  assert.match(out, /<p class="note"><em>Źródło otwarte:<\/em>/)
})

test('a heading after a label is still a heading', () => {
  const out = html('*Kind:* a practice.\n## The next chapter\n')
  assert.match(out, /<h2 id="x--the-next-chapter">The next chapter<\/h2>/)
})
