// The rules quote the things they ban. A code span whose contents get interpreted turns a quoted
// example into the real thing, which is the one failure that reads as correct.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inline } from '../site/markdown.mjs'

test('a code span keeps its markdown uninterpreted', () => {
  assert.equal(inline('`**not bold**`'), '<code>**not bold**</code>')
  assert.equal(inline('`*not italic*`'), '<code>*not italic*</code>')
  assert.equal(inline('`[not a link](x)`'), '<code>[not a link](x)</code>')
})

test('markdown outside a code span is still interpreted', () => {
  assert.equal(inline('**bold** and `code`'), '<strong>bold</strong> and <code>code</code>')
})

test('a code span escapes html rather than emitting it', () => {
  assert.equal(inline('`<script>`'), '<code>&lt;script&gt;</code>')
})

test('no placeholder survives the restore', () => {
  const out = inline('`a` then `b` then `c`')
  assert.equal(out, '<code>a</code> then <code>b</code> then <code>c</code>')
  assert.ok(!out.includes('\u0000'), 'a placeholder leaked into the output')
})
