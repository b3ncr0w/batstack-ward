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

// The status is part of what the run reports: 0 means nothing is outstanding, 1 means it printed
// a list of acts. An earlier version of this helper returned the output alone and swallowed the
// status in its catch, so it could not have noticed either.
const run = (dir) => {
  try {
    return { status: 0, out: execFileSync(INIT, [dir], { encoding: 'utf8', stdio: 'pipe' }) }
  } catch (e) {
    return { status: e.status ?? -1, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

test('a run that installed the gate says what the gate runs', () => {
  const dir = repo()
  const { out } = run(dir)
  assert.match(out, /The gate runs: node checks\/run\.mjs/, out)
  assert.doesNotMatch(out, /NOT installed/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a kept pre-merge-commit means the run says the gate was NOT installed', () => {
  const dir = repo()
  mkdirSync(join(dir, '.githooks'))
  writeFileSync(join(dir, '.githooks', 'pre-merge-commit'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  const { out } = run(dir)
  assert.match(out, /the acceptance gate was NOT installed/, out)
  assert.doesNotMatch(out, /The gate runs:/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('the two commands the kept file needs are printed ready to paste', () => {
  const dir = repo()
  mkdirSync(join(dir, '.githooks'))
  writeFileSync(join(dir, '.githooks', 'pre-merge-commit'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  const { out } = run(dir)
  assert.match(out, /node checks\/run\.mjs \|\| exit 1/, out)
  assert.match(out, /node --test "tests\/\*\.test\.mjs" \|\| exit 1/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('with core.hooksPath on .githooks nothing is linked into .git/hooks', () => {
  const dir = repo()
  git(dir, ['config', 'core.hooksPath', '.githooks'])
  const { out } = run(dir)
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
  const { out } = run(dir)
  assert.ok(!existsSync(join(dir, 'checks', 'run.mjs')), 'a second runner was seeded beside a working one')
  assert.ok(!existsSync(join(dir, 'checks', 'all.mjs')), 'a second check list was seeded beside a working one')
  assert.equal(git(dir, ['config', '--get', 'ward.checks']).trim(), 'npm run -s check')
  assert.match(out, /The gate runs: npm run -s check, then npm test/, out)

  // THE KEEPERS COME EVEN SO. A product carrying the rules and none of what keeps them is the
  // state this installer exists to prevent, and the project's own runner is no reason to leave
  // them behind - it is a reason to say they are not in its list yet.
  assert.ok(existsSync(join(dir, 'checks', 'the-log-obeys-the-gates.mjs')), 'the log keeper stayed behind')
  assert.ok(existsSync(join(dir, 'checks', 'audit-from')), 'the keepers arrived with no starting point')
  assert.match(out, /nothing in this project names them/, out)
  rmSync(dir, { recursive: true, force: true })
})

// WHAT THE GATE IS POINTED AT. The command is derived from the project's own scripts, and two
// ways of getting it wrong both end with a gate that reads nothing and a run that says so about
// the wrong file: a spelling the package manager answers itself, and a derivation that overrules
// the value somebody recorded by hand.

test('a yarn project is pointed at its script through run, which is the only spelling that reaches it', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), '{\n  "scripts": { "check": "node checks/run.mjs" }\n}\n')
  writeFileSync(join(dir, 'yarn.lock'), '')
  const { out } = run(dir)
  // `yarn check` is yarn 1's own integrity command and never reaches a script of that name: it
  // prints "success Folder in sync" and exits 0, so the gate passed a merge having read nothing.
  assert.equal(git(dir, ['config', '--get', 'ward.checks']).trim(), 'yarn run -s check')
  assert.match(out, /The gate runs: yarn run -s check,/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a command recorded here is what the run reads, and not the one it would have derived', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), '{\n  "scripts": { "checks": "node checks/run.mjs" }\n}\n')
  writeFileSync(join(dir, 'yarn.lock'), '')
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])
  workflow(dir, 'name: check\non:\n  push:\n    branches: [main, preview]\njobs:\n  rules:\n    runs-on: ubuntu-latest\n    steps:\n      - run: yarn run -s checks\n')
  // The product's answer to the collision above: the script renamed, and the command recorded by
  // hand because no script named `check` exists any more for this run to derive one from.
  git(dir, ['config', 'ward.checks', 'yarn run -s checks'])

  const { out } = run(dir)
  assert.match(out, /kept\s+ward\.checks yarn run -s checks/, out)
  assert.equal(git(dir, ['config', '--get', 'ward.checks']).trim(), 'yarn run -s checks')
  // The run used to derive `node checks/run.mjs` here and then report that no workflow mentioned
  // it, so a repository that was right read as unfinished on every run.
  assert.doesNotMatch(out, /no workflow here mentions/, out)
  assert.match(out, /The gate runs: yarn run -s checks,/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('the keeper over the prose arrives in the list the seeded runner reads', () => {
  const dir = repo()
  const { out } = run(dir)
  // A carried keeper the seeded runner does not import is a file this run wrote and nothing runs,
  // reported as an act against the product on the first run and on every run after it.
  for (const rel of ['.mjs', '.corpus', '.exceptions']) {
    assert.ok(existsSync(join(dir, 'checks', `prose-is-no-denser-than-the-corpus${rel}`)), `prose-is-no-denser-than-the-corpus${rel} did not arrive`)
  }
  assert.match(readFileSync(join(dir, 'checks', 'all.mjs'), 'utf8'), /prose-is-no-denser-than-the-corpus\.mjs/)
  assert.doesNotMatch(out, /nothing in this project names them/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a suite that matches nothing is reported here, not at the first merge', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'a-product', scripts: { check: 'node its/own/checks.mjs' },
  }, null, 2) + '\n')
  const { out } = run(dir)
  assert.match(out, /no suite command is recorded and no file matches/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a second protected branch is named, because one ward.mainline cannot hold it', () => {
  const dir = repo()
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a first commit, so a branch can exist'])
  git(dir, ['branch', 'beta'])
  const { out } = run(dir)
  assert.match(out, /ward\.mainline holds one branch, main, and this repository also has: beta/, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a workflow this run wrote itself is not reported as one that was already there', () => {
  const dir = repo()
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'a-product', scripts: { check: 'node its/own/checks.mjs', test: 'node --test its/own/*.mjs' },
  }, null, 2) + '\n')
  const { out } = run(dir)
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
  const { out } = run(dir)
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

  const { out } = run(dir)
  assert.match(out, /skip\s+\.githooks\/pre-push/)
  assert.match(out, /R26 is unkept here/)
  // The branch to add, and the file to add it to. A full replacement line printed as the fix drops
  // whatever that list already names - here the product's second protected branch.
  assert.match(out, /Add preview to the push triggers/, 'the warning does not say what to add')
  assert.match(out, /\.github\/workflows\/check\.yml/, 'the warning does not say where to add it')
  assert.match(out, /Beside whatever that list already names, not instead of it/)
  assert.doesNotMatch(out, /branches: \[main, preview\]/, 'the fix as printed drops the beta trigger')
  assert.equal(existsSync(join(dir, '.githooks', 'pre-push')), false, 'a gate that cannot pass was installed')
  assert.equal(existsSync(join(dir, '.git', 'hooks', 'pre-push')), false, 'a link was made to a gate that was not written')
})

test('the workflow this run writes triggers on the branch the push gate reads', () => {
  const dir = repo()
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])

  const { out } = run(dir)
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

  const { out } = run(dir)
  assert.doesNotMatch(out, /mentions .* which is what this run took the checks to be/)
})

// A GATE IN THE WORKING TREE IS NOT A GATE THE PRODUCT HAS. git runs it in this clone from the
// moment the file exists, so every local act is refused correctly and nothing else about it is
// true: a second clone has none of it, and a branch switch deletes what no commit holds. That is
// how a push gate came to be kept in one working copy of a product and in no other, with R26
// reported as kept. These cases are about the run saying so.

// A product that already has a history, which is the case the warning is for: a repository with no
// commits gets its first one from the run itself, and the gates go into it.
const repoWithHistory = () => {
  const dir = repo()
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])
  return dir
}

test('gates no commit holds are named, because git runs them in this clone only', () => {
  const dir = repoWithHistory()
  const { out } = run(dir)
  assert.match(out, /these gates are not in this repository yet:/, out)
  for (const hook of ['commit-msg', 'pre-commit', 'pre-merge-commit', 'pre-push']) {
    assert.match(out, new RegExp(`\\.githooks/${hook}`), `${hook} is in the tree and not in the warning`)
  }
  assert.equal(git(dir, ['ls-files', '.githooks/']).trim(), '', 'the run committed into a product with a history')
  rmSync(dir, { recursive: true, force: true })
})

test('a run that committed the gates itself says nothing about them', () => {
  // No commits of its own, so this run makes the first one - and the gates are in it.
  const dir = repo()
  const { out } = run(dir)
  assert.doesNotMatch(out, /not in this repository yet/, out)
  assert.equal(git(dir, ['ls-files', '.githooks/']).trim().split('\n').length, 4, out)
  rmSync(dir, { recursive: true, force: true })
})

test('gates the product has committed are not reported again', () => {
  const dir = repoWithHistory()
  run(dir)
  git(dir, ['add', '.githooks'])
  git(dir, ['commit', '-q', '-m', 'chore/gates: the keepers are in the repository', '--no-verify'])
  const { out } = run(dir)
  assert.doesNotMatch(out, /not in this repository yet/, out)
  rmSync(dir, { recursive: true, force: true })
})

// WHAT REMAINS IS COUNTED, AND THE STATUS CARRIES IT. The run names conditions it cannot meet
// itself, and whoever is driving the installation used to decide when that list was dealt with -
// which is the agent judging its own work, the one thing this base's axiom refuses. So the run
// ends in a number: 1 while an act is outstanding, 0 when none is.
//
// The two kinds are what make that number reachable. An act is done and stops being named; a fact
// is what this product is, and a status counting facts would be 1 forever in a correct install -
// a gate that cannot pass, which this base refuses on its own account.

test('a run with an act outstanding exits non-zero and lists what remains', () => {
  const dir = repoWithHistory()
  const { status, out } = run(dir)
  assert.equal(status, 1, out)
  assert.match(out, /What remains, and nothing keeps any of it until somebody does it:/)
  assert.match(out, /^ {3}1\. these gates are not in this repository yet:/m)
  assert.match(out, /exits 0 only when that list is empty/)
  rmSync(dir, { recursive: true, force: true })
})

test('a run with nothing outstanding exits zero', () => {
  // No history, so this run commits the gates itself and there is no act left to name.
  const dir = repo()
  const { status, out } = run(dir)
  assert.equal(status, 0, out)
  assert.match(out, /Nothing is outstanding/)
  assert.doesNotMatch(out, /What remains/)
  rmSync(dir, { recursive: true, force: true })
})

test('a fact does not hold the status open', () => {
  const dir = repo()
  // git reads its hooks from somewhere else, which is true of this machine and of this product
  // forever: no act in the product changes it, so it cannot be a step towards a finish.
  git(dir, ['config', 'core.hooksPath', '.myhooks'])
  const { status, out } = run(dir)
  assert.match(out, /^- {2}git runs hooks from/m, out)
  assert.equal(status, 0, 'a condition nothing can meet held the status open')
  assert.match(out, /what this product is, not steps/)
  rmSync(dir, { recursive: true, force: true })
})

test('a second run over an installed product reports nothing outstanding', () => {
  const dir = repoWithHistory()
  run(dir)
  git(dir, ['add', '.githooks'])
  git(dir, ['commit', '-q', '-m', 'chore/gates: the keepers are in the repository', '--no-verify'])

  // Both of these read this run's own writes rather than the repository, so a second run called
  // its own gate "this project's own file" and its own seeded test "no file matches the pattern".
  // Printed, they were two lines nobody acted on; counted, they are a finish that never arrives.
  const { status, out } = run(dir)
  assert.doesNotMatch(out, /the acceptance gate was NOT installed/, out)
  assert.doesNotMatch(out, /no suite command is recorded/, out)
  assert.match(out, /The gate runs:/)
  assert.equal(status, 0, out)
  rmSync(dir, { recursive: true, force: true })
})

test('a product shaped like a live one reaches a zero status by doing what it was told', () => {
  // A repository that already exists: its own workflow, triggered on its own two branches, and a
  // check script of its own. This is the shape the field report came from.
  const dir = repo()
  mkdirSync(join(dir, '.github', 'workflows'), { recursive: true })
  const wf = join(dir, '.github', 'workflows', 'check.yml')
  writeFileSync(wf, 'name: check\non:\n  push:\n    branches: [main, beta]\njobs:\n  rules:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm run check\n')
  writeFileSync(join(dir, 'package.json'), '{ "name": "p", "scripts": { "check": "node checks/run.mjs", "test": "node --test" } }\n')
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product that already exists', '--no-verify'])

  const first = run(dir)
  assert.equal(first.status, 1, first.out)
  assert.match(first.out, /R26 is unkept here/)
  assert.match(first.out, /these gates are not in this repository yet/)
  // The push gate was held back, so it is not in the tree - and a file that is not there is not an
  // older copy of itself. Told to bring it forward, the reader would run an update that holds it
  // back for the same reason, which is an act that can never be done and a status that never falls.
  assert.doesNotMatch(first.out, /not this base's current ones.*pre-push/)

  // Act one: the verification branch joins the triggers, beside what the product already names.
  writeFileSync(wf, readFileSync(wf, 'utf8').replace('[main, beta]', '[main, beta, preview]'))
  // Act two: the gates go into the repository.
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/gates: the keepers are in the repository', '--no-verify'])

  const second = run(dir)
  assert.match(second.out, /wrote\s+\.githooks\/pre-push/, second.out)
  assert.equal(second.status, 1, 'the gate this run wrote was already committed')
  assert.match(second.out, /not in this repository yet: \.githooks\/pre-push/)

  git(dir, ['add', '.githooks'])
  git(dir, ['commit', '-q', '-m', 'chore/gates: the push gate is in the repository', '--no-verify'])

  // Act three: the keepers this run put in checks/ go into the list this product's own runner
  // reads. Nothing here can wire them, and nothing here pretends they are wired - so the status
  // stays at 1 until the names are somewhere other than the files they came in.
  const notYet = run(dir)
  assert.equal(notYet.status, 1, notYet.out)
  assert.match(notYet.out, /nothing in this project names them/, notYet.out)
  writeFileSync(join(dir, 'checks', 'all.mjs'),
    "import log from './the-log-obeys-the-gates.mjs'\n" +
    "import threads from './one-thread-at-a-time-per-area.mjs'\n" +
    "import suite from './the-suite-is-never-weakened.mjs'\n" +
    "import refactoring from './a-refactor-leaves-the-suite-alone.mjs'\n" +
    "import density from './prose-is-no-denser-than-the-corpus.mjs'\n" +
    "import comments from './comments-tell-no-history.mjs'\n\n" +
    'export default [log, threads, suite, refactoring, density, comments]\n')

  const third = run(dir)
  assert.equal(third.status, 0, third.out)
  assert.match(third.out, /Nothing is outstanding/)
  assert.equal(git(dir, ['config', '--get', 'ward.verify']).trim(), 'preview')
  rmSync(dir, { recursive: true, force: true })
})
