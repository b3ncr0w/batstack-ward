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
<nav id="top">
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
<a class="up" href="#top" title="${page.dir.endsWith('/pl') ? 'Do spisu tre\u015bci' : 'Back to the contents'}">&uarr;</a>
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
