// READING THIS REPOSITORY'S LOG. Two checks do it, for the same reason: the gates that would have
// refused the act live in a clone, and what they refuse is visible in the graph afterwards from a
// place nobody had to install. The guards are the same three in both, and getting any of them
// wrong gives the one answer a keeper must never give - green over nothing read. So they are
// written once.

import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { ROOT } from './lib.mjs'

export const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', stdio: 'pipe' })
export const quietly = (...args) => { try { return git(...args) } catch { return '' } }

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
  return { mainline, ref }
}

// The mainline itself, newest first: walking first parents is walking the line, because the first
// parent of a merge is the line it landed on. `WARD_AUDIT_FROM` bounds the walk for a product whose
// history is long enough that repeating all of it every run is not worth the seconds.
export function mainlineCommits (ref) {
  const from = process.env.WARD_AUDIT_FROM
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
  const from = process.env.WARD_AUDIT_FROM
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
