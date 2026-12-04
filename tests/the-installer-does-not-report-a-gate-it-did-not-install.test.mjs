// The installer used to end every run with "The gate runs: ..." - including the run where the
// acceptance gate was the one thing it could not install, because .githooks/pre-merge-commit is
// the only path git lets a merge gate sit at, and a project that gates its merges already has a
// file of that name. The run then read as a kept repository and was not one.
//
// Each case runs bin/ward-init for real against a temporary repository, because what is asserted
// is the run's own report of what it did, and the report is the thing that was wrong.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync, lstatSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const INIT = join(ROOT, 'bin', 'ward-init')

const git = (cwd, args) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' })

// A bare repository with an identity, and nothing else: every case adds what it is about.
const repo = () => {
  const dir = mkdtempSync(join(tmpdir(), 'ward-init-'))
  git(dir, ['init', '-q', '-b', 'main', '.'])
  git(dir, ['config', 'user.email', 't@example.invalid'])
  git(dir, ['config', 'user.name', 'test'])
  writeFileSync(join(dir, 'README.md'), '# a product\n')
  return dir
}

const run = (dir) => {
  try {
    return execFileSync(INIT, [dir], { encoding: 'utf8', stdio: 'pipe' })
  } catch (e) {
    return `${e.stdout ?? ''}${e.stderr ?? ''}`
  }
}

test('a run that installed the gate says what the gate runs', () => {
  const dir = repo()
  const out = run(dir)
  assert.match(out, /The gate runs: node checks\/run\.mjs/, out)
  assert.doesNotMatch(out, /NOT installed/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a kept pre-merge-commit means the run says the gate was NOT installed', () => {
  const dir = repo()
  mkdirSync(join(dir, '.githooks'))
  writeFileSync(join(dir, '.githooks', 'pre-merge-commit'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  const out = run(dir)
  assert.match(out, /the acceptance gate was NOT installed/, out)
  assert.doesNotMatch(out, /The gate runs:/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('the two commands the kept file needs are printed ready to paste', () => {
  const dir = repo()
  mkdirSync(join(dir, '.githooks'))
  writeFileSync(join(dir, '.githooks', 'pre-merge-commit'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  const out = run(dir)
  assert.match(out, /node checks\/run\.mjs \|\| exit 1/, out)
  assert.match(out, /node --test "tests\/\*\.test\.mjs" \|\| exit 1/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('with core.hooksPath on .githooks nothing is linked into .git/hooks', () => {
  const dir = repo()
  git(dir, ['config', 'core.hooksPath', '.githooks'])
  const out = run(dir)
  assert.match(out, /git runs hooks from \.githooks\/ already/, out)
  for (const h of ['commit-msg', 'pre-commit', 'pre-merge-commit']) {
    assert.ok(!existsSync(join(dir, '.git', 'hooks', h)), `.git/hooks/${h} was linked and git never reads it`)
    assert.ok(lstatSync(join(dir, '.githooks', h)).isFile(), `.githooks/${h} is where git looks`)
  }
  rmSync(dir, { recursive: true, force: true })
})

test("a project with its own check runner keeps it, and the gate is pointed at it", () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'a-product', scripts: { check: 'node its/own/checks.mjs', test: 'node --test its/own/*.mjs' },
  }, null, 2) + '\n')
  const out = run(dir)
  assert.ok(!existsSync(join(dir, 'checks')), 'checks/ was seeded beside a runner that already exists')
  assert.equal(git(dir, ['config', '--get', 'ward.checks']).trim(), 'npm run -s check')
  assert.match(out, /The gate runs: npm run -s check, then npm test/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a suite that matches nothing is reported here, not at the first merge', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'a-product', scripts: { check: 'node its/own/checks.mjs' },
  }, null, 2) + '\n')
  const out = run(dir)
  assert.match(out, /no suite command is recorded and no file matches/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a second protected branch is named, because one ward.mainline cannot hold it', () => {
  const dir = repo()
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a first commit, so a branch can exist'])
  git(dir, ['branch', 'beta'])
  const out = run(dir)
  assert.match(out, /ward\.mainline holds one branch, main, and this repository also has: beta/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a workflow this run wrote itself is not reported as one that was already there', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'a-product', scripts: { check: 'node its/own/checks.mjs', test: 'node --test its/own/*.mjs' },
  }, null, 2) + '\n')
  const out = run(dir)
  // The run rewrites the rules job of the workflow it writes to the project's own command, which
  // is the string the warning used to look for: it then warned about its own file.
  assert.doesNotMatch(out, /the workflow that was already there/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a project with no seeded check is not told the seeded check reads an empty tree', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'a-product', scripts: { check: 'node its/own/checks.mjs', test: 'node --test its/own/*.mjs' },
  }, null, 2) + '\n')
  const out = run(dir)
  assert.doesNotMatch(out, /reading an empty tree/, out)
  rmSync(dir, { recursive: true, force: true })
})

// The push gate refuses a mainline push until CI has passed that sha, and refuses equally when it
// cannot read a verdict. Installed where no run will ever exist on the verification branch, those
// two together make the mainline unpushable - a gate that cannot pass, delivered as a keeper. It
// happened in a real product: its workflow triggers on its own two branches and on nothing else.

const workflow = (dir, body) => {
  mkdirSync(join(dir, '.github', 'workflows'), { recursive: true })
  writeFileSync(join(dir, '.github', 'workflows', 'ci.yml'), body)
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/ci: a workflow of its own', '--no-verify'])
}

test('a push gate that could never pass is not installed, and R26 is named as unkept', () => {
  const dir = repo()
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])
  workflow(dir, 'name: check\non:\n  push:\n    branches: [main, beta]\n  pull_request:\njobs:\n  rules:\n    runs-on: ubuntu-latest\n    steps:\n      - run: node checks/run.mjs\n')

  const out = run(dir)
  assert.match(out, /skip\s+\.githooks\/pre-push/)
  assert.match(out, /R26 is unkept here/)
  assert.match(out, /branches: \[main, preview\]/, 'the warning does not say what to add')
  assert.equal(existsSync(join(dir, '.githooks', 'pre-push')), false, 'a gate that cannot pass was installed')
  assert.equal(existsSync(join(dir, '.git', 'hooks', 'pre-push')), false, 'a link was made to a gate that was not written')
})

test('the workflow this run writes triggers on the branch the push gate reads', () => {
  const dir = repo()
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])

  const out = run(dir)
  assert.equal(existsSync(join(dir, '.githooks', 'pre-push')), true, 'the push gate was held back where its verdict is reachable')
  const wf = readFileSync(join(dir, '.github', 'workflows', 'check.yml'), 'utf8')
  const verify = git(dir, ['config', '--get', 'ward.verify']).trim()
  assert.equal(verify, 'preview')
  assert.match(wf, new RegExp(`branches: \\[main, ${verify}\\]`), 'nothing would ever run on the verification branch')
  assert.doesNotMatch(out, /R26 is unkept/)
})

// It searched for one spelling of the check command and warned when that exact string was absent,
// so a workflow running `npm run check` where this resolved `npm run -s check` was reported as
// running no checks at all. One false line in a list of three teaches the reader to skip the list.
test('a workflow running the checks under another spelling is not called empty', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), '{\n  "scripts": { "check": "node checks/run.mjs", "test": "node --test t" }\n}\n')
  writeFileSync(join(dir, 'package-lock.json'), '{}')
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])
  workflow(dir, 'name: check\non:\n  push:\n    branches: [main, preview]\n  pull_request:\njobs:\n  rules:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm run check\n')

  const out = run(dir)
  assert.doesNotMatch(out, /mentions .* which is what this run took the checks to be/)
})
