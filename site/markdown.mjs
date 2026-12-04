// The subset of markdown the knowledge base uses, turned into HTML. No dependencies.
// Separate from build.mjs so the conversion can be asserted on its own: a silently wrong
// converter produces a page that looks finished and says something else than the source.

export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Inline: escape first, then protect code spans, then the rest.
export function inline (raw) {
  let s = esc(raw)
  const code = []
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(`<code>${c}</code>`) - 1}\u0000`)
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => code[+i])
}

export const cells = line => line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())

const isUl = l => /^[-*]\s+/.test(l)
const isOl = l => /^\d+\.\s+/.test(l)
// An italic run that opens the line and holds a colon: `*Kind:* a practice`, `*Keeper: a check*`.
const isLabel = l => /^\*[A-Z\u0104\u0106\u0118\u0141\u0143\u00d3\u015a\u0179\u017b][^*]*:/.test(l)

export function render (md, fileId) {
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

    // A LABELLED LINE IS ITS OWN BLOCK. These files end an entry with a run of labels - the
    // attribution, the kind, the misreading, what it is for; a rule ends with its keeper and its
    // status. Each is one line in the source and each is a different claim, and a paragraph is a
    // run of lines - so all of them arrived glued to the description that preceded them, as one
    // block of prose with the labels buried inside it. The source already separates them; the
    // renderer threw that away.
    //
    // A label is an italic run that opens the line and carries a colon inside it, which covers
    // both spellings in use: `*Kind:* the value` and `*Keeper: the value* - the reason`. A list
    // item cannot be mistaken for one, because a bullet has a space after the asterisk.
    if (isLabel(line)) {
      flushPara(para)
      const buf = [lines[i++].trim()]
      // A label may wrap, so the block runs on until something else starts.
      while (i < lines.length && lines[i].trim() !== '' && !isLabel(lines[i])
             && !/^(#|\||```|>|-{3,})/.test(lines[i]) && !isUl(lines[i]) && !isOl(lines[i])) {
        buf.push(lines[i++].trim())
      }
      out.push(`<p class="note">${inline(buf.join(' '))}</p>`)
      continue
    }

    if (line.trim() === '') { flushPara(para); i++; continue }

    para.push(line.trim())
    i++
  }
  flushPara(para)
  return { html: out.join('\n'), nav }
}
