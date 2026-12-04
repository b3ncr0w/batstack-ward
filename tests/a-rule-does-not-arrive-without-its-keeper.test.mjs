// A rule costs attention from the moment it is written and returns nothing until something refuses
// a breach, so a rule shipped without its keeper is a cost with no return - `R10`. The breach
// leaves a commit that adds the rule and not the thing it names.
//
// Two of these cases are about what must NOT be refused: a rule recorded as kept by nothing is
// `R7` being obeyed, not `R10` being broken, and the keeper is usually named on the line after
// `*Keeper:`, which is the shape every rule in this base actually uses.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = realpathSync(join(fileURLToPath(import.meta.url), '..', '..'))
const RUN = join(WARD, 'checks', 'run.mjs')
const CHECK = 'a-rule-arrives-with-its-keeper'

const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args],
    { encoding: 'utf8', stdio: 'pipe' }).trim()

const put = (dir, rel, body) => {
  mkdirSync(join(dir, rel, '..'), { recursive: true })
  writeFileSync(join(dir, rel), body)
}

const commit = (dir, subject) => { git(dir, 'add', '-A'); return git(dir, 'commit', '-qm', subject) }

function repo () {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ward-arrives-')))
  git(dir, 'init', '-q', '-b', 'main', '.')
  put(dir, 'skill/RULES.md', '# Rules\n')
  put(dir, 'checks/a-claim-is-held.mjs', 'export default {}\n')
  commit(dir, 'chore/base: the rules file')
  return dir
}

const rule = keeper => ['# Rules', '', '**R1 - A claim is held by something.**',
  '*Plainly:* every claim has a thing that refuses a breach of it.', keeper, ''].join('\n')

const audit = root => {
  try {
    return { refused: false, out: execFileSync(process.execPath, [RUN, CHECK], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, WARD_ROOT: root } }) }
  } catch (e) {
    return { refused: true, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('a rule that names a keeper the change did not ship is found', () => {
  const dir = repo()
  put(dir, 'skill/RULES.md', rule('*Keeper: a check* - `checks/a-claim-is-held.mjs` refuses it.'))
  commit(dir, 'docs/base: a claim is held by something')
  const r = audit(dir)
  assert.equal(r.refused, true, `a promised keeper was never shipped and nothing said so:\n${r.out}`)
  assert.match(r.out, /names checks\/a-claim-is-held\.mjs as its keeper/)
  assert.match(r.out, /R1/)
})

test('a rule and its keeper in one commit pass', () => {
  const dir = repo()
  put(dir, 'skill/RULES.md', rule('*Keeper: a check* - `checks/a-claim-is-held.mjs` refuses it.'))
  put(dir, 'checks/a-claim-is-held.mjs', 'export default { name: "a-claim-is-held" }\n')
  commit(dir, 'check/base: a claim is held by something')
  const r = audit(dir)
  assert.equal(r.refused, false, `the keeper arrived with the rule and was refused anyway:\n${r.out}`)
})

// Recording a rule nothing keeps is R7 being obeyed. Refusing it here would make the honest act
// the expensive one, and the count of unkept rules is held by its own check.
test('a rule recorded as kept by nothing is not a breach of this', () => {
  const dir = repo()
  put(dir, 'skill/RULES.md', rule('*Keeper: nothing.*'))
  commit(dir, 'docs/base: a claim is held by something')
  const r = audit(dir)
  assert.equal(r.refused, false, `recording an unkept rule was read as a broken promise:\n${r.out}`)
})

test('a keeper named on the line after the label is found, which is the shape in use', () => {
  const dir = repo()
  put(dir, 'skill/RULES.md', rule('*Keeper: a check* - the file beside it,\n`checks/a-claim-is-held.mjs`, refuses the breach.'))
  commit(dir, 'docs/base: a claim is held by something')
  const r = audit(dir)
  assert.equal(r.refused, true, `a keeper named on the continuation line went unread:\n${r.out}`)
  assert.match(r.out, /names checks\/a-claim-is-held\.mjs as its keeper/)
})

test('this repository is green, over every commit that ever added a rule', () => {
  const r = audit(WARD)
  assert.equal(r.refused, false, r.out)
})
