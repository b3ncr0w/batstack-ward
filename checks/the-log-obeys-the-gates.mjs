// THE EFFECTS OF THE GATES NOTHING INSTALLS. commit-msg and pre-commit live in a clone: a clone
// where install.sh never ran has neither, `WARD_SKIP_SUBJECT` and `WARD_SKIP_GATE` lift either for
// one act and leave nothing behind, and a product moved to another machine arrives with the files
// and none of the config that runs them. All three read exactly like a repository where the rules
// are kept.
//
// What those two gates refuse is visible in the graph afterwards, and the graph is the same in
// every clone. So this reads the log for what they would have stopped, from a place nobody had to
// install. It is the only keeper here that answers for a commit made in a clone it never saw.
//
// It does not restate the subject convention. Each subject is handed to .githooks/commit-msg
// itself, together with the parent count the graph says that commit has - the one thing the gate
// cannot know about a commit that already exists. One definition, so the audit can neither enforce
// a rule the gate never applied nor miss one it did.
//
// The cost is linear in the log, and `checks/audit-from` bounds it to the commits after a given
// one. That file is also what makes this adoptable at all: a repository that installs these
// keepers today wrote its history before them, and every commit of it would be refused here for a
// convention nobody could have followed.
//
// WHAT A REPLAYED GATE HAS TO BE, which this base's own commit-msg is and a product's may not be:
// a judge of the message it is handed, and nothing else. Run once per subject in range, a gate
// that also does work - runs the suite on a merge subject, reaches the network, writes a file -
// does that work once per subject, from inside the run that the gate itself calls at the next
// merge. Measured in one product: a minute per merge subject, for a gate whose verdict on the
// message took milliseconds. A product whose gate is more than a judge records that in
// checks/declined rather than running this, because the replay is the whole design here and a
// version of it that skipped the gate would be asserting the convention from a second copy.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, mkdirSync, existsSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ROOT, exceptions } from './lib.mjs'
import { quietly, repository, mainlineCommits, allCommits } from './log.mjs'

const NAME = 'the-log-obeys-the-gates'
const GATE = '.githooks/commit-msg'

export default {
  name: NAME,
  describe: 'the log carries the subject convention, and the mainline is reached by merges',
  breach: {
    says: /is on main and is not a merge/,
    build: dir => {
      mkdirSync(join(dir, '.githooks'), { recursive: true })
      // The real gate, because the fixture is here to breach the graph rule and not the subject one.
      execFileSync('cp', [join(realpathSync(join(import.meta.dirname, '..')), GATE), join(dir, GATE)])
      const run = (...args) => execFileSync('git', ['-C', dir, '-c', 'user.email=a@b', '-c', 'user.name=c', ...args], { stdio: 'pipe' })
      run('init', '-q', '-b', 'main', '.')
      writeFileSync(join(dir, 'a.md'), 'one\n')
      run('add', '-A'); run('commit', '-qm', 'chore/repo: the first commit')
      writeFileSync(join(dir, 'a.md'), 'two\n')
      run('add', '-A'); run('commit', '-qm', 'fix/repo: a commit that reached the mainline without a merge')
      return dir
    },
  },
  run () {
    const repo = repository()
    if (repo.problem) return [{ file: '.', line: 0, problem: repo.problem }]
    if (!existsSync(join(ROOT, GATE))) {
      return [{ file: GATE, line: 0, problem: 'the gate this audit reads the convention from is not here, so there is nothing to audit against' }]
    }

    const problems = []
    // A commit that already exists cannot be made to carry a convention, so the ones that predate
    // the gate are named one per line rather than allowed by a shape.
    const before = new Set(exceptions(NAME).names())

    // THE SUBJECT, judged by the gate itself. The commits are the ones log.mjs enumerates, which
    // is where the question of which refs count is settled - this check used to carry its own
    // copy of that walk, and a copy is a second place for the same answer to be wrong in.
    const dir = mkdtempSync(join(tmpdir(), 'ward-audit-'))
    const message = join(dir, 'COMMIT_EDITMSG')
    for (const { sha, parents, subject } of allCommits()) {
      if (before.has(sha)) continue
      writeFileSync(message, `${subject}\n`)
      try {
        execFileSync('sh', [join(ROOT, GATE), message], {
          cwd: ROOT,
          stdio: 'pipe',
          // The gate's own bypasses are cleared before it is asked anything. They are read from the
          // environment, and this audit inherits the environment of whoever ran it - so one
          // exported WARD_SKIP_SUBJECT would have made the gate exit 0 on every subject in the log
          // and this check report that the convention holds.
          env: { ...process.env, WARD_SKIP_SUBJECT: '', WARD_SKIP_GATE: '', WARD_PARENTS: String(parents.length) },
        })
      } catch (e) {
        const said = `${e.stdout ?? ''}${e.stderr ?? ''}`.split('\n').map(l => l.trim()).filter(Boolean)
        problems.push({
          file: 'the log', line: 0,
          problem: `${sha.slice(0, 7)} "${subject}" - ${said.find(l => l.startsWith('commit-msg:')) ?? 'the gate refused it'}`,
        })
      }
    }

    // THE MAINLINE, judged by the graph. Every node on it is the commit a merge produced, except
    // the one a repository has to start with.
    for (const { sha, parents } of mainlineCommits(repo.ref)) {
      if (parents.length >= 2 || parents.length === 0) continue
      problems.push({
        file: 'the log', line: 0,
        problem: `${sha.slice(0, 7)} "${quietly('log', '-1', '--format=%s', sha).trim()}" is on ${repo.mainline} and is not a merge, so nothing judged what it put there`,
      })
    }
    return problems
  },
}
