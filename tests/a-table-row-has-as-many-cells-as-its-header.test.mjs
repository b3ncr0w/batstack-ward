// Half the base is tables. A row that loses a cell shifts every value in it one column left, so
// a keeper ends up printed as a status.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { render, cells } from '../site/markdown.mjs'

const table = '| Keeper | What it is |\n| --- | --- |\n| a gate | a hook that refuses the act |\n'

test('a table row has as many cells as its header', () => {
  const { html } = render(table, 'f')
  const head = (html.match(/<th>/g) ?? []).length
  const body = (html.match(/<td>/g) ?? []).length
  assert.equal(head, 2)
  assert.equal(body, 2)
})

test('a run of rows all land in one table', () => {
  const { html } = render(table + '| a check | a script at every commit |\n', 'f')
  assert.equal((html.match(/<table>/g) ?? []).length, 1)
  assert.equal((html.match(/<tr>/g) ?? []).length, 3)
})

test('a line of pipes without a separator row is not a table', () => {
  const { html } = render('| not | a table |\nplain prose\n', 'f')
  assert.ok(!html.includes('<table>'))
})

test('cells are trimmed and the outer pipes dropped', () => {
  assert.deepEqual(cells('|  a  |  b  |'), ['a', 'b'])
})
