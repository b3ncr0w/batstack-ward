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
// The cost is linear in the log. `WARD_AUDIT_FROM` bounds it to the commits after a given one, for
// a product whose history is long enough that the whole walk is not worth repeating every run.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, mkdirSync, existsSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ROOT, exceptions } from './lib.mjs'

const NAME = 'the-log-obeys-the-gates'
const GATE = '.githooks/commit-msg'

const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', stdio: 'pipe' })
const quietly = (...args) => { try { return git(...args) } catch { return '' } }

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
    // WHOSE REPOSITORY ANSWERS. git searches upward, so a directory inside another repository is
    // answered for by the outer one, and every verdict below would then be about the wrong log.
    const top = quietly('rev-parse', '--show-toplevel').trim()
    if (!top || realpathSync(top) !== realpathSync(ROOT)) {
      return [{ file: '.', line: 0, problem: `${ROOT} is not the root of a git repository, so there is no log of its own to read` }]
    }
    // A shallow checkout holds a few commits, so every rule below would pass on a log that is not
    // the log. That is the one answer this must never give.
    if (quietly('rev-parse', '--is-shallow-repository').trim() === 'true') {
      return [{ file: '.', line: 0, problem: 'this checkout is shallow, so the log it would read is not the log - fetch-depth: 0' }]
    }
    if (!existsSync(join(ROOT, GATE))) {
      return [{ file: GATE, line: 0, problem: 'the gate this audit reads the convention from is not here, so there is nothing to audit against' }]
    }

    const problems = []
    // A commit that already exists cannot be made to carry a convention, so the ones that predate
    // the gate are named one per line rather than allowed by a shape.
    const before = new Set(exceptions(NAME).names())
    const from = process.env.WARD_AUDIT_FROM
    const range = from ? [`${from}..`, '--all'] : ['--all']

    // THE SUBJECT, judged by the gate itself.
    const dir = mkdtempSync(join(tmpdir(), 'ward-audit-'))
    const message = join(dir, 'COMMIT_EDITMSG')
    for (const line of git('log', ...range, '--pretty=format:%H %P%n%s%n%x00').split('\u0000')) {
      const [head, subject] = line.replace(/^\n/, '').split('\n')
      if (!head) continue
      const [sha, ...parents] = head.split(' ').filter(Boolean)
      if (before.has(sha)) continue
      writeFileSync(message, `${subject}\n`)
      try {
        execFileSync('sh', [join(ROOT, GATE), message], {
          cwd: ROOT, stdio: 'pipe', env: { ...process.env, WARD_PARENTS: String(parents.length) },
        })
      } catch (e) {
        const said = `${e.stdout ?? ''}${e.stderr ?? ''}`.split('\n').map(l => l.trim()).filter(Boolean)
        problems.push({
          file: 'the log', line: 0,
          problem: `${sha.slice(0, 7)} "${subject}" - ${said.find(l => l.startsWith('commit-msg:')) ?? 'the gate refused it'}`,
        })
      }
    }

    // THE MAINLINE, judged by the graph. The first parent of a merge is the line it landed on, so
    // walking first parents is walking the mainline itself: every node on it is the commit a merge
    // produced, except the one a repository has to start with.
    const mainline = quietly('config', '--get', 'ward.mainline').trim() || 'main'
    // WHICH REF HOLDS IT HERE. A clone has the mainline as a local branch; a checkout of another
    // ref has it only as a remote-tracking one, and CI - the one place this check exists to run,
    // because it is the one place that needs nothing installed - is always such a checkout. The
    // first run of this check in CI found no local branch of that name, skipped this half in
    // silence and reported ok: a green verdict over nothing read, one commit after `R27` was
    // written against exactly that. So the ref is found or the check refuses. HEAD is not a
    // candidate: on a feature branch its first parents are that branch's own commits, which are
    // not merges and never had to be.
    const ref = ['refs/heads/', 'refs/remotes/origin/'].map(p => p + mainline)
      .find(r => quietly('rev-parse', '-q', '--verify', r).trim())
    if (!ref) {
      problems.push({
        file: 'the log', line: 0,
        problem: `no ref here holds ${mainline}, so the graph half of this audit would read nothing - fetch the mainline, or record ward.mainline if that is not its name`,
      })
      return problems
    }
    for (const line of git('rev-list', '--first-parent', '--format=%H %P', ref).split('\n')) {
      if (!line || line.startsWith('commit ')) continue
      const [sha, ...parents] = line.split(' ').filter(Boolean)
      if (parents.length >= 2 || parents.length === 0) continue
      problems.push({
        file: 'the log', line: 0,
        problem: `${sha.slice(0, 7)} "${quietly('log', '-1', '--format=%s', sha).trim()}" is on ${mainline} and is not a merge, so nothing judged what it put there`,
      })
    }
    return problems
  },
}
