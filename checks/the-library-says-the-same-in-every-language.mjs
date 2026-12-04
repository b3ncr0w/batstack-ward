// TWO TRANSLATIONS WRITTEN SIDE BY SIDE DRIFT APART, AND THE DRIFT IS INVISIBLE TO WHOEVER READS
// ONE OF THEM. The library is the same reference material in two languages, each a published page,
// and nobody reads both: a section added to one, a figure corrected in one, a source removed from
// one, and the two pages disagree with nothing saying so. This was a named loose end.
//
// What cannot be compared is the prose - that is what a translation is. What can be is the shape
// the two have to share, and the figures, which are not translated at all:
//
//   - the same files, in the same order on the page
//   - the same number of sections in each file, and the same number of table rows
//   - the same numbers, as a multiset, so a figure stated twice in one language and once in the
//     other is caught as well as a figure changed
//
// Thousands separators and decimal marks are dropped before comparing, because the two languages
// spell them the other way round and `3.5` against `3,5` is agreement rather than drift.
//
// The first run found one: an attribution read `mid-2010s` in one language and `about 2015-2016` in
// the other, so the year that source carried depended on which page somebody opened.

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, write } from './lib.mjs'
import { PAGES } from '../site/pages.mjs'

const NAME = 'the-library-says-the-same-in-every-language'

const body = (dir, file) => readFileSync(join(ROOT, dir, file), 'utf8')
const sections = text => text.split('\n').filter(l => /^## /.test(l)).length
const rows = text => text.split('\n').filter(l => /^\|/.test(l)).length
const figures = text => [...text.matchAll(/\d[\d.,]*/g)].map(m => m[0].replace(/[.,]/g, '')).sort()

export default {
  name: NAME,
  describe: 'every language of the library has the same shape and states the same figures',
  breach: {
    says: /states 1974 and/,
    // Both languages, same shape, one figure apart. The files are the ones site/pages.mjs names,
    // because that manifest is what this check walks.
    build: dir => {
      const files = {}
      for (const page of PAGES.filter(p => p.dir.startsWith('library/'))) {
        for (const file of page.order) {
          const year = page.dir.endsWith('/pl') && file === 'README.md' ? 1975 : 1974
          files[`${page.dir}/${file}`] = `# A page\n\n## One section\n\nA study from ${year}.\n`
        }
      }
      return write(dir, files)
    },
  },
  run () {
    const langs = PAGES.filter(p => p.dir.startsWith('library/'))
    // Otherwise this check would report nothing on a tree where the library is gone.
    if (langs.length < 2) {
      return [{ file: 'site/pages.mjs', line: 0, problem: `fewer than two languages of the library are built, so ${NAME} compared nothing` }]
    }

    const problems = []
    const [first, ...rest] = langs
    for (const other of rest) {
      if (first.order.join() !== other.order.join()) {
        problems.push({
          file: 'site/pages.mjs', line: 0,
          problem: `${other.dir} is built in a different order from ${first.dir}: ${other.order.join(' ')} against ${first.order.join(' ')}`,
        })
      }
      for (const file of first.order) {
        if (!existsSync(join(ROOT, other.dir, file))) {
          problems.push({ file: `${other.dir}/${file}`, line: 0, problem: `${first.dir} has ${file} and ${other.dir} does not` })
          continue
        }
        const a = body(first.dir, file)
        const b = body(other.dir, file)
        if (sections(a) !== sections(b)) {
          problems.push({
            file: `${other.dir}/${file}`, line: 0,
            problem: `${file} has ${sections(a)} sections in ${first.dir} and ${sections(b)} in ${other.dir}`,
          })
        }
        if (rows(a) !== rows(b)) {
          problems.push({
            file: `${other.dir}/${file}`, line: 0,
            problem: `${file} has ${rows(a)} table rows in ${first.dir} and ${rows(b)} in ${other.dir}`,
          })
        }
        const [fa, fb] = [figures(a), figures(b)]
        if (fa.join() !== fb.join()) {
          const only = (x, y) => x.filter(n => !y.includes(n))
          problems.push({
            file: `${other.dir}/${file}`, line: 0,
            problem: `${file} states ${only(fa, fb).join(', ') || 'nothing'} and ${other.dir} states ${only(fb, fa).join(', ') || 'nothing'} in its place`,
          })
        }
      }
    }
    return problems
  },
}
