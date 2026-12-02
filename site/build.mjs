#!/usr/bin/env node
// Build site/index.html from the markdown in skill/ - Ward, a BatStack product.
// Plain HTML and CSS, no dependencies: the subset of markdown the knowledge base actually uses -
// headings, paragraphs, lists, tables, fenced code, bold, italic, inline code, links, rules.

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const SKILL = join(HERE, '..', 'skill')

// Reading order, not alphabetical: the router first, then the rules, then the life of a product.
const ORDER = [
  'SKILL.md', 'RULES.md',
  'starting.md', 'deciding.md', 'designing.md', 'building.md',
  'verifying.md', 'keeping.md', 'releasing.md', 'documents.md',
  'traps.md', 'team.md',
]

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Inline: escape first, then protect code spans, then the rest.
function inline (raw) {
  let s = esc(raw)
  const code = []
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(`<code>${c}</code>`) - 1}\u0000`)
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => code[+i])
}

const cells = line => line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())

function render (md, fileId) {
  const lines = md.split('\n')
  const out = []
  const nav = []
  let i = 0

  const flushPara = buf => {
    if (buf.length) out.push(`<p>${inline(buf.join(' '))}</p>`)
    buf.length = 0
  }
  const para = []

  while (i < lines.length) {
    const line = lines[i]

    // fenced code
    if (/^```/.test(line)) {
      flushPara(para)
      const body = []
      i++
      while (i < lines.length && !/^```/.test(lines[i])) body.push(lines[i++])
      i++
      out.push(`<pre><code>${esc(body.join('\n'))}</code></pre>`)
      continue
    }

    // table: a run of | lines whose second is the separator
    if (/^\|/.test(line) && /^\|[\s:|-]+\|$/.test(lines[i + 1] ?? '')) {
      flushPara(para)
      const head = cells(line)
      i += 2
      const rows = []
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(cells(lines[i++]))
      out.push(
        '<table><thead><tr>' + head.map(c => `<th>${inline(c)}</th>`).join('') +
        '</tr></thead><tbody>' +
        rows.map(r => '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table>'
      )
      continue
    }

    // headings
    const h = line.match(/^(#{1,6})\s+(.*)$/)
    if (h) {
      flushPara(para)
      const level = h[1].length
      const text = h[2].trim()
      const id = level === 1 ? fileId : `${fileId}--${slug(text)}`
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`)
      if (level === 2) nav.push({ id, text })
      i++
      continue
    }

    // horizontal rule
    if (/^-{3,}$/.test(line)) { flushPara(para); out.push('<hr>'); i++; continue }

    // blockquote
    if (/^>\s?/.test(line)) {
      flushPara(para)
      const body = []
      while (i < lines.length && /^>\s?/.test(lines[i])) body.push(lines[i++].replace(/^>\s?/, ''))
      out.push(`<blockquote><p>${inline(body.join(' '))}</p></blockquote>`)
      continue
    }

    // lists: a run of items, each able to continue on indented lines
    const isUl = l => /^[-*]\s+/.test(l)
    const isOl = l => /^\d+\.\s+/.test(l)
    if (isUl(line) || isOl(line)) {
      flushPara(para)
      const ordered = isOl(line)
      const items = []
      while (i < lines.length && (isUl(lines[i]) || isOl(lines[i]) || /^\s+\S/.test(lines[i]))) {
        if (isUl(lines[i]) || isOl(lines[i])) {
          items.push([lines[i].replace(/^([-*]|\d+\.)\s+/, '')])
        } else if (items.length) {
          items[items.length - 1].push(lines[i].trim())
        }
        i++
      }
      const tag = ordered ? 'ol' : 'ul'
      out.push(`<${tag}>` + items.map(p => `<li>${inline(p.join(' '))}</li>`).join('') + `</${tag}>`)
      continue
    }

    if (line.trim() === '') { flushPara(para); i++; continue }

    para.push(line.trim())
    i++
  }
  flushPara(para)
  return { html: out.join('\n'), nav }
}

const docs = []
for (const name of ORDER) {
  const path = join(SKILL, name)
  if (!existsSync(path)) { console.error(`missing: ${name}`); continue }
  let md = readFileSync(path, 'utf8')
  md = md.replace(/^---\n[\s\S]*?\n---\n/, '')          // drop YAML frontmatter
  const id = slug(name.replace(/\.md$/, ''))
  const title = (md.match(/^#\s+(.*)$/m) ?? [, name])[1].trim()
  const { html, nav } = render(md, id)
  docs.push({ name, id, title, html, nav })
}

// style.css is the one place the look is written; it is inlined so the page renders the same
// however it is opened - from disk, as a snapshot, or copied somewhere on its own.
const css = readFileSync(join(HERE, 'style.css'), 'utf8')

// The BatStack mark, inlined for the same reason as the CSS. mark.svg is the family's
// logo-white.svg with its visible fills set to currentColor, so one copy serves both themes;
// the remaining black fill belongs to an alpha mask, where only the alpha matters.
const mark = readFileSync(join(HERE, 'mark.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '')
  .replace(/width="500"\s+height="500"/, 'aria-hidden="true"')
  .trim()

const aside = docs.map(d => `
      <li><a class="file" href="#${d.id}">${esc(d.title)}</a>
        <ul>${d.nav.map(n => `<li><a href="#${n.id}">${esc(n.text)}</a></li>`).join('')}</ul>
      </li>`).join('')

const main = docs.map(d => `
    <section id="sec-${d.id}">
      <p class="src">skill/${d.name}</p>
${d.html}
    </section>`).join('\n')

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ward - how products are built here</title>
<meta name="color-scheme" content="light dark">
<style>
${css.trim()}
</style>
</head>
<body>
<nav>
  <div class="brand">
    ${mark}
    <span class="names"><span class="n">Ward</span><span class="f">BatStack</span></span>
  </div>
  <p class="sub">How products are built here. Every rule names the thing that enforces it.</p>
  <ol>${aside}
  </ol>
  <p class="foot">${docs.length} files &middot; generated from <code>skill/</code></p>
</nav>
<main>
${main}
</main>
</body>
</html>
`

writeFileSync(join(HERE, 'index.html'), html)
console.log(`site/index.html - ${docs.length} files, ${html.length} bytes`)
