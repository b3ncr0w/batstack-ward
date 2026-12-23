// READING THIS REPOSITORY'S LOG. Two checks do it, for the same reason: the gates that would have
// refused the act live in a clone, and what they refuse is visible in the graph afterwards from a
// place nobody had to install. The guards are the same three in both, and getting any of them
// wrong gives the one answer a keeper must never give - green over nothing read. So they are
// written once.

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from './lib.mjs'

// No limit on the output. The default is 1 MiB, past which the call throws - and `quietly` turns
// that into '', so a large file would read as one that holds nothing.
export const git = (...args) =>
  execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', stdio: 'pipe', maxBuffer: Infinity })
export const quietly = (...args) => { try { return git(...args) } catch { return '' } }

// WHERE THE AUDIT STARTS, AND WHY IT IS VERSIONED. A repository that adopts these keepers has a
// history written before them, and naming every commit of it in an exceptions file is not a thing
// anybody does - so the first run is red, and a red gate on day one gets lifted rather than fixed.
// The starting point is a file in the tree because the audits exist to answer in a clone that
// installed nothing: a git config would be absent in exactly the clone this has to work in.
// `WARD_AUDIT_FROM` still overrides it for one run.
const FROM_FILE = 'checks/audit-from'
export function auditFrom () {
  if (process.env.WARD_AUDIT_FROM) return process.env.WARD_AUDIT_FROM
  if (!existsSync(join(ROOT, FROM_FILE))) return ''
  return readFileSync(join(ROOT, FROM_FILE), 'utf8')
    .split('\n').map(l => l.replace(/#.*$/, '').trim()).find(Boolean) ?? ''
}

// The log this check is entitled to read, or the reason there is none. A caller that ignores
// `problem` is reading some other repository's history, or a few commits of this one.
export function repository () {
  // WHOSE REPOSITORY ANSWERS. git searches upward, so a directory inside another repository is
  // answered for by the outer one, and every verdict drawn from it would be about the wrong log.
  const top = quietly('rev-parse', '--show-toplevel').trim()
  if (!top || realpathSync(top) !== realpathSync(ROOT)) {
    return { problem: `${ROOT} is not the root of a git repository, so there is no log of its own to read` }
  }
  // A shallow checkout holds a few commits, so every rule read off it would pass on a log that is
  // not the log. That is the one answer this must never give.
  if (quietly('rev-parse', '--is-shallow-repository').trim() === 'true') {
    return { problem: 'this checkout is shallow, so the log it would read is not the log - fetch-depth: 0' }
  }
  // WHICH REF HOLDS THE MAINLINE HERE. A clone has it as a local branch; a checkout of another ref
  // has it only as a remote-tracking one, and CI - the one place these checks exist to run - is
  // always such a checkout. HEAD is not a candidate: on a feature branch its first parents are
  // that branch's own commits, which are not merges and never had to be.
  const mainline = quietly('config', '--get', 'ward.mainline').trim() || 'main'
  const ref = ['refs/heads/', 'refs/remotes/origin/'].map(p => p + mainline)
    .find(r => quietly('rev-parse', '-q', '--verify', r).trim())
  if (!ref) {
    return { problem: `no ref here holds ${mainline}, so the graph half of this audit would read nothing - fetch the mainline, or record ward.mainline if that is not its name` }
  }
  // A STARTING POINT THIS REPOSITORY DOES NOT HAVE BOUNDS THE WALK TO NOTHING. `git log <sha>..`
  // on a commit that is not here is an error, and an error inside a check reads as a crash rather
  // than as a verdict. Named here, where every caller already asks before it reads.
  const from = auditFrom()
  if (from && !quietly('rev-parse', '-q', '--verify', `${from}^{commit}`).trim()) {
    return { problem: `${FROM_FILE} names ${from}, which is not a commit in this repository, so the audit would bound itself to nothing` }
  }
  return { mainline, ref, from }
}

// The mainline itself, newest first: walking first parents is walking the line, because the first
// parent of a merge is the line it landed on. The walk is bounded by the recorded starting point,
// which is what makes these keepers adoptable by a repository that already has a history.
export function mainlineCommits (ref) {
  const from = auditFrom()
  const range = from ? `${from}..${ref}` : ref
  return git('rev-list', '--first-parent', '--format=%H %P', range).split('\n')
    .filter(l => l && !l.startsWith('commit '))
    .map(l => { const [sha, ...parents] = l.split(' ').filter(Boolean); return { sha, parents } })
}

// WHICH REFS HOLD WORK SOMEBODY WROTE. `--all` is every ref under `refs/`, and git keeps refs of
// its own there: `refs/stash` points at commits git writes itself, with subjects of its own shape
// ("index on <branch>: ...", "WIP on <branch>: ..."). A stash in the working tree therefore made
// this audit refuse a merge over a commit nobody authored and no gate was ever going to see.
// Branches, tags and remote-tracking refs are the ones a person put something on.
const AUTHORED = ['--branches', '--tags', '--remotes']

// EVERY COMMIT, not only the mainline. A rule about what a commit says is about the commit, and a
// commit made on a branch is already written by the time its merge exists - so a walk of the
// mainline would see the merge's subject, which is git's own, and never the claim underneath it.
export function allCommits () {
  const from = auditFrom()
  const range = from ? [`${from}..`, ...AUTHORED] : AUTHORED
  return git('log', ...range, '--pretty=format:%H %P%n%s%n%x00').split('\u0000')
    .map(entry => {
      const [head, subject] = entry.replace(/^\n/, '').split('\n')
      if (!head) return null
      const [sha, ...parents] = head.split(' ').filter(Boolean)
      return { sha, parents, subject }
    })
    .filter(Boolean)
}
