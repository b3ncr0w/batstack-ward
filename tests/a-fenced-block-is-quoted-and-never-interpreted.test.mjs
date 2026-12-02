// The worked examples are fenced. A fence that gets interpreted turns the example of a rule into
// an instance of it.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { render } from '../site/markdown.mjs'

test('a fenced block is quoted and never interpreted', () => {
  const { html } = render('```\n**Keeper:** the code\n| a | b |\n```\n', 'f')
  assert.match(html, /<pre><code>\*\*Keeper:\*\* the code\n\| a \| b \|<\/code><\/pre>/)
})

test('a fenced block escapes html', () => {
  const { html } = render('```\n<b>x</b>\n```\n', 'f')
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/)
})

test('prose after a fence is read as prose again', () => {
  const { html } = render('```\nx\n```\n\nafter\n', 'f')
  assert.match(html, /<p>after<\/p>/)
})
