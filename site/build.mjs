#!/usr/bin/env node
// Build the pages in site/pages.mjs from markdown - Ward, a BatStack product.
// Plain HTML and CSS, no dependencies. The conversion itself is in markdown.mjs, where it can be
// asserted on its own.

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { esc, slug, render } from './markdown.mjs'
import { PAGES } from './pages.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')

// style.css is the one place the look is written; it is inlined so a page renders the same however
// it is opened - from disk, as a snapshot, or copied somewhere on its own.
const css = readFileSync(join(HERE, 'style.css'), 'utf8')

// The BatStack mark, inlined for the same reason. mark.svg is the family's logo-white.svg with its
// visible fills set to currentColor, so one copy serves both themes; the remaining black fill
// belongs to an alpha mask, where only the alpha matters.
const mark = readFileSync(join(HERE, 'mark.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '')
  .replace(/width="500"\s+height="500"/, 'aria-hidden="true"')
  .trim()

const outArg = process.argv[2]
const only = process.argv[3]

function build (page) {
  const docs = []
  for (const name of page.order) {
    const path = join(ROOT, page.dir, name)
    if (!existsSync(path)) { console.error(`missing: ${page.dir}/${name}`); continue }
    let md = readFileSync(path, 'utf8')
    md = md.replace(/^---\n[\s\S]*?\n---\n/, '')          // drop YAML frontmatter
    const id = slug(name.replace(/\.md$/, ''))
    const title = (md.match(/^#\s+(.*)$/m) ?? [, name])[1].trim()
    const { html, nav } = render(md, id)
    docs.push({ name, id, title, html, nav })
  }

  const aside = docs.map(d => `
      <li><a class="file" href="#${d.id}">${esc(d.title)}</a>
        <ul>${d.nav.map(n => `<li><a href="#${n.id}">${esc(n.text)}</a></li>`).join('')}</ul>
      </li>`).join('')

  const main = docs.map(d => `
    <section id="sec-${d.id}">
      <p class="src">${page.dir}/${d.name}</p>
${d.html}
    </section>`).join('\n')

  // The other pages, so each one can be reached from any of them without a server.
  const siblings = PAGES.filter(p => p.out !== page.out)
    .map(p => `<a href="${p.out}">${esc(p.title.replace(/^Ward - /, ''))}</a>`).join(' &middot; ')

  const pl = page.dir.endsWith('/pl')
  const say = { contents: pl ? 'Spis tre\u015bci' : 'Contents', close: pl ? 'Zamknij' : 'Close' }
  const short = page.title.replace(/^Ward - /, '')

  return `<!DOCTYPE html>
<html lang="${page.dir.endsWith('/pl') ? 'pl' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="color-scheme" content="light dark">
<style>
${css.trim()}
</style>
</head>
<body>
<header class="bar">
  <a class="open" href="#top">&#9776; ${esc(say.contents)}</a>
  <span class="where"><span class="doc" id="where-doc">${esc(short)}</span><span class="part" id="where-part"></span></span>
</header>
<nav id="top">
  <a class="close" href="#" title="${esc(say.close)}">&times;</a>
  <div class="brand">
    ${mark}
    <span class="names"><span class="n">Ward</span><span class="f">BatStack</span></span>
  </div>
  <p class="sub">${esc(page.sub)}</p>
  <ol>${aside}
  </ol>
  <p class="foot">${docs.length} files &middot; generated from <code>${page.dir}/</code></p>
  <p class="foot">${siblings}</p>
</nav>
<main>
${main}
</main>
<script>
// WHERE THE READER IS, IN ONE LINE. The bar is fixed and one line high, so it cannot pile up or
// wrap - the heading before it tried both. The last heading to pass under the bar is the position:
// an h1 is the document and clears the chapter, an h2 is the chapter within it.
(function () {
  var page = ${JSON.stringify(short)}
  var docEl = document.getElementById('where-doc')
  var partEl = document.getElementById('where-part')
  var heads = [].slice.call(document.querySelectorAll('main h1, main h2'))
  var pending = 0
  // A heading an anchor jumped to comes to rest at its scroll-margin-top, 4rem, below the top
  // edge. The line that decides what is current has to sit below that: at the bar's own height
  // the chapter just picked from the contents would not have reached it, and the bar would name
  // the chapter before the one now on screen.
  var LINE = 72
  function update () {
    pending = 0
    var doc = '', part = ''
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].getBoundingClientRect().top > LINE) break
      if (heads[i].tagName === 'H1') { doc = heads[i].textContent; part = '' }
      else part = heads[i].textContent
    }
    // The chapter is what changes while reading, so it keeps the room and the document title is
    // the one cut short. Both in one line, which is the whole bar.
    docEl.textContent = doc || page
    partEl.textContent = part ? '\u00b7 ' + part : ''
  }
  addEventListener('scroll', function () {
    if (!pending) pending = requestAnimationFrame(update)
  }, { passive: true })
  addEventListener('resize', update)
  // A jump that moves nothing, at the end of the page, fires no scroll.
  addEventListener('hashchange', update)
  update()
})()
</script>
</body>
</html>
`
}

// An output path can be given, so a check can build to a temporary file and compare without
// touching the committed pages. With one, the page to build is named too.
if (outArg) {
  const page = PAGES.find(p => p.out === (only ?? 'index.html'))
  if (!page) { console.error(`no such page: ${only}`); process.exit(2) }
  const html = build(page)
  writeFileSync(outArg, html)
  console.log(`${outArg} - ${page.dir}, ${html.length} bytes`)
} else {
  for (const page of PAGES) {
    const html = build(page)
    writeFileSync(join(HERE, page.out), html)
    console.log(`site/${page.out} - ${page.order.length} files, ${html.length} bytes`)
  }
}
