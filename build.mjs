import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import { parse as parseDocument, parseFragment } from 'parse5'

const md = new MarkdownIt()
const files = folder => readdirSync(folder).filter(f => /\.(md|html)$/.test(f))
const source = 'articles'
const host = 'https://ideas.conanyi.com'
const esc = md.utils.escapeHtml
function readingText(node) {
  if (node.nodeName === '#text') return node.value
  if (['style','script','template','noscript','head','nav','svg'].includes(node.nodeName)
    || node.attrs?.some(a => a.name==='hidden')) return ''
  return (node.childNodes || []).map(readingText).join(' ')
}
const slugs = new Set()
const articles = files(source).map(file => {
  const slug = file.split('.')[0]
  if (!/^[a-z0-9-]+\.(html|md)$/.test(file) || slugs.has(slug) || ['assets','sample'].includes(slug))
    throw Error(`Invalid or duplicate article address in ${file}`)
  slugs.add(slug)
  const raw = readFileSync(`${source}/${file}`, 'utf8')
  const html = file.endsWith('.html')
  const parts = html ? null : raw.replace(/\r\n/g,'\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!html && !parts) throw Error(`Check front matter in ${file}`)
  const {title, summary, cover, date, layout='standalone'} =
    parse(html ? readFileSync(`${source}/${slug}.yml`, 'utf8') : parts[1])
  const standalone = html && layout==='standalone'
  if (html && !['standalone','reader'].includes(layout)) throw Error(`Unknown layout in ${slug}.yml`)
  const content = html ? raw.replace('<!-- boat illustration -->', () => readFileSync('illustrations/boat.svg', 'utf8')) : md.render(parts[2].trim())
  const body = readingText(standalone ? parseDocument(content) : parseFragment(content)).replace(/\s+/g,' ').trim()
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date).toISOString().slice(0,10) === date
  if (![title, summary, body].every(s => typeof s === 'string' && s.trim()) ||
    !validDate || (cover != null && (!/^[a-z0-9-]+$/.test(cover) || !existsSync(`assets/${cover}.webp`))))
    throw Error(`Check title, summary, topic, date, cover and body in ${file}`)
  return {slug, title, summary, cover, date, content, standalone, url:`/${slug}/`,
    minutes:Math.ceil(body.split(/\s+/).length/210)}
})
articles.sort((a,b) => b.date.localeCompare(a.date))
rmSync('dist', {recursive:true,force:true})
cpSync('assets','dist/assets',{recursive:true})
for (const name of ['dm-sans','newsreader']) {
  const root = `node_modules/@fontsource-variable/${name}`
  cpSync(`${root}/files/${name}-latin-standard-normal.woff2`,`dist/assets/${name}.woff2`)
  cpSync(`${root}/LICENSE`,`dist/assets/${name}-license.txt`)
  if (name==="newsreader") cpSync(`${root}/files/newsreader-latin-standard-italic.woff2`,"dist/assets/italic.woff2")
}
const description = 'Ideas, a collection of essays by Conan Yi.'
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const theme = `<button id="theme" aria-label="Dark mode" aria-pressed="false" title="Switch theme">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
<path class="moon" d="M21 14A9.1 9.1 0 0 1 10 3.1 9.1 9.1 0 1 0 21 14Z"/>
<g class="sun"><circle cx="12" cy="12" r="4.2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g></svg></button>`
const meta = a=>`<div class="meta"><time datetime="${a.date}">${new Date(a.date).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}</time><i></i>${a.minutes} min read</div>`
const artAlt = {
  comparison: 'A human hand and a robotic gripper inspect a wheeled robot turning inside a square.',
  'two-percent': 'A robotic arm holds out an orange-laced running shoe as coins fall into an open palm.',
  race: 'A man typing at his laptop, reflected in an endless corridor of identical workstations.',
  harness: 'Tiny workers and cranes repair a giant marble head, lowering a missing piece of the brain into place.'
}
const picture = a => !a.cover ? '' : `<img class="cover" src="/assets/${a.cover}.webp" width="1200" height="600" alt="${esc(artAlt[a.cover] || '')}">`
const interactiveAssets = new Map([
  ['/two-percent/', 'two-percent'],
  ['/the-wrong-comparison/', 'comparison']
])
function layout(content, {title='Ideas', summary=description, url='/', cover, date}={}) {
  const extra = interactiveAssets.get(url)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Conan Yi</title>
<meta name="description" content="${esc(summary)}">
<meta property="og:title" content="${esc(title)} · Conan Yi">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:site_name" content="Ideas">
${cover ? `<meta property="og:image" content="${host}/assets/${cover}.webp">` : ''}
<meta property="og:url" content="${host}${url}">
${date?`<meta property="og:type" content="article"><meta property="article:published_time" content="${date}">`:''}
<link rel="canonical" href="${host}${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="/assets/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<script>try{if(localStorage.theme==='dark') document.documentElement.dataset.theme='dark'}catch{}</script>
<link rel="stylesheet" href="/assets/style.css?v=9">
<script src="/assets/app.js?v=2" defer></script>
${date?`<link rel="stylesheet" href="/assets/figures.css?v=4">
<script type="module" src="/assets/figures.js?v=4"></script>`:''}
${extra ? `<link rel="stylesheet" href="/assets/${extra}.css?v=3"><script defer src="/assets/${extra}.js?v=3"></script>` : ''}
</head>
<body><main class="wrap">${content}</main>
<footer class="wrap"><span>© ${new Date().getUTCFullYear()} Conan Yi</span>${date?'<a href="/">All essays</a>':theme}</footer>
</body></html>`
}
const intro = `<section class="hero"><h1>Ideas</h1><p>from conan yi</p><p class="subtitle">My ideas, brought to you with AI</p></section>
<details class="process">
  <summary>How it’s made</summary>
  <ol>
    <li>I yap to the AI about an idea I can’t stop thinking about.</li>
    <li>The AI helps fix my grammar, then builds the webpage you’re reading.</li>
  </ol>
</details>`
const cards = articles.map(a=>`<article><a href="${a.url}" aria-label="${esc(a.title)}">${picture(a)}${meta(a)}
<h2>${esc(a.title)} ${arrow}</h2><p>${esc(a.summary)}</p></a></article>`).join('')
writeFileSync('dist/index.html',layout(`${intro}<div id="cards">${cards}</div>`,{cover:articles[0]?.cover}))
for (const [i,a] of articles.entries()) {
  const next = articles[(i+1)%articles.length]
  const folder = `dist${a.url}`
  mkdirSync(folder,{recursive:true})
  if (a.standalone) {
    writeFileSync(folder+'index.html',a.content)
    continue
  }
  writeFileSync(folder+'index.html',layout(`<div id="progress"></div>
  <nav><a href="/">${arrow} Ideas</a>${theme}</nav>
  <article class="reader">
    <header><div>${meta(a)}<h1>${esc(a.title)}</h1><div class="author">By Conan Yi</div></div>${picture(a)}</header>
    <div class="prose">${a.content}</div>
    ${next===a?'':`<a class="next" href="${next.url}">${picture(next)}<div><small>Read next</small><h2>${esc(next.title)}</h2></div>${arrow}</a>`}
  </article>`,a))
}
writeFileSync('dist/404.html',layout(`<section class="empty"><h1>Page not found</h1><a href="/">Back to Ideas</a></section>`,{title:'Page not found',url:'/404.html'}))
console.log(`Built ${articles.length} articles.`)
