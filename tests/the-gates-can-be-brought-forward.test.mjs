// The gates are copied into a product, so a product keeps the version it was given and nothing in
// it can tell that a newer one exists. --update is what moves them, and it has one judgement to
// make per file: whether the difference it is looking at was made by this base or by the product.
// Getting that backwards overwrites somebody's work, which is why every case below asserts the
// file's content afterwards and not only what the run said about it.
//
// The older version is built inside a clone of this base rather than taken from its real history,
// so no case depends on a sha that only exists today.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, appendFileSync, existsSync, rmSync, chmodSync, mkdirSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const WARD = join(fileURLToPath(import.meta.url), '..', '..')

const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim()

// git exits 1 for a value that is not set, which is an answer and not a failure.
const cfg = (cwd, key) => { try { return git(cwd, ['config', '--get', key]) } catch { return '' } }
const unset = (cwd, key) => { try { git(cwd, ['config', '--unset', key]) } catch { /* not set */ } }

// The status is the run's verdict on the installation, not on itself: 0 means nothing is
// outstanding, 1 means it printed a list of acts, and anything else is the script failing. So the
// cases below assert that it RAN, and the two that are about the finish assert the number.
const run = (ward, args) => {
  try {
    return { status: 0, out: execFileSync('bash', [join(ward, 'bin', 'ward-init'), ...args], { encoding: 'utf8', stdio: 'pipe' }) }
  } catch (e) {
    return { status: e.status ?? -1, out: `${e.stdout ?? ''}${e.stderr ?? ''}` }
  }
}

const ran = r => assert.ok(r.status === 0 || r.status === 1, `the run itself failed: ${r.out}`)

// A clone of this base carrying one earlier version of itself: pre-merge-commit with a line this
// base does not have, and no pre-push at all - the shape of a product seeded before either landed.
//
// Both commits are written from THIS WORKING TREE and not from what the clone checked out. The
// acceptance gate runs this suite with the merge staged, so HEAD is still the version before the
// change: a clone of HEAD tests the installer as it was, which is the one version this case is not
// about. Reading the working tree is what makes the gate judge the change in front of it.
const OWNED = [
  '.githooks/commit-msg',
  '.githooks/pre-commit',
  '.githooks/pre-merge-commit',
  '.githooks/pre-push',
  'bin/ward-init',
  'skill/update',
  // The carried keepers this base may add past the clone's HEAD: `lay()` writes the working tree's
  // version of every path here, and a carried file the clone does not hold makes the newer
  // installer copy from nothing - which is a broken fixture rather than a case.
  'checks/prose-is-no-denser-than-the-corpus.mjs',
  'checks/comments-tell-no-history.mjs',
]

function baseWithAnOlderVersion () {
  const dir = mkdtempSync(join(tmpdir(), 'ward-base-'))
  const clone = join(dir, 'ward')
  execFileSync('git', ['clone', '-q', WARD, clone], { stdio: 'pipe' })
  git(clone, ['config', 'user.email', 't@example.invalid'])
  git(clone, ['config', 'user.name', 'test'])

  const wt = rel => readFileSync(join(WARD, rel), 'utf8')
  const lay = () => {
    for (const rel of OWNED) {
      writeFileSync(join(clone, rel), wt(rel))
      chmodSync(join(clone, rel), 0o755)
    }
  }

  // The older version comes FIRST and the current one is committed on top of it. Built the other
  // way round, the newer state sits in the past and the update has nothing to bring forward - which
  // is a fixture that passes every assertion about doing nothing.
  lay()
  appendFileSync(join(clone, '.githooks', 'pre-merge-commit'), '\n# an older line\n')
  rmSync(join(clone, '.githooks', 'pre-push'))
  // A version that shipped no pre-push did not name one either. Leaving the name in the list makes
  // the older installer die on a file that is not there, which is a broken fixture and not a case.
  writeFileSync(join(clone, 'bin', 'ward-init'), wt('bin/ward-init').replace(' pre-push"', '"'))
  git(clone, ['add', '-A'])
  git(clone, ['commit', '-q', '-m', 'chore/gates: an earlier version of this base', '--no-verify'])
  const older = git(clone, ['rev-parse', '--short', 'HEAD'])

  lay()
  git(clone, ['add', '-A'])
  git(clone, ['commit', '-q', '-m', 'chore/gates: this base as it stands', '--no-verify'])
  const tip = git(clone, ['rev-parse', '--short', 'HEAD'])

  return { dir, clone, tip, older }
}

const product = () => {
  const dir = mkdtempSync(join(tmpdir(), 'ward-product-'))
  git(dir, ['init', '-q', '-b', 'main', '.'])
  git(dir, ['config', 'user.email', 't@example.invalid'])
  git(dir, ['config', 'user.name', 'test'])
  writeFileSync(join(dir, 'a.md'), 'one\n')
  git(dir, ['add', '-A'])
  git(dir, ['commit', '-q', '-m', 'chore/repo: a product', '--no-verify'])
  return dir
}

test('an install records the version only when every gate is this base current one', () => {
  const p = product()
  const r = run(WARD, [p])
  ran(r)
  const head = git(WARD, ['rev-parse', '--short', 'HEAD'])
  assert.equal(cfg(p, 'ward.base'), head)
})

test('an install over older gates records no version, and names the gates that are not current', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])

  // The run that keeps a file is not the run that delivered it. A sha stamped over kept files says
  // the product is current while it holds the version every fix since was made to.
  const r = run(clone, [p])
  ran(r)
  assert.match(r.out, /unset\s+ward\.base/)
  assert.match(r.out, /these gates are not this base's current ones:.*pre-merge-commit/)
  assert.match(r.out, /ward-init --update/)
  assert.equal(cfg(p, 'ward.base').length, 0)
})

test('an update needs no recorded version, because the bytes say where a file came from', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  // A product from before any of this was recorded. The older install wrote the value that was
  // true then; what is being asserted here is that the update does not need it at all.
  unset(p, 'ward.base')

  const r = run(clone, ['--update', p])
  ran(r)
  assert.match(r.out, /unrecorded, which decides nothing/)
  assert.match(r.out, /updated\s+\.githooks\/pre-merge-commit/)
  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-merge-commit'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-merge-commit'), 'utf8'),
  )
})

test('a recorded version claiming the product is current does not stop the update', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  // The field case: a value written over kept files, saying this product is at the tip when the
  // gate in it is the one from before the fix.
  git(p, ['config', 'ward.base', tip])

  const r = run(clone, ['--update', p])
  ran(r)
  assert.match(r.out, /updated\s+\.githooks\/pre-merge-commit/)
  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-merge-commit'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-merge-commit'), 'utf8'),
    'a recorded version was believed over the bytes',
  )
})

test('a gate the product wrote is kept however the recorded version reads', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  appendFileSync(join(p, '.githooks', 'commit-msg'), '\n# this product wrote this\n')
  const ours = readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8')
  git(clone, ['checkout', '-q', tip])

  const r = run(clone, ['--update', p])
  ran(r)
  assert.match(r.out, /kept\s+\.githooks\/commit-msg - these bytes are not a version this base shipped/)
  assert.equal(readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8'), ours, "the product's own gate was overwritten")
  assert.match(r.out, /unset\s+ward\.base/)
  assert.equal(cfg(p, 'ward.base').length, 0, 'a version was recorded over a gate the product owns')
})

test('the skill reaches the installer from inside a product, with no argument', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])

  // From a directory inside the repository, which is where the work is, and through the script the
  // skill directory carries rather than through a path to the base nobody is told.
  const deep = join(p, 'deep', 'inside')
  mkdirSync(deep, { recursive: true })
  // It exits 1 while anything is outstanding, and in this fixture the gates are not committed, so
  // the output is read from the failure rather than from a return value.
  let out
  try {
    out = execFileSync('sh', [join(clone, 'skill', 'update')], { cwd: deep, encoding: 'utf8', stdio: 'pipe' })
  } catch (e) {
    assert.equal(e.status, 1, `${e.stdout ?? ''}${e.stderr ?? ''}`)
    out = `${e.stdout ?? ''}`
  }
  assert.match(out, /updated\s+\.githooks\/pre-merge-commit/)
  // realpath, because the temporary directory is reached through a symlink on this platform and
  // git reports the repository it resolved to.
  assert.match(out, new RegExp(`--update ${realpathSync(p)}`), 'it updated a directory inside the repository rather than the repository')
})

test('a product seeded from an older version gets what it never had, and keeps what it changed', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()

  // Seeded from the older version, then one gate made the product's own.
  git(clone, ['checkout', '-q', older])
  ran(run(clone, [p]))
  assert.equal(existsSync(join(p, '.githooks', 'pre-push')), false, 'the older version shipped a pre-push')
  appendFileSync(join(p, '.githooks', 'commit-msg'), '\n# this product edited this\n')
  const edited = readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8')

  git(clone, ['checkout', '-q', tip])
  const r = run(clone, ['--update', p])
  ran(r)

  assert.match(r.out, /added\s+\.githooks\/pre-push/)
  assert.match(r.out, /updated\s+\.githooks\/pre-merge-commit/)
  assert.match(r.out, /kept\s+\.githooks\/commit-msg - these bytes are not a version this base shipped/)

  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-push'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-push'), 'utf8'),
    'the gate the product never had did not arrive',
  )
  assert.equal(
    readFileSync(join(p, '.githooks', 'pre-merge-commit'), 'utf8'),
    readFileSync(join(clone, '.githooks', 'pre-merge-commit'), 'utf8'),
    'the gate this base changed was not brought forward',
  )
  assert.equal(readFileSync(join(p, '.githooks', 'commit-msg'), 'utf8'), edited, "the product's own edit was overwritten")
  // No version is recorded, and that is the point: one gate here is the product's own, so no single
  // sha describes these files and a sha that claimed to would be the field defect again.
  assert.equal(cfg(p, 'ward.base'), '')
})

test('an update leaves the starters and the product own rules alone', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])

  const watched = ['docs/principles.md', 'docs/decisions.md', '.github/workflows/check.yml', 'checks/all.mjs']
    .filter(rel => existsSync(join(p, rel)))
  assert.ok(watched.length > 0, 'the install seeded none of the files this case is about')
  const before = watched.map(rel => readFileSync(join(p, rel), 'utf8'))

  git(clone, ['checkout', '-q', tip])
  const r = run(clone, ['--update', p])
  ran(r)
  watched.forEach((rel, i) => {
    assert.equal(readFileSync(join(p, rel), 'utf8'), before[i], `${rel} was rewritten by an update`)
  })
  assert.match(r.out, /The gates and the carried keepers are brought forward/)
})

test('a second update says it is already there and moves nothing', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  run(clone, ['--update', p])

  const r = run(clone, ['--update', p])
  ran(r)
  assert.match(r.out, /0 brought forward, 0 left as this product's own\./)
  assert.doesNotMatch(r.out, /updated\s+\.githooks|added\s+\.githooks/)
})

// THE PUSH GATE HAS A CONDITION THE OTHER THREE DO NOT: its verdict comes from a CI run on the
// verification branch, so in a repository where no run can ever happen on that branch it refuses
// every mainline push and refuses them forever. The install path holds it back for that reason.
// These cases are about the other door: an update that brings it forward anyway installs exactly
// the gate the install path declined to install, and the product's mainline is unpushable again.

const dropVerifyTrigger = p => {
  const wf = join(p, '.github', 'workflows', 'check.yml')
  const was = readFileSync(wf, 'utf8')
  assert.match(was, /branches: \[main, preview\]/, 'the seeded workflow is not the one this case assumes')
  writeFileSync(wf, was.replace('branches: [main, preview]', 'branches: [main]'))
}

test('an update does not bring forward a push gate that could never pass', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  dropVerifyTrigger(p)
  git(clone, ['checkout', '-q', tip])

  const r = run(clone, ['--update', p])
  ran(r)
  assert.equal(existsSync(join(p, '.githooks', 'pre-push')), false, 'the mainline of this product is now unpushable')
  assert.match(r.out, /held\s+\.githooks\/pre-push/)
  assert.match(r.out, /R26 is unkept here/)
  // The act, with the file to do it in: a warning that says "the workflow that runs the checks"
  // and names no file is a warning the reader has to go looking for.
  assert.match(r.out, /\.github\/workflows\/check\.yml/)
  assert.match(r.out, /Add preview to the push triggers/)
  // Beside the list, not instead of it: a full line printed as the fix drops what is already there.
  assert.doesNotMatch(r.out, /branches: \[main, preview\]/)
})

test('a product that kept no workflow gets no push gate from an update', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  // The install path counts a repository with no workflow as verified, because it is about to
  // write one. An update writes none, so the same repository has nothing that could ever judge a
  // commit - and reading the install's answer here is what put the unpassable gate in.
  rmSync(join(p, '.github', 'workflows', 'check.yml'))
  git(clone, ['checkout', '-q', tip])

  const r = run(clone, ['--update', p])
  ran(r)
  assert.equal(existsSync(join(p, '.githooks', 'pre-push')), false)
  assert.match(r.out, /held\s+\.githooks\/pre-push/)
  assert.match(r.out, /no workflow here at all/)
})

test('a push gate already installed where it cannot pass is named as stuck', () => {
  const { clone, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', tip])
  run(clone, [p])
  assert.equal(existsSync(join(p, '.githooks', 'pre-push')), true, 'the install declined the gate this case is about')
  // The field shape: the gate arrived while the trigger was there, and the trigger went away.
  dropVerifyTrigger(p)

  const r = run(clone, ['--update', p])
  ran(r)
  assert.match(r.out, /stuck\s+\.githooks\/pre-push/)
  assert.match(r.out, /main cannot be pushed/)
})

test('an update records the branch the push gate reads its verdict from', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  // A product seeded before the value existed. The gate's own default is `preview`, which is a
  // guess made in the hook rather than a name this repository agreed to.
  unset(p, 'ward.verify')
  git(clone, ['checkout', '-q', tip])

  const r = run(clone, ['--update', p])
  ran(r)
  assert.match(r.out, /set\s+ward\.verify preview/)
  assert.equal(cfg(p, 'ward.verify'), 'preview')
})

test('an update leaves a verification branch the product recorded itself alone', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(p, ['config', 'ward.verify', 'staging'])
  const wf = join(p, '.github', 'workflows', 'check.yml')
  writeFileSync(wf, readFileSync(wf, 'utf8').replace('branches: [main, preview]', 'branches: [main, staging]'))
  git(clone, ['checkout', '-q', tip])

  const r = run(clone, ['--update', p])
  ran(r)
  assert.equal(cfg(p, 'ward.verify'), 'staging', "the product's own verification branch was overwritten")
  assert.match(r.out, /added\s+\.githooks\/pre-push/)
})

test('an update names the gates no commit holds, because it writes files too', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])

  // The install wrote them into the tree and committed nothing, so this run brings a file forward
  // into a product that still does not hold any of them.
  const r = run(clone, ['--update', p])
  ran(r)
  assert.match(r.out, /these gates are not in this repository yet:/)
  assert.match(r.out, /\.githooks\/pre-merge-commit/)

  assert.equal(r.status, 1, 'a run with an act outstanding said the installation was finished')

  git(p, ['add', '.githooks'])
  git(p, ['commit', '-q', '-m', 'chore/gates: the keepers are in the repository', '--no-verify'])
  const again = run(clone, ['--update', p])
  assert.doesNotMatch(again.out, /not in this repository yet/, again.out)
  // The other end of it: the status is what says the loop is over, so there has to be a run that
  // reaches zero. Without this case the status could be 1 always and every assertion above holds.
  assert.equal(again.status, 0, again.out)
  assert.match(again.out, /Nothing is outstanding/)
})

// A FILE BROUGHT FORWARD THAT CANNOT BE READ. The keepers that read the log travel with the gates,
// and they are modules: each imports checks/lib.mjs for `exceptions` and checks/log.mjs for the
// readers. The first version of this carried the four checks and not the lib they import, so an
// update put five files into a product that all threw on import - and said nothing was
// outstanding, because the only question it asked about them was whether they were in place.
//
// The case is a product with a runner of its own, which is the one adopting.md is written for: it
// gets no seeded checks/ and so no lib.mjs unless the update brings it.

const checksItself = () => {
  const p = product()
  writeFileSync(join(p, 'package.json'), `${JSON.stringify({ name: 'p', scripts: { check: 'node checks/run.mjs' } }, null, 2)}\n`)
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: it checks itself', '--no-verify'])
  return p
}

test('an update leaves every check it brought forward loadable in the product', () => {
  const p = checksItself()
  const r = run(WARD, ['--update', p])
  ran(r)

  const added = [...r.out.matchAll(/^\s+(?:added|updated|seeded)\s+(checks\/\S+\.mjs)/gm)].map(m => m[1])
  assert.ok(added.length >= 5, `nothing was brought forward into checks/: ${r.out}`)
  for (const rel of added) {
    // Imported, never run: a check exports { name, describe, breach, run() } and does nothing at
    // import, so this asks the first question the product's runner asks and nothing beyond it.
    execFileSync('node', ['--input-type=module', '-e', `await import('./${rel}')`], { cwd: p, stdio: 'pipe' })
  }
  assert.ok(added.includes('checks/lib.mjs'), `the lib every one of them imports was not brought: ${added.join(' ')}`)

  // The list each one reads, which the install path seeds and this path has to as well - otherwise
  // the file exists in a seeded product and not in an updated one, for no reason a reader finds.
  for (const name of ['the-log-obeys-the-gates', 'one-thread-at-a-time-per-area', 'the-suite-is-never-weakened', 'a-refactor-leaves-the-suite-alone', 'comments-tell-no-history']) {
    assert.equal(existsSync(join(p, 'checks', `${name}.exceptions`)), true, `${name}.exceptions was not seeded`)
  }

  // And what the run says about them afterwards: nothing in this product imports them yet, and
  // that is an act rather than a silence, on this path as much as on the install path.
  assert.match(r.out, /these keepers are in checks\/ and nothing in this project names them:/)
  assert.doesNotMatch(r.out, /and do not load:/)
  assert.equal(r.status, 1, 'keepers nothing runs read as a finished installation')
})

test('an update names the keepers that do not load, rather than counting them as brought forward', () => {
  const p = product()
  // A checks/lib.mjs of this product's own, exporting neither `ROOT` nor `exceptions`. It is kept,
  // correctly - it is not this base's file - and the checks that import it are then in place and
  // unreadable, which is everything the copy itself can see.
  mkdirSync(join(p, 'checks'))
  writeFileSync(join(p, 'checks', 'lib.mjs'), '// this product had its own\nexport const somethingElse = 1\n')
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: its own checks', '--no-verify'])

  const r = run(WARD, ['--update', p])
  ran(r)
  assert.match(readFileSync(join(p, 'checks', 'lib.mjs'), 'utf8'), /this product had its own/, 'it overwrote a file this product owns')
  assert.match(r.out, /these keepers are in checks\/ and do not load:/)
  assert.match(r.out, /the-log-obeys-the-gates\.mjs/)
  assert.equal(r.status, 1, 'a product whose keepers throw read as a finished installation')
})

// WHERE THE AUDITS START READING. checks/audit-from is the one file the carried keepers cannot do
// without and the one nobody can check by eye: with it absent they are entitled to the whole log,
// and with the wrong sha in it they read a range that is not the mainline. Both read as installed.

// A product standing somewhere other than its mainline, which is the ordinary state of a checkout:
// main holds a commit this branch does not, so a boundary taken from HEAD leaves that commit
// inside the audits' range and a boundary taken from the mainline leaves the range empty.
const productOffMainline = () => {
  const p = product()
  git(p, ['checkout', '-q', '-b', 'beta'])
  writeFileSync(join(p, 'b.md'), 'on the branch\n')
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: a commit on the branch', '--no-verify'])
  git(p, ['checkout', '-q', 'main'])
  writeFileSync(join(p, 'c.md'), 'on the line\n')
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: a commit on the line', '--no-verify'])
  git(p, ['checkout', '-q', 'beta'])
  return p
}

test('an update seeds the starting point the audits read forward from', () => {
  const p = checksItself()
  const r = run(WARD, ['--update', p])
  ran(r)

  // Absent, the keepers audit a history written before they existed - which is the red-on-day-one
  // run this base says gets a gate lifted rather than fixed.
  assert.equal(existsSync(join(p, 'checks', 'audit-from')), true, 'the audits were left with no starting point')
  const recorded = execFileSync('node', ['--input-type=module', '-e',
    "const { auditFrom } = await import('./checks/log.mjs'); process.stdout.write(auditFrom())",
  ], { cwd: p, encoding: 'utf8', stdio: 'pipe' })
  assert.equal(recorded, git(p, ['rev-parse', 'main']), 'the file is there and log.mjs reads nothing from it')
})

test('the starting point is the tip of the mainline, not of whatever branch the run was made from', () => {
  const p = productOffMainline()
  const r = run(WARD, ['--update', p])
  ran(r)

  // mainlineCommits reads `<from>..<mainline>`, so a boundary on a branch admits every mainline
  // commit that branch never saw. It is the one number a reader has no way to check: the file
  // holds a sha either way, and the only visible difference is how long the audits take.
  const from = readFileSync(join(p, 'checks', 'audit-from'), 'utf8')
    .split('\n').map(l => l.replace(/#.*$/, '').trim()).find(Boolean)
  assert.equal(from, git(p, ['rev-parse', 'main']))
  assert.equal(git(p, ['rev-list', '--count', `${from}..main`]), '0', 'the audits start behind the mainline')
})

test('an update seeds the corpus the prose keeper measures its bar against', () => {
  const p = checksItself()
  const r = run(WARD, ['--update', p])
  ran(r)

  // The check falls back to its floor where the file is absent, so nothing about the run would
  // have gone wrong - and the place a product nominates its own writing would exist in a seeded
  // product and not in an updated one, for no reason a reader could find.
  const rel = join(p, 'checks', 'prose-is-no-denser-than-the-corpus.corpus')
  assert.equal(existsSync(rel), true, 'the keeper arrived with nowhere to nominate prose from')
  const nominated = readFileSync(rel, 'utf8').split('\n')
    .map(l => l.replace(/#.*$/, '').trim()).filter(Boolean)
  assert.deepEqual(nominated, [], 'the seed nominated a file on the product\'s behalf')
  assert.match(r.out, /seeded\s+checks\/prose-is-no-denser-than-the-corpus\.corpus/)
})

// A PRODUCT THAT CANNOT RUN ONE OF THE FIVE. Two of them read the log through this base's own
// conventions, so a product with merge subjects of its own cannot adopt those two as they stand.
// Until there was somewhere to say so, the wiring act named them on every run and the status was 1
// forever - and a verdict that never changes is read as noise, which is the opposite of what
// "this exits 0 only when that list is empty" is for.

// A product that checks itself, with the gates committed and a workflow, so the keepers are the
// only thing a run can have left to say. Anything else outstanding would make the status say yes
// or no to a different question.
const settled = () => {
  const p = checksItself()
  mkdirSync(join(p, '.github', 'workflows'), { recursive: true })
  writeFileSync(join(p, '.github', 'workflows', 'ci.yml'),
    'on:\n  push:\n    branches: [main, preview]\njobs:\n  c:\n    runs-on: ubuntu-latest\n    steps: [{run: npm run check}]\n')
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: a workflow', '--no-verify'])
  run(WARD, ['--update', p])
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: the gates and the keepers', '--no-verify'])
  return p
}

const DECLINED = [
  'the-log-obeys-the-gates - our commit-msg runs the suite on a merge, so a replay runs it per subject',
  'one-thread-at-a-time-per-area - merges here read `Merge <branch> into <line>` and name no area',
]

test('a product that runs four of the six and declines two with reasons is finished', () => {
  const p = settled()
  writeFileSync(join(p, 'checks', 'all.mjs'),
    "import suite from './the-suite-is-never-weakened.mjs'\n" +
    "import refactoring from './a-refactor-leaves-the-suite-alone.mjs'\n" +
    "import density from './prose-is-no-denser-than-the-corpus.mjs'\n" +
    "import comments from './comments-tell-no-history.mjs'\n" +
    'export default [suite, refactoring, density, comments]\n')
  writeFileSync(join(p, 'checks', 'declined'), `${DECLINED.join('\n')}\n`)
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: four run here, two do not', '--no-verify'])

  const r = run(WARD, ['--update', p])
  ran(r)
  assert.doesNotMatch(r.out, /nothing in this project names them/, 'a declined keeper was still asked for')
  assert.match(r.out, /the-log-obeys-the-gates is declined here: our commit-msg runs the suite/)
  assert.match(r.out, /one-thread-at-a-time-per-area is declined here: merges here read/)
  // The whole point: the status answers again. A reason recorded is not an act outstanding.
  assert.equal(r.status, 0, `a product that answered for all six did not read as finished:\n${r.out}`)
  assert.match(r.out, /Nothing is outstanding/)
})

test('a keeper named with no reason is not declined, and is still asked for', () => {
  const p = settled()
  // The silencer: the name alone, which would turn the status green over a decision nobody wrote
  // down. This base's argument is that a rule kept by nothing is recorded, not quietly dropped.
  writeFileSync(join(p, 'checks', 'declined'), 'one-thread-at-a-time-per-area\n')
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: a name with no reason', '--no-verify'])

  const r = run(WARD, ['--update', p])
  ran(r)
  assert.match(r.out, /nothing in this project names them:.*one-thread-at-a-time-per-area/)
  assert.doesNotMatch(r.out, /is declined here/)
  assert.equal(r.status, 1, 'a name with no reason read as a decision')
})

// ---------------------------------------------------------------------------
// ASKING WITHOUT MOVING. The judgement above is per file and the same one either way; what --stale
// adds is an answer a caller can act on. Every case here is a way the answer could be wrong while
// the run still looked like it worked: a mode that writes, a product's own gate counted as behind,
// a held gate named as an act nobody can do, and a base that cannot see its own history answering
// "nothing is behind" - which is what a product already current answers.
// ---------------------------------------------------------------------------

// Every tracked path and its bytes, so a run can be shown to have changed none of them.
const snapshot = dir => {
  const out = new Map()
  for (const rel of git(dir, ['ls-files']).split('\n').filter(Boolean)) {
    out.set(rel, readFileSync(join(dir, rel), 'utf8'))
  }
  return out
}

test('a product behind this base is told which file, and nothing is written', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  git(p, ['add', '-A'])
  git(p, ['commit', '-q', '-m', 'chore/repo: the gates it was given', '--no-verify'])

  const before = snapshot(p)
  const r = run(clone, ['--stale', p])

  assert.match(r.out, /behind\s+\.githooks\/pre-merge-commit - this base's copy, untouched/)
  assert.equal(r.status, 1, `a product behind this base read as finished:\n${r.out}`)
  // The whole of what makes this a question rather than an act. Nothing else in the suite would
  // notice this mode quietly bringing a gate forward: the output would still be right, the product
  // would still end up correct, and the answer a caller was given would be about a product that
  // no longer existed by the time it read it.
  assert.deepEqual(snapshot(p), before, 'asking whether a product is behind changed the product')
})

test('a gate the product wrote is not counted as behind', () => {
  const { clone, tip } = baseWithAnOlderVersion()
  const p = product()
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  // Bytes this base never shipped: the product owns the file, so no run will move it and nothing
  // is outstanding. Counted as behind, this mode would name an act every update declines.
  appendFileSync(join(p, '.githooks', 'commit-msg'), '\n# this product reads its own trailer\n')

  const r = run(clone, ['--stale', p])
  assert.match(r.out, /own\s+\.githooks\/commit-msg - these bytes are not a version this base shipped/)
  assert.doesNotMatch(r.out, /behind\s+\.githooks\/commit-msg/)
  assert.equal(r.status, 0, `a gate the product owns read as an act outstanding:\n${r.out}`)
  assert.match(r.out, /current: nothing this base carries is behind here, and 1 file\(s\)/)
})

test('a product carrying this base current gates is told so and reads as finished', () => {
  const p = product()
  run(WARD, [p])
  const r = run(WARD, ['--stale', p])
  assert.match(r.out, /current: nothing this base carries is behind here/)
  assert.equal(r.status, 0, `a current product read as behind:\n${r.out}`)
})

test('a keeper this base carries and the product does not is behind, not missing quietly', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  // The older version shipped no pre-push, so the product has none. A file that is not there is
  // the one difference `cmp` cannot see, and reading it as nothing to do is how a product that
  // holds none of a keeper reads as current.
  assert.equal(existsSync(join(p, '.githooks', 'pre-push')), false, 'the fixture already has it')

  const r = run(clone, ['--stale', p])
  assert.match(r.out, /absent\s+\.githooks\/pre-push - this base carries it and this product does not/)
  assert.equal(r.status, 1, `a keeper the product does not hold read as finished:\n${r.out}`)
})

test('a gate no path would bring forward is held, and is not named as an act', () => {
  const { clone, older, tip } = baseWithAnOlderVersion()
  const p = product()
  git(clone, ['checkout', '-q', older])
  run(clone, [p])
  git(clone, ['checkout', '-q', tip])
  // A workflow that triggers on neither branch: the push gate reads its verdict from a run that
  // can never exist there, so both other paths hold it back. Named as behind, this mode would
  // report an act forever over a product where doing it installs a gate that cannot pass.
  const wf = join(p, '.github', 'workflows', 'check.yml')
  mkdirSync(join(p, '.github', 'workflows'), { recursive: true })
  writeFileSync(wf, 'name: check\non:\n  push:\n    branches: [release]\njobs:\n  rules:\n    runs-on: ubuntu-latest\n    steps:\n      - run: node checks/run.mjs\n')

  const r = run(clone, ['--stale', p])
  assert.match(r.out, /held\s+\.githooks\/pre-push - no run can exist on/)
  assert.doesNotMatch(r.out, /(behind|absent)\s+\.githooks\/pre-push/)
})

test('a base that cannot see its own history refuses rather than answering current', () => {
  const { clone } = baseWithAnOlderVersion()
  const p = product()
  run(clone, [p])
  // One commit of history: every file reads as bytes this base never shipped, which is the same
  // answer a product's own gate gives - so the verdict would be "nothing is behind" over a product
  // nobody has looked at. A caller that will not read the detail has to be refused instead.
  const shallow = mkdtempSync(join(tmpdir(), 'ward-shallow-'))
  rmSync(shallow, { recursive: true, force: true })
  execFileSync('git', ['clone', '-q', '--depth', '1', `file://${realpathSync(clone)}`, shallow], { stdio: 'pipe' })

  const r = run(shallow, ['--stale', p])
  assert.equal(r.status, 2, `a blind base answered instead of refusing:\n${r.out}`)
  assert.match(r.out, /cannot say where a copy came from/)
  assert.doesNotMatch(r.out, /current:/)
})

test('a keeper that is current and run by nothing says so on its own line', () => {
  const p = settled()
  // One declined with a reason, one that nothing imports, the rest run. All six are this base's
  // bytes, so all six read `current`, and that word alone is what two of them must not end on.
  writeFileSync(join(p, 'checks', 'all.mjs'),
    "import threads from './one-thread-at-a-time-per-area.mjs'\n" +
    "import refactoring from './a-refactor-leaves-the-suite-alone.mjs'\n" +
    "import density from './prose-is-no-denser-than-the-corpus.mjs'\n" +
    "import comments from './comments-tell-no-history.mjs'\n" +
    'export default [threads, refactoring, density, comments]\n')
  writeFileSync(join(p, 'checks', 'declined'), `${DECLINED[0]}\n`)

  const r = run(WARD, ['--stale', p])
  assert.match(r.out, /current checks\/the-log-obeys-the-gates\.mjs - declined here, so nothing runs it: our commit-msg/)
  assert.match(r.out, /current checks\/the-suite-is-never-weakened\.mjs - nothing here runs it/)
  assert.match(r.out, /current checks\/one-thread-at-a-time-per-area\.mjs$/m, 'a keeper that runs was named as one that does not')
  // The last line is the one a caller that reads nothing else takes.
  const verdict = r.out.trim().split('\n').at(-1)
  assert.match(verdict, /^current: .* 1 carried keeper\(s\) declined here\. 1 carried keeper\(s\) that nothing here runs\.$/)
  assert.equal(r.status, 0, 'a keeper nothing runs was reported as a file that is behind')
})

test('the workflow filter is read as GitHub reads it, and the push gate is held only where no run can exist', () => {
  const p = product()
  run(WARD, [p])
  const wf = join(p, '.github', 'workflows', 'check.yml')
  const push = body => `name: check\non:\n  push:\n${body}jobs:\n  c:\n    runs-on: ubuntu-latest\n`
  const cases = [
    // branch, workflow, whether a push of that branch runs it
    ['release/by-hand', push("    branches: [main, beta, 'release/**']\n"), true],
    ['release/a/b', push("    branches: ['release/**']\n"), true],
    ['release/a/b', push("    branches: ['release/*']\n"), false],
    ['release/a', push('    branches:\n      - main\n      - "release/*" # one each\n'), true],
    ['release/a', push('    branches: [\n      main,\n      release/*\n    ]\n'), true],
    // Every letter is itself: a pattern is not a loose search for something that looks like it.
    ['preview', push('    branches: [main, previews]\n'), false],
    ['relXase/a', push("    branches: ['release/**']\n"), false],
    ['v1x2', push("    branches: ['v1.2']\n"), false],
    ['release/old', push("    branches: ['release/**', '!release/old']\n"), false],
    ['preview', push('    branches-ignore: [docs]\n'), true],
    ['docs', push('    branches-ignore: [docs]\n'), false],
    // No filter is every branch, and a filter on tags alone is no branch.
    ['preview', 'on: [push, pull_request]\njobs: {}\n', true],
    ['preview', 'on: push\njobs: {}\n', true],
    ['preview', 'on:\n  push:\n  pull_request:\njobs: {}\n', true],
    ['preview', push("    tags: ['v*']\n"), false],
    ['preview', 'on: { push: { branches: [main, preview] } }\njobs: {}\n', true],
    ['preview', 'on:\n  push: { branches: [main] }\njobs: {}\n', false],
    // The branch a pull request merges into is another filter, and no push is judged by it.
    ['preview', 'on:\n  push:\n    branches: [main]\n  pull_request:\n    branches: [preview]\njobs: {}\n', false],
  ]
  for (const [branch, body, runs] of cases) {
    writeFileSync(wf, body)
    git(p, ['config', 'ward.verify', branch])
    const { out } = run(WARD, ['--stale', p])
    const said = /current \.githooks\/pre-push/.test(out) ? true : /held\s+\.githooks\/pre-push/.test(out) ? false : out
    assert.equal(said, runs, `${branch} under:\n${body}`)
  }
})
