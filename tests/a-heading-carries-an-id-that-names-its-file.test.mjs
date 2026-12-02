// Every page section is one file, and the navigation links into it. An id that does not carry its
// file collides with the same heading in another file, and both links land on one of them.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { render } from '../site/markdown.mjs'

test('a level-one heading takes the file as its id', () => {
  const { html } = render('# Keepers\n', 'keeping')
  assert.match(html, /<h1 id="keeping">Keepers<\/h1>/)
})

test('a level-two heading is prefixed by its file', () => {
  const { html } = render('# Keepers\n\n## Adding a check\n', 'keeping')
  assert.match(html, /<h2 id="keeping--adding-a-check">/)
})

test('only level-two headings reach the navigation', () => {
  const { nav } = render('# A\n\n## B\n\n### C\n', 'f')
  assert.deepEqual(nav.map(n => n.text), ['B'])
})
